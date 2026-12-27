# System design

Default: one server and one Postgres, with backups, until a number says otherwise. Every extra part adds a way to fail,
a thing to deploy and a thing to watch.

## The loop

Work it out loud. Later steps often send you back to earlier ones.

1. **Clarify.** One sentence for what it is. Two or three core user actions. An explicit out-of-scope list.
   - Ask only what would change the design: who uses it, how many, reads against writes, how fresh data must be, what
     may be lost, how long it may be down, budget, and rules about the data (personal data, region).
   - No answer: write the assumption down and go on.
   - "We need a queue" is a solution. Ask what problem it is meant to solve.
2. **Estimate.** Peak reads and writes per second, data after a year, bytes out, work in flight.
3. **Design.** The data model and who owns each record, then the API (request, response, key), then boxes. Stop at the
   sketch, agree on it and walk one real action through every box. Then go deep where it is most likely to fail.
4. **Trade-offs.** For every part: solves, worsens, change when.
5. **Break it.** For each box and arrow: slow, down, run twice, out of order, ten times the load. Say what the user
   sees. Remove single points of failure only as far as the availability target asks.
6. **Evolve.** Name what breaks first, the signal that shows it, and the one next step. Do not build it yet.
7. **Sweep.** Files, ids, search, timed work, counters that many people raise, logs, monitoring, how users reach it:
   each is designed, or left out with one line why.

**When a requirement changes,** name the assumption it breaks, say what stays, and redo everything that rests on it.

## Numbers worth knowing

Orders of magnitude. Measure before relying on one.

| Thing | Time |
|---|---|
| Memory read | 100 ns |
| SSD random read | 100 us |
| Round trip in one data centre | 0.5 ms |
| Spinning disk seek | 10 ms |
| Round trip between continents | 100 to 200 ms |
| LLM call | 1 to 60 s |

| One node | Plan on about |
|---|---|
| Postgres, mixed queries | 1,000 per second; simple indexed reads often reach 10,000 or more |
| Redis | 100,000 operations per second |
| App server, per CPU core, light requests | 500 to 1,000 per second, less in slow frameworks |

| Availability | Down per month | Down per year |
|---|---|---|
| 99% | 7 hours | 3.7 days |
| 99.9% | 43 minutes | 8.8 hours |
| 99.99% | 4 minutes | 53 minutes |
| 99.999% | 26 seconds | 5 minutes |

- A day is 86,400 seconds; round to 100,000. One million a day is about 12 per second.
- Peak is 2 to 10 times the average. Use 3 unless traffic is bursty.
- Parts in a row multiply: two 99.9% dependencies give about 99.8%.
- One million rows of 1 KB is 1 GB. Multiply by 2 to 3 for indexes and overhead, then add copies.
- Work in flight = arrivals per second x seconds each. 5 jobs a second at 20 s each needs 100 slots.
- Bytes out = reads per second x answer size. The peak sizes the line; the average x 2.6 million seconds is the month's
  bill. Count pictures and video apart, they are usually most of it.
- App servers = peak / what one handles, plus one that may fail. Shards = the larger of writes / writes per node and
  data / data per node; 1 means do not shard.

**Worked example.** 50,000 daily users, each 20 reads and 2 writes of 1 KB.

- Reads: 1,000,000 a day, 12 per second, peak about 35.
- Writes: 100,000 a day, 1.2 per second, peak about 4.
- Data: 100 MB a day, 36 GB a year, about 100 GB with indexes and overhead.
- Result: one Postgres and one app server, with room to spare. No cache, queue or shard. Add a second app
  server only if the availability target or deploys without downtime require it.

## Building blocks

| Block | Use when | Costs you | Skip when |
|---|---|---|---|
| Cache | costly reads repeat, age is ok | staleness, stampedes | an index fixes it, or must be current |
| Queue | slow, bursty or retried work | duplicates, dead letters | the caller needs the answer now |
| Stream (log) | many readers or replay | partitions, operations | one consumer: queue or table |
| Search index | ranked search with typos, facets | a lagging second copy | Postgres text search is enough |
| Blob store | files, images, video, exports | access rules, orphans | small values that fit in the row |
| CDN | public content, distant users | purging, private leaks | internal or per-user content |
| Load balancer | two or more app instances | state must move out | one instance, or platform does it |
| Sharded counter | one counter row is contended | summed reads, lag | under a few hundred writes a second |
| Id generator | ids made outside the database | bigger keys, clock skew | a sequence works; else UUIDv7 |
| Scheduler | work runs by time | double and missed runs | platform cron covers it |
| Service split | own scale, releases or owner | network faults, tracing | one team, one deploy: use modules |

- Files go straight from the browser to the blob store with a short-lived signed URL; the database keeps the key. The
  link allows one action on one object to whoever holds it: the server picks a new key and checks size and type after.
- Large files go up in parts that can be resumed (S3: 5 MiB or more each except the last, at most 10,000). Unfinished
  parts are billed until something deletes them, so set the storage rule for that together with the upload.
- **Which kind of queue?** One worker per job: a queue, and a table claimed with `FOR UPDATE SKIP LOCKED` is a good
  first one, because the job commits with the data. A copy for everyone listening right now: pub-sub. Several readers at
  their own pace, or reading again: a stream. Many steps over days, with waits and undo: a workflow engine.
- Load balancer: round robin for equal requests, least connections when their cost differs or they stay open.
- Feed: a job copies each post's id into its followers' lists, so reading is one lookup. Accounts with a huge following
  are merged in when someone reads. A lost list is rebuilt from the posts.
- Split a service along data ownership. If one write needs both sides in a transaction, do not split there. Put a router
  in front of the old program and move one ability at a time, each step reversible.
- Parts that deploy together, share tables or call each other in a chain for one click are a bad split: join them again.

## Caches

First ask whether an index or a stored result fixes it. The default is **cache-aside**: read the cache, on a miss read
the database and store the answer with an expiry. A write goes to the database and then deletes the key.

- Write both at once if new records are read straight away. Write the cache first only where loss is fine, never money.
- A slow reader can put an old value back after the delete. The expiry ends it, or a version number that refuses it.
- Give every expiry a random part, or all that was loaded together runs out together. One caller refills a busy key
  while the others get the old copy. A key too busy for one node is also kept in each process for a few seconds.
- A true "not found" is remembered briefly and deleted on create.
- Size: the busiest fifth of a day's reads fits in memory. Under 50% hits a cache may cost more than it saves.
- **The database must survive an empty cache.** Try that restart under test load before it happens by itself.

## What breaks first

| Peak load | Usually breaks | Next step |
|---|---|---|
| up to 100/s | slow queries, the one machine dying | indexes, tested restores, health check |
| 1,000/s | database connections, app server CPU | pooler, database on its own host, 2+ app instances |
| 10,000/s | primary read load, repeated work | bigger database, read replicas, cache, CDN |
| 100,000/s | primary write load, hot keys | queue writes, batch, partition, move the hot path out |
| beyond | one primary, one region | shard by the key most queries use, then regions |

- Name the saturated resource first (CPU, database, network, connections), then the reason: more people, more work each,
  fewer cache hits, one busy key, a neighbour's retries. More app servers before a full database make it worse.
- Make the data bigger too: check the largest table, index size against memory, and backup and restore time.
- Scale up before out, then give features their own databases. Shard and add regions last:
  both are very hard to undo.

## Diagram

Use a text diagram (Mermaid or ASCII) that lives in the repo.

```mermaid
flowchart LR
  user[Browser] -->|1 HTTPS| api[API]
  api -->|2 SQL| db[(Postgres: source of truth)]
  api -.->|3 job| q[[Queue]]
  q -.-> worker[Worker] -.->|4 HTTPS| mail[Email provider]
```

- Solid arrow: the caller waits. Dashed: it does not. Label each with the protocol and number the main path.
- Show outside systems and which store owns each record. Stay under about 12 boxes; draw a part separately.
- Draw today and one step ahead, never the far end state. Draw apart what still works when the riskiest part is down.
- Render it and look: it parses, no label covers another, every line can be followed and agrees with the text.

## Presenting it

Lead with the recommendation, then: requirements and assumptions, numbers, diagram, data and API, choices,
failures, weakest point. Put the choices in a table. "Change when" is a number or a signal you can watch.

| Choice | Solves | Worsens | Change when |
|---|---|---|---|
| Postgres as queue | job saved with data | polling load | claims turn slow |

State what you assumed and what you did not check. Ask the user where a wrong guess would change the shape. An objection
is a hint: say what it changes in the design, or why it changes nothing.

**Interview practice:** the person leads. You ask, hint once, show your own solution last and name their weakest area.
