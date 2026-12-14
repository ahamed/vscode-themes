# Emerald Hush

A vivid dark VS Code color theme: neon jewel tones glowing over midnight emerald. The glow, borders and status bar come from six emerald greens, `#071D16`, `#0E3B2E`, `#174D38`, `#2E7D5B`, `#5EBE97` and `#D6F7E8`. Each code role has its own saturated hue, so neighbouring tokens such as `export function` never blur together.

A theme can't paint a gradient, so the background is a set of dark emerald steps across the window instead. The title bar and activity bar are the deepest (`#010806`). The sidebar, panel and tab strip sit one step lighter (`#020C09`), the editor is near-black with an emerald touch (`#03110C`), and hovers, suggestions and other widgets float on `#081C15`. Two touches set it apart:

- **Emerald glow.** Neon emerald `#1AFFA3` appears on the cursor, the focus ring, the active tab and activity markers, badges and buttons, like the light strips in the dark.
- **Pale status bar.** The status bar is the palest green `#D6F7E8` with near-black text.

| Role | Color | Hex |
|------|-------|-----|
| Text, variables | Pale mist | `#bcd1c7` |
| Control keywords (`import`, `export`, `use`, `if`, `return`), tags | Neon emerald | `#1affa3` |
| Declarations (`function`, `const`, `class`, `public`, `new`, `this`) | Aqua | `#00e5ff` |
| Functions | Yellow | `#ffe226` |
| Types, classes, namespaces, primitive types | Electric blue | `#5ca8ff` |
| Strings | Hot rose | `#ff7aab` |
| Numbers, constants, `true`/`null` | Lime | `#9dff3d` |
| Parameters | Orange | `#ff9a5c` |
| Properties, attributes | Turquoise | `#2bffd5` |
| Comments | Muted moss | `#6fae96` |

Find matches use yellow `#ffe226` and word highlights aqua `#00e5ff`. Errors use red `#ff8080` and warnings amber `#ffb020`. Neither is green, so a focus ring never reads as an error.

## Accessibility

The targets sit between WCAG AA and AAA, by design:

- **Code colors: 5.5:1 or more.** Every token color meets this on the editor, the current line, widgets, inside selections, and inside find and word highlights (measured after blending the translucent fills).
- **Comments and UI text: 4.5:1 or more (AA).** This covers comments on every code surface, plus text on the sidebar, status bar, lists, inputs and buttons, and all 15 visible ANSI colors on the terminal.
- **Boundaries: 3:1 or more.** Focus rings, input borders and the cursor meet this.

The main text is held below full brightness, which is easier on the eyes next to the neon accents. Nothing in code is bold or italic; only Markdown italics stay italic.

## Editing

The theme JSON is generated. Change colors in `scripts/build.mjs`, then run:

```bash
npm run build
```

The build refuses to write the theme if any pair drops below its target.

## Trying it

Open this folder in VS Code and press F5. In the window that opens, run **Preferences: Color Theme** and pick Emerald Hush.

To install it permanently:

```bash
npx @vscode/vsce package
```

Then run **Extensions: Install from VSIX…** and pick the `.vsix` file it creates.
