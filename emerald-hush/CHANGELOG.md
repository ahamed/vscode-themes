# Changelog

## 1.3.0 - 2026-12-17

- Function names are now a bright spring green `#8DFF9E` in both variants, replacing the toned-down yellow, which looked olive and dull.
- Find matches and the terminal's yellow are now a clean sunflower yellow `#FFD23F`.

## 1.2.0 - 2026-12-15

Easier on the eyes for long sessions.

- Emerald Hush is now a neutral gray editor, `#161616`, with `#0E0E0E` title and activity bars, `#121212` sidebar and panel, and `#1F1F1F` widgets. The main text is soft gray `#C6C6C6`.
- New variant, Emerald Hush Forest: the same layout with a faint green tint, `#121C17` editor, and the pale mist text `#BCD1C7`.
- The five brightest code colors are toned down to about 10.5:1 on the editor, keeping their hues: control keywords, declarations, functions, numbers and constants, and properties. Full neon reached 15:1 on the old near-black editor and glared.
- The terminal's green, yellow and cyan follow the toned-down code colors.
- Contrast targets are unchanged: 5.5:1 for code on every surface, WCAG AA (4.5:1) for comments, UI text and terminal colors.

## 1.1.0 - 2026-12-15

A vivid redesign, closer to the glowing Midnight Emerald palette.

- Code colors are now neon jewel tones, each role on its own hue: emerald `#1AFFA3` control keywords, aqua `#00E5FF` declarations, yellow `#FFE226` functions (were lime), lime `#9DFF3D` numbers and constants (were gold), hot rose `#FF7AAB` strings (were lilac), electric blue `#5CA8FF` types (were periwinkle), orange `#FF9A5C` parameters, turquoise `#2BFFD5` properties.
- Darker editor: `#03110C`, with `#010806` activity and title bars, `#020C09` sidebar and panel, and `#081C15` widgets.
- The glow on the cursor, focus ring, active tab, badges and buttons is now neon emerald `#1AFFA3`.
- Errors are red `#FF8080` and warnings amber `#FFB020`.
- The `$` of `$this` and the `@` of JSDoc tags take their keyword's declaration color; PHP scalar types (`int`, `string`, `array`) are colored as types.
- Contrast targets are unchanged: 5.5:1 for code on every surface, WCAG AA (4.5:1) for comments, UI text and terminal colors.

## 1.0.0 - 2026-12-14

First release.

- A calm, dreamy dark theme: emerald light in near-black, with near-black green tones stepped across the window: `#030A08` activity and title bars, `#050F0C` sidebar and panel, `#07140F` editor, `#0B1E17` widgets.
- Mint `#5EBE97` glow on the cursor, focus ring, active tab, badges and buttons, and a pale `#D6F7E8` status bar.
- Each token role has its own hue: emerald mint control keywords, aqua declarations, lime functions, periwinkle types, orchid lilac strings, gold numbers and constants, apricot parameters.
- Code colors reach 5.5:1 on every surface; comments, UI text and terminal colors reach WCAG AA (4.5:1).
- Nothing in code is bold or italic; only Markdown italics stay italic.
