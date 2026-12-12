# Reef Glass

A vibrant dark VS Code color theme drawn from a coral reef under shallow water. It is built on a background of `#03202b` and text of `#e8fbff`. Its lead color is coral (`#ffafb0`), and the sidebar, tabs, status bar, list selection and text selection are all derived from that color and the background. The given token colors are used exactly where they reach WCAG AAA on every code surface. Where one fell short inside a selection or find highlight, only its lightness was lifted, at the same hue.

| Role | Color | Hex |
|------|-------|-----|
| Keywords, tags | Coral | `#ffafb0` (given `#ff8a8f`, lifted to reach 7:1) |
| Functions | Lagoon blue | `#55d8ff` |
| Strings | Sea foam | `#7dffd6` |
| Numbers | Urchin violet | `#d6b6ff` (given `#d4b2ff`, lifted to reach 7:1) |
| Types, classes | Sunlit sand | `#ffe36e` |
| Properties, attributes | Periwinkle | `#adc3ff` |
| Parameters | Kelp lime | `#a9f359` |
| Constants, `true`/`null`, enum members | Anemone pink | `#ffa9e3` |
| Variables | Shallows | `#c0f0ff` |
| Comments | Muted tint | `#a5cad9` |

The accent `#ffafb0` marks focus rings, links, buttons, the cursor, the active tab and badges. Find matches use `#ffe36e` and word highlights `#55d8ff`. Errors use `#ffb37f`, which is a different color from the accent, so a focus ring never reads as an error.

## Accessibility

Every text color meets WCAG AAA (7:1), with no exceptions. That covers every token color and comments on the editor, the current line, widgets, inside selections, and inside find and word highlights (measured after blending the translucent fills). It also covers UI text on the sidebar, status bar, lists, inputs and buttons, and all 15 visible ANSI colors on the terminal. To keep 7:1 inside them, the selection and highlight fills are faint. Solid borders on find and word matches make them easy to spot. Focus rings, input borders and the cursor meet 3:1. Nothing in code is bold or italic; only Markdown italics stay italic.

## Editing

The theme JSON is generated. Change colors in `scripts/build.mjs`, then run:

```bash
npm run build
```

The build refuses to write the theme if any pair drops below its target.

## Trying it

Open this folder in VS Code and press F5. In the window that opens, run **Preferences: Color Theme** and pick Reef Glass.

To install it permanently:

```bash
npx @vscode/vsce package
```

Then run **Extensions: Install from VSIX…** and pick the `.vsix` file it creates.
