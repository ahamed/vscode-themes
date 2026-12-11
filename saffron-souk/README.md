# Saffron Souk

A vibrant dark VS Code color theme drawn from a Moroccan spice market at dusk. It starts from five scene colors, `#E8A33D`, `#B5452E`, `#C98B2B`, `#2E3766`, `#5B2C3A`, and keeps their hues as saturated as possible. Only their lightness moves, until every one reaches WCAG AAA contrast. The editor background is `#10142a`.

| Role | Color | Hex |
|------|-------|-----|
| Keywords, tags | Terracotta (scene `#B5452E`) | `#ffa995` |
| Functions | Saffron (scene `#E8A33D`) | `#ffae2c` |
| Strings | Mint tea | `#5ed695` |
| Numbers | Plum wine (scene `#5B2C3A`) | `#f0acbd` |
| Types, classes | Indigo dusk (scene `#2E3766`) | `#abbcfd` |
| Properties, attributes | Brass | `#dad000` |
| Parameters | Zellige turquoise | `#2ad3d1` |
| Constants, `true`/`null`, enum members | Violet | `#dbacff` |
| Variables | Lantern cream | `#f3d8af` |
| Comments | Muted tint | `#c1bbda` |

The accent `#ffae2c` marks focus rings, links, buttons, the cursor, the active tab and badges. Find matches use `#e2991e` and word highlights `#00c5c3`. Errors use `#ffa7ad`, which is a different color from the accent, so a focus ring never reads as an error.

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
