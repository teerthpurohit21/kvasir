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

If a ready-made tool does the job (a form, a shared sheet, a shop system), say so first. Not building is sometimes
the best answer.

## Pick the simplest thing that fits

What the person or project already uses wins. Otherwise:

| They want | Use | Why |
|---|---|---|
| A page with information | Plain HTML and CSS, or Astro when there are many pages | Nothing to maintain, free hosting |
| A tool in the browser, nothing saved for others | Vite, React, TypeScript | One folder, no server |
| Accounts, saved data, several users | Next.js, TypeScript, Supabase (login, database and files) | One project, one language, free to start |
| Mostly forms, tables and an admin screen, or they know Python | Django | Login and admin come with it |
| A phone app | First ask whether a web app on the home screen is enough. If not: Expo (React Native) | One code for both phones |
| A job that runs by itself, or a small script | Python with uv | Little code |
| A program for the terminal | Python or Go | Go gives one file to hand out |
| Something that answers with AI | The app above plus `backend/references/ai-features.md` | The key stays on the server |

- One language, one project, one database. No microservices, no Kubernetes, no second framework.
- Popular and well documented beats new. Look up the current version and the official way to start; do not trust memory.
- Tell them in one sentence what you chose and what it costs. Do not hold a lecture on alternatives.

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
- If they want to learn, let them make the next small change themselves and see it work. If they only want the
  result, do not teach.

## What to leave them with

- A README: what it is, how to start it, how to put a change online, which accounts belong to it and what each costs.
- The list of what is not done and what was not checked.
- The next three steps in order, each small.
