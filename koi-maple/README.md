# Koi Maple

A vibrant dark VS Code color theme drawn from a Japanese koi pond in autumn. It starts from five scene colors, `#2F3A3D`, `#E8853A`, `#F2EDE4`, `#B0392C`, `#6E7F45`, and keeps their hues as saturated as possible. Only their lightness moves, until every one reaches WCAG AAA contrast. The editor background is `#0c181b`.

| Role | Color | Hex |
|------|-------|-----|
| Keywords, tags | Maple red (scene `#B0392C`) | `#ffa99a` |
| Functions | Ginkgo gold | `#edbf00` |
| Strings | Moss (scene `#6E7F45`) | `#b1c780` |
| Numbers | Momiji pink | `#ffa3ca` |
| Types, classes | Pond blue | `#6ec8ff` |
| Properties, attributes | Koi orange (scene `#E8853A`) | `#ffac73` |
| Parameters | Jade water | `#3bd4c1` |
| Constants, `true`/`null`, enum members | Wisteria | `#c8b3ff` |
| Variables | Rice paper (scene `#F2EDE4`) | `#f3ede3` |
| Comments | Muted tint | `#b8c3a3` |

The accent `#ffac73` marks focus rings, links, buttons, the cursor, the active tab and badges. Find matches use `#fe8a2a` and word highlights `#54b2e9`. Errors use `#ffa6b3`, which is a different color from the accent, so a focus ring never reads as an error.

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
