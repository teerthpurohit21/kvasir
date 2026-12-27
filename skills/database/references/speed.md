# Speed

## Find the slow thing

Time each step of the request first. Usual causes: reads run one after another, a query per row, a
missing index, too much data moved. Across the whole database use the `pg_stat_statements` extension:

```sql
select calls, round(total_exec_time) total_ms, round(mean_exec_time) mean_ms, rows, query
  from pg_stat_statements order by total_exec_time desc limit 20;
```

High total with tiny mean means too many calls: fix the caller.

## Reading a plan

`explain (analyze, buffers) <query>` **runs the statement**. For a write, wrap in `begin; ... rollback;`
and remember it holds its locks meanwhile. Use real parameter values at real size: the biggest customer, and a broad
search word that half the rows contain. `actual time` and `rows` are per loop: multiply by `loops`. Read from the
innermost node outwards.

| Sign | Means | Fix |
|---|---|---|
| estimated and actual rows differ 10x+ | planner is misled | `analyze`; extended statistics |
| Seq Scan, large "Rows Removed by Filter" | reads all, keeps few | index the filter |
| Index Scan, large "Rows Removed by Filter" | index covers only part | add the column or go partial |
| Nested Loop with very large `loops` | row estimate too low | fix statistics; index the inner side |
| "Sort Method: external merge" | sort spilled to disk | index in that order, fewer columns, or `work_mem` |
| Hash "Batches" above 1 | hash spilled to disk | fewer rows or columns, or `work_mem` |
| Index Only Scan, high "Heap Fetches" | visibility map stale | vacuum the table |
| "Heap Blocks: lossy" | bitmap did not fit in memory | tighter index or `work_mem` |
| many buffers for few rows | bloat, poor order or wide scan | better index; check bloat |
| CTE Scan over many rows | a `with` part used twice is worked out whole, before your filter | filter inside it, or `not materialized` |

A sequential scan of a small table, or of most of a table, is correct. Set `work_mem` for one
transaction (`set local`), not globally: every sort in every session may use it.

## Indexes

- B-tree column order: equality columns first, then the one range or sort column.
  `where tenant_id = $1 and status = $2 order by created_at desc` wants
  `(tenant_id, status, created_at desc)`.
- `(a, b)` serves `a` alone, rarely `b` alone (Postgres 18 can skip-scan when `a` has few values).
- Partial: `(created_at) where status = 'queued'`, for a small hot subset. The query must repeat the
  condition.
- Covering: `(job_id) include (name, status)` allows index-only scans. Keep it narrow.
- GIN: `jsonb` containment `@>`, arrays, full-text. Scalar jsonb key: index `((data->>'key'))` instead.
- Trigram: `create extension pg_trgm;` then `using gin (name gin_trgm_ops)` for `ilike '%abc%'`. Terms
  under 3 characters get little help.
- Expression: the query must use the same expression (`lower(email)`). A cast or function on a column otherwise defeats
  its index, and so does a function in place of its operator: `similarity(a, b) > 0.3` reads everything, `a % b` uses
  the trigram index.
- Vectors (`pgvector`): load the rows first, then build the index with enough `maintenance_work_mem`. A filter is
  applied after the approximate search, so test with the narrowest one. Too few results: index the filter column, raise
  `hnsw.ef_search`, and before version 1.0 switch on `hnsw.iterative_scan`.
- Every index slows writes and takes space. Drop duplicates, and unused ones
  (`pg_stat_user_indexes.idx_scan = 0`) only after checking replicas and monthly jobs.

## Pagination

Offset reads and discards every earlier row, and shifts when rows are added. Use keyset with a unique
tie-break:

```sql
select id, name, created_at from contact
 where tenant_id = $1 and (created_at, id) < ($2, $3)
 order by created_at desc, id desc limit 50;
-- index: (tenant_id, created_at desc, id desc)
```

The sort columns must be NOT NULL. Ask for one row more to know if there is a next page.

## N+1 and round trips

- One query for the list, one for all children: `where parent_id = any($1)`, or a join, or a lateral join
  for "latest n per parent". ORMs: load relations eagerly and log the query count in a test.
- Run independent reads together, within the pool limit.
- Select only the columns used.

## Counts

`count(*)` scans what it counts. Show "50+" using `limit 51`; use `pg_class.reltuples` for a rough total;
keep a counter table if an exact one is shown often (one hot counter row serialises its writers: see
`scaling.md`).

## Writes

- Insert many rows per statement or `copy`; update from a set:
  `update t set x = v.x from unnest($1::bigint[], $2::text[]) as v(id, x) where t.id = v.id;`
- `on conflict (key) do update set ... where t.x is distinct from excluded.x` skips unchanged rows. If something reads
  when a row was last seen, set that column for them too, or they never count as fresh.
- One helper prepares every batch: the same columns in each row, and one row per key, the newest. One uneven row or one
  double refuses the whole batch.
- An upsert needs a value for every required column. To change some columns of known rows, use `update`.
- Updates that change no indexed column are cheaper. A lower `fillfactor` helps hot, updated tables.

## Connections and poolers

- Each connection is a server process. Sum pool size x processes x instances and keep it well under
  `max_connections`. A small pool that waits (with a bounded wait) beats a large one.
- Parallel reads times users can empty the pool while the server is idle. Watch pool wait time. Sign-in gets a small
  pool of its own, so that an import cannot lock everyone out.
- The pool keeps a few connections open, throws one away after any connection-level error, and tests one that sat idle
  before using it (psycopg `check_connection`, SQLAlchemy `pool_pre_ping`).
- **The caller has a time limit of its own.** Supabase's data API stops a call after 3 seconds for `anon` and 8 for
  signed-in users by default. Make the work smaller or split it into pages; a heavy function can carry its own
  `statement_timeout`.
- Supabase's direct address works over IPv6 only, unless the project has the IPv4 add-on. Try it from the machine that
  will run the code, or take the session pooler (port 5432).
- A transaction-mode pooler (Supabase port 6543) may give each transaction a different connection:
  session `set`, `listen`, session advisory locks and temp tables break, and a `set` stays behind for whoever gets that
  connection next: use `set local` inside the transaction. Named prepared statements break too unless the pooler
  supports them: turn them off (psycopg `prepare_threshold=None`, asyncpg `statement_cache_size=0`, postgres.js
  `prepare: false`). Use session mode or direct for those.

## Stuck queries, locks, deadlocks

Who blocks whom:

```sql
select w.pid waiting, now() - w.query_start waited, w.query waiting_query,
       b.pid blocker, b.state, now() - b.xact_start blocker_xact_age, b.query blocker_last_query
  from pg_stat_activity w
  cross join lateral unnest(pg_blocking_pids(w.pid)) p(pid)
  join pg_stat_activity b on b.pid = p.pid;
```

- `idle in transaction` holds locks and blocks vacuum. Fix the code that left it open and set
  `idle_in_transaction_session_timeout`.
- `pg_cancel_backend(pid)` stops a query, `pg_terminate_backend(pid)` drops the session: ask first.
- Deadlock: lock rows in one fixed order (sort ids, `select ... order by id for update`), keep
  transactions short, retry on `40P01` and `40001`.
- Job queue: `select id from job where state = 'queued' order by id limit 1 for update skip locked;`

## Bloat, vacuum, statistics

```sql
select relname, n_live_tup, n_dead_tup, last_autovacuum, last_autoanalyze
  from pg_stat_user_tables order by n_dead_tup desc limit 20;
```

- Dead rows that stay: look for long transactions and unused replication slots.
- For a busy large table lower `autovacuum_vacuum_scale_factor` on that table. Never turn autovacuum off.
- To shrink a live table: `repack (concurrently)` from Postgres 19, the `pg_repack` extension before that.
  `vacuum full` blocks reads and writes for the whole run.
- `analyze` after a bulk load, a backfill or a refreshed materialized view. Correlated columns:
  `create statistics s (dependencies, mcv) on city, country from address; analyze address;`

## Wide rows and TOAST

Values over about 2 kB are compressed and stored aside. Reading them costs extra reads and CPU, so
`select *` on a table with a large `jsonb` or document column is slow even for 50 rows, and scans that
look inside it are far worse. Select named columns, copy searched fields into typed columns, move the
payload to a side table.

## Caches and precomputed tables

Fix the query first. Then a summary table or materialized view refreshed by a job, showing "updated at".
An app cache needs a size limit, an age limit, a key holding everything that changes the answer (tenant
and permissions included), one rebuild at a time, and no cached failures. Never decide a send or a
permission from a cache. Compare new results with the old query before switching.
