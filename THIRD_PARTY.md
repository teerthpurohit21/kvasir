# Credits

The text in this project is written fresh. No sentences were taken over on purpose. These works supplied ideas, facts
and values, and deserve the credit.

## Skills and plugins

| Source | Author | Licence | Used in |
|---|---|---|---|
| [impeccable](https://github.com/pbakaus/impeccable) | Paul Bakaus | Apache-2.0 | frontend |
| [taste-skill](https://github.com/Leonxlnx/taste-skill) | Leonxlnx | MIT | frontend |
| [unslop](https://github.com/heydamir/unslop) | Damir Sokolovsky | CC BY 4.0 | frontend |
| [frontend-design](https://github.com/anthropics/claude-plugins-official/tree/main/plugins/frontend-design) | Anthropic | Apache-2.0 | frontend |
| [skills (better-*)](https://github.com/jakubkrehel/skills) | Jakub Krehel | MIT | frontend |
| [skills](https://github.com/emilkowalski/skills) | Emil Kowalski | MIT | frontend |
| [agent-skills (react-best-practices)](https://github.com/vercel-labs/agent-skills) | Vercel | MIT, stated in the README | frontend |
| [system-design-skills](https://github.com/proyecto26/system-design-skills) | Proyecto 26 | MIT | backend, database |
| [skills](https://github.com/mattpocock/skills) | Matt Pocock | MIT | build, debug, code-review, handoff |
| [superpowers](https://github.com/obra/superpowers) | Jesse Vincent | MIT | build, debug, handoff |
| [ponytail](https://github.com/DietrichGebert/ponytail) | Dietrich Gebert | MIT | build, code-review |
| [open-code-review](https://github.com/alibaba/open-code-review) | Alibaba | Apache-2.0 | code-review |
| [pstack (create-verification-skill)](https://github.com/cursor/plugins/tree/main/pstack) | Lauren Tan | MIT | build |
| [cursor-team-kit (deslop, thermo-nuclear code quality review)](https://github.com/cursor/plugins/tree/main/cursor-team-kit) | Cursor | MIT | code-quality |
| [Varuna](https://github.com/teerthpurohit21/varuna-harness) | The Varuna authors | MIT | yama, shani |
| [ECC](https://github.com/affaan-m/ECC) | Affaan Mustafa | MIT | all skills |
| [vercel-plugin](https://github.com/vercel/vercel-plugin) | Vercel | Apache-2.0 | ship, backend, security |
| [Supabase agent skills](https://github.com/supabase-community/supabase-plugin) | Supabase | MIT | database, security |
| [ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | Next Level Builder | MIT | frontend |
| [flawless-ui-ux](https://github.com/smokeeaasd/flawless-ui-ux) | smokeeaasd | MIT | frontend |
| [rune](https://github.com/anomalyco/rune) | Anomaly | MIT | frontend (values for motion) |
| [obsidian-wiki](https://github.com/Ar9av/obsidian-wiki) | Ar9av | MIT | build, database |
| [obsidian-skills](https://github.com/obsidianmd/obsidian-skills) | Obsidian | MIT | build |
| [book-to-skill](https://github.com/virgiliojr94/book-to-skill) | virgiliojr94 | MIT | build |
| [rea](https://github.com/morluto/rea) | morluto | MIT | debug |
| [dbt-agent-skills](https://github.com/dbt-labs/dbt-agent-skills) | dbt Labs | Apache-2.0 | database |
| [claude-plugin](https://github.com/hostinger/claude-plugin) | Hostinger | MIT, stated in `plugin.json` | ship |
| [creative-claw](https://github.com/CreativeClawCo/creative-claw-marketplace) | Creative Claw Co. | Apache-2.0 | build |
| claude-code-setup, claude-md-management | Anthropic | Apache-2.0 | build |
| Document skills (docx, pdf, pptx, xlsx) | Anthropic | proprietary, ideas only | build, database |
| Render, Notion and OpenAI Codex skills | Render, Notion, OpenAI | partly none found | ship, build |

unslop is used under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Its ideas were changed, shortened and mixed
with others. Where no licence was found, only ideas were used and no text.

## Fonts

The example looks in `skills/frontend/styles/` bring seven open fonts: Anek Latin (and the outline of one word in Anek
Devanagari), Bricolage Grotesque, Hanken Grotesk, Overpass, Figtree, Spline Sans Mono and Anybody, as packed by
[Fontsource](https://fontsource.org). They stay under the SIL Open Font License 1.1. Names and full text:
[`OFL.txt`](skills/frontend/styles/fonts/OFL.txt).

## Tools that are run, not copied

The `video` skill tells the agent to run [video-to-markdown](https://github.com/clipy-recorder/video-to-markdown)
(Clipy, Apache-2.0) or the Clipy command it wraps (MIT and Apache-2.0) for words, and [ffmpeg](https://ffmpeg.org)
(LGPL or GPL, depending on the build) for pictures. None of them is part of this repository.

## Books

*Clean Code* (Robert C. Martin), *Unit Testing: Principles, Practices, and Patterns* (Vladimir Khorikov), *Frontend
Architecture for Design Systems* (Micah Godbolt), *Effective Rust* (David Drysdale), *Computer Systems: A Programmer's
Perspective* (Randal E. Bryant, David R. O'Hallaron), *Effective Python* (Brett Slatkin), *The C Programming Language*
(Brian W. Kernighan, Dennis M. Ritchie).

## Documentation

PostgreSQL (lock levels, version facts), Vercel (function and cron limits), Next.js (`proxy`), Supabase (row-level
security), Prisma (`undefined` in filters), NIST SP 800-63B-4 (passwords), Vite, SvelteKit, Render (disks), Spring
(transactions), Expo (SecureStore) and Claude Code (hooks, plugins), read in December 2026.
