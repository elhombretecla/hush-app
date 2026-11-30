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
5. Known traps (all hit while rehearsing this demo):
   - **Don't call `waitForLayoutUpdate()`** inside a call that changes many shapes: it times out. Every call already waits before returning, so read the result back in the **next** call.
   - **Token bindings can drop silently** when you apply many in one call. After binding, read `shape.tokens` back and re-apply the ones that are missing.
   - **Child order in flex boards:** `board.children` is in visual order, but `setParentIndex(i)` / `insertChild(i)` count from the visual **end** (z-order). For N children, visual position k is `setParentIndex(N - 1 - k)`. Read the order back in the next call.
   - **`flex.verticalSizing = "auto"` set right after creating a board may not stick.** After appending, also set `child.layoutChild.verticalSizing = "auto"` on nested boards and texts, then check heights so content isn't clipped.
   - **Grid in a variant container:** `addGridLayout()` creates one column per child, and moving a child into an occupied cell shifts the others. Add the rows first, move children into empty cells, park the rest in spare empty cells, then move them to their final cells. Remove the empty columns last, from the highest index down. Never loop on `grid.columns.length`: it updates asynchronously and the loop freezes the tab.
   - **`penpotUtils.createVariantContainer`** gives the container a purple 2px stroke. Copy the strokes of a sibling variant container and bind `color.bg.surface` + `radius.lg` so it matches the rest of the kit.
   - **Icons:** resizing an Icon instance doesn't scale its glyph. Swap an icon with `iconInstance.swapComponent(lib.components.find(c => c.path === "Icon" && c.name === "check"))`. Raw stroke-width overrides on nested icons revert, so bind `border.width.*` tokens instead.
   - Removing a child inside a main component only hides it. To drop a component, call `component.remove()`.
   - In the UI Kit, `penpot.library.local.tokens` shows the Foundations tokens (its token source), so you can check themes without switching files.
6. Don't save, restore or delete Penpot **versions** unless you are running the reset (`demo/prompts/99-reset.md`). `FileVersion.restore()` reloads the workspace. Call it from a `setTimeout(() => v.restore(), 300)` so the call can return first, then check state in the next call. If the plugin doesn't come back, ask the presenter to reconnect it.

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
1. Open the UI Kit file and run `scripts/penpot-export-components.js` through `execute_code` (read-only). Return the result as a JSON string to keep it compact (~12 KB).
2. Write it to `src/stories/penpot-components.json` with 2-space indentation, **keeping `baseUrl` and `teamId` from the current file** (the plugin can't see them).
3. Keep `sync.ts` honest. A component newly built in both places gets no entry. A new variant difference goes in `VARIANT_NOTES` / `CODE_VARIANTS` / `MISSING_VARIANTS`. Don't add a component to `PENPOT_ONLY` just to make a test pass.
4. Run `npx vitest run tests/storybook-sync.test.ts`. A failure there is a finding to report, not something to hide.
5. Storybook reloads by itself. If the page shows numbers that disagree with the test, check the Storybook terminal for a `Duplicate key "parameters"` warning (see P5 step 4). Report three lists: **only in Penpot**, **only in code** (stories with `codeOnly`), and **in both but different** (variants, plus structural drift you checked). End with the totals shown at the top of the sync page.

### P2 · Penpot → code (a component changed in Penpot)
1. Read the named component's **main** in the UI Kit (`shapeStructure` + `hidden` flags + bound tokens). Compare it with the React component, its CSS and its stories.
2. Change the code to match **only** that difference. Remove props, handlers and CSS that become dead. Update the screens that use the component (e.g. `src/pages/ReaderPage.tsx`), its stories and its tests.
3. Run `npm run typecheck` and `npx vitest run`. Tell the presenter which Storybook story shows the change.

### P3 · New appearance theme in Penpot (High Contrast)
Use `demo/reference/high-contrast-theme.json` **exactly**: it was designed and contrast-checked (text ≥ 7:1, AAA) before the demo. Rehearsed time: ~6 minutes.
1. Foundations file (open it with `penpotMgmt.openFile`): add `palette.black` to `core/palette`. Create the set `appearance/high-contrast` (`tokens.addSet`) with the 59 tokens in three calls of ~20. Create the theme with `tokens.addTheme({ group: "Appearance", name: "High Contrast" })` and `theme.addSet(set)` for each listed set. Check that every color token's `resolvedValue` is a hex.
2. Page `06 · Themes` (`await penpot.openPage(page)` first): `clone()` the `Appearance / Night` card and `appendChild` it to `appearance-previews`. Rename it and rebind it with `previewCard.bindings` from the reference, in two or three calls, reading `tokens.fill` back. Set the badge text, the caption and the page `lede` from the reference. Export `appearance-previews` and compare it with `demo/reference/high-contrast-preview.png`.
3. UI Kit file, page `02 · Navigation`: follow `themeOption` in the reference. `variantComponent.duplicate()` lands inside the variant container. `setVariantProperty(0, "High Contrast")`, then `appendChild` both mains again so they move to the end (True, then False). Export ThemeOption and ThemeSwitcher.
4. Don't touch the Paper, Night or Sepia sets.

### P4 · Theme from Penpot → code
1. With any file whose token source is Foundations open, run `scripts/penpot-export-tokens.js` and save the result to `src/styles/tokens/source/penpot-tokens.json`. Then run `npm run tokens`. It emits `:root[data-theme="high-contrast"]`. The full export is ~45 KB. If that is too big for your context, export only `core/palette`, `appearance/high-contrast`, `$themes` and `$metadata` with the same code, and merge them into the file. Keep the set order: high-contrast goes right after sepia.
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
   - **CopyCitationButton** (page 01, insert its section after `section · IconButton`; ~8 min):
     1. The main is a board `CopyCitationButton` (flex row, auto size) holding one instance of `Button` Intent=Secondary · Size=Medium · State=Default, named `button`.
     2. On that instance, show `leading-icon`, `swapComponent` it to `Icon / quote` and set the label to "Copy citation". Make it a component with `createComponent`, then `duplicate()` it 11 times.
     3. On each copy, set the inner button with `switchVariant(0, Intent)` / `switchVariant(1, Size)`; overrides survive.
     4. For Copied / Error, swap the icon to `check` / `close` and set the label to "Copied" / "Couldn’t copy". Bind the button fill to `color.feedback.success-subtle` / `error-subtle` and set `strokes = []`. Bind the label fill and the icon path stroke to `color.feedback.success` / `error`.
     5. `createVariantContainer` with `Intent: Secondary · Ghost`, `Size: Medium · Small`, `State: Default · Copied · Error`. Lay the variants out as a 4 × 3 grid: rows Secondary-Medium, Secondary-Small, Ghost-Medium, Ghost-Small; columns Default, Copied, Error. That matches the "State" story.
   - **QuoteHighlightCard** (page 05, put its section between `reader-row-2` and `reader-row-3`; ~6 min):
     1. Card: a 360-wide flex column. Bind `space.20` padding, `space.16` gap, `card.bg` fill, a `card.border` stroke of `border.width.hairline`, and `card.radius`.
     2. `head`: an `Icon / quote` instance (stroke `color.icon.accent`) and `ContentTypeBadge` Type=Article, spaced apart.
     3. `passage`: a 3px rule (`color.accent.honey`, `radius.full`, vertical fill) next to the quote text (`type.body-lg` + `font.family.reading` + `color.reader.text`).
     4. `divider`: a hairline rect in `color.border.subtle`.
     5. `foot`: `AuthorMetadata` and two `IconButton` Ghost instances (`share`, `more`).
     6. Make it a component and `duplicate()` it. On the copy, add a `note` panel after `passage`: `color.bg.muted`, `radius.md`, `space.12` padding, an `Icon / note` instance (stroke `color.icon.secondary`) and `type.body-sm` text in `color.text.secondary`.
     7. `createVariantContainer` with `Type: Default · With note`, as a flex row.
     8. Copy from the story: quote "The internet should have gardens: slow places that reward returning, where nothing is ranked and everything is tended." and note "This is the argument for Sunday mornings: no feed, just the three long reads I actually chose."
3. Export the section and compare it with the story (Storybook `iframe.html?id=<story-id>`).
4. In code: replace the stories' `codeOnly` with `penpot("<Name>")` on `meta` and update the component's comment (it is no longer code-only). **Don't leave a `/** */` comment directly above `const meta`.** Storybook then injects a second `parameters` key and the Penpot mapping silently disappears on the sync page (tests still pass). Use `//` comments.
5. Refresh the snapshot (**P1** steps 1–4) so the sync page shows the component in both, live.

## 4. Guardrails
- Work only on the `demo` branch. **Don't commit, push or create branches during a demo run.** The reset relies on a clean `git reset` to the `demo-baseline` tag.
- Touch only the components a prompt names. In particular, don't implement `ReadingTimeBadge` in code: it is the demo's "only in Penpot" example.
- Never write to the Desktop or Mobile Penpot files, and never write to Penpot through any other Penpot MCP server.
- Before you finish each step, say in two or three lines what changed in Penpot and what changed in code, and where the presenter can see it.
