# Rickshaw

A vibrant dark VS Code color theme drawn from Bangladeshi rickshaw art. It starts from five scene colors, `#127C7A`, `#E2477C`, `#F3C623`, `#4CAF50`, `#1E2A3A`, and keeps their hues as saturated as possible. Only their lightness moves, until every one reaches WCAG AAA contrast. The editor background is `#0b1626`.

| Role | Color | Hex |
|------|-------|-----|
| Keywords, tags | Hot pink (scene `#E2477C`) | `#ffa5bb` |
| Functions | Rickshaw yellow (scene `#F3C623`) | `#f5c600` |
| Strings | Paddy green (scene `#4CAF50`) | `#61d765` |
| Numbers; constants, `true`/`null`, enum members | Marigold orange | `#ffab79` |
| Types, classes | Peacock teal (scene `#127C7A`) | `#62d0cc` |
| Properties, attributes | Sky blue | `#7fc5ff` |
| Parameters | Lilac | `#cbb2ff` |
| Variables | Tin white | `#e7f0f9` |
| Comments | Muted tint | `#afc0dd` |

The accent `#f5c600` marks focus rings, links, buttons, the cursor, the active tab and badges. Find matches use `#ff8a3c` and word highlights `#49b8b5`. Errors use `#ffa89f`, which is a different color from the accent, so a focus ring never reads as an error.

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
