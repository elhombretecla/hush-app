# Demo · Keeping Penpot and code in sync

An AI agent connected to **this repo** and to **Penpot** at the same time keeps the HUSH design decisions in step in
both directions. Storybook's **Penpot sync** page is the scoreboard.

- **Step-by-step guide for the presenter (with the prompts and screenshots): [English](GUIDE.en.md) · [Español](GUIDE.md)**
- Agent rules and playbooks: [`/AGENTS.md`](../AGENTS.md) (`CLAUDE.md` imports it).
- Prompts, one file per step: [`prompts/`](prompts/). Claude Code shortcuts: `/demo-preflight`, `/demo-reset`.
- Reference data (High Contrast theme, already designed and contrast-checked): [`reference/`](reference/).
- Code reset: [`reset-code.sh`](reset-code.sh).

## Acts
1. **Where we stand:** the sync page at baseline (125 · 119 · 6 · 0 · 7).
2. **Penpot → code:** hide ReaderHeader's actions in Penpot by hand, and the agent updates the code. The agent creates
   a High Contrast theme in Penpot, then brings it to code.
3. **Code → Penpot:** CopyCitationButton and QuoteHighlightCard go from code into the UI Kit.
4. **Sync again:** 127 · 121 · 6 · 0 · 2.

## Baseline
| | Penpot | Code |
|---|---|---|
| ReaderHeader | actions visible | actions present |
| High Contrast theme | absent | absent |
| CopyCitationButton, QuoteHighlightCard | absent | code only (`codeOnly` stories) |
| ReadingTimeBadge | Penpot only | absent (listed in `PENPOT_ONLY`) |

Stored as the git tag `demo-baseline` on `demo`, plus a Penpot version `demo-baseline` in *UI Kit & Components* and in
*Design Foundations*.
Two other Penpot versions:
- `pre-demo-backup 2026-11-30`: the state before the demo was set up.
- `demo-after-run`: the end state of the rehearsal. Its code is on the local branch `demo-after-run`.

## Changing the demo itself
- **Code or docs:** commit on `demo`, then move the tag with `git tag -f demo-baseline`.
- **Penpot:** make the change, then replace the `demo-baseline` version in each file you touched.
- **Never commit during a run:** the reset discards everything after the tag.
