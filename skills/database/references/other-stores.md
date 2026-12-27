# ORMs and stores other than Postgres

Most rules in this skill hold everywhere. Here is what differs. Check the documentation of the installed version.

## Any ORM

- "Push the schema" commands (`prisma db push`, `drizzle-kit push`) and automatic changes at start (Hibernate
  `ddl-auto`, `synchronize: true`) are for your own throwaway database. Shared and live ones get migration files
  that someone read.
- Turn on SQL logging and count the statements for one page. A relation read inside a loop is a query per row. Load
  it with a join or one more query. A join over two long child lists multiplies rows.
- Return chosen fields, never the whole object: a column added later (a password hash) goes out with it.
- A transaction goes around the whole action, in the service, not around each call. No mail and no web request inside.
- One client per process. On serverless use the pooled address for the app and the direct one for migrations. Keep
  the client across hot reloads.
- Tools outside the framework do not read its `.env.local`. Print the **host name** of the database (not the address
  with the password) before a script changes something.
- An empty list or a missing value in a filter: decide what it means before you build the query. Dropping the
  condition returns, or deletes, everything.

**Prisma.** `migrate dev` may offer to wipe the database: only on your own. Elsewhere `migrate deploy`. In a
`where`, a value of `undefined` means "no condition", so `deleteMany({ where: { id: undefined } })` deletes all
rows: check values first, or switch on the strict check for undefined. `updateMany` returns a count, not rows. An
interactive transaction ends after 5 seconds by default. `P2002` is a duplicate, `P2025` not found, `P2003` a
missing reference.

**Drizzle.** `generate`, read the SQL, then `migrate`. It is close to SQL, so the rules for queries apply directly.

**SQLAlchemy.** One session per request or job. In async code a lazy relation raises an error: load it with
`selectinload`. Alembic's automatic migrations miss renames (they drop and add) and some constraints: read every
one.

**Django.** `select_related` for one, `prefetch_related` for many. To remove a field, first release code that does
not use it. Large data changes go in their own migration, in batches.

**Hibernate, JPA.** Set `LAZY` on to-one relations, which load at once by default, use fetch joins where needed, and
a separate type for the answer. **MyBatis:** `#{}` binds a value, `${}` pastes raw SQL and is only for names out of
a fixed list.

## MySQL and MariaDB

- Ask which one and which version (`select version()`). They differ, also in how an upsert is written.
- `utf8mb4`. The old `utf8` cannot store emoji and many characters.
- **A change to a table commits at once,** along with everything before it. A migration that fails half way stays
  half done: one change per file, and know how to repair it.
- Strict mode on, or values that do not fit get cut silently.
- `datetime` knows no time zone: always write UTC. `decimal` for money.
- Large tables: ask for `algorithm=instant`, or for `algorithm=inplace, lock=none`, so that it refuses a change that
  copies the table. It can still queue behind an open transaction and then hold up everyone, so `set session
  lock_wait_timeout = 5` first. Otherwise gh-ost or pt-online-schema-change.
- In `explain`, look for `type: ALL`, no key, `Using temporary` and `Using filesort` on large tables.
- The server closes quiet connections (`wait_timeout`). Recycle the pool sooner.

## SQLite

The basics are in `SKILL.md`. Also:
- Good for one app on one machine with its own disk: tools, phones, small sites, tests of SQLite itself. Not on a
  network drive, and not on a host whose disk is wiped at each deploy.
- One writer at a time. Several processes that write all day are a sign to move to Postgres.
- No exclusion constraint. "Two bookings never overlap" is a trigger, and a second one like it `before update` (with
  `and id <> new.id`):
  ```sql
  create trigger booking_no_overlap before insert on booking begin
    select raise(abort, 'time_taken') where exists (
      select 1 from booking where day = new.day and starts < new.ends and ends > new.starts);
  end;
  ```
- `=` cares about capital letters, and `lower()`, `LIKE` and `NOCASE` only know A to Z. Dates are text: always the
  same format, in UTC.

## Redis and other caches

- Not the home of your data unless you set it up for that on purpose. Every cache and session key gets an end time.
- `maxmemory-policy` counts for the whole server: `allkeys-lru` for a cache, `noeviction` for a queue. So do not put
  both in one.
- Never `KEYS *` or `FLUSHALL` on a live server. Use `SCAN`, and delete by prefix.
- A lock: `SET key <random> NX PX 30000`, removed by a small script that compares the value and deletes in one step.
  It can run out while you still work, so a database constraint stays the real guard.
- Pub/Sub forgets messages when nobody listens. Work that must happen goes in a stream or a job table.
- When a popular key ends, let one caller rebuild it while the others get the old value.
- Counting different visitors: `PFADD` and `PFCOUNT` (HyperLogLog) need at most 12 KB a key and are about 0.81% off, but
  keep no list of members and can take none away. "The last hour" is one key per few minutes with an end time: `PFCOUNT`
  counts several keys as one.

## Document stores (MongoDB, Firestore, DynamoDB)

- Choose one because of how you read the data, not to avoid thinking about its shape. The shape is still there, only
  unchecked: use the store's schema rules.
- Write down each question the app asks first, then design keys and indexes for them. A new question later may need
  a copy of the data.
- Put together what is read together and stays small. A list that grows without end does not belong inside a document.
- Copies must be updated everywhere. Decide who does that.
- You pay for reads and index entries. A list without a limit is a bill.

## Search and analytics

- Postgres full text and trigrams go a long way. Add a search engine when ranking, typing errors and filters matter,
  and fill it from the database so that it can be rebuilt at any time. Feed it through an outbox (see `scaling.md`), and
  alert when the time from saved to findable grows.
- Texts and questions normally go through the same analyzer, the step that cuts text into words. Another analyzer or
  another number of primary shards means building a new index.
- Deep pages: Elasticsearch stops at 10,000 hits with `from` and `size` by default. Go on with `search_after` and a
  point in time.
- Column stores (ClickHouse, DuckDB, BigQuery, Snowflake) are for reports over many rows. Insert in large batches.
  Check what a query will scan before you run it, since that is what you pay for.
