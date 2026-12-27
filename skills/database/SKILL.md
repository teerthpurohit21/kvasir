---
name: database
description: Load first, before answering or looking at files, for anything about stored data, such as a table, column, schema, migration, index, slow query, SQL, Postgres, Supabase, SQLite, MySQL, Redis, Prisma or another ORM, row-level security, locks, backfill, duplicates, importing or exporting Excel or CSV files, scraping, dbt, reports, backups, scaling, and choosing a database. Use it for every query or data change, above all on a live database, and to review one.
---

# Database work

Written for Postgres 15+ (also on Supabase, Neon and similar), with SQLite, MySQL, Redis and ORMs in their own file.

**New to databases?** A table is a sheet with fixed columns. A *key* names one row. A *migration* is a saved change
to the tables, so that every copy of the database gets the same one. An *index* is the register at the back of a
book. For a first app: one database (SQLite for one person or a few, Postgres once there are accounts or many
users), tables named after real things (`customers`, `bookings`), changes only through migrations, backups on, and
row-level security if the browser talks to it directly. When you explain a step to a beginner, say what could be lost
and how it comes back.

## The rules that matter most

1. **Every live change needs a yes first**, from the person whose data it is: migration, write, delete, backfill, grant or
   setting. Show the exact SQL, the row count it will touch and the undo. One yes covers one step.
2. **Read the live database, not the description of it.** Columns, constraints, policies and functions
   drift from the repository and from docs.
3. **Put the rule in the database.** NOT NULL, unique, foreign key and check constraints, and a trigger for
   `updated_at`, hold for every script and second worker. A check in the app does not.
4. **Assume an ALTER TABLE blocks all reads until commit.** Set `lock_timeout`, keep it alone in a short
   transaction, and fill data separately in batches. One ALTER plus a whole-table UPDATE in one
   transaction locked a 700,000-row table for 9 minutes.
5. **Migrate before the code that needs it, or make the code work without it.** Code that read a new
   column was deployed first and every page that used it failed.
6. **Verify with the login and path production uses.** A check run as admin passed while the service
   login saw 0 rows, because row-level security bypasses the admin and returns empty, not an error.
7. **Unknown, none, capped and failed are four different things.** Null means that nobody read it; 0, false and an empty
   list need evidence. Data APIs can cap rows silently (Supabase defaults to 1,000): page by a unique order until an
   empty page, and compare with the count.
8. **Filter, sort, page and aggregate in SQL.** One slow list read 31,000 rows and threw 21,000 away in
   application code.
9. **Measure before tuning.** Get the query plan and the time of each step, then change one thing.
10. **Test the second run** of every sync, backfill and migration: rerun, crash half way, changed source.

## From first look to read-back

1. **Look, read-only.** Use a read-only login or `begin read only;`, with `statement_timeout` and a
   `limit`. Get the version (`show server_version`), table definitions, row estimates and sizes,
   indexes, policies, and who else writes the tables.
2. **Write down** the question or symptom, the evidence, the change, what it will not touch, the undo.
3. **Try it on a copy or local database** with data of realistic size and shape, including NULLs,
   duplicates and the biggest tenant. Time it. An empty table proves nothing about locks or plans.
4. **Ask.** "Written, not applied" is a fine place to stop. If a permission check refuses, hand the step
   over; do not look for another way round.
5. **Apply one step at a time**, watching for blocked sessions.
6. **Read back**: the definition, the counts, a few known rows, and the real request through the app.

## A safe live migration

1. List pending migrations. Stop if any is not yours.
2. Name every reader and writer of the tables: app, workers, cron, views, functions, triggers, other
   projects. Old code and new code run together for a while.
3. Split into expand (add, nullable or with a constant default), backfill, switch the code, contract
   (drop the old) later. See `references/migrations.md` for the lock and recipe of each statement.
4. Start each DDL transaction with `set local lock_timeout = '3s';`. On timeout, retry later; do not
   raise the limit to force it through.
5. Build indexes `concurrently`, outside a transaction, and check the index is valid afterwards.
6. Add foreign keys and checks `not valid`, then `validate constraint` separately.
7. Write the undo before applying, and say what it cannot undo (dropped or overwritten data: export it
   first).
8. Apply, read back, then deploy the code that depends on it.

## Schema

- Start from the questions the app asks and the facts that must never be false.
- Every table has a primary key. Records from another system also keep its id, `unique not null`.
- `timestamptz` for moments, `numeric` for money, `text` rather than `varchar(n)`.
- Index foreign key columns you join or delete by; Postgres does not do it for you.
- "Only one of these" is a unique index (partial if only live rows count), not a select then insert.
- Columns for anything filtered, sorted, joined or constrained; `jsonb` for the rest.
- Details and the choice of store: `references/modelling.md`.

## Queries from code

- Pass values as parameters. Identifiers cannot be parameters: pick them from an allowlist.
- Keep values in the type the driver expects. In psycopg use `id = any(%s)` with a **list**; a tuple is
  sent as a record or a bracketed list, not an array. Do not remove type conversions at this boundary while tidying.
- Strip NUL characters in the one helper that saves. Postgres rejects them in `text` and `jsonb`, and a rejected save
  lost results that had already been paid for.
- Treat every value read as possibly NULL unless the column is NOT NULL. `a <> b` with a NULL is not true, so a join or
  view loses the row without a word: `is distinct from` (SQLite: `is not`). A filter on a field that can be blank offers
  "not known" with its count, or those rows vanish from every list.
- Each view and function is defined in one file, not copied into every migration that touches it. Apply the files in a
  named order and look the result up in the live catalogue: a migration that ran again put an old version back without
  an error.
- Compare times on one clock: database times with `now()` in SQL, app times in the app.
- Escape `%`, `_` and `\` in user search text.
- Read, compute, write needs one statement, or a lock and a fresh read inside one transaction.
- No slow call (HTTP, model, file) inside an open transaction.

## Syncs and backfills

- Upsert on the source's id. Skip rows that did not change (`is distinct from`).
- **A null or an empty list that comes in means "not said"** unless this source owns the field: what is stored stays.
  Two records of one subject are merged field by field. An older or partial source only fills blanks and never deletes
  child rows, and what a person typed is never overwritten.
- Every way to a row takes the same steps: created, found, and found because another worker was faster.
- Parents before children. Child rows have their own unique key and are matched one by one: inserted again they double,
  and delete-then-insert takes along whatever hangs on them.
- **Decide what happens to rows that are gone, blocked or changed at the source.** A sync that only adds and updates
  left removed people active. Mark a row as gone only after a complete, successful read with the same account and
  filters as last time. A partial answer carries a flag that stops the comparison.
- An empty or failed read never empties your copy. Stop if the count falls sharply.
- A changed-since query does not report deletes: read the source's deleted list or compare all ids.
- Advance the cursor only after the batch commits, and re-read a small overlap.
- A backfill never moves the live cursor, and widening a sync does not bring in history.
- One bad row is skipped, counted and logged, and does not stop the run. One bad field is left null and reported, and
  its row stays.
- Batch by id, commit per batch, make it safe to restart, and export old values before overwriting.
- **A backfill calls the function the live path uses,** not a second version of the rule in SQL. Its dry run puts every
  row in exactly one named group, the groups add up to the total, and you read samples from the whole set.
- **A data fix is done** when the path that wrote the bad rows is closed and a check counts new ones.
- A new cleaning or matching rule first runs over every stored row without writing, and you read what it would change.
  Before you prune history, find out what reads it.
- **Keep what a person decided apart from what the program worked out,** in its own column or table. That goes for links between
  rows too. A rerun may then replace all of its own rows. Test it: choose, change something nearby, undo, and the choice still
  stands.
- **A choice hangs on a key that code works out,** such as a cleaned-up name? Then a better rule for that key loses every choice
  made so far. Work the keys out again at the update and move the choices along in the same step.
- **A bulk run makes every row look new** and pushes the rest out of "the newest 2,000". See first which lists sort or
  cut by a column it touches, such as `updated_at`. Rank on a real activity date, and dry-run the rule on live data with
  counts per group.
- Keep the copy in its own schema or tables; your app's own fields live beside it, so a resync cannot
  wipe them. Never write into another project's tables.

## Access and safety

- New tables get row-level security on, policies for who may read and write, and only the grants the
  service needs (include delete if a rerun deletes). On Supabase, a table in `public` without RLS is
  open to anyone holding the public key; the service role key skips RLS and stays on the server.
- A view runs with its owner's rights: create it `with (security_invoker = true)`. A materialized view has neither that
  option nor row rules: keep it out of the exposed schema, or revoke it from the public roles.
- **Dropped and created again means default rights again:** everyone may run a new function, while `create or replace`
  keeps its grants. Drop, create, grants and revokes stand in one file and one transaction, for views, materialized
  views and functions. Then run the host's security advisor.
- A `security definer` function sets `search_path`, has `execute` revoked from `public` (on Supabase also from
  `anon` and `authenticated`), checks the user inside, and lives in a schema the data API does not show. Never add
  it only to silence a permission error.
- `to authenticated` only means "signed in". The policy names the person or the tenant: `using ((select auth.uid())
  = user_id)`. The inner `select` makes it run once instead of once per row. Index that column.
- **An update needs three things:** a select policy (without one it changes 0 rows and raises no error), `using`,
  and `with check` for the row as it will be (left out, `using` is applied to that too). **None of them limits
  columns:** a person could still set `is_admin` on their own row. Take `insert` and `update` on the table away
  first, then grant them on named columns. A column grant does nothing while the one on the whole table exists.
- Never decide by `user_metadata`, which people can edit. Use `app_metadata`, or a table that people cannot write to.
- Grants say which tables, policies say which rows. A new table may need both before the data API sees it.
- Test a policy as each kind of user, including one who must see nothing.
- Model- or user-written SQL runs under a role with `select` on named tables only, `statement_timeout`,
  a row limit and one statement per call. The grant is the protection; a text filter is a second layer.
- `drop`, `truncate`, `delete`, `update` and anything with `cascade` need a yes. Select the
  ids first, check cascades, delete by those ids, never by a broad filter. Run it in a transaction and
  compare the row count with the expected one before commit.
- Never put connection strings, keys or personal data in logs, commits, fixtures or URLs.

## SQLite

- Per connection: `pragma foreign_keys = on;` (off by default) and `pragma busy_timeout = 5000;`.
- `pragma journal_mode = wal;` lets readers run during a write. There is still only one writer: keep
  write transactions short and start them with `begin immediate`.
- Use `strict` tables. Store money as integer minor units, and the moment something happened as UTC. An appointment or opening
  hour is what the clock on the wall will say: store the date and the local time, and the place's time zone once.
- It cannot add most constraints to an existing table: build a new table, copy, rename, in one transaction. **With foreign keys
  on, `drop table` also deletes the rows that point to it** when they are `on delete cascade`. Switch them off **before** the
  transaction starts (inside it the pragma does nothing), and run `pragma foreign_key_check` before the commit.
- An app that migrates itself at start copies the file first (`vacuum into`) whenever a migration is waiting. A daily backup
  made after the migration saves the damage.
- Back up with `.backup` or `vacuum into`, not by copying a file in use.

## Before saying done

- Definitions read back from the live database: columns, constraints, valid indexes, policies, grants.
- Counts before, after and at the source, with skipped and failed rows, and the second run changed nothing.
- The service login can read and write what it should, and no more.
- New or changed queries **and functions** ran on a real database, the writing ones in a transaction that was rolled
  back. Creating a `plpgsql` function finds only syntax errors; a wrong column shows when that line runs. A fake or a
  skipped test does not prove SQL.
- A faster query returns the same rows as the old one; give both timings.
- State what was applied, what is only written, what was not checked, and how to undo.

## When to open what

| Open | When |
|---|---|
| `references/modelling.md` | new tables or columns, keys, types, constraints, jsonb, history, which store |
| `references/migrations.md` | live table changes, locks, backfills, deploy order, undo |
| `references/speed.md` | slow query or page, indexes, EXPLAIN, pools, blocked queries, bloat |
| `references/other-stores.md` | Prisma, Drizzle, SQLAlchemy, Django, Hibernate; MySQL, SQLite, Redis, MongoDB, search and analytics stores |
| `references/pipelines.md` | imports, exports, scraping, reports and their figures, data checks, dbt, spreadsheets, a first prediction model |
| `references/scaling.md` | replicas, partitions, shards, hot counters, several places that write, isolation levels, events between services, backups |
