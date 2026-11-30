# Guía de la demo · Penpot ↔ código sincronizados

*[English version](GUIDE.en.md)*

Guía para hacer la demo paso a paso. Cada paso trae **qué haces tú**, el **prompt exacto** que pegas al agente
(en inglés), **qué debe pasar** y una captura del ensayo del 30/11/2026, donde todo funcionó de principio a fin.

- Rama: `demo` (con el tag `demo-baseline`). `main` no se toca.
- Las reglas del agente están en [`/AGENTS.md`](../AGENTS.md); Claude Code las carga vía `CLAUDE.md`. Cada prompt corto
  activa un procedimiento detallado (P1–P5), y eso es lo que hace que el resultado se repita.
- Duración con el agente trabajando: **unos 35 min** la versión completa y **unos 15 min** la versión corta
  (ver [Versión corta](#versión-corta)).

---

## 0 · Preparación (antes de que entre el público, unos 5 min)

1. Terminal en el repo:
   ```bash
   git switch demo
   git describe --tags          # → demo-baseline   (si no, ver «Reset» al final)
   npm install                  # solo la primera vez
   npm run storybook            # http://localhost:6006
   ```
2. Navegador, pestaña 1: Storybook → **Penpot sync**.
3. Navegador, pestaña 2: https://design.penpot.dev → *HUSH / UI Kit & Components* → página **05 · Reading Components**.
   Conecta el plugin del MCP de Penpot.
4. Abre el agente en la carpeta del repo y lanza la comprobación previa: `/demo-preflight` en Claude Code, o pega esto
   en cualquier otro agente:

```text
Demo preflight — don't change anything, only check and report a ✅/❌ checklist:
1. Git is on the `demo` branch, the working tree is clean and HEAD is the `demo-baseline` tag.
2. Storybook answers on http://localhost:6006.
3. The Penpot MCP is connected (follow AGENTS.md §2).
4. Penpot is at the demo baseline: in the UI Kit, ReaderHeader's action buttons are visible and there is no CopyCitationButton or QuoteHighlightCard component; in Foundations there is no High Contrast theme or `appearance/high-contrast` set.
5. `src/stories/penpot-components.json` matches a fresh export of the UI Kit (P1 steps 1–2, but compare instead of writing).
```

**Debe salir:** todo ✅.

---

## Acto 1 · Dónde estamos

### Paso 1 · Enseñar la sincronización actual
**Tú:** en la página *Penpot sync* de Storybook, señala:
- Los totales.
- **Penpot only**: ReadingTimeBadge, diseñado en Penpot y todavía sin código.
- La lista **Code only** al final: CopyCitationButton y QuoteHighlightCard, hechos directamente en código.

![Totales al inicio: 119 · 6 · 0 · 7](guide/img/00-sync-baseline.png)
![Code only al inicio](guide/img/00b-sync-baseline-codeonly.png)
![ReadingTimeBadge, solo en Penpot](guide/img/00c-sync-baseline-penpotonly.png)

*(Opcional, unos 2 min)* Para que lo haga el agente, pega esto:

```text
Sync Penpot with Storybook: refresh the Penpot sync page from the UI Kit, and tell me which components only live in Penpot, which only live in code, and which are in both but differ.
```
**Debe salir:** las mismas cifras: **125** componentes en Penpot, **119** en Penpot y código, **6** solo en Penpot, **0** missing y **7** stories solo en código.

---

## Acto 2 · De Penpot al código

### Paso 2 · Ocultar las acciones del ReaderHeader (unos 3 min)
**Tú, en Penpot (a mano):** en la página 05, en Layers, abre `section · ReaderHeader` → `ReaderHeader` → `bar` → `actions`.
Oculta `preferences`, `highlights`, `bookmark` y `more` con el ojo. Deja `time-left`.
Cuéntalo así: «son las mismas acciones que ya tiene la ReadingToolbar junto al texto».

| Antes | Después |
|---|---|
| ![](guide/img/02a-penpot-readerheader-before.png) | ![](guide/img/02b-penpot-readerheader-hidden.png) |

**Prompt:**
```text
In Penpot I've hidden the action buttons in the ReaderHeader component — they duplicate the ones in the ReadingToolbar next to the article. Bring that change to the code.
```
**Debe pasar:**
- `ReaderHeader.tsx` pierde los 4 botones y sus props.
- `ReaderPage.tsx` y la story se actualizan. La acción «Add to collection» sigue en el ReaderFooter.
- Typecheck y tests en verde.

**Enseña:** Storybook → *05 · Reading Components / ReaderHeader* y *08 · Layout Patterns / Screens / Reader layout*.

![Reader en código, ya sin acciones en el header](guide/img/02d-storybook-reader-layout-after.png)

### Paso 3 · Crear el tema High Contrast en Penpot (unos 6 min)
**Prompt:**
```text
We need a High Contrast appearance for readers with low vision or in harsh light. Create it in Penpot: the tokens and the theme in Foundations, a preview card on the Themes page, and the new option in ThemeOption and ThemeSwitcher in the UI Kit.
```
**Debe pasar:**
- **Foundations:**
  - `palette.black` y el set `appearance/high-contrast` con 59 tokens.
  - El tema *Appearance / High Contrast*.
  - Una 4.ª tarjeta en **06 · Themes**.
- **UI Kit:** ThemeOption gana `Theme = High Contrast` (True/False) y ThemeSwitcher tiene 4 opciones.

**Mientras tanto:** abre el panel de Tokens de Foundations para que se vea crecer el set.

![Tarjetas de tema con High Contrast](guide/img/03a-penpot-themes-high-contrast.png)
![ThemeOption con High Contrast](guide/img/03b-penpot-themeoption-variants.png)
![ThemeSwitcher con 4 opciones](guide/img/03c-penpot-themeswitcher.png)

> Los valores salen de `demo/reference/high-contrast-theme.json`, diseñado y comprobado (AAA) antes de la demo.
> Por eso el resultado es igual en cada pase. Si te preguntan, cuéntalo: el agente aplica una decisión de diseño
> ya tomada, no se inventa colores.

### Paso 4 · Llevar el tema al código (unos 3 min)
**Prompt:**
```text
Now bring the High Contrast theme from Penpot to the code, so I can switch to it in the app and in Storybook.
```
**Debe pasar:**
- Se reexportan los tokens y aparece `:root[data-theme="high-contrast"]` en `tokens.css`.
- El nuevo tema queda conectado en el tipo `Theme`, ThemeSwitcher, AppHeader, el CSS de la muestra de color, la barra de Storybook y un test.

**Enseña:** en la barra de Storybook, *Theme* → **high-contrast**.

| ThemeOption en código | Reader en High Contrast |
|---|---|
| ![](guide/img/04a-storybook-themeoption-hc.png) | ![](guide/img/04b-storybook-reader-hc.png) |

---

## Acto 3 · Del código a Penpot

### Paso 5 · CopyCitationButton a Penpot (unos 8 min)
**Prompt:**
```text
CopyCitationButton was built straight in code and doesn't exist in Penpot. Build it in the Penpot UI Kit as a proper component — same variants and states, our tokens, existing library parts — and link its Storybook stories to it.
```
**Debe pasar:**
- Aparece `section · CopyCitationButton` en la página 01 (debajo de IconButton), con 12 variantes: `Intent × Size × State`.
  Está montado sobre `Button` y los iconos quote · check · close.
- Las stories pasan de `codeOnly` a `penpot("CopyCitationButton")`.
- La sync se actualiza sola.

| Penpot | Storybook |
|---|---|
| ![](guide/img/05a-penpot-copycitationbutton.png) | ![](guide/img/05b-storybook-copycitationbutton.png) |

### Paso 6 · QuoteHighlightCard a Penpot (unos 6 min)
**Prompt:**
```text
Same for QuoteHighlightCard: it only lives in code. Bring it into the Penpot UI Kit with its two types and link its stories to it.
```
**Debe pasar:** aparece `section · QuoteHighlightCard` en la página 05 con `Type: Default · With note`, montado con
Icon / quote, ContentTypeBadge, AuthorMetadata e IconButton.

| Penpot | Storybook (With note) |
|---|---|
| ![](guide/img/06a-penpot-quotehighlightcard.png) | ![](guide/img/06b-storybook-quotecard-withnote.png) |

---

## Acto 4 · Sincronizar de nuevo

### Paso 7 · Sync final (unos 2 min)
**Prompt:**
```text
Sync again and tell me what changed since the start of the demo: what is now in both Penpot and code, and what still only lives in one of them.
```
**Debe salir:**
- **127** componentes en Penpot, **121** en Penpot y código, **6** solo en Penpot y **0** missing.
- **2** stories solo en código: solo quedan los helpers ButtonLink y TextButton.
- ThemeOption ya muestra *High Contrast*.
- ReadingTimeBadge sigue esperando su código. Úsalo como cierre: «el siguiente paso sería pedir que se implemente».

![Totales al final: 121 · 6 · 0 · 2](guide/img/07-sync-final.png)
![ThemeOption con High Contrast en la sync](guide/img/07b-sync-themeoption.png)
![QuoteHighlightCard, ya en Penpot y código](guide/img/07c-sync-quotecard.png)
![Code only al final](guide/img/07d-sync-codeonly.png)

---

## Versión corta
Si vas con prisa, haz los pasos 1 → 2 → 5 → 7 (unos 15 min).
- Se ven los dos sentidos (Penpot → código y código → Penpot) y el marcador.
- Cifras finales: **126 · 120 · 6 · 0 · 4**. QuoteHighlightCard sigue en *Code only*.

## Si algo se atasca
- **La pestaña de Penpot pierde el plugin** (pasa con llamadas grandes): recarga la pestaña, reconecta el plugin y
  dile al agente `continue`. Los procedimientos se pueden repetir sin romper nada.
- **La sync de Storybook no cuadra con los tests:** mira en la terminal de Storybook si aparece
  `Duplicate key "parameters"`. Pasó en el ensayo (ver más abajo) y ya está documentado en AGENTS.md.
- **Plan B, saltar al resultado:** en Penpot, History → Versions → `demo-after-run` (UI Kit y Foundations). En código:
  `git checkout demo-after-run -- .` (rama local con el resultado del ensayo). Haz el reset igualmente al terminar.

## Reset (cuando se va el público)
`/demo-reset` en Claude Code, o pega esto:
```text
Reset the demo to its baseline (AGENTS.md: this is the only time you may restore Penpot versions):
1. Code: run `demo/reset-code.sh` and show me its output.
2. Penpot: open `HUSH / UI Kit & Components`, find the version labelled `demo-baseline` with `penpot.currentFile.findVersions()` and `restore()` it. Restoring reloads the workspace: call `restore()` from a short `setTimeout`, then check the file in the next call, and if the plugin disconnected, stop and ask me to reconnect it. Then do the same for `HUSH / Design Foundations`.
3. Run the checks in demo/prompts/00-preflight.md and report the checklist.
```
- **Código:** `git reset --hard demo-baseline` + `git clean -fd`, solo en la rama `demo`.
- **Penpot:** restaura `demo-baseline` en el UI Kit y en Foundations. En el ensayo el plugin siguió conectado tras
  restaurar; si se desconecta, reconéctalo.
- **A mano:** abre el archivo → History → Versions → `demo-baseline` → Restore.
- Reinicia Storybook si muestra stories antiguas.

---

## Cómo fue el ensayo (30/11/2026)

| Paso | Resultado | Incidencias y qué se cambió |
|---|---|---|
| 0 Preflight | ✅ | — |
| 1 Sync inicial | ✅ 125 · 119 · 6 · 0 · 7 | — |
| 2 ReaderHeader → código | ✅ | — |
| 3 High Contrast en Penpot | ✅ | Un `waitForLayoutUpdate` agotó el tiempo y 3 de 20 tokens no se aplicaron (se repitieron). Desde entonces AGENTS.md prohíbe esa espera y obliga a releer los tokens; la referencia trae la lista de qué capa va con qué token. |
| 4 Tema → código | ✅ | — |
| 5 CopyCitationButton → Penpot | ✅ | La rejilla del contenedor de variantes recolocaba celdas al reordenar. Hay un procedimiento nuevo en AGENTS.md. |
| 6 QuoteHighlightCard → Penpot | ✅ | La cita se cortaba porque la altura automática no se aplicaba; se arregló y quedó anotado. Storybook marcaba «1 missing» porque un comentario JSDoc encima de `meta` duplicaba `parameters` (Vitest no lo detecta). Se cambió el comentario del estado inicial y quedó anotado. |
| 7 Sync final | ✅ 127 · 121 · 6 · 0 · 2 | — |
| Reset | ✅ | Código con `reset-code.sh`. Penpot restaurado en los dos archivos; el plugin no se desconectó. |

El ensayo lo hizo el mismo agente que escribió los procedimientos. Antes de una demo con clientes, conviene una
pasada con otro agente que lea solo los prompts y AGENTS.md.
