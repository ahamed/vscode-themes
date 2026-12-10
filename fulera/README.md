# Fulera

Two VS Code color themes drawn from a sunlit field of zinnias, marigolds and petunias, with saturated flower colors held to WCAG AAA contrast:

- **Fulera**: dark, on the green-grey of shaded leaves (`#151a17`).
- **Fulera Light**: light, on a petal-cream off-white (`#faf6f1`).

| Role | Color source | Dark | Light |
|------|--------------|------|-------|
| Keywords, tags | Zinnia magenta | `#ff7ccf` | `#880345` |
| Functions | Petunia violet | `#b899ff` | `#4c1fad` |
| Types, classes | Sky blue | `#55b0ff` | `#004481` |
| Strings | Leaf green | `#53c11c` | `#194d09` |
| Numbers, constants | Marigold | `#ff8c28` | `#633a00` |
| Properties, attributes | Pollen yellow | `#ffe862` | `#4f4300` |
| Parameters | Sky-meets-leaf teal | `#72e5d6` | `#004c45` |
| Comments (muted) | Sage grey | `#7c8b80` | `#636d65` |

A lighter sky blue (`#7fc6ff` in dark) marks focus rings, links and buttons. Magenta marks the active tab and badges. Errors use a separate hot red.

## Accessibility

Every text color, UI text included, meets WCAG AAA (7:1) against each surface it is drawn on: the editor, the current line, selections, find and word highlights (measured after blending), widgets, lists and the terminal. Exceptions, by choice: in the dark theme, keywords, function names, numbers, types and strings drop to AA (4.5:1) inside selections and find highlights, which allows deeper magenta, violet, orange, blue and green. Comments are muted on purpose in both themes: AA (4.5:1) on the editor and 3:1 inside selections and find highlights. Focus rings, input borders and the cursor meet 3:1. Nothing in code is bold or italic; only Markdown italics stay italic.

## Editing

The theme JSON files are generated. Change colors in `scripts/build.mjs`, then run:

```bash
npm run build
```

The build refuses to write the themes if any pair drops below AAA.

## Trying it

Open this folder in VS Code and press F5. In the window that opens, run **Preferences: Color Theme** and pick Fulera or Fulera Light.

To install it permanently:

```bash
npx @vscode/vsce package
```

Then run **Extensions: Install from VSIX…** and pick the `.vsix` file it creates.
