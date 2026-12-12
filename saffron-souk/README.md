# Saffron Souk

A vibrant dark VS Code color theme drawn from a Moroccan spice market at dusk. It is built on a background of `#1c0d07` and text of `#fff1e0`. Its lead color is saffron orange (`#ffa75b`), and the sidebar, tabs, status bar, list selection and text selection are all derived from that color and the background. The given token colors are used exactly where they reach WCAG AAA on every code surface. Where one fell short inside a selection or find highlight, only its lightness was lifted, at the same hue.

| Role | Color | Hex |
|------|-------|-----|
| Keywords, tags | Saffron orange | `#ffa75b` (given `#ff9a3c`, lifted to reach 7:1) |
| Functions | Paprika coral | `#ffa395` (given `#ff7b6b`, lifted to reach 7:1) |
| Strings | Turmeric yellow | `#ffd54a` |
| Numbers | Rose petal | `#ff9ecf` |
| Types, classes | Mint leaf | `#b6ec6a` |
| Properties, attributes | Zellige turquoise | `#3fe3d1` |
| Parameters | Lavender | `#cbadff` |
| Constants, `true`/`null`, enum members | Indigo dusk | `#9fc0ff` |
| Variables | Lantern cream | `#f9d5b2` |
| Comments | Muted tint | `#d6b4a4` |

The accent `#ffa75b` marks focus rings, links, buttons, the cursor, the active tab and badges. Find matches use `#ffd54a` and word highlights `#3fe3d1`. Errors use `#ffa1a9`, which is a different color from the accent, so a focus ring never reads as an error.

## Accessibility

Every text color meets WCAG AAA (7:1), with no exceptions. That covers every token color and comments on the editor, the current line, widgets, inside selections, and inside find and word highlights (measured after blending the translucent fills). It also covers UI text on the sidebar, status bar, lists, inputs and buttons, and all 15 visible ANSI colors on the terminal. To keep 7:1 inside them, the selection and highlight fills are faint. Solid borders on find and word matches make them easy to spot. Focus rings, input borders and the cursor meet 3:1. Nothing in code is bold or italic; only Markdown italics stay italic.

## Editing

The theme JSON is generated. Change colors in `scripts/build.mjs`, then run:

```bash
npm run build
```

The build refuses to write the theme if any pair drops below its target.

## Trying it

Open this folder in VS Code and press F5. In the window that opens, run **Preferences: Color Theme** and pick Saffron Souk.

To install it permanently:

```bash
npx @vscode/vsce package
```

Then run **Extensions: Install from VSIX…** and pick the `.vsix` file it creates.
