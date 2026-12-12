# Koi Maple

A vibrant dark VS Code color theme drawn from a Japanese koi pond in autumn. It is built on a background of `#0e1033` and text of `#fdf4ea`. Its lead color is koi orange (`#ffaa73`), and the sidebar, tabs, status bar, list selection and text selection are all derived from that color and the background. The given token colors are used exactly where they reach WCAG AAA on every code surface. Where one fell short inside a selection or find highlight, only its lightness was lifted, at the same hue.

| Role | Color | Hex |
|------|-------|-----|
| Keywords, tags | Koi orange | `#ffaa73` (given `#ff9750`, lifted to reach 7:1) |
| Functions | Maple red | `#ffa5ac` (given `#ff7a8a`, lifted to reach 7:1) |
| Strings | Ginkgo gold | `#ffd98a` |
| Numbers | Peach koi | `#ffc2a8` |
| Types, classes | Moss | `#9fe7a0` |
| Properties, attributes | Pond blue | `#8ac8ff` |
| Parameters | Wisteria | `#d3aeff` |
| Constants, `true`/`null`, enum members | Jade water | `#3fe3d1` |
| Variables | Rice paper | `#ffe8d0` |
| Comments | Muted tint | `#babbdb` |

The accent `#ffaa73` marks focus rings, links, buttons, the cursor, the active tab and badges. Find matches use `#ffd98a` and word highlights `#8ac8ff`. Errors use `#ffa5ab`, which is a different color from the accent, so a focus ring never reads as an error.

## Accessibility

Every text color meets WCAG AAA (7:1), with no exceptions. That covers every token color and comments on the editor, the current line, widgets, inside selections, and inside find and word highlights (measured after blending the translucent fills). It also covers UI text on the sidebar, status bar, lists, inputs and buttons, and all 15 visible ANSI colors on the terminal. To keep 7:1 inside them, the selection and highlight fills are faint. Solid borders on find and word matches make them easy to spot. Focus rings, input borders and the cursor meet 3:1. Nothing in code is bold or italic; only Markdown italics stay italic.

## Editing

The theme JSON is generated. Change colors in `scripts/build.mjs`, then run:

```bash
npm run build
```

The build refuses to write the theme if any pair drops below its target.

## Trying it

Open this folder in VS Code and press F5. In the window that opens, run **Preferences: Color Theme** and pick Koi Maple.

To install it permanently:

```bash
npx @vscode/vsce package
```

Then run **Extensions: Install from VSIX…** and pick the `.vsix` file it creates.
