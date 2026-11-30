# AGENTS.md — HUSH · Penpot ↔ code sync demo

This branch (`demo`) exists only to run the **Penpot ↔ code sync demo**. Any agent (Claude Code, Codex,
Cursor, Copilot…) connected to this repository **and** to the Penpot MCP follows these rules.
The presenter's script is `demo/README.md`; the prompts they paste are in `demo/prompts/`.

## 1. What is where

| Thing | Where |
|---|---|
| App | React 18 + Vite, `src/` |
| Components | `src/components/<group>/<Name>.tsx` + the group's CSS (`actions.css`, `reading.css`…) |
| Storybook | `npm run storybook` → http://localhost:6006. Stories in `src/stories/NN-<group>/` mirror Penpot UI Kit pages `NN · <group>` |
| Sync page | Storybook → **Penpot sync** (`src/stories/PenpotSync.stories.tsx`) |
| Penpot snapshot | `src/stories/penpot-components.json` (written by `scripts/penpot-export-components.js`) |
| Sync rules | `src/stories/sync.ts` — `PENPOT_ONLY`, `VARIANT_NOTES`, `CODE_VARIANTS`, `MISSING_VARIANTS` |
| Tokens | Penpot Foundations → `scripts/penpot-export-tokens.js` → `src/styles/tokens/source/penpot-tokens.json` → `npm run tokens` → `src/styles/tokens/tokens.css` |
| Demo reference data | `demo/reference/` |

A story is linked to Penpot with `parameters: penpot("ComponentName")` (from `src/stories/helpers.tsx`).
A story that exists only in code carries `parameters: { codeOnly: "<Name> — <what it does>. Not in Penpot yet." }`.

## 2. Penpot

- Instance: `https://design.penpot.dev` · team **[DEMO] Hush app** (`ecadbb64-d837-81ce-8008-f47028d0c1d7`)
- Project **HUSH — Digital Reading Experience**
  - `HUSH / Design Foundations` — `ecadbb64-d837-81ce-8008-f4737be1de06` (tokens, themes; token source for the others)
  - `HUSH / UI Kit & Components` — `ecadbb64-d837-81ce-8008-f4737c02889d` (the component library the code mirrors)
  - Desktop Experience `c01ad1b1-69f9-810a-8008-f4737c23d5b8` and Mobile Experience `ecadbb64-d837-81ce-8008-f4737c41ca09`: **not part of the demo, never write to them**
- MCP: use the Penpot MCP server pointing at `design.penpot.dev` (in this team's Claude Code setup it is `PenpotRemotePRE`). If several Penpot servers are configured, use that one only.
- The Penpot MCP plugin must be connected in a browser tab. Open files by id with `penpotMgmt.openFile(id)`; after opening, re-acquire every page/shape object.

### How to work in Penpot
1. Call `high_level_overview` once per session before anything else. Check unknown API members with `penpot_api_info`.
2. Read before you write (`penpotUtils.shapeStructure`, token sets). Then work in **small `execute_code` calls**, one logical step each. Large calls make the tab lose its plugin heartbeat. If that happens, ask the presenter to reload the tab and reconnect the plugin, then re-read state before retrying.
3. Tokens first: bind fills, strokes, radii, spacing and type to existing tokens. Never hardcode a value a token covers. Reuse library components (`Button`, `IconButton`, `Icon / *`, `ContentTypeBadge`, `AuthorMetadata`…) as instances; don't redraw them.
4. After every visible change, check it with `export_shape` and look at the image.
5. Known traps: never loop on `grid.columns.length` (it updates asynchronously and the loop freezes the tab). Resizing an Icon instance doesn't scale its glyph. Raw stroke-width overrides on nested icons revert, so bind `border.width.*` tokens instead. Removing a child inside a main component only hides it; to drop a component, call `component.remove()`.
6. Don't save, restore or delete Penpot **versions** unless you are running the reset (`demo/prompts/99-reset.md`).

### UI Kit page conventions (for new components)
Each page has a top board (e.g. `Reading Components`) with a column flex layout. A component lives in its own section board:
```
section · <Name>              (flex column, gap 24)
├── section-head               (flex column, gap 4)
│   ├── section-title          text = <Name>   (same text styles as sibling sections)
│   └── section-note           one line: what it is · variants · which library parts it's built from
└── <Name>-holder              (flex row, gap 16) → the variant container / main component
```
Variant property names and values use Penpot casing (`State: Default · Copied · Error`, `Size: Small · Medium`), matching the story names in Storybook.

## 3. Playbooks

Each demo prompt maps to one playbook. Do only what the prompt asks. Don't "fix" other differences you notice: mention them in your summary instead.

### P1 · Sync check (refresh the Penpot sync page)
1. Open the UI Kit file and run `scripts/penpot-export-components.js` through `execute_code` (read-only). Return the result as a JSON string to keep it compact.
2. Write it to `src/stories/penpot-components.json` with 2-space indentation, **keeping `baseUrl` and `teamId` from the current file** (the plugin can't see them).
3. Keep `sync.ts` honest. A component newly built in both places gets no entry. A new variant difference goes in `VARIANT_NOTES` / `CODE_VARIANTS` / `MISSING_VARIANTS`. Don't add a component to `PENPOT_ONLY` just to make a test pass.
4. Run `npx vitest run tests/storybook-sync.test.ts`. A failure there is a finding to report, not something to hide.
5. Storybook reloads by itself. Report three lists: **only in Penpot**, **only in code** (stories with `codeOnly`), and **in both but different** (variants, plus structural drift you checked). End with the totals shown at the top of the sync page.

### P2 · Penpot → code (a component changed in Penpot)
1. Read the named component's **main** in the UI Kit (`shapeStructure` + `hidden` flags + bound tokens). Compare it with the React component, its CSS and its stories.
2. Change the code to match **only** that difference. Remove props, handlers and CSS that become dead. Update the screens that use the component (e.g. `src/pages/ReaderPage.tsx`), its stories and its tests.
3. Run `npm run typecheck` and `npx vitest run`. Tell the presenter which Storybook story shows the change.

### P3 · New appearance theme in Penpot (High Contrast)
Use `demo/reference/high-contrast-theme.json` **exactly**: it was designed and contrast-checked (text ≥ 7:1, AAA) before the demo.
1. Foundations file: add `palette.black` to `core/palette`. Create the set `appearance/high-contrast` with the 59 tokens. Create the theme `Appearance / High Contrast` with the listed sets. Work in batches of ~20 tokens per call.
2. Page `06 · Themes`: duplicate the `Appearance / Night` preview card into `appearance-previews` as `Appearance / High Contrast`. Make it render the High Contrast values (rebind the fills it uses to the matching palette tokens). Set the badge text and caption from the reference, and update the page `lede` text. Compare it with `demo/reference/high-contrast-preview.png`.
3. UI Kit file, page `02 · Navigation`: add the `Theme = High Contrast` variants (`Selected = True / False`) to `ThemeOption`, cloned from the Night pair, with the swatch showing black / white. Then add a 4th option to `ThemeSwitcher`.
4. Don't touch the Paper, Night or Sepia sets.

### P4 · Theme from Penpot → code
1. With any file whose token source is Foundations open, run `scripts/penpot-export-tokens.js` and save the result to `src/styles/tokens/source/penpot-tokens.json`. Then run `npm run tokens`. It emits `:root[data-theme="high-contrast"]`.
2. Wire the new value everywhere a theme is listed:
   - `Theme` in `src/data/types.ts`
   - `ThemeSwitcher.tsx` options
   - `NEXT_THEME` in `AppHeader.tsx`
   - the `.theme-option__swatch--high-contrast` rule in `navigation.css`
   - the theme toolbar `items` in `.storybook/preview.tsx`
   - the ThemeSwitcher / ThemeOption stories
   - a `tests/tokens.test.ts` expectation
3. Run the typecheck and tests. Tell the presenter to pick **high-contrast** in the Storybook toolbar.

### P5 · Code → Penpot (a component that only exists in code)
1. Read the component, its CSS and its stories: they define the anatomy, variants, tokens and copy. Map each CSS custom property to its Penpot token (`--color-action-primary` → `color.action.primary`).
2. In the UI Kit, add a `section · <Name>` (see conventions) on the page that matches the story folder: `01-buttons-actions` → `01 · Buttons & Actions`, `05-reading` → `05 · Reading Components`. Build the main component from existing library instances, bound to tokens, with flex layout. Then create the variant set with `penpotUtils.createVariantContainer` using the story's variant axes.
   - CopyCitationButton → based on `Button` (Secondary / Ghost, Small / Medium) with `Icon / quote` · `check` · `close`; `State: Default · Copied · Error` (Copied = feedback success-subtle bg + success text, Error = error-subtle + error).
   - QuoteHighlightCard → `Icon / quote` + `ContentTypeBadge`, honey rule + passage in the reading face, optional note panel (`Icon / note`), divider, `AuthorMetadata` + `IconButton` share · more. `Type: Default · With note`. Width 360.
3. Export the result and compare it with the story.
4. In code: replace the stories' `codeOnly` with `penpot("<Name>")` and update the component's comment (it is no longer code-only). Then run **P1** so the sync page shows it in both.

## 4. Guardrails
- Work only on the `demo` branch. **Don't commit, push or create branches during a demo run.** The reset relies on a clean `git reset` to the `demo-baseline` tag.
- Touch only the components a prompt names. In particular, don't implement `ReadingTimeBadge` in code: it is the demo's "only in Penpot" example.
- Never write to the Desktop or Mobile Penpot files, and never write to Penpot through any other Penpot MCP server.
- Before you finish each step, say in two or three lines what changed in Penpot and what changed in code, and where the presenter can see it.
