Reset the demo to its baseline (AGENTS.md: this is the only time you may restore Penpot versions):
1. Code: run `demo/reset-code.sh` and show me its output.
2. Penpot: open `HUSH / UI Kit & Components`, find the version labelled `demo-baseline` with `penpot.currentFile.findVersions()` and `restore()` it. Restoring reloads the workspace: call `restore()` from a short `setTimeout`, then check the file in the next call, and if the plugin disconnected, stop and ask me to reconnect it. Then do the same for `HUSH / Design Foundations`.
3. Run the checks in demo/prompts/00-preflight.md and report the checklist.
