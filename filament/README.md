# Filament

A dark VS Code color theme where code glows like colored LED bulb filaments against a deep green-black (`#0e120f`), a darker take on Fulera's background. The hottest filaments go on what you scan for most.

| Role | Filament | Color |
|------|----------|-------|
| Keywords, tags | Deep pink | `#ff54af` |
| Functions | Amber | `#ffa938` |
| Strings | Green | `#7ade52` |
| Numbers | Red-orange | `#ff804d` |
| Types, classes | Deep blue | `#47a9ff` |
| Properties, attributes | Lemon | `#e8e070` |
| Parameters | Deep cyan | `#00b6bd` |
| Constants, `true`/`null`, enum members | Deep violet | `#b88fff` |
| Variables | Mint | `#7fe8b9` |
| Comments (muted) | Sage grey | `#6d7870` |

A lighter amber Edison glow (`#ffbe5c`) marks focus rings, links, buttons, the cursor, the active tab and badges. Nested brackets cycle amber, pink and cyan. Find matches glow red-orange, word highlights cyan. Errors use a separate coral red (`#ff9a8f`).

VS Code themes can't draw a real glow, so the lit look comes from color alone; nothing is patched.

## Accessibility

Every text color, UI text included, meets WCAG AAA (7:1) on the editor, the current line, widgets, lists and the terminal. Exceptions, by choice: keywords are a deeper pink held to 6:1 on the editor rather than 7:1. Token colors drop to AA (4.5:1) inside selections and find/word highlights (measured after blending), which allows a richer glow. Comments are muted on purpose and fall below AA: about 4:1 on the editor, 3.8:1 on the current line and widgets, and 2.9:1 inside selections (3.3:1 in find highlights). Focus rings, input borders and the cursor meet 3:1. Nothing in code is bold or italic; only Markdown italics stay italic.

## Editing

The theme JSON is generated. Change colors in `scripts/build.mjs`, then run:

```bash
npm run build
```

The build refuses to write the theme if any pair drops below its target.

## Trying it

Open this folder in VS Code and press F5. In the window that opens, run **Preferences: Color Theme** and pick Filament.

To install it permanently:

```bash
npx @vscode/vsce package
```

Then run **Extensions: Install from VSIX…** and pick the `.vsix` file it creates.
