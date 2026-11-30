Demo preflight — don't change anything, only check and report a ✅/❌ checklist:
1. Git is on the `demo` branch, the working tree is clean and HEAD is the `demo-baseline` tag.
2. Storybook answers on http://localhost:6006.
3. The Penpot MCP is connected (follow AGENTS.md §2).
4. Penpot is at the demo baseline: in the UI Kit, ReaderHeader's action buttons are visible and there is no CopyCitationButton or QuoteHighlightCard component; in Foundations there is no High Contrast theme or `appearance/high-contrast` set.
5. `src/stories/penpot-components.json` matches a fresh export of the UI Kit (P1 steps 1–2, but compare instead of writing).
