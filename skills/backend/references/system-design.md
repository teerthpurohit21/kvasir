# System design

Default: one server and one Postgres, with backups, until a number says otherwise. Every extra part adds a
way to fail, a thing to deploy and a thing to watch.

## The loop

Work it out loud. Later steps often send you back to earlier ones.

1. **Clarify.** One sentence for what it is. Two or three core user actions. An explicit out-of-scope list.
   - Ask only what would change the design: who uses it, how many, how fresh data must be, what may be
     lost, how long it may be down, budget, and rules about the data (personal data, region).
   - No answer: write the assumption down and go on.
   - "We need a queue" is a solution. Ask what problem it is meant to solve.
2. **Estimate.** Peak reads and writes per second, data after a year, bytes out, work in flight.
3. **Design.** The data model and who owns each record, then the API (request, response, key), then boxes.
4. **Trade-offs.** For every part: solves, worsens, change when.
5. **Break it.** For each box and arrow: slow, down, run twice, out of order, ten times the load. Say what
   the user sees. Remove single points of failure only as far as the availability target asks.
6. **Evolve.** Name what breaks first, the signal that shows it, and the one next step. Do not build it yet.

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

- Files go straight from the browser to the blob store with a short-lived signed URL; the database keeps
  the key.
- Cache by default as read-through with an expiry, delete on write, and let one request refill a hot key.
- A table claimed with `FOR UPDATE SKIP LOCKED` is a good first queue: a job commits with the data.
- Split a service along data ownership. If one write needs both sides in a transaction, do not split there.

## What breaks first

| Peak load | Usually breaks | Next step |
|---|---|---|
| up to 100/s | slow queries, the one machine dying | indexes, tested restores, health check |
| 1,000/s | database connections, app server CPU | pooler, database on its own host, 2+ app instances |
| 10,000/s | primary read load, repeated work | bigger database, read replicas, cache, CDN |
| 100,000/s | primary write load, hot keys | queue writes, batch, partition, move the hot path out |
| beyond | one primary, one region | shard by the key most queries use, then regions |

- Name the saturated resource first (CPU, database, network, connections), then act on that one. More app
  servers in front of a saturated database make it worse.
- Make the data bigger too: check the largest table, index size against memory, and backup and restore time.
- A replica lags. Read a user's own fresh write from the primary.
- Scale up before out. Shard and add regions last: both are very hard to undo.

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
- Draw today and one step ahead, never the far end state.

## Presenting it

Lead with the recommendation, then: requirements and assumptions, numbers, diagram, data and API, choices,
failures, weakest point. Put the choices in a table. "Change when" is a number or a signal you can watch.

| Choice | Solves | Worsens | Change when |
|---|---|---|---|
| Postgres as queue | job saved with data | polling load | claims turn slow |

State what you assumed and what you did not check. Ask the user where a wrong guess would change the shape.
