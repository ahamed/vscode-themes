# Emerald Hush

A calm, dreamy dark VS Code color theme: emerald light in near-black. Its glow and status bar come from six emerald greens, `#071D16`, `#0E3B2E`, `#174D38`, `#2E7D5B`, `#5EBE97` and `#D6F7E8`, and the code is set in emerald plus a few soft jewel tones. Each code role has its own hue, so neighbouring tokens such as `export function` never blur together.

A theme can't paint a gradient, so the background is a set of near-black greens stepped across the window instead. The title bar and activity bar are the deepest (`#030A08`). The sidebar, panel and tab strip sit one step lighter (`#050F0C`), the editor lighter again (`#07140F`), and hovers, suggestions and other widgets float on `#0B1E17`. Two touches set it apart:

- **Mint glow.** The bright mint `#5EBE97` appears only on the cursor, the focus ring, the active tab and activity markers, badges and buttons, like a thin light strip in the dark.
- **Pale status bar.** The status bar is the palest green `#D6F7E8` with near-black text.

| Role | Color | Hex |
|------|-------|-----|
| Text, variables | Pale mist | `#bcd1c7` |
| Control keywords (`import`, `export`, `if`, `return`), tags | Emerald mint | `#5fd3a0` |
| Declarations (`function`, `const`, `class`, `interface`, `new`, `this`) | Aqua | `#4fc8e3` |
| Functions | Lime | `#b4e37c` |
| Types, classes, primitive types | Periwinkle | `#a3b1f7` |
| Strings | Orchid lilac | `#dcaee8` |
| Numbers, constants, `true`/`null` | Gold | `#f0d46e` |
| Parameters | Apricot | `#f2bc9e` |
| Properties, attributes | Seafoam | `#7fd8c4` |
| Comments | Muted moss | `#7f9c91` |

Find matches use gold `#f0d46e` and word highlights aqua `#4fc8e3`. Errors use coral `#f59a8a` and warnings amber `#f2b56b`. Neither is green, so a focus ring never reads as an error.

## Accessibility

The targets sit between WCAG AA and AAA, by design:

- **Code colors: 5.5:1 or more.** Every token color meets this on the editor, the current line, widgets, inside selections, and inside find and word highlights (measured after blending the translucent fills).
- **Comments and UI text: 4.5:1 or more (AA).** This covers comments on every code surface, plus text on the sidebar, status bar, lists, inputs and buttons, and all 15 visible ANSI colors on the terminal.
- **Boundaries: 3:1 or more.** Focus rings, input borders and the cursor meet this.

The main text is held near 11.7:1 rather than full brightness, which is easier on the eyes on a dark background. Nothing in code is bold or italic; only Markdown italics stay italic.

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
