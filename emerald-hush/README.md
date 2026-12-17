# Emerald Hush

A dark VS Code color theme with emerald jewel-tone code colors on a calm surface. The glow, borders and status bar come from six emerald greens, `#071D16`, `#0E3B2E`, `#174D38`, `#2E7D5B`, `#5EBE97` and `#D6F7E8`. Each code role has its own hue, so neighbouring tokens such as `export function` never blur together.

It comes in two variants:

- **Emerald Hush** (default): a neutral gray editor, `#161616`. Code colors read exactly as designed, and they stay easier to tell apart for people with red-green color blindness.
- **Emerald Hush Forest**: the same gray with a faint green tint, `#121C17`, for a little more of the emerald mood.

A theme can't paint a gradient, so the background is a set of steps across the window instead: the title and activity bars are the deepest, the sidebar, panel and tab strip one step lighter, then the editor, and hovers, suggestions and other widgets float above it.

| Surface | Emerald Hush | Emerald Hush Forest |
|---------|--------------|---------------------|
| Title and activity bars | `#0E0E0E` | `#0B120E` |
| Sidebar, panel, tab strip | `#121212` | `#0E1612` |
| Editor | `#161616` | `#121C17` |
| Widgets | `#1F1F1F` | `#1A2620` |

Two touches set it apart:

- **Emerald glow.** Neon emerald `#1AFFA3` appears on the cursor, the focus ring, the active tab and activity markers, badges and buttons, like the light strips in the dark.
- **Pale status bar.** The status bar is the palest green `#D6F7E8` with near-black text.

| Role | Color | Emerald Hush | Forest |
|------|-------|--------------|--------|
| Text, variables | Soft gray / pale mist | `#c6c6c6` | `#bcd1c7` |
| Control keywords (`import`, `export`, `use`, `if`, `return`), tags | Emerald | `#00e087` | `#00e48a` |
| Declarations (`function`, `const`, `class`, `public`, `new`, `this`) | Aqua | `#00d8f2` | `#00dbf5` |
| Functions | Spring green | `#8dff9e` | `#8dff9e` |
| Types, classes, namespaces, primitive types | Electric blue | `#5ca8ff` | `#5ca8ff` |
| Strings | Hot rose | `#ff7aab` | `#ff7aab` |
| Numbers, constants, `true`/`null` | Lime | `#7bdb00` | `#7fdf00` |
| Parameters | Orange | `#ff9a5c` | `#ff9a5c` |
| Properties, attributes | Turquoise | `#00ddb5` | `#00e1b8` |
| Comments | Muted moss | `#6fae96` | `#6fae96` |

Find matches use sunflower yellow `#ffd23f` and word highlights the declaration aqua. Errors use red `#ff8080` and warnings amber `#ffb020`. Neither is green, so a focus ring never reads as an error.

## Accessibility

The targets sit between WCAG AA and AAA, by design:

- **Code colors: 5.5:1 or more.** Every token color meets this on the editor, the current line, widgets, inside selections, and inside find and word highlights (measured after blending the translucent fills).
- **Comments and UI text: 4.5:1 or more (AA).** This covers comments on every code surface, plus text on the sidebar, status bar, lists, inputs and buttons, and all 15 visible ANSI colors on the terminal.
- **Boundaries: 3:1 or more.** Focus rings, input borders and the cursor meet this.

The editor is a soft dark gray rather than near-black, and most bright code colors are held to about 10.5:1 rather than full neon (which reaches 15:1 on a dark surface). Both cut glare and blur on long sessions. Function names are the exception: a bright spring green at about 14.5:1, by choice. Nothing in code is bold or italic; only Markdown italics stay italic.

## Editing

The theme JSON is generated. Change colors in `scripts/build.mjs`, then run:

```bash
npm run build
```

The build refuses to write the theme if any pair drops below its target.

## Trying it

Open this folder in VS Code and press F5. In the window that opens, run **Preferences: Color Theme** and pick Emerald Hush or Emerald Hush Forest.

To install it permanently:

```bash
npx @vscode/vsce package
```

Then run **Extensions: Install from VSIX…** and pick the `.vsix` file it creates.
