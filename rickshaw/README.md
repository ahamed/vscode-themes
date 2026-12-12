# Rickshaw

A vibrant dark VS Code color theme drawn from Bangladeshi rickshaw art. It is built on a background of `#190a1c` and text of `#ffffff`. Its lead color is hot pink (`#ff9adc`), and the sidebar, tabs, status bar, list selection and text selection are all derived from that color and the background. The given token colors are used exactly where they reach WCAG AAA on every code surface. Where one fell short inside a selection or find highlight, only its lightness was lifted, at the same hue.

| Role | Color | Hex |
|------|-------|-----|
| Keywords, tags | Hot pink | `#ff9adc` (given `#ff6fd2`, lifted to reach 7:1) |
| Functions | Sky blue | `#62d2ff` |
| Strings | Neon lime | `#d4ff4a` |
| Numbers; constants, `true`/`null`, enum members | Tangerine | `#ffa48a` (given `#ff8a6a`, lifted to reach 7:1) |
| Types, classes | Rickshaw yellow | `#ffe54a` |
| Properties, attributes | Violet | `#bdb2ff` |
| Parameters | Mint | `#5fffc0` |
| Variables | Blush white | `#ffe0f0` |
| Comments | Muted tint | `#c9b4cf` |

The accent `#ff9adc` marks focus rings, links, buttons, the cursor, the active tab and badges. Find matches use `#ffe54a` and word highlights `#62d2ff`. Errors use `#ffa399`, which is a different color from the accent, so a focus ring never reads as an error.

## Accessibility

Every text color meets WCAG AAA (7:1), with no exceptions. That covers every token color and comments on the editor, the current line, widgets, inside selections, and inside find and word highlights (measured after blending the translucent fills). It also covers UI text on the sidebar, status bar, lists, inputs and buttons, and all 15 visible ANSI colors on the terminal. To keep 7:1 inside them, the selection and highlight fills are faint. Solid borders on find and word matches make them easy to spot. Focus rings, input borders and the cursor meet 3:1. Nothing in code is bold or italic; only Markdown italics stay italic.

## Editing

The theme JSON is generated. Change colors in `scripts/build.mjs`, then run:

```bash
npm run build
```

The build refuses to write the theme if any pair drops below its target.

## Trying it

Open this folder in VS Code and press F5. In the window that opens, run **Preferences: Color Theme** and pick Rickshaw.

To install it permanently:

```bash
npx @vscode/vsce package
```

Then run **Extensions: Install from VSIX…** and pick the `.vsix` file it creates.
