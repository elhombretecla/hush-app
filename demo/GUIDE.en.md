# Demo guide · Keeping Penpot and code in sync

*[Versión en español](GUIDE.md)*

How to run the demo step by step. Each step gives **what you do**, the **exact prompt** to paste into the agent,
**what should happen**, and a screenshot from the 2026-11-30 rehearsal, where every step worked end to end.

- Branch: `demo` (tag `demo-baseline`). `main` is never touched.
- The agent's rules are in [`/AGENTS.md`](../AGENTS.md); Claude Code loads them through `CLAUDE.md`. Each short prompt
  triggers a detailed playbook (P1–P5), which is what makes the result repeatable.
- Running time with the agent working: **about 35 min** for the full version, **about 15 min** for the short one
  (see [Short version](#short-version)).

---

## 0 · Setup (before the audience arrives, about 5 min)

1. Terminal, in the repo:
   ```bash
   git switch demo
   git describe --tags          # → demo-baseline   (if not, see "Reset" at the end)
   npm install                  # first time only
   npm run storybook            # http://localhost:6006
   ```
2. Browser, tab 1: Storybook → **Penpot sync**.
3. Browser, tab 2: https://design.penpot.dev → *HUSH / UI Kit & Components* → page **05 · Reading Components**.
   Connect the Penpot MCP plugin.
4. Start the agent in the repo folder and run the preflight: `/demo-preflight` in Claude Code, or paste this into any
   other agent:

```text
Demo preflight — don't change anything, only check and report a ✅/❌ checklist:
1. Git is on the `demo` branch, the working tree is clean and HEAD is the `demo-baseline` tag.
2. Storybook answers on http://localhost:6006.
3. The Penpot MCP is connected (follow AGENTS.md §2).
4. Penpot is at the demo baseline: in the UI Kit, ReaderHeader's action buttons are visible and there is no CopyCitationButton or QuoteHighlightCard component; in Foundations there is no High Contrast theme or `appearance/high-contrast` set.
5. `src/stories/penpot-components.json` matches a fresh export of the UI Kit (P1 steps 1–2, but compare instead of writing).
```

**Expected:** every line ✅.

---

## Act 1 · Where we stand

### Step 1 · Show the current sync
**You:** on Storybook's *Penpot sync* page, point at:
- The totals.
- **Penpot only**: ReadingTimeBadge, designed in Penpot and not coded yet.
- The **Code only** list at the bottom: CopyCitationButton and QuoteHighlightCard, built straight in code.

![Totals at the start: 119 · 6 · 0 · 7](guide/img/00-sync-baseline.png)
![Code only at the start](guide/img/00b-sync-baseline-codeonly.png)
![ReadingTimeBadge, Penpot only](guide/img/00c-sync-baseline-penpotonly.png)

*(Optional, about 2 min)* To have the agent do it, paste this:

```text
Sync Penpot with Storybook: refresh the Penpot sync page from the UI Kit, and tell me which components only live in Penpot, which only live in code, and which are in both but differ.
```
**Expected:** the same numbers: **125** Penpot components, **119** in Penpot and code, **6** Penpot only, **0** missing
and **7** code-only stories.

---

## Act 2 · From Penpot to code

### Step 2 · Hide the ReaderHeader actions (about 3 min)
**You, in Penpot (by hand):** on page 05, in Layers, open `section · ReaderHeader` → `ReaderHeader` → `bar` → `actions`.
Hide `preferences`, `highlights`, `bookmark` and `more` with the eye icon. Keep `time-left`.
Explain it like this: "these are the same actions the ReadingToolbar already has next to the text".

| Before | After |
|---|---|
| ![](guide/img/02a-penpot-readerheader-before.png) | ![](guide/img/02b-penpot-readerheader-hidden.png) |

**Prompt:**
```text
In Penpot I've hidden the action buttons in the ReaderHeader component — they duplicate the ones in the ReadingToolbar next to the article. Bring that change to the code.
```
**Expected:**
- `ReaderHeader.tsx` loses the 4 buttons and their props.
- `ReaderPage.tsx` and the story are updated. "Add to collection" stays in the ReaderFooter.
- Typecheck and tests green.

**Show:** Storybook → *05 · Reading Components / ReaderHeader* and *08 · Layout Patterns / Screens / Reader layout*.

![Reader in code, header without actions](guide/img/02d-storybook-reader-layout-after.png)

### Step 3 · Create the High Contrast theme in Penpot (about 6 min)
**Prompt:**
```text
We need a High Contrast appearance for readers with low vision or in harsh light. Create it in Penpot: the tokens and the theme in Foundations, a preview card on the Themes page, and the new option in ThemeOption and ThemeSwitcher in the UI Kit.
```
**Expected:**
- **Foundations:**
  - `palette.black` and the `appearance/high-contrast` set with 59 tokens.
  - The *Appearance / High Contrast* theme.
  - A 4th card on **06 · Themes**.
- **UI Kit:** ThemeOption gains `Theme = High Contrast` (True/False), and ThemeSwitcher has 4 options.

**Meanwhile:** open the Tokens panel in Foundations so the audience sees the set grow.

![Theme cards with High Contrast](guide/img/03a-penpot-themes-high-contrast.png)
![ThemeOption with High Contrast](guide/img/03b-penpot-themeoption-variants.png)
![ThemeSwitcher with 4 options](guide/img/03c-penpot-themeswitcher.png)

> The values come from `demo/reference/high-contrast-theme.json`, designed and contrast-checked (AAA) before the demo.
> That's why the result is the same on every run. If someone asks, say so: the agent applies a design decision that was
> already made; it doesn't invent colours.

### Step 4 · Bring the theme to code (about 3 min)
**Prompt:**
```text
Now bring the High Contrast theme from Penpot to the code, so I can switch to it in the app and in Storybook.
```
**Expected:**
- The tokens are re-exported and `:root[data-theme="high-contrast"]` appears in `tokens.css`.
- The new theme is wired into the `Theme` type, ThemeSwitcher, AppHeader, the swatch CSS, the Storybook toolbar and a test.

**Show:** in the Storybook toolbar, *Theme* → **high-contrast**.

| ThemeOption in code | Reader in High Contrast |
|---|---|
| ![](guide/img/04a-storybook-themeoption-hc.png) | ![](guide/img/04b-storybook-reader-hc.png) |

---

## Act 3 · From code to Penpot

### Step 5 · CopyCitationButton into Penpot (about 8 min)
**Prompt:**
```text
CopyCitationButton was built straight in code and doesn't exist in Penpot. Build it in the Penpot UI Kit as a proper component — same variants and states, our tokens, existing library parts — and link its Storybook stories to it.
```
**Expected:**
- A `section · CopyCitationButton` appears on page 01 (below IconButton) with 12 variants: `Intent × Size × State`.
  It is built on `Button` and the quote · check · close icons.
- The stories switch from `codeOnly` to `penpot("CopyCitationButton")`.
- The sync page updates by itself.

| Penpot | Storybook |
|---|---|
| ![](guide/img/05a-penpot-copycitationbutton.png) | ![](guide/img/05b-storybook-copycitationbutton.png) |

### Step 6 · QuoteHighlightCard into Penpot (about 6 min)
**Prompt:**
```text
Same for QuoteHighlightCard: it only lives in code. Bring it into the Penpot UI Kit with its two types and link its stories to it.
```
**Expected:** a `section · QuoteHighlightCard` appears on page 05 with `Type: Default · With note`, built from
Icon / quote, ContentTypeBadge, AuthorMetadata and IconButton.

| Penpot | Storybook (With note) |
|---|---|
| ![](guide/img/06a-penpot-quotehighlightcard.png) | ![](guide/img/06b-storybook-quotecard-withnote.png) |

---

## Act 4 · Sync again

### Step 7 · Final sync (about 2 min)
**Prompt:**
```text
Sync again and tell me what changed since the start of the demo: what is now in both Penpot and code, and what still only lives in one of them.
```
**Expected:**
- **127** Penpot components, **121** in Penpot and code, **6** Penpot only and **0** missing.
- **2** code-only stories: only the ButtonLink and TextButton helpers are left.
- ThemeOption now shows *High Contrast*.
- ReadingTimeBadge is still waiting for its code. Use it to close: "the next step would be asking for it to be built".

![Totals at the end: 121 · 6 · 0 · 2](guide/img/07-sync-final.png)
![ThemeOption with High Contrast in the sync](guide/img/07b-sync-themeoption.png)
![QuoteHighlightCard, now in Penpot and code](guide/img/07c-sync-quotecard.png)
![Code only at the end](guide/img/07d-sync-codeonly.png)

---

## Short version
If you're short on time, do steps 1 → 2 → 5 → 7 (about 15 min).
- It shows both directions (Penpot → code and code → Penpot) and the scoreboard.
- Final numbers: **126 · 120 · 6 · 0 · 4**. QuoteHighlightCard stays under *Code only*.

## If something stalls
- **The Penpot tab loses the plugin** (happens with large calls): reload the tab, reconnect the plugin and tell the
  agent `continue`. The playbooks can be re-run without breaking anything.
- **The Storybook sync page disagrees with the tests:** check the Storybook terminal for `Duplicate key "parameters"`.
  It happened in the rehearsal (see below) and is now documented in AGENTS.md.
- **Plan B, jump to the result:** in Penpot, History → Versions → `demo-after-run` (UI Kit and Foundations). In code:
  `git checkout demo-after-run -- .` (the branch with the rehearsal's result). Run the reset afterwards anyway.

## Reset (after the audience leaves)
`/demo-reset` in Claude Code, or paste this:
```text
Reset the demo to its baseline (AGENTS.md: this is the only time you may restore Penpot versions):
1. Code: run `demo/reset-code.sh` and show me its output.
2. Penpot: open `HUSH / UI Kit & Components`, find the version labelled `demo-baseline` with `penpot.currentFile.findVersions()` and `restore()` it. Restoring reloads the workspace: call `restore()` from a short `setTimeout`, then check the file in the next call, and if the plugin disconnected, stop and ask me to reconnect it. Then do the same for `HUSH / Design Foundations`.
3. Run the checks in demo/prompts/00-preflight.md and report the checklist.
```
- **Code:** `git reset --hard demo-baseline` + `git clean -fd`, only on the `demo` branch.
- **Penpot:** restores `demo-baseline` in the UI Kit and in Foundations. In the rehearsal the plugin stayed connected
  after restoring; if it disconnects, reconnect it.
- **By hand:** open the file → History → Versions → `demo-baseline` → Restore.
- Restart Storybook if it shows old stories.

---

## How the rehearsal went (2026-11-30)

| Step | Result | Issues and what changed |
|---|---|---|
| 0 Preflight | ✅ | — |
| 1 Initial sync | ✅ 125 · 119 · 6 · 0 · 7 | — |
| 2 ReaderHeader → code | ✅ | — |
| 3 High Contrast in Penpot | ✅ | One `waitForLayoutUpdate` timed out and 3 of 20 tokens weren't applied (re-applied). AGENTS.md now forbids that wait and requires reading the tokens back; the reference lists which layer gets which token. |
| 4 Theme → code | ✅ | — |
| 5 CopyCitationButton → Penpot | ✅ | The variant container's grid shuffled cells when reordering. There's a new procedure in AGENTS.md. |
| 6 QuoteHighlightCard → Penpot | ✅ | The quote was clipped because auto height didn't apply; fixed and noted. Storybook showed "1 missing" because a JSDoc comment above `meta` duplicated `parameters` (Vitest doesn't catch it). The baseline comment was changed and the issue noted. |
| 7 Final sync | ✅ 127 · 121 · 6 · 0 · 2 | — |
| Reset | ✅ | Code with `reset-code.sh`. Penpot restored in both files; the plugin didn't disconnect. |

The rehearsal was run by the same agent that wrote the playbooks. Before a client demo, do a pass with a different
agent that only reads the prompts and AGENTS.md.
