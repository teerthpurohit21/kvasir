# Git, checks and automatic deploys

## Git for most projects

- `main` always works and could go live at any time. Work on short branches, a few days at most, and merge through a
  pull request, also when you are alone: that is where the checks run.
- `.gitignore` before the first commit: dependencies, build output, `.env*` (followed by `!.env.example`), key
  files, local databases.
- One commit, one idea. Follow the message style the project has (`git log --oneline -20`).

**Undo, without losing work**

| Situation | Do |
|---|---|
| Last commit was wrong, not pushed | `git reset --soft HEAD~1`: the changes stay |
| It is already pushed | `git revert <commit>`: a new commit that undoes it. For a merge: `git revert -m 1 <commit>` |
| One file back to the last commit | `git restore -SW <file>`: all your changes in it are lost, staged ones too |
| "I lost a commit" | `git reflog`, then `git branch rescue <hash>` |
| Your own branch after a rebase | `git push --force-with-lease`, never on a branch that others use |

`git reset --hard`, `git clean -f` and `git checkout .` destroy work that was never committed. Look at `git status`
first, and ask when the changes are not yours.

## Checks on every pull request

Install from the lock file, format check, lint, types, tests, build. All of it, on a clean machine.

```yaml
name: check
on:
  pull_request:
  push: { branches: [main] }
permissions: { contents: read }
concurrency: { group: "${{ github.workflow }}-${{ github.ref }}", cancel-in-progress: true }
jobs:
  check:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@v5          # for actions by others: pin the full commit hash
      - uses: actions/setup-node@v5
        with: { node-version-file: .nvmrc, cache: npm }
      - run: npm ci
      - run: npm run check
      - run: npm test
      - run: npm run build
```

- The example needs a `.nvmrc` and real `check`, `test` and `build` scripts in `package.json`. Leave out what the
  project does not have.
- Pin the language version in a file (`.nvmrc`, `.python-version`, `engines`). Hosts change their default.
- Make the check required for merging into `main` (on GitHub, private repositories need a paid plan for that).
- Red? Read the log of the failing step (`gh run view <id> --log-failed`) before you start it again. Passing on the
  second try is a flaky test, and that is a bug.
- Database changes: let CI fail when the models changed and no migration was written.

## Automatic deploys

- Simplest: let the host build each push. A pull request gets a preview address, `main` goes live. CI only has to be
  green first.
- Otherwise: check, build, deploy, wait for the final state, then a small test against the live address. The job
  fails when any of these does.
- Release what was tested. On some hosts "promote" builds again with other settings; look up how yours does it.
- After going back, some hosts stop putting new pushes live until you promote one. Check that.
- Commands in CI must not wait for an answer. Name the project and team, and pass tokens as environment variables,
  never as options.
- Secrets reach only the step that needs them, and never code from a fork. Prefer a short-lived sign-in (OIDC) to
  stored cloud keys.
- For products with real users, add a person's yes before production.

## Ways to release

| Way | For |
|---|---|
| Replace, with a tried way back | Small apps. The default |
| Switch in the code (feature flag) | Risky or unfinished parts |
| A few percent of visitors first (canary) | Many users, and you watch the numbers |
| Two full copies, switch between them (blue-green) | You need an instant way back and can pay for both |

## Versions

- Something others install gets `MAJOR.MINOR.PATCH`: breaking, new, fixed. A website does not need it.
- Raise it in one place, build again, tag that commit, release from a green `main`.
- Release notes are for users: what changed for you, what you must do.
