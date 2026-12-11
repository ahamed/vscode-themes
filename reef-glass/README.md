# Reef Glass

A vibrant dark VS Code color theme drawn from a coral reef under shallow water. It starts from five scene colors, `#4FB8B0`, `#F28C7E`, `#9CCFB4`, `#E3C27A`, `#1F4E5F`, and keeps their hues as saturated as possible. Only their lightness moves, until every one reaches WCAG AAA contrast. The editor background is `#001923`.

| Role | Color | Hex |
|------|-------|-----|
| Keywords, tags | Coral (scene `#F28C7E`) | `#ffa89b` |
| Functions | Sea glass (scene `#4FB8B0`) | `#52d1c7` |
| Strings | Sea foam (scene `#9CCFB4`) | `#96d1b2` |
| Numbers | Sand (scene `#E3C27A`) | `#e7c16c` |
| Types, classes | Lagoon blue | `#86c4ff` |
| Properties, attributes | Anemone pink | `#ffa1d3` |
| Parameters | Kelp lime | `#c2e25b` |
| Constants, `true`/`null`, enum members | Urchin violet | `#c3b4ff` |
| Variables | Shallows | `#cbeff1` |
| Comments | Muted tint | `#9cc5cd` |

The accent `#52d1c7` marks focus rings, links, buttons, the cursor, the active tab and badges. Find matches use `#e7c16c` and word highlights `#56afff`. Errors use `#ffa6af`, which is a different color from the accent, so a focus ring never reads as an error.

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
