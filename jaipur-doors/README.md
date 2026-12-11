# Jaipur Doors

A vibrant dark VS Code color theme drawn from Rajasthani painted doors. It starts from five scene colors, `#4FA3A0`, `#B23A48`, `#E9A43B`, `#C9D98A`, `#E8DCC4`, and keeps their hues as saturated as possible. Only their lightness moves, until every one reaches WCAG AAA contrast. The editor background is `#031a1a`.

| Role | Color | Hex |
|------|-------|-----|
| Keywords, tags | Pomegranate (scene `#B23A48`) | `#ffa8aa` |
| Functions | Peacock teal (scene `#4FA3A0`) | `#6bcfcb` |
| Strings | Pistachio (scene `#C9D98A`) | `#c8da7e` |
| Numbers | Marigold (scene `#E9A43B`) | `#ffaf28` |
| Types, classes | Blue pottery | `#a1bfff` |
| Properties, attributes | Henna | `#ffac79` |
| Parameters | Pink City | `#ffa1e2` |
| Constants, `true`/`null`, enum members | Amethyst | `#cdb2ff` |
| Variables | Lime-wash cream (scene `#E8DCC4`) | `#eadcc0` |
| Comments | Muted tint | `#cdbe9f` |

The accent `#ffaf28` marks focus rings, links, buttons, the cursor, the active tab and badges. Find matches use `#f0a102` and word highlights `#53b8b4`. Errors use `#ffa9a2`, which is a different color from the accent, so a focus ring never reads as an error.

## Accessibility

Every text color meets WCAG AAA (7:1), with no exceptions. That covers every token color and comments on the editor, the current line, widgets, inside selections, and inside find and word highlights (measured after blending the translucent fills). It also covers UI text on the sidebar, status bar, lists, inputs and buttons, and all 15 visible ANSI colors on the terminal. To keep 7:1 inside them, the selection and highlight fills are faint. Solid borders on find and word matches make them easy to spot. Focus rings, input borders and the cursor meet 3:1. Nothing in code is bold or italic; only Markdown italics stay italic.

## Editing

The theme JSON is generated. Change colors in `scripts/build.mjs`, then run:

```bash
npm run build
```

The build refuses to write the theme if any pair drops below its target.

## Trying it

Open this folder in VS Code and press F5. In the window that opens, run **Preferences: Color Theme** and pick Jaipur Doors.

To install it permanently:

```bash
npx @vscode/vsce package
```

Then run **Extensions: Install from VSIX…** and pick the `.vsix` file it creates.
