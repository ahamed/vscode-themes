# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Layout

This folder holds ten separate VS Code color-theme extensions: `nebula-pillars/` (dark + light, WCAG AA), `fulera/` (dark + light, WCAG AAA), `filament/` (dark only, WCAG AAA with documented exceptions), six dark scene themes held to strict WCAG AAA with no exceptions: `saffron-souk/`, `reef-glass/`, `koi-maple/`, `aurora-cabin/`, `jaipur-doors/` and `rickshaw/` (extension name `rickshaw-art`), and `emerald-hush/` (two dark variants, gray default and green-tinted Forest; code at 5.5:1, comments and UI at AA 4.5:1, with a pale status bar). Each is its own package with no dependencies and no shared code; run commands from inside the theme's folder. The repo is github.com/ahamed/vscode-themes.

## Commands (per theme folder)

```bash
npm run build                 # node scripts/build.mjs: contrast-check, then regenerate themes/*.json
npx @vscode/vsce package      # produce the .vsix
```

F5 in VS Code (`.vscode/launch.json`) opens an Extension Development Host to try the theme. There are no tests: the contrast checks in the build are the test.

Publishing to the Marketplace (publisher `ahamed`) runs from GitHub Actions via `.github/workflows/publish.yml` (manual trigger, Trusted Publishing/OIDC, no PAT). It rebuilds and fails if the committed `themes/*.json` differs from the build output, and skips versions already published, so bump `version` in `package.json` to release. Open VSX (namespace `ahamed`, the store Cursor and VSCodium search) has its own workflow, `.github/workflows/publish-openvsx.yml`, using the `OVSX_PAT` repo secret; both workflows list the theme folders, so a new theme goes in both lists. Extension `name`s must be unique across each whole marketplace, not just per publisher (`nebula` was taken).

## How a theme is built

`themes/*.json` is generated output. Never edit it by hand; edit `scripts/build.mjs` and rebuild. Each `build.mjs` is self-contained and has the same shape:

1. **Palette objects** (`dark`, and `light` where present): every color as a named role (`bg`, `fg`, `comment`, accent roles, `selection`, `ansi`, …). Role names differ per theme (Nebula uses source names like `rose`/`cyan`; Fulera and Filament use semantic names like `keyword`/`func`/`typeColor`).
2. **`HI`**: alpha suffixes for find/word highlight fills, shared by the theme output and the checks.
3. **Contrast helpers** (`rgba`, `over`, `lum`, `ratio`): WCAG relative luminance; `over()` composites translucent fills onto the background so checks measure what is actually rendered.
4. **`checks(p)`**: the list of `[name, fg, surface, bg, minRatio]` pairs: every code color on every code surface (editor, current line, selection, find/word highlight, widget), UI text, 3:1 boundaries (focus, input border, cursor), and ANSI colors. Deliberate exceptions (muted comments, AA-only tokens inside selections, Filament's 6:1 keywords) are encoded here as lower `minRatio` values, with a comment.
5. **`build(p)`**: maps palette roles to `colors` (workbench), `tokenColors` (TextMate scopes) and `semanticTokenColors`.
6. **Run**: if any check fails it prints each `FAIL` and exits 1 without writing anything; otherwise it writes the JSON files.

The scripts were copied from one another (the six scene themes from Filament's, Emerald Hush from Reef Glass's), so a structural fix (a new workbench key, a scope, a check) usually belongs in all of them; apply it per file, since the role names differ.

## Asking questions

When grilling or clarifying a design (e.g. `/grill-me`), ask one question at a time through the AskUserQuestion dialog, not as a numbered list in chat. Put the recommended option first, marked "(Recommended)", and wait for each answer before asking the next.

## Design rules the READMEs commit to

- Keep each README's color table and Accessibility section in sync with the palette and with the thresholds in `checks()`; they state the exact contrast exceptions.
- Nothing in code is bold or italic (only Markdown italics stay italic).
- Errors use a color distinct from the focus/brand accent, so a focus ring never reads as an error.
- Any new color or surface pair should get a check, measured after blending if the fill is translucent.
