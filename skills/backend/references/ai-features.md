# AI features and agents in your app

Chat, search over documents, summaries, sorting, extraction, agents with tools. Paid calls in general are in
`integrations.md`, attacks through text in the `security` skill, wording of prompts in the `build` skill,
`references/prompts.md`.

## First

- **Do you need a model?** Dates, sums, fixed formats, known categories and exact search are code. Give the model
  only the part that needs judgement. Often plain code handles nearly all items and the model sees the doubtful few.
- **Write 10 to 20 real examples with the right answer before you build**, some of them hard and some where "not in
  the text" is right. Without them you cannot tell whether a change helped.
- Look up model names, options and prices in the provider's current documentation or its list of models. Memory is out of date.
- The key stays on your server. The browser calls your route, which checks the person and their limit.

## One call, done well

1. Check who asks and **reserve** their quota in the same step that accepts the request. Counting afterwards lets
   ten parallel requests through.
2. Fixed text first (rules, examples, tools), changing text last, so that the provider can cache the front part. One
   changed character early on, such as today's date, loses the cache. See in the usage numbers whether it works.
3. Ask for a fixed shape (a schema) and check it in code. If it does not fit: one retry with the error, then a clear failure.
4. Limit the output length, the time and the number of tries. Retry only network errors, rate limits and server errors.
5. Stream when somebody is waiting. Handle "stopped in the middle" and "refused" as cases of their own.
6. Save the result before anything else can fail. Log model, tokens, cost, time and outcome, never the private text.
7. Show the user that it is a machine's answer, where it came from, and a way to correct it. Say "not found in your
   documents" when that is so.

The fallback is a decision, not a surprise: no hidden second model that repairs answers. If one is used, log it and show it.

## Answers from your own documents (search plus model)

1. Start with the search you have: keywords and filters in the database. Add meaning search (embeddings, such as
   `pgvector`) when people use other words than the text does. Both together beat either one.
2. Cut documents at natural borders (headings, paragraphs), keep title and source with each piece, and store the version.
3. **Filter by what this person may see before the search**, in the query itself, not in the prompt afterwards.
4. Give the model the best few pieces, not everything. Ask it to answer only from them and to name the source. Check
   in code that the named sources were in the input.
5. Changed and deleted documents must leave the index too.
6. Test the two halves apart: did the search find the right piece? Did the answer use it? Most bad answers are a bad search.

## Agents

An agent is a model that picks tools in a loop. Use one only when the steps cannot be known beforehand. A fixed
series of calls in code is cheaper, faster and easier to test.

Four questions first: does the task come often? Can a program check the result? Is it worth the cost? Can the agent
see what its action did? One "no" means: do it by hand, or in fixed steps.

**The loop**
- The end is a yes or no that a program can answer. "Make it better" never ends. Beside the goal stands what must
  not happen: "tests pass, no test removed or weakened".
- Hard limits in code: steps, money, time, tries. Then it stops and tells a person. A switch to stop it at once.
- What judges is not what built: a test, a comparison with a known total, a second agent with fresh eyes.
- Settle open questions before it runs alone at night. Roll out in three steps: once by hand, then watched, then on a schedule.

**The tools**
- Few, without overlap, with narrow typed inputs. Reading is open; writing, sending, deleting and paying each get
  their own small tool with a check.
- Every answer says: status, what happened in one line, ids, what to do next. An error says the likely cause and
  whether trying again is safe.
- Return short text, never secrets. Large data gets a reference.
- **The rule is in the code, not in the prompt.** "Always search first" is a wish until the program refuses an
  answer without a search.
- Models say they did things they did not do. Keep your own record of real calls and check against it.
- A change that matters takes two calls: the first returns a preview, the second confirms exactly that preview. A
  changed preview needs a new yes. The yes comes from a person, bound to receiver, content, cost and a time limit.
- Several agents or systems reacting to events ignore the events they caused themselves, or they run and bill for ever.

**Memory:** what the user corrected counts for more than what the agent said earlier. Store facts with source and
date, not whole conversations. A saved note is a hint to check, not a permission.

**In a shared channel** a bot speaks only when addressed. If it cannot tell who is reading, it treats the reader as
a stranger: no paths, no internal notes, no raw errors, on every way out, including the error message.

## Does it work?

- Run your examples on every change of prompt, model or tool. Models vary, so run each at least three times; what
  must never fail has to pass every time.
- Grade with code first (exact value, schema, test). A model as judge only for open text, after you compared it with
  your own marks.
- Look at cost and time **per finished task**, not per call.
- Read twenty real conversations a week. That finds more than any score.
- "Works in the playground but not in the app": compare the raw request and the raw answer. The fault is usually in
  what your code adds, cuts or repeats.

## MCP servers

- For tools that several AI programs should use. `stdio` on the same machine, streamable HTTP for a remote one. Keep
  the tool's logic apart from the transport.
- Names with a prefix, a schema for every input, a description that says when to use it, what it costs and what it cannot do.
- Pin the SDK version and check its current documentation; names change.
- Test with a real client, with a wrong input, and with a page that tries to give orders.

## Code that a model or a visitor wrote

It never runs on your server. Use a throwaway sandbox without your keys, with a time limit and a short list of
allowed addresses, and delete it afterwards.
