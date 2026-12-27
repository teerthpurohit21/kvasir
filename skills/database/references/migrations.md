# Migrations on live tables
## What locks what
| Statement | Lock on the table | Held for |
|---|---|---|
| `add column`, nullable or constant default | ACCESS EXCLUSIVE (blocks reads and writes) | instant |
| `add column` with volatile default, identity, or stored generated | ACCESS EXCLUSIVE | full rewrite |
| `drop column`, `rename`, `enable row level security` | ACCESS EXCLUSIVE | instant |
| `alter column ... type` | ACCESS EXCLUSIVE | usually rewrite plus index rebuilds |
| `set not null` | ACCESS EXCLUSIVE | full scan, unless a valid check proves it |
| `add constraint ... check` | ACCESS EXCLUSIVE | full scan; instant with `not valid` |
| `add foreign key` | SHARE ROW EXCLUSIVE on both (blocks writes) | full scan; instant with `not valid` |
| `validate constraint` | SHARE UPDATE EXCLUSIVE (reads and writes run) | full scan |
| `create index` | SHARE (blocks writes) | the whole build |
| `create index concurrently` | SHARE UPDATE EXCLUSIVE | longer build, waits for old transactions |
| `drop index` (plain) | ACCESS EXCLUSIVE | instant |
| `truncate`, `drop table`, `vacuum full`, `cluster` | ACCESS EXCLUSIVE | until commit |

- Every lock is held until the transaction ends, so a fast ALTER followed by slow work stays blocking.
- A **waiting** ACCESS EXCLUSIVE queues every later query behind it. An instant ALTER behind one long
  report can stop the whole table. `lock_timeout` is the guard.

## Timeout and retry
```sql
begin;
set local lock_timeout = '3s';
set local statement_timeout = '30s';
alter table contact add column email_norm text;
commit;
```
On `55P03` (lock not available), wait and retry a few times; if it keeps failing, find the blocker (query
in `speed.md`). One ALTER per transaction. Run migrations over a direct or session-mode connection.

## Expand, then contract
1. **Expand**: add the new shape; old code keeps working.
2. Deploy code that writes both (or a trigger does).
3. **Backfill** old rows.
4. Switch reads to the new shape; check the two agree.
5. **Contract**: stop writing the old, wait until no old code, job or browser tab remains, then drop.
Views, functions and integrations count as old code: search the repository, `pg_views` and `pg_proc`.

- Before the backfill, make sure no old writer is left: jobs, imports, admin tools, open transactions. Otherwise
  rows drift afterwards.
- Copy inside one `update`, not by reading into the app and writing back later: that overwrites newer edits.
- Once only the new column is written, the old one is stale. Going back to the old code then needs a plan for the
  rows in between.
- Never edit a migration that has run anywhere: it changes nothing there. Write a new one, and ask the live catalogue,
  not the pipeline, whether it arrived.

## Recipes
**Column.** A constant or stable default (`'new'`, `now()`) does not rewrite. A volatile one
(`gen_random_uuid()`, `clock_timestamp()`) does: add without default, `set default`, then backfill.

**Not null** (writers fill it first, then backfill; 18 also allows `not null ... not valid`):
```sql
alter table contact add constraint contact_email_nn check (email is not null) not valid;
alter table contact validate constraint contact_email_nn;   -- own transaction
alter table contact alter column email set not null;        -- uses the check, no scan
alter table contact drop constraint contact_email_nn;
```
**Foreign key.** Find orphans first, or validation fails.
```sql
create index concurrently contact_company_idx on contact (company_id);  -- outside a transaction
alter table contact add constraint contact_company_fk
  foreign key (company_id) references company (id) not valid;
alter table contact validate constraint contact_company_fk;  -- own transaction
```
**Index.** Not inside a transaction block; many migration tools add one, so check how yours turns it off.
```sql
set statement_timeout = 0;
create index concurrently if not exists contact_email_idx on contact (lower(email));
select indisvalid from pg_index where indexrelid = 'contact_email_idx'::regclass;
```
A failed build leaves an invalid index that `if not exists` then skips. `drop index concurrently` it and
rebuild. On a partitioned parent: `create index on only` the parent, build each partition concurrently,
then `alter index ... attach partition`.

**Unique constraint.** Clear duplicates first, keeping the row other tables point to:
```sql
select source_id, count(*), array_agg(id) from contact group by 1 having count(*) > 1;
create unique index concurrently contact_source_uq on contact (source_id);
alter table contact add constraint contact_source_uq unique using index contact_source_uq;
```
**Type change.** `varchar(n)` to `text` or a longer limit is instant. Most others rewrite:
```sql
alter table invoice add column total_new numeric(12,2);
create function invoice_total_sync() returns trigger language plpgsql as $$
begin new.total_new := new.total::numeric(12,2); return new; end $$;
create trigger invoice_total_sync before insert or update on invoice
  for each row execute function invoice_total_sync();
-- 1. backfill, add indexes and constraints   2. code reads total_new and still writes total
-- 3. code writes both   4. drop the trigger, and: alter table invoice alter column total drop not null
-- 5. code stops writing total   6. drop total in a later release
```
In this order. While the trigger is there, a value written only to `total_new` is overwritten without an error.
**Rename.** A rename breaks running code at once. Add the new name, keep both in the six steps above, drop the old
later. If only the reader differs, a view or a column alias is cheaper.
**Drop.** Confirm no reader, export the data, then drop in a later release than the code change.

## Batched backfill
Deploy the dual write first, so rows added during the run are filled. Keyed by id, one short
transaction per batch, safe to run again:
```python
import os, time, psycopg  # DATABASE_URL: direct or session-mode, not a transaction pooler

BATCH, last_id, changed, fails = 1000, 0, 0, 0  # uuid keys: start at the all-zero uuid
with psycopg.connect(os.environ["DATABASE_URL"], autocommit=True) as conn:
    conn.execute("set lock_timeout = '3s'")
    conn.execute("set statement_timeout = '30s'")
    while True:
        try:
            with conn.transaction():
                ids = [r[0] for r in conn.execute(
                    "select id from contact where id > %s order by id limit %s", (last_id, BATCH))]
                done = conn.execute(
                    "update contact set email_norm = lower(email) "
                    "where id = any(%s) and email_norm is distinct from lower(email)", (ids,)).rowcount
        except (psycopg.errors.LockNotAvailable, psycopg.errors.DeadlockDetected):
            fails += 1
            if fails > 5:
                raise
            time.sleep(5)
            continue
        if not ids:
            break
        last_id, changed, fails = ids[-1], changed + done, 0
        print(f"through id {last_id}, changed {changed}")
        time.sleep(0.1)  # leave room for the app, replicas and vacuum
```
Time the first batches and watch lock waits and replica lag. Values from outside: loop over that list of
ids and save progress. Each update leaves a dead row: watch `n_dead_tup`, then `analyze`.

## Order against deploys
| Change | Order |
|---|---|
| add table, column, index | migration, then code |
| add constraint | code that satisfies it, then backfill, then constraint |
| drop or rename | code stops using it, then migration |

Merging duplicate records: report first, then a yes. Keep the one with the most references, move all references,
keep the old id as a pointer, and take a copy first, because a merge cannot be undone. "Similar" is not "the same".

If deploy is automatic and migrations are manual, say which are pending and hold the push until they are
applied, or make the code tolerate the missing column. Check the logs after deploying.

## Undo
Write it before applying. A dropped column or overwritten value only comes back from an export or backup: `create
table contact_email_bak as select id, email from contact where ...;` (in a schema the app cannot reach, because a
copy has **no** access rules; delete once confirmed). Before replacing a live function or view, save
`pg_get_functiondef` or `pg_get_viewdef`, and its grants.

## Read back
```sql
select column_name, data_type, is_nullable, column_default from information_schema.columns
 where table_schema = 'public' and table_name = 'contact' order by ordinal_position;
select conname, convalidated, pg_get_constraintdef(oid) from pg_constraint
 where conrelid = 'public.contact'::regclass;
select indexrelid::regclass, indisvalid from pg_index where indrelid = 'public.contact'::regclass;
select grantee, privilege_type from information_schema.role_table_grants
 where table_schema = 'public' and table_name = 'contact';
select relrowsecurity from pg_class where oid = 'public.contact'::regclass;
select * from pg_policies where schemaname = 'public' and tablename = 'contact';
```
Then make the real request with the service's own login. A data API may need its schema cache reloaded
before it sees a new column (`notify pgrst, 'reload schema';`).
