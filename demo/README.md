# Demo · Keeping Penpot and code in sync

A ~20-minute demo of an AI agent connected to **this repo** and to **Penpot** at the same time,
keeping the design decisions in the HUSH Penpot files and the coded components in step, in both
directions. Storybook's **Penpot sync** page is the scoreboard.

Everything lives on the `demo` branch; `main` is untouched. Agent rules are in `/AGENTS.md`
(`CLAUDE.md` imports it, so Claude Code and other agents follow the same rules).

## The story in four acts

| # | Act | Who does what | Prompt |
|---|---|---|---|
| 1 | **Where we stand** | Show Storybook → *Penpot sync*. Optional: ask the agent to sync live. | `01-sync.md` (optional) |
| 2 | **Penpot → code** | You hide ReaderHeader's action buttons in Penpot, by hand, live. The agent brings it to code. | `02-reader-header-to-code.md` |
| 2b | | The agent creates a High Contrast theme in Penpot, then brings it to code. | `03-high-contrast-in-penpot.md`, `04-high-contrast-to-code.md` |
| 3 | **Code → Penpot** | Components that were built straight in code go into the UI Kit. | `05-copy-citation-to-penpot.md`, `06-quote-card-to-penpot.md` |
| 4 | **Sync again** | The sync page updates, and the agent summarises what changed. | `07-final-sync.md` |

Paste each prompt as-is, so the audience reads a short, natural request. The agent follows the matching
playbook in `AGENTS.md`, which keeps runs repeatable.

## Baseline (the state every run starts from)

| | Penpot | Code |
|---|---|---|
| ReaderHeader | action buttons **visible** (type · highlight · bookmark · more) | actions present |
| High Contrast theme | **absent** (Foundations has Paper · Night · Sepia) | absent |
| CopyCitationButton | absent | **code only** (stories marked `codeOnly`) |
| QuoteHighlightCard | absent | **code only** (stories marked `codeOnly`) |
| ReadingTimeBadge | **Penpot only** (designed first, not built) | absent, listed in `PENPOT_ONLY` |

The Penpot sync page at baseline shows **125** Penpot components, **119** in Penpot and code, **6** Penpot only
(StatusBar, Radio, ReadingTimeBadge, ErrorMessage, Skeleton, Tooltip), **0** missing and **7** code-only stories
(CopyCitationButton ×3, QuoteHighlightCard ×2, plus the ButtonLink and TextButton helpers).

How the baseline is stored:
- **Code:** git tag `demo-baseline` on the `demo` branch.
- **Penpot:** a version labelled `demo-baseline` in *HUSH / UI Kit & Components* and in *HUSH / Design Foundations*
  (History panel → Versions). A `pre-demo-backup 2026-11-30` version holds the state from before the demo was set up.
- `demo/reference/high-contrast-theme.json` + `high-contrast-preview.png`: the High Contrast theme, designed and
  contrast-checked beforehand. The agent rebuilds it from this in step 2b, so the result is the same every time.

## Before each run (≈5 min, offstage)

1. `git switch demo` and check you are at the baseline: `git describe --tags` should print `demo-baseline`.
2. `npm install` (first time only), then `npm run storybook` and open http://localhost:6006 → **Penpot sync**.
3. Open https://design.penpot.dev → *HUSH / UI Kit & Components*, page **05 · Reading Components**, and connect the
   Penpot MCP plugin.
4. Start the agent in the repo folder and run the preflight: `/demo-preflight` in Claude Code, or paste
   `prompts/00-preflight.md` in any other agent. Every line should come back ✅.
5. Keep three windows ready: Storybook (sync page), Penpot, and the agent.

## Run sheet

**Act 1 · Where we stand.** On the sync page, point at the totals, the *Penpot only* filter (ReadingTimeBadge) and the
*Code only* list at the bottom (CopyCitationButton, QuoteHighlightCard). To show the agent doing it, paste `01-sync.md`.
At baseline it reports the same numbers.

**Act 2 · Penpot → code.**
1. In Penpot, page 05, open `section · ReaderHeader` → `ReaderHeader` → `bar` → `actions`. Hide `preferences`,
   `highlights`, `bookmark` and `more` with the eye icon in the Layers panel. Keep `time-left`. Explain that the ReadingToolbar
   next to the text already has these actions.
2. Paste `02-reader-header-to-code.md`. **Expected:** `ReaderHeader.tsx` loses its four buttons and their props, and
   `ReaderPage.tsx`, the stories and the tests are updated. Show *05 · Reading Components / ReaderHeader* in Storybook.
3. Paste `03-high-contrast-in-penpot.md` (the longest step, a few minutes). **Expected:** Foundations gets a
   `High Contrast` theme and set, plus a 4th preview card on *06 · Themes*. The UI Kit's ThemeOption gets
   `Theme = High Contrast`. While it runs, show the token set growing in Penpot's Tokens panel.
4. Paste `04-high-contrast-to-code.md`. **Expected:** `tokens.css` gains `[data-theme="high-contrast"]`. Switch the
   Storybook toolbar *Theme* to **high-contrast**.

**Act 3 · Code → Penpot.**
5. Paste `05-copy-citation-to-penpot.md`. **Expected:** a `section · CopyCitationButton` on UI Kit page
   *01 · Buttons & Actions* with `State: Default · Copied · Error`, built on Button and the icons. Its stories switch from
   `codeOnly` to `penpot("CopyCitationButton")`.
6. Paste `06-quote-card-to-penpot.md`. **Expected:** a `section · QuoteHighlightCard` on page *05* with
   `Type: Default · With note`.

**Act 4 · Sync again.** Paste `07-final-sync.md`. **Expected:** **127** Penpot components, **121** in both, **6** Penpot
only (ReadingTimeBadge is still waiting for code), **2** code-only stories (the helpers). ThemeOption now lists
High Contrast. The agent summarises the delta from the start.

If you're short on time, skip 2b (steps 3–4) or step 6. Act 4 still tells the story.

## Reset (after the audience leaves)

`/demo-reset` in Claude Code, or paste `prompts/99-reset.md`. It does three things:
1. **Code:** `demo/reset-code.sh` runs `git reset --hard demo-baseline && git clean -fd` on the `demo` branch.
2. **Penpot:** restores the `demo-baseline` version of the UI Kit and of Foundations. To do it by hand: open the file
   → History panel → Versions → `demo-baseline` → Restore. Restoring reloads the tab, so reconnect the MCP
   plugin afterwards.
3. Runs the preflight again.

## Changing the demo itself

- Change code or docs: commit on `demo`, then move the tag: `git tag -f demo-baseline`.
- Change the Penpot baseline: make the change, delete the old `demo-baseline` version and save a new one, in each
  file you touched.
- Never commit during a run: the reset discards everything after the tag.

## Plan B

If a step stalls (for example the Penpot tab loses the plugin heartbeat), reload the Penpot tab, reconnect the plugin
and tell the agent "continue". The playbooks are written so a step can be re-run. Rehearse once before a client demo.
