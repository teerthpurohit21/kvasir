# From an idea to a first working app

For a person who has never built software, or an empty folder. You do the technical part. They decide what it should do.

## Five questions, one at a time

Give each an example answer, and accept "you decide":

1. **Who is it for, and what do they do today without it?** "My sister's salon. She writes bookings in a notebook."
2. **What is the one thing it must do?** "A client picks a free time and it is booked." Everything else waits.
3. **Where will people use it?** On a phone, on a computer, only you or many people?
4. **What must it remember, and is any of it private?** Names, money, health, photos.
5. **What may it cost each month, and what do you already have?** A domain, a logo, a spreadsheet, an account somewhere.

Then say it back in three lines: what it is, the first version, what is left out for now. Get a yes.

**"Don't ask me, just build it"?** Then choose. Put every guess about their business (how long a haircut takes, opening
hours, prices) in the settings file with the word "guess" beside it, and start your report with that list.

If a ready-made tool does the job (a form, a shared sheet, a shop system), say so first. Not building is sometimes
the best answer.

## Pick the simplest thing that fits

What the person or project already uses wins. Otherwise:

| They want | Use | Why |
|---|---|---|
| A page with information | Plain HTML and CSS, or Astro when there are many pages | Nothing to maintain, free hosting |
| A tool in the browser, nothing saved for others | Vite, React, TypeScript | One folder, no server |
| Something that remembers, for one person or a few | Python with FastAPI and SQLite, the page in TypeScript with Vite and React | One program to start, one file of data, runs at home or on a small server |
| Accounts, saved data, many users | The same with Postgres; Supabase for login, database and files | Free to start, nothing to rewrite later |
| Mostly forms, tables and an admin screen | Django | Login and admin come with it |
| A phone app | First ask whether a web app on the home screen is enough. If not: Expo (React Native) | One code for both phones |
| A job that runs by itself, or a small script | Python with uv | Little code |
| A program for the terminal | Python or Go | Go gives one file to hand out |
| Something that answers with AI | The app above plus `backend/references/ai-features.md` | The key stays on the server |

- **House preference: the backend is Python,** the page TypeScript. The owner can read it and set it up, and the libraries for
  data and AI are there. A project that has a backend, or a person who knows another language, beats this.
- One project, one database, one start command. No microservices, no Kubernetes, no second framework.
- What the owner may want to change (limits, wording, models, prompts) goes in settings or data files, not into the code.
- Popular and well documented beats new. Look up the current version and the official way to start; do not trust memory.
- Tell them in one sentence what you chose and what it costs. Do not hold a lecture on alternatives.

## The folders of such an app

One that worked for a small Python app with a web page. Leave out what it does not need yet:

```
server/__main__.py     starts it: settings, database update, one port for page and API
server/config.py       reads .env once, into one typed object
server/routes/         the addresses. Each checks its input, calls one function, answers
server/<things>.py     what the app does: bookings.py, clients.py
server/rules/          sums and decisions on plain values, no database: easy to test
server/rules.toml      limits, words and lists the owner may change
server/migrations/     001_first.sql, 002_...: never edited after they ran
server/ai/tasks/       one file for each AI task, if there are any
web/src/pages/         one file for each page
web/src/parts/  ui/    pieces several pages share, and plain buttons, fields, dialogs
tests/  samples/       tests, and invented data that also fills the demo
data/  .env            the owner's data and keys. In .gitignore from the first minute
```

Four commands in the README: set up, start, demo (sample data, another port, never the real file) and check.

## Build it in this order

Each step ends with something they can see. Show it before you go on.

1. **It runs.** The official starter, a start command, a page with the real name of the thing. Git from the first
   minute, with `.env` in `.gitignore`.
2. **One path, end to end,** with ugly looks: type something in, it is saved, reload, it is still there. Not all
   tables first and not all screens first.
3. **Login and "only my data",** if there are accounts. Try it with two test users (`security` skill).
4. **What goes wrong:** empty, wrong input, no connection, pressed twice.
5. **The look** (`frontend` skill), once the content is real.
6. **A few tests** for what would hurt most, and one `check` command (`code-quality` skill).
7. **Online** (`ship` skill), early. A plain app that is live teaches more than a pretty one on your computer.
8. **Give it to one real person** and watch without helping. Their first confusion is your next task.

Then widen, one slice at a time. New wishes go on a list, not into the step that is running.

## How to talk with a beginner

- One small step with one visible result, just beyond what they can already do.
- Introduce an idea and its name together, with a picture from daily life: "The database is a cupboard that stays
  when the shop closes."
- Before a step that costs money, creates an account or goes public: what it does, what it costs, how to undo it.
  Every step can be skipped.
- Tell them exactly what to click or type and what they should see afterwards. Ask for the text or a picture if they
  see something else.
- They type passwords and keys into the website or their own terminal, never into the chat.
- Explain errors in one sentence of meaning before you fix them.
- If they only want the result, do not teach. If they want to learn, let them make the next small change themselves.
- **"Teach me X", over several chats:** ask what they want it for, and keep a small file with that and with what they
  have shown they can do. Each time: the last thing again, one new idea from a source you name, and one short exercise
  whose answer they can check at once.

## What to leave them with

- A README: what it is, how to start it, how to put a change online, which accounts belong to it and what each costs.
- The list of what is not done and what was not checked.
- The next three steps in order, each small.
