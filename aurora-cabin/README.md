# Aurora Cabin

A vibrant dark VS Code color theme drawn from northern lights over a snowy cabin. It starts from five scene colors, `#141C33`, `#8A6BC9`, `#5FD3A0`, `#E8B04F`, `#DCE4EE`, and keeps their hues as saturated as possible. Only their lightness moves, until every one reaches WCAG AAA contrast. The editor background is `#0b1228`.

| Role | Color | Hex |
|------|-------|-----|
| Keywords, tags | Aurora violet (scene `#8A6BC9`) | `#c7b1ff` |
| Functions | Aurora green (scene `#5FD3A0`) | `#46d69c` |
| Strings | Window glow (scene `#E8B04F`) | `#f3b138` |
| Numbers | Aurora pink | `#ffa0cf` |
| Types, classes | Glacier blue | `#8fc0ff` |
| Properties, attributes | Lichen | `#c6ea50` |
| Parameters | Ice cyan | `#28d2ee` |
| Constants, `true`/`null`, enum members | Hearth ember | `#ffa87f` |
| Variables | Snow (scene `#DCE4EE`) | `#dbe4f0` |
| Comments | Muted tint | `#b0bddc` |

The accent `#46d69c` marks focus rings, links, buttons, the cursor, the active tab and badges. Find matches use `#eeae32` and word highlights `#b593ff`. Errors use `#ffa5a6`, which is a different color from the accent, so a focus ring never reads as an error.

## Accessibility

Every text color meets WCAG AAA (7:1), with no exceptions. That covers every token color and comments on the editor, the current line, widgets, inside selections, and inside find and word highlights (measured after blending the translucent fills). It also covers UI text on the sidebar, status bar, lists, inputs and buttons, and all 15 visible ANSI colors on the terminal. To keep 7:1 inside them, the selection and highlight fills are faint. Solid borders on find and word matches make them easy to spot. Focus rings, input borders and the cursor meet 3:1. Nothing in code is bold or italic; only Markdown italics stay italic.

## Editing

The theme JSON is generated. Change colors in `scripts/build.mjs`, then run:

```bash
npm run build
```

The build refuses to write the theme if any pair drops below its target.

## Trying it

Open this folder in VS Code and press F5. In the window that opens, run **Preferences: Color Theme** and pick Aurora Cabin.

To install it permanently:

```bash
npx @vscode/vsce package
```

Then run **Extensions: Install from VSIX…** and pick the `.vsix` file it creates.
