# Security

Kvasir brings four scripts: `watch.js` after each edit in Claude Code (switch it off with `KVASIR_WATCH=off`), `snapshots.py` for
videos, `check-page.js`, which runs inside a page that is being checked, and `check-colors.js`, which compares the colours you give it.
None of them uses the network. For speech in a video
the agent also downloads and runs Clipy, a tool by others, and a speech model. Everything else is text that an agent reads.

**Found a hole?** Please do not open a public issue. Use "Report a vulnerability" on the Security tab of this repository. Useful
in a report: what you did, what happened, and which version. Text in a skill that could make an agent do something harmful counts too.

Only the newest version gets fixes.
