# Modelling

## From questions to tables

1. List what the app asks ("open jobs for this client, newest first") and how often, and what it writes.
2. List the facts that must never be false ("one live application per person per job").
3. One table per thing with its own identity and life. One fact in one place.
4. For each question name the index that serves it. For each fact name the constraint that enforces it.
   A question or fact with neither is not designed yet.
5. Estimate rows now and in two years. Under tens of millions, one Postgres with good indexes is enough.

## Keys

- Default: `id bigint generated always as identity primary key`.
- Use uuid v7 when the id is made outside the database (offline, client, several writers) or must not
  reveal volume. It sorts by time, so inserts stay at one end of the index; random v4 scatters them.
  `uuidv7()` is built in from Postgres 18; before that generate it in the app. v7 reveals the creation time: an address
  that must not be guessed gets a random id of its own beside the key.
- Must such an id fit 64 bits? 41 for the milliseconds since a day you choose (69 years), 10 for the machine, 12 for a
  counter. Machines lease their number, stop when the clock steps back, and send the id as text, because JavaScript
  rounds it. Ids ordered by time do not prove which of two machines was first.
- Numbers without gaps, such as invoices: a sequence or identity column skips some after a rollback, and `max() + 1`
  gives two records the same one. Take the number from a counter row, in the transaction that writes the record:
  `update counter set n = n + 1 where name = 'invoice' returning n`.
- Natural keys (email, phone, code) change and get reused. Keep a surrogate key and put a unique
  constraint on the natural one. Two people can share a name or an email: match records by id.
- **One function makes a key canonical** (scheme, `www.`, trailing slash, spaces; capitals only where they carry no
  meaning). Every writer and backfill calls it, and a unique index on the result holds it. Otherwise one company gets
  two rows.
- A key made from typed text is tried on all rows first: what falls together by accident, what stays apart? Unsure pairs
  go to a person.
- From another system: `source text not null, source_id text not null, unique (source, source_id)`. Name an id column
  after who issued it (`crm_id`, `billing_id`). An outside id that changes on an edit, a repost or a reconnect is
  history beside your own key, not the key.

## Types

| For | Use | Not |
|---|---|---|
| a moment | `timestamptz` (UTC inside; store the zone name separately if needed) | `timestamp` |
| a day | `date` | midnight timestamps |
| money | `numeric(12,2)` plus a currency column | `float`, `real`, `money` |
| text | `text`, with `check (length(x) <= n)` if there is a real limit | `varchar(n)`, `char(n)` |
| yes/no | `boolean not null`; nullable while nobody may have looked yet | `'Y'`/`'N'`, a default `false` that means "not known" |
| a fixed set | see below | free text |

In TypeScript and Python check how the driver returns `bigint` and `numeric` (often a string or
`Decimal`). Do not turn money into a float.

**Fixed sets**
- `text` with a `check`: the set changes with code releases. Easy to change. The default.
- Lookup table with a foreign key: people edit the set, or a value has attributes (label, order).
- The list also stands in the code? Compare both when the app starts. Otherwise a value that only one side knows fails
  later, in the middle of a job.
- `enum` type: stable sets only. Values can be added and renamed but not removed, and a new value
  cannot be used in the transaction that adds it.

## Nullability and constraints

- NOT NULL by default. Allow NULL when "unknown" or "does not apply" is a real state, and say which. A writer refuses
  stand-ins (`''`, `Unknown`, `N/A`, a 0 nobody measured), and one that works from empty fields writes nothing.
- NULL is not equal to anything, passes a `check`, and is distinct in `unique` unless you write
  `unique nulls not distinct` (15+).
- Make bad states impossible:

```sql
status text not null check (status in ('draft','sent','failed')),
check ((status = 'sent') = (sent_at is not null)),
check (ends_on >= starts_on)
```

- One live row per thing: `create unique index on application (person_id, job_id) where removed_at is null;`
- No overlapping periods: an exclusion constraint (`btree_gist` extension):
  `exclude using gist (room_id with =, during with &&)`. SQLite has none: a trigger, see `references/other-stores.md`.
- Choose the delete behaviour on every foreign key. `restrict` unless the child cannot exist alone.
  Follow a `cascade` chain to its end before writing it.

## History and events

- "Current state" tables lose who and when. If anyone will ask, add an append-only table in the same
  transaction: `(id, entity_id, kind, actor_id, at timestamptz default now(), data jsonb)`.
- Grant the service `insert` and `select` only on it. A correction is a new row.
- A value that was used (price, rate, address on a sent document) is copied onto the record at that
  moment, not joined from the current one.

## Soft delete

`removed_at timestamptz` keeps history and allows undo. It costs: every query, unique index, count,
export and policy must filter it, one forgotten filter shows or emails removed records, and tables grow.
Use it for rows people restore or a sync marks as gone. Otherwise delete, with an audit row. A request to
erase personal data needs real removal, including copies in events and jsonb.

## jsonb or columns

- Column: filtered, sorted, joined, constrained, or present on most rows.
- `jsonb`: a raw payload kept for reference, or sparse, varying attributes.
- Changing one key rewrites the whole value. A large payload belongs in a side table
  (`thing_raw(thing_id, payload)`) so lists and scans do not carry it.
- When a key starts being queried, promote it to a column (a stored generated column or a backfill).

## Many-to-many

A join table with `primary key (a_id, b_id)`, an index on `(b_id, a_id)`, and columns for facts about the
link (role, added_by, added_at). No comma lists or id arrays where you need a foreign key.

## Multi-tenant

- `tenant_id not null` on every tenant-owned table, first in the indexes tenant queries use.
- Unique rules include it: `unique (tenant_id, code)`.
- Stop cross-tenant links: parent has `unique (tenant_id, id)`, child has
  `foreign key (tenant_id, parent_id) references parent (tenant_id, id)`.
- Enforce with row-level security, take the tenant from the session or token, and test with two tenants.

## Denormalising

Do it after a measured join or aggregate is too slow. Write down the source of truth, who refreshes the
copy (same transaction, trigger, job, `refresh materialized view concurrently`, which needs a unique
index), how stale it may be, and the query that finds drift. No refresh rule means no copy.

## Paid or slow results

Store every result of a paid API, model call or long computation:

```sql
create table result_cache (
  input_hash text not null,        -- hash of everything that changes the answer
  version    text not null,        -- model, prompt or code version
  status     text not null check (status in ('ok','not_found','failed')),
  result     jsonb,
  cost       numeric(10,4),
  created_at timestamptz not null default now(),
  primary key (input_hash, version)
);
```

Save each one as it arrives. `not_found` is kept for a set time; `failed` is not an answer.

## Which store

| Store | Use when | Costs you |
|---|---|---|
| Postgres (default) | related data, integrity, varied queries | one primary takes all writes |
| SQLite | one machine, one app, local or embedded data | one writer at a time, no network access |
| Document | whole records by id, shape varies a lot | joins and cross-record rules move to code |
| Key-value (Redis) | sessions, counters, rate limits, caches | no queries; durability needs setup |
| Search engine | ranking, typos, facets over much text | a second copy that lags and needs rebuilds |
| Warehouse (columnar) | scans and aggregates over history | loaded in batches, poor at single-row updates |

Try Postgres first for search (`tsvector` with GIN, `pg_trgm`), queues (`for update skip locked`) and
vectors (`pgvector`). Add a second store for a measured need, keep one source of truth, and be able to
rebuild the other from it.
