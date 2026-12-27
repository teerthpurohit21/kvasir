# Scaling and consistency

## Order of moves

Stop at the first one that meets the target, and say which number forced it.

| Move | Do it when | Costs |
|---|---|---|
| 1. Fix the query | one statement dominates `pg_stat_statements` | time |
| 2. Add an index | scans for few rows | slower writes, space |
| 3. Bigger box | CPU, memory or disk busy after 1 and 2 | money, a restart |
| 4. Pool | many mostly idle connections | session features (see `speed.md`) |
| 5. Cache or summary table | same expensive answer read often | staleness, invalidation |
| 6. Read replica | reads dominate and may lag | stale reads, routing |
| 7. Partition | huge table, queries and deletes follow one key | keys must include it |
| 8. Archive | old rows are rarely read | a second place to query |
| 9. Split by feature | one part (billing, events) can live in its own database | joins and transactions between the parts |
| 10. Shard | writes or size exceed the largest box | cross-shard joins and transactions |

Heavy reports and batch jobs go to a worker or replica, not the process serving pages.

## Replicas

- Streaming replicas lag, more during bulk writes. Watch `replay_lag` in `pg_stat_replication`.
- Read your own writes: after a write, read from the primary for that user for a short time, or keep
  `pg_current_wal_lsn()` and use a replica only when its `pg_last_wal_replay_lsn()` has passed it. Keep one person on
  one replica, or their data goes backwards between two refreshes.
- Anything that decides (permission, duplicate, balance, send) reads the primary.
- Failover to an asynchronous replica can lose the last writes.

## Partitioning

- Usual case: range by time for events and logs, so old data goes with `detach` and `drop`, not a huge
  delete. `detach partition ... concurrently` avoids blocking.
- Pick the key that appears in most queries' `where`; without it every partition is searched.
- Primary keys and unique constraints must include the partition key.
- Create future partitions ahead of time and alert if missing.
- Converting a live table is a migration of its own: new partitioned table, dual write, backfill, switch.

## Shard key and hot keys

- Choose many distinct values, even load, and present in nearly every query (usually tenant id). A rising id or a
  timestamp in front sends all writes to one place. That also holds for stores that split by range (Spanner, Bigtable,
  Firestore): put a random id or a hash first there, not uuid v7.
- How many shards: the larger of peak writes / writes one box takes and bytes / bytes one box holds. Is that one? Then
  do not shard.
- `hash(key) % machines` moves almost every row when a machine is added. Use many fixed buckets that are assigned to
  machines, or consistent hashing, so that only a small share moves.
- Hot key (one giant tenant): give it its own shard, or cache its reads. Some stores cap a single key whatever you pay:
  one DynamoDB partition takes 1,000 write units a second.
- Hot counter (likes, views): several rows, as many as peak writes / what one row takes, one of them picked at random
  for each write, and a sum refreshed every few seconds. **Stock, seats and balances are never split or rounded:** one
  conditional `update`, as below.
- Plan the move before the box is full: resharding under load is when it fails.

## Consistency in plain words

- Say for each operation what a reader may see: must be current (money, stock, uniqueness, permissions),
  must include my own change (profile edit), or may lag a bit (counts, feeds, search).
- One Postgres primary gives the first for free. Each copy (replica, cache, index, mirror) makes it lag.
- When the network splits, a copy can refuse to answer or answer stale. Choose per operation. Being current costs time
  on every normal day too, because each write waits for other copies.
- **Quorum:** with N copies, a write waits for W of them and a read asks R. `R + W > N` makes the two overlap; 3, 2 and
  2 survive one lost machine. It does not settle two writes at the same moment.
- **Two places that both accept writes** need a rule for conflicts first. "The last one wins" loses edits and breaks
  counts: keep a version per record, use data types that can be merged, or let a person decide.

## Transactions and isolation (Postgres)

| Level | Still possible | Notes |
|---|---|---|
| Read committed (default) | lost update in read-then-write code, changing reads, write skew | |
| Repeatable read | write skew: both read the same rows, each writes a different one | `40001` on conflict |
| Serializable | none of these | more `40001`; retry the whole transaction |

`read uncommitted` behaves as read committed. Under read committed use, in this order:

1. One statement: `update account set balance = balance - $1 where id = $2 and balance >= $1;`
2. A unique or exclusion constraint.
3. `select ... for update`, then write. It locks only rows that exist.
4. `pg_advisory_xact_lock(hashtext($1))` when there is no row to lock yet.
5. `serializable` with retry, for rules spanning many rows ("at least one person on call").

## Changes across systems

- A database commit and an outside call cannot be atomic. **Outbox:** insert the message in the same
  transaction as the change; a worker claims it with `for update skip locked`, sends, marks it sent.
  Delivery is at least once, so the receiver needs an idempotency key.
- **Saga:** for several services, a chain of local transactions with a written undo for each step. Others
  see half-done states, so store the state and show it.
- Avoid two-phase commit unless all-or-nothing is mandatory: a stuck coordinator leaves locks held.
- Incoming events repeat and arrive out of order: store the event id as unique and ignore older versions.
- **One leader or one lock for several machines** is a lease with an end time, kept in etcd, ZooKeeper, Consul or a
  database row, not a heartbeat of your own: when the network splits, each half would pick a leader. Each write carries
  the lease's number, and an older number is refused. Three or five voters; a fourth survives no more losses than three.

## Backup and restore

- Decide how much data may be lost (minutes?) and how long recovery may take. Daily dumps lose up to a
  day; point-in-time recovery (base backup plus WAL) loses minutes. Check what the hosting plan really
  includes. Supabase database backups do not contain Storage files.
- Keep a copy outside the same account. Replicas are not backups: a bad delete replicates.
- **A backup is real only after a restore.** Restore into a separate database, on a schedule, check row
  counts and recent rows, and record how long it took.
- Before a risky change, confirm the newest restore point, or dump the tables:
  `pg_dump -Fc -t public.contact -f contact.dump`, restored elsewhere with `pg_restore`.
- A real restore over production is the owner's decision: it discards everything written since.
