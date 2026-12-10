# Nebula Pillars

Two VS Code color themes drawn from the Eagle Nebula's *Pillars of Creation*:

- **Nebula Pillars**: dark, on the cool slate of the empty sky (`#16171f`).
- **Nebula Pillars Light**: light, on a warm dust off-white (`#f6f2ef`).

| Role | Color source | Dark | Light |
|------|--------------|------|-------|
| Keywords, tags | Nebula rose | `#ee8a93` | `#a83549` |
| Functions, links, focus | Star cyan | `#7fc6dd` | `#1a6580` |
| Strings | Star-core cream | `#e5c992` | `#7d580c` |
| Numbers, constants | Pillar-tip peach | `#f0a77f` | `#9a471d` |
| Types, classes | Haze lavender | `#c3a8e3` | `#6e46a6` |
| Properties, attributes | Soft teal | `#8ccfc2` | `#186a5e` |
| Parameters | Star periwinkle | `#b6c3ec` | `#45559c` |
| Comments (muted) | Mauve-grey | `#8a8399` | `#706476` |

## Accessibility

Every text color meets WCAG AA (4.5:1) against each surface it is drawn on: the editor, the current line, selections, find and word highlights (composited, not just the raw token), widgets, lists and the terminal. Comments are the one exception, muted on purpose: they meet AA (4.5:1) on the editor but only 3:1 inside selections and find highlights. Focus rings, input borders and the cursor meet 3:1. Errors use a red-orange that is separate from the rose accent, so a focus ring never looks like an error.

## Editing

The theme JSON files are generated. Change colors in `scripts/build.mjs`, then run:

```bash
npm run build
```

The build refuses to write the themes if any pair drops below AA.

## Trying it

Open this folder in VS Code and press F5. In the window that opens, run **Preferences: Color Theme** and pick Nebula Pillars or Nebula Pillars Light.

To install it permanently:

```bash
npx @vscode/vsce package
```

Then run **Extensions: Install from VSIX…** and pick the `.vsix` file it creates.
