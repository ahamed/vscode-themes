# Aurora Cabin

A vibrant dark VS Code color theme drawn from northern lights over a snowy cabin. It is built on a background of `#0b0820` and text of `#eef2ff`. Its lead color is aurora violet (`#cfa8ff`), and the sidebar, tabs, status bar, list selection and text selection are all derived from that color and the background. The given token colors are used exactly where they reach WCAG AAA on every code surface. Where one fell short inside a selection or find highlight, only its lightness was lifted, at the same hue.

| Role | Color | Hex |
|------|-------|-----|
| Keywords, tags | Aurora violet | `#cfa8ff` (given `#c99bff`, lifted to reach 7:1) |
| Functions | Ice cyan | `#66e6ff` |
| Strings | Aurora green | `#6cffb0` |
| Numbers | Polar pink | `#fff27a` |
| Types, classes | Starlight | `#ff9ae0` |
| Properties, attributes | Hearth ember | `#ffb070` |
| Parameters | Glacier blue | `#a0c0ff` |
| Constants, `true`/`null`, enum members | Cabin red | `#ff9f9d` |
| Variables | Snow | `#d8e0ff` |
| Comments | Muted tint | `#bab6d5` |

The accent `#cfa8ff` marks focus rings, links, buttons, the cursor, the active tab and badges. Find matches use `#fff27a` and word highlights `#66e6ff`. Errors use `#ffa099`, which is a different color from the accent, so a focus ring never reads as an error.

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
