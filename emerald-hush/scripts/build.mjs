// Builds the two Emerald Hush themes (gray default, Forest green tint) from the palettes below and fails if any
// text/background pair misses its target (5.5:1 for code, 4.5:1 for comments and UI text, 3:1 for UI boundaries).
// Run: node scripts/build.mjs
import { writeFileSync } from 'node:fs';

// Emerald Hush: emerald jewel tones on a calm dark surface. Source palette: #071D16, #0E3B2E, #174D38, #2E7D5B, #5EBE97, #D6F7E8.
// Two variants share everything but the surfaces and the five brightest code colors:
//   Emerald Hush (default): neutral gray #161616, so code colors read true and stay separable for red-green color blindness.
//   Emerald Hush Forest: the same gray with a whisper of green, #121C17.
// No theme can paint a gradient, so surfaces step across the workbench instead:
// title/activity bar (bgDeep) -> sidebar, panel, tab strip (bgSide) -> editor (bg) -> widgets (bgWidget).
// Each code role has its own hue: emerald control keywords (import/export/if/return), aqua declarations
// (function/const/class), spring green functions, lime numbers/constants, hot rose strings, electric blue types, orange params.
// Four of the brightest (keyword, storage, number, property) are toned down to about 10.5:1 on the editor;
// functions are a bright spring green #8DFF9E (about 14.5:1), by request, since a toned-down yellow turned olive.
// Full neon on a dark surface reaches 15:1, which glares and blurs over a long session. Errors are red, warnings amber.
// accent = the neon emerald glow #1AFFA3: cursor, focus ring, active tab/activity border, badges, buttons, links.
// The status bar is inverted: the palest pill #D6F7E8 with near-black green text.
// keywordFill = filled background behind dark text (debug status bar). onAccent = text on accent/filled controls.
// UI roles: highlight = find matches, wordHi = word/symbol highlights.
const shared = {
	type: 'dark', uiTheme: 'vs-dark',
	border: '#174d38', borderStrong: '#3f9a75',
	comment: '#6fae96', lineNo: '#6fae96',
	keywordFill: '#1affa3', accent: '#1affa3', string: '#ff7aab',
	typeColor: '#5ca8ff', param: '#ff9a5c',
	error: '#ff8080', warning: '#ffb020', info: '#5ca8ff', hint: '#ff7aab', added: '#1affa3',
	onAccent: '#010806', // text on accent/keyword filled controls
	statusBg: '#d6f7e8', statusFg: '#010806', statusHover: '#c0ebd7', statusActive: '#a9dfc6',
	selection: '#2e7d5b3d', selectionHi: '#2e7d5b26',
	buttonHover: '#7affc8', secondaryBtn: '#174d38', secondaryBtnHover: '#1c5a42',
	shadow: '#00000080',
};
const ansi = (p, extra) => ({
	black: '#3a3a3a', red: '#ff8080', green: p.keyword, yellow: '#ffd23f', blue: '#5ca8ff', magenta: '#ff7aab', cyan: p.storage, white: p.fg,
	brightBlack: p.fgDim, brightRed: '#ff9090', brightGreen: '#8affcf', brightYellow: '#fff07a', brightBlue: '#8cc2ff', brightMagenta: '#ff9fc4', brightCyan: '#7af0ff', brightWhite: '#eeeeee',
	...extra,
});

const grayBase = {
	...shared, name: 'Emerald Hush', file: 'emerald-hush-color-theme.json',
	bg: '#161616', bgSide: '#121212', bgDeep: '#0e0e0e', bgWidget: '#1f1f1f', bgInput: '#1f1f1f', lineHi: '#1c1c1c',
	fg: '#c6c6c6', fgMuted: '#a8a8a8', fgDim: '#999999', punct: '#b4b4b4', variable: '#c6c6c6',
	keyword: '#00e087', storage: '#00d8f2', func: '#8dff9e', number: '#7bdb00', constant: '#7bdb00', property: '#00ddb5',
	listSel: '#1f2b26', listHover: '#1c1c1c', listInactive: '#222222',
};
const gray = { ...grayBase, highlight: '#ffd23f', wordHi: grayBase.storage, ansi: ansi(grayBase) };

const forestBase = {
	...shared, name: 'Emerald Hush Forest', file: 'emerald-hush-forest-color-theme.json',
	bg: '#121c17', bgSide: '#0e1612', bgDeep: '#0b120e', bgWidget: '#1a2620', bgInput: '#1a2620', lineHi: '#17221c',
	fg: '#bcd1c7', fgMuted: '#9db8ad', fgDim: '#8fab9f', punct: '#a6d4c0', variable: '#bcd1c7',
	keyword: '#00e48a', storage: '#00dbf5', func: '#8dff9e', number: '#7fdf00', constant: '#7fdf00', property: '#00e1b8',
	listSel: '#1c2e25', listHover: '#17221c', listInactive: '#1b2721',
};
const forest = { ...forestBase, highlight: '#ffd23f', wordHi: forestBase.storage, ansi: ansi(forestBase, { black: '#174d38', brightWhite: '#eaf5f0' }) };

const CODE_MIN = 5.5; // between AA and AAA, by request: every code color on every code surface
const SOFT_MIN = 4.5; // WCAG AA: comments, UI text, terminal colors

// Alpha (2-digit hex) of the find/word highlight fills, shared by the theme and the checks. They are kept faint
// so every token color keeps its target on them; the solid find/word borders carry the visibility.
const HI = { find: '1a', findAll: '10', word: '14' };

// --- contrast helpers -------------------------------------------------------
const rgba = hex => {
	const h = hex.slice(1);
	const n = [0, 2, 4, 6].map(i => parseInt(h.slice(i, i + 2) || 'ff', 16));
	return { r: n[0], g: n[1], b: n[2], a: n[3] / 255 };
};
const over = (top, under) => { // composite a translucent color onto an opaque one
	const t = rgba(top), u = rgba(under);
	const mix = k => Math.round(t[k] * t.a + u[k] * (1 - t.a)).toString(16).padStart(2, '0');
	return `#${mix('r')}${mix('g')}${mix('b')}`;
};
const lum = hex => {
	const c = rgba(hex);
	const ch = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
	return 0.2126 * ch(c.r) + 0.7152 * ch(c.g) + 0.0722 * ch(c.b);
};
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };

function checks(p) {
	const code = ['fg', 'comment', 'punct', 'keyword', 'storage', 'func', 'string', 'number', 'typeColor', 'property', 'param', 'constant', 'variable', 'error', 'warning', 'added'];
	// Code is read on the plain editor, the current line, inside a selection, and in peek/hover widgets.
	const codeSurfaces = { editor: p.bg, lineHighlight: p.lineHi, selection: over(p.selection, p.bg), widget: p.bgWidget,
		findMatch: over(p.highlight + HI.find, p.bg), wordHighlight: over(p.wordHi + HI.word, p.bg) };
	const out = [];
	for (const [s, bg] of Object.entries(codeSurfaces)) for (const k of code) out.push([k, p[k], s, bg, k === 'comment' ? SOFT_MIN : CODE_MIN]);
	const ui = [
		['lineNo', p.lineNo, 'editor', p.bg], ['fg', p.fg, 'sidebar', p.bgSide], ['fgMuted', p.fgMuted, 'sidebar', p.bgSide],
		['statusFg', p.statusFg, 'statusBar', p.statusBg], ['statusFg', p.statusFg, 'statusItemHover', p.statusHover], ['statusFg', p.statusFg, 'statusItemActive', p.statusActive], ['fgDim', p.fgDim, 'activityBar', p.bgDeep], ['fgMuted', p.fgMuted, 'inactiveTab', p.bgSide],
		['fg', p.fg, 'listSelection', p.listSel], ['fgMuted', p.fgMuted, 'listSelection', p.listSel], ['accent', p.accent, 'listSelection', p.listSel],
		['fgMuted', p.fgMuted, 'listHover', p.listHover], ['fg', p.fg, 'listInactive', p.listInactive], ['accent', p.accent, 'listHover', p.listHover],
		['fg', p.fg, 'input', p.bgInput], ['fgDim', p.fgDim, 'input (placeholder)', p.bgInput], ['fgMuted', p.fgMuted, 'widget', p.bgWidget],
		['onAccent', p.onAccent, 'button', p.accent], ['onAccent', p.onAccent, 'buttonHover', p.buttonHover], ['onAccent', p.onAccent, 'badge', p.accent], ['onAccent', p.onAccent, 'debugStatus', p.keywordFill],
		['fg', p.fg, 'secondaryButton', p.secondaryBtn], ['fg', p.fg, 'secondaryButtonHover', p.secondaryBtnHover], ['accent', p.accent, 'link on sidebar', p.bgSide],
		['fg', p.fg, 'terminal', p.bg], ['onAccent', p.onAccent, 'errorStatus', p.error], ['onAccent', p.onAccent, 'warningStatus', p.warning],
	].map(r => [...r, SOFT_MIN]);
	const boundaries = [
		['focusBorder', p.accent, 'editor', p.bg], ['focusBorder', p.accent, 'sidebar', p.bgSide], ['focusBorder', p.accent, 'input', p.bgInput],
		['inputBorder', p.borderStrong, 'input', p.bgInput], ['inputBorder', p.borderStrong, 'sidebar', p.bgSide],
		['checkboxBorder', p.borderStrong, 'sidebar', p.bgSide], ['activeTabBorder', p.accent, 'tab', p.bg], ['cursor', p.accent, 'editor', p.bg], ['statusFocusBorder', p.bgDeep, 'statusBar', p.statusBg],
	].map(r => [...r, 3]);
	// ANSI: skip black (convention; VS Code's minimumContrastRatio also guards).
	const ansi = Object.entries(p.ansi).filter(([k]) => k !== 'black')
		.map(([k, v]) => [`ansi.${k}`, v, 'terminal', p.bg, SOFT_MIN]);
	return [...out, ...ui, ...boundaries, ...ansi];
}

// --- theme -------------------------------------------------------------------
const a = (hex, alpha) => hex + alpha; // append 2-digit hex alpha

function build(p) {
	const colors = {
		// base
		'foreground': p.fg, 'descriptionForeground': p.fgMuted, 'disabledForeground': p.fgDim, 'errorForeground': p.error,
		'icon.foreground': p.fgMuted, 'focusBorder': p.accent, 'contrastBorder': null, 'widget.shadow': p.shadow, 'widget.border': p.border,
		'selection.background': p.selection, 'sash.hoverBorder': p.accent, 'scrollbar.shadow': p.shadow,
		'textLink.foreground': p.accent, 'textLink.activeForeground': p.buttonHover,
		'textCodeBlock.background': p.bgWidget, 'textBlockQuote.background': p.bgSide, 'textBlockQuote.border': p.accent,
		'textPreformat.foreground': p.string, 'textPreformat.background': p.bgWidget, 'textSeparator.foreground': p.border,
		'toolbar.hoverBackground': p.listHover, 'toolbar.activeBackground': p.listSel,

		// buttons, badges, inputs
		'button.background': p.accent, 'button.foreground': p.onAccent, 'button.hoverBackground': p.buttonHover, 'button.border': null,
		'button.secondaryBackground': p.secondaryBtn, 'button.secondaryForeground': p.fg, 'button.secondaryHoverBackground': p.secondaryBtnHover,
		'button.separator': a(p.onAccent, '66'),
		'badge.background': p.accent, 'badge.foreground': p.onAccent,
		'activityBarBadge.background': p.accent, 'activityBarBadge.foreground': p.onAccent,
		'input.background': p.bgInput, 'input.foreground': p.fg, 'input.border': p.borderStrong, 'input.placeholderForeground': p.fgDim,
		'inputOption.activeBackground': a(p.accent, '33'), 'inputOption.activeBorder': p.accent, 'inputOption.activeForeground': p.fg,
		'inputValidation.errorBackground': p.bgWidget, 'inputValidation.errorBorder': p.error, 'inputValidation.errorForeground': p.fg,
		'inputValidation.warningBackground': p.bgWidget, 'inputValidation.warningBorder': p.warning, 'inputValidation.warningForeground': p.fg,
		'inputValidation.infoBackground': p.bgWidget, 'inputValidation.infoBorder': p.info, 'inputValidation.infoForeground': p.fg,
		'dropdown.background': p.bgInput, 'dropdown.listBackground': p.bgWidget, 'dropdown.border': p.borderStrong, 'dropdown.foreground': p.fg,
		'checkbox.background': p.bgInput, 'checkbox.border': p.borderStrong, 'checkbox.foreground': p.fg, 'checkbox.selectBackground': p.bgWidget, 'checkbox.selectBorder': p.accent,
		'keybindingLabel.background': p.bgWidget, 'keybindingLabel.foreground': p.fg, 'keybindingLabel.border': p.border, 'keybindingLabel.bottomBorder': p.borderStrong,
		'progressBar.background': p.accent,

		// lists and trees
		'list.activeSelectionBackground': p.listSel, 'list.activeSelectionForeground': p.fg, 'list.activeSelectionIconForeground': p.fg,
		'list.inactiveSelectionBackground': p.listInactive, 'list.inactiveSelectionForeground': p.fg,
		'list.hoverBackground': p.listHover, 'list.hoverForeground': p.fg,
		'list.focusOutline': p.accent, 'list.focusAndSelectionOutline': p.accent, 'list.inactiveFocusOutline': p.borderStrong,
		'list.highlightForeground': p.accent, 'list.focusHighlightForeground': p.accent,
		'list.errorForeground': p.error, 'list.warningForeground': p.warning, 'list.invalidItemForeground': p.error,
		'list.dropBackground': a(p.accent, '26'), 'tree.indentGuidesStroke': p.border, 'tree.inactiveIndentGuidesStroke': a(p.border, '99'),
		'listFilterWidget.background': p.bgWidget, 'listFilterWidget.outline': p.accent, 'listFilterWidget.noMatchesOutline': p.error,
		'quickInput.background': p.bgWidget, 'quickInput.foreground': p.fg, 'quickInputTitle.background': p.bgSide,
		'quickInputList.focusBackground': p.listSel, 'quickInputList.focusForeground': p.fg, 'pickerGroup.foreground': p.typeColor, 'pickerGroup.border': p.border,

		// workbench chrome
		'activityBar.background': p.bgDeep, 'activityBar.foreground': p.fg, 'activityBar.inactiveForeground': p.fgDim,
		'activityBar.activeBorder': p.accent, 'activityBar.border': p.border, 'activityBar.activeFocusBorder': p.accent,
		'sideBar.background': p.bgSide, 'sideBar.foreground': p.fg, 'sideBar.border': p.border,
		'sideBarTitle.foreground': p.fgMuted, 'sideBarSectionHeader.background': p.bgSide, 'sideBarSectionHeader.foreground': p.fg, 'sideBarSectionHeader.border': p.border,
		'titleBar.activeBackground': p.bgDeep, 'titleBar.activeForeground': p.fg, 'titleBar.inactiveBackground': p.bgDeep, 'titleBar.inactiveForeground': p.fgMuted, 'titleBar.border': p.border,
		'menu.background': p.bgWidget, 'menu.foreground': p.fg, 'menu.selectionBackground': p.listSel, 'menu.selectionForeground': p.fg, 'menu.separatorBackground': p.border, 'menu.border': p.border,
		'menubar.selectionBackground': p.listHover, 'menubar.selectionForeground': p.fg,
		'commandCenter.background': p.bgSide, 'commandCenter.foreground': p.fgMuted, 'commandCenter.activeBackground': p.listHover, 'commandCenter.border': p.border,
		'statusBar.background': p.statusBg, 'statusBar.foreground': p.statusFg, 'statusBar.border': p.statusBg,
		'statusBar.debuggingBackground': p.keywordFill, 'statusBar.debuggingForeground': p.onAccent, 'statusBar.debuggingBorder': p.keywordFill,
		'statusBar.noFolderBackground': p.statusBg, 'statusBar.noFolderForeground': p.statusFg, 'statusBar.focusBorder': p.bgDeep,
		'statusBarItem.hoverBackground': p.statusHover, 'statusBarItem.hoverForeground': p.statusFg, 'statusBarItem.activeBackground': p.statusActive, 'statusBarItem.focusBorder': p.bgDeep,
		'statusBarItem.remoteBackground': p.accent, 'statusBarItem.remoteForeground': p.onAccent, 'statusBarItem.remoteHoverBackground': p.buttonHover,
		'statusBarItem.errorBackground': p.error, 'statusBarItem.errorForeground': p.onAccent,
		'statusBarItem.warningBackground': p.warning, 'statusBarItem.warningForeground': p.onAccent,
		'statusBarItem.prominentBackground': p.statusHover, 'statusBarItem.prominentForeground': p.statusFg, 'statusBarItem.prominentHoverBackground': p.statusActive,
		'panel.background': p.bgSide, 'panel.border': p.border, 'panelTitle.activeForeground': p.fg, 'panelTitle.inactiveForeground': p.fgMuted, 'panelTitle.activeBorder': p.accent,
		'panelSection.border': p.border, 'panelInput.border': p.borderStrong,
		'notifications.background': p.bgWidget, 'notifications.foreground': p.fg, 'notifications.border': p.border,
		'notificationCenterHeader.background': p.bgSide, 'notificationCenterHeader.foreground': p.fg, 'notificationToast.border': p.border, 'notificationCenter.border': p.border,
		'notificationsErrorIcon.foreground': p.error, 'notificationsWarningIcon.foreground': p.warning, 'notificationsInfoIcon.foreground': p.info,
		'banner.background': p.listSel, 'banner.foreground': p.fg, 'banner.iconForeground': p.accent,
		'breadcrumb.foreground': p.fgMuted, 'breadcrumb.focusForeground': p.fg, 'breadcrumb.activeSelectionForeground': p.fg, 'breadcrumbPicker.background': p.bgWidget,
		'settings.headerForeground': p.fg, 'settings.modifiedItemIndicator': p.accent, 'settings.focusedRowBackground': p.listHover, 'settings.rowHoverBackground': p.listHover, 'settings.focusedRowBorder': p.accent,
		'welcomePage.tileBackground': p.bgWidget, 'welcomePage.tileHoverBackground': p.listHover, 'welcomePage.tileBorder': p.border,
		'walkThrough.embeddedEditorBackground': p.bgSide,
		'extensionButton.prominentBackground': p.accent, 'extensionButton.prominentForeground': p.onAccent, 'extensionButton.prominentHoverBackground': p.buttonHover,
		'extensionBadge.remoteBackground': p.accent, 'extensionBadge.remoteForeground': p.onAccent,
		'extensionIcon.starForeground': p.highlight, 'extensionIcon.verifiedForeground': p.accent,

		// tabs and editor groups
		'editorGroupHeader.tabsBackground': p.bgSide, 'editorGroupHeader.tabsBorder': p.border, 'editorGroupHeader.noTabsBackground': p.bg,
		'editorGroup.border': p.border, 'editorGroup.dropBackground': a(p.accent, '1f'), 'editorGroup.emptyBackground': p.bg,
		'tab.activeBackground': p.bg, 'tab.activeForeground': p.fg, 'tab.activeBorderTop': p.accent, 'tab.activeBorder': p.bg,
		'tab.inactiveBackground': p.bgSide, 'tab.inactiveForeground': p.fgMuted, 'tab.border': p.border,
		'tab.hoverBackground': p.listHover, 'tab.hoverForeground': p.fg,
		'tab.unfocusedActiveBackground': p.bg, 'tab.unfocusedActiveForeground': p.fgMuted, 'tab.unfocusedActiveBorderTop': p.borderStrong,
		'tab.unfocusedInactiveForeground': p.fgMuted, 'tab.unfocusedHoverBackground': p.listHover,
		'tab.activeModifiedBorder': p.highlight, 'tab.inactiveModifiedBorder': a(p.highlight, '99'),

		// editor
		'editor.background': p.bg, 'editor.foreground': p.fg,
		'editorLineNumber.foreground': p.lineNo, 'editorLineNumber.activeForeground': p.fg,
		'editorCursor.foreground': p.accent, 'editor.lineHighlightBackground': p.lineHi, 'editor.lineHighlightBorder': p.lineHi,
		'editor.selectionBackground': p.selection, 'editor.inactiveSelectionBackground': p.selectionHi, 'editor.selectionHighlightBackground': p.selectionHi,
		// Highlight fills stay faint so token text keeps AA; the borders carry the visibility.
		'editor.wordHighlightBackground': a(p.wordHi, HI.word), 'editor.wordHighlightStrongBackground': a(p.wordHi, HI.word),
		'editor.wordHighlightTextBackground': a(p.wordHi, HI.word), 'editor.wordHighlightBorder': a(p.wordHi, '80'), 'editor.wordHighlightStrongBorder': p.wordHi,
		'editor.findMatchBackground': a(p.highlight, HI.find), 'editor.findMatchBorder': p.highlight,
		'editor.findMatchHighlightBackground': a(p.highlight, HI.findAll), 'editor.findMatchHighlightBorder': a(p.highlight, '80'), 'editor.findRangeHighlightBackground': a(p.typeColor, '1a'),
		'editor.rangeHighlightBackground': a(p.typeColor, '14'), 'editor.hoverHighlightBackground': a(p.accent, '1f'),
		'editor.linkedEditingBackground': a(p.keyword, '1f'), 'editor.foldBackground': a(p.typeColor, '14'),
		'editorBracketMatch.background': a(p.accent, '26'), 'editorBracketMatch.border': p.accent,
		'editorBracketHighlight.foreground1': p.accent, 'editorBracketHighlight.foreground2': p.keyword, 'editorBracketHighlight.foreground3': p.param,
		'editorBracketHighlight.foreground4': p.accent, 'editorBracketHighlight.foreground5': p.keyword, 'editorBracketHighlight.foreground6': p.param,
		'editorBracketHighlight.unexpectedBracket.foreground': p.error,
		'editorIndentGuide.background1': p.border, 'editorIndentGuide.activeBackground1': p.borderStrong,
		'editorWhitespace.foreground': p.border, 'editorRuler.foreground': p.border,
		'editorCodeLens.foreground': p.fgDim, 'editorLink.activeForeground': p.accent,
		'editorInlayHint.background': a(p.typeColor, '1a'), 'editorInlayHint.foreground': p.fgMuted,
		'editorLightBulb.foreground': p.highlight, 'editorLightBulbAutoFix.foreground': p.accent,
		'editorError.foreground': p.error, 'editorWarning.foreground': p.warning, 'editorInfo.foreground': p.info, 'editorHint.foreground': p.hint,
		'editorUnnecessaryCode.opacity': '#000000a0',
		'editorGutter.background': p.bg, 'editorGutter.addedBackground': p.added, 'editorGutter.modifiedBackground': p.accent, 'editorGutter.deletedBackground': p.error,
		'editorGutter.foldingControlForeground': p.fgMuted,
		'editorOverviewRuler.border': p.border, 'editorOverviewRuler.errorForeground': p.error, 'editorOverviewRuler.warningForeground': p.warning,
		'editorOverviewRuler.infoForeground': p.info, 'editorOverviewRuler.findMatchForeground': p.highlight, 'editorOverviewRuler.selectionHighlightForeground': p.accent,
		'editorOverviewRuler.addedForeground': p.added, 'editorOverviewRuler.modifiedForeground': p.accent, 'editorOverviewRuler.deletedForeground': p.error,
		'editorWidget.background': p.bgWidget, 'editorWidget.foreground': p.fg, 'editorWidget.border': p.border, 'editorWidget.resizeBorder': p.accent,
		'editorSuggestWidget.background': p.bgWidget, 'editorSuggestWidget.border': p.border, 'editorSuggestWidget.foreground': p.fg,
		'editorSuggestWidget.selectedBackground': p.listSel, 'editorSuggestWidget.selectedForeground': p.fg,
		'editorSuggestWidget.highlightForeground': p.accent, 'editorSuggestWidget.focusHighlightForeground': p.accent,
		'editorHoverWidget.background': p.bgWidget, 'editorHoverWidget.border': p.border, 'editorHoverWidget.foreground': p.fg, 'editorHoverWidget.statusBarBackground': p.bgSide,
		'editorStickyScroll.background': p.bg, 'editorStickyScroll.shadow': p.shadow, 'editorStickyScrollHover.background': p.listHover,
		'peekView.border': p.typeColor, 'peekViewTitle.background': p.bgSide, 'peekViewTitleLabel.foreground': p.fg, 'peekViewTitleDescription.foreground': p.fgMuted,
		'peekViewEditor.background': p.bgWidget, 'peekViewEditor.matchHighlightBackground': a(p.highlight, '33'),
		'peekViewResult.background': p.bgSide, 'peekViewResult.fileForeground': p.fg, 'peekViewResult.lineForeground': p.fgMuted,
		'peekViewResult.selectionBackground': p.listSel, 'peekViewResult.selectionForeground': p.fg, 'peekViewResult.matchHighlightBackground': a(p.highlight, '33'),
		'editorMarkerNavigation.background': p.bgWidget, 'editorMarkerNavigationError.background': p.error, 'editorMarkerNavigationWarning.background': p.warning,
		'minimap.background': p.bg, 'minimap.selectionHighlight': a(p.accent, '66'), 'minimap.findMatchHighlight': a(p.highlight, '99'),
		'minimap.errorHighlight': p.error, 'minimap.warningHighlight': p.warning, 'minimapSlider.background': a(p.borderStrong, '33'),
		'minimapSlider.hoverBackground': a(p.borderStrong, '4d'), 'minimapSlider.activeBackground': a(p.borderStrong, '66'),
		'scrollbarSlider.background': a(p.borderStrong, '40'), 'scrollbarSlider.hoverBackground': a(p.borderStrong, '66'), 'scrollbarSlider.activeBackground': a(p.borderStrong, '8c'),

		// diff and merge
		'diffEditor.insertedTextBackground': a(p.added, '2b'), 'diffEditor.removedTextBackground': a(p.error, '2b'),
		'diffEditor.insertedLineBackground': a(p.added, '14'), 'diffEditor.removedLineBackground': a(p.error, '14'),
		'diffEditor.diagonalFill': p.border, 'diffEditor.border': p.border,
		'diffEditorGutter.insertedLineBackground': a(p.added, '26'), 'diffEditorGutter.removedLineBackground': a(p.error, '26'),
		'merge.currentHeaderBackground': a(p.added, '4d'), 'merge.currentContentBackground': a(p.added, '1a'),
		'merge.incomingHeaderBackground': a(p.accent, '4d'), 'merge.incomingContentBackground': a(p.accent, '1a'),
		'merge.commonHeaderBackground': a(p.typeColor, '4d'), 'merge.commonContentBackground': a(p.typeColor, '1a'), 'merge.border': p.border,
		'mergeEditor.change.background': a(p.accent, '1f'), 'mergeEditor.change.word.background': a(p.accent, '33'),
		'mergeEditor.conflict.unhandledUnfocused.border': p.warning, 'mergeEditor.conflict.unhandledFocused.border': p.warning,
		'mergeEditor.conflict.handledUnfocused.border': p.added, 'mergeEditor.conflict.handledFocused.border': p.added,

		// source control
		'gitDecoration.addedResourceForeground': p.added, 'gitDecoration.modifiedResourceForeground': p.accent, 'gitDecoration.deletedResourceForeground': p.error,
		'gitDecoration.renamedResourceForeground': p.property, 'gitDecoration.untrackedResourceForeground': p.added, 'gitDecoration.ignoredResourceForeground': p.fgDim,
		'gitDecoration.conflictingResourceForeground': p.typeColor, 'gitDecoration.stageModifiedResourceForeground': p.accent, 'gitDecoration.stageDeletedResourceForeground': p.error,
		'gitDecoration.submoduleResourceForeground': p.number,
		'scmGraph.foreground1': p.keyword, 'scmGraph.foreground2': p.accent, 'scmGraph.foreground3': p.string, 'scmGraph.foreground4': p.typeColor, 'scmGraph.foreground5': p.property,

		// terminal
		'terminal.background': p.bg, 'terminal.foreground': p.fg, 'terminal.border': p.border,
		'terminal.selectionBackground': p.selection, 'terminalCursor.foreground': p.accent,
		'terminal.findMatchBackground': a(p.highlight, '4d'), 'terminal.findMatchHighlightBackground': a(p.highlight, '26'),
		'terminalCommandDecoration.defaultBackground': p.fgDim, 'terminalCommandDecoration.successBackground': p.added, 'terminalCommandDecoration.errorBackground': p.error,
		...Object.fromEntries(Object.entries(p.ansi).map(([k, v]) => [`terminal.ansi${k[0].toUpperCase()}${k.slice(1)}`, v])),

		// debugging and testing
		'debugToolBar.background': p.bgWidget, 'debugToolBar.border': p.border,
		'editor.stackFrameHighlightBackground': a(p.highlight, '26'), 'editor.focusedStackFrameHighlightBackground': a(p.added, '26'),
		'debugIcon.breakpointForeground': p.error, 'debugIcon.breakpointDisabledForeground': p.fgDim, 'debugIcon.breakpointUnverifiedForeground': p.fgMuted,
		'debugIcon.startForeground': p.added, 'debugIcon.pauseForeground': p.accent, 'debugIcon.stopForeground': p.error,
		'debugIcon.disconnectForeground': p.error, 'debugIcon.restartForeground': p.added, 'debugIcon.stepOverForeground': p.accent,
		'debugIcon.stepIntoForeground': p.accent, 'debugIcon.stepOutForeground': p.accent, 'debugIcon.continueForeground': p.added,
		'debugConsole.infoForeground': p.info, 'debugConsole.warningForeground': p.warning, 'debugConsole.errorForeground': p.error, 'debugConsole.sourceForeground': p.fgMuted,
		'debugTokenExpression.name': p.typeColor, 'debugTokenExpression.value': p.fg, 'debugTokenExpression.string': p.string,
		'debugTokenExpression.number': p.number, 'debugTokenExpression.boolean': p.constant, 'debugTokenExpression.error': p.error,
		'testing.iconPassed': p.added, 'testing.iconFailed': p.error, 'testing.iconErrored': p.error, 'testing.iconQueued': p.highlight, 'testing.iconSkipped': p.fgDim,
		'problemsErrorIcon.foreground': p.error, 'problemsWarningIcon.foreground': p.warning, 'problemsInfoIcon.foreground': p.info,
		'charts.foreground': p.fg, 'charts.lines': p.fgDim, 'charts.red': p.error, 'charts.blue': p.typeColor, 'charts.yellow': p.accent,
		'charts.orange': p.number, 'charts.green': p.added, 'charts.purple': p.constant,

		// symbols (outline, breadcrumbs, suggest)
		'symbolIcon.functionForeground': p.func, 'symbolIcon.methodForeground': p.func, 'symbolIcon.constructorForeground': p.func,
		'symbolIcon.classForeground': p.typeColor, 'symbolIcon.interfaceForeground': p.typeColor, 'symbolIcon.structForeground': p.typeColor,
		'symbolIcon.typeParameterForeground': p.typeColor, 'symbolIcon.enumeratorForeground': p.typeColor, 'symbolIcon.moduleForeground': p.typeColor,
		'symbolIcon.namespaceForeground': p.typeColor, 'symbolIcon.enumeratorMemberForeground': p.constant, 'symbolIcon.constantForeground': p.constant,
		'symbolIcon.numberForeground': p.number, 'symbolIcon.booleanForeground': p.constant, 'symbolIcon.stringForeground': p.string,
		'symbolIcon.propertyForeground': p.property, 'symbolIcon.fieldForeground': p.property, 'symbolIcon.variableForeground': p.variable,
		'symbolIcon.keywordForeground': p.keyword, 'symbolIcon.eventForeground': p.keyword, 'symbolIcon.operatorForeground': p.punct,
	};

	const tokenColors = [
		{ scope: ['comment', 'punctuation.definition.comment', 'string.comment'], settings: { foreground: p.comment, fontStyle: '' } },
		// Declarations and operators-as-words (function, const, class, new, typeof) take aqua so they stand apart from control flow.
		{ scope: ['storage.type', 'storage.modifier', 'keyword.operator.new', 'keyword.operator.expression', 'keyword.operator.typeof',
			'keyword.operator.instanceof', 'variable.language'], settings: { foreground: p.storage } },
		{ scope: ['keyword', 'keyword.control', 'keyword.other', 'entity.name.tag', 'punctuation.definition.template-expression', 'punctuation.section.embedded', 'markup.heading'],
		settings: { foreground: p.keyword } },
		{ scope: ['keyword.operator', 'punctuation', 'meta.brace', 'punctuation.separator', 'punctuation.terminator', 'punctuation.accessor', 'punctuation.definition.tag'],
			settings: { foreground: p.punct } },
		{ scope: ['string', 'markup.inline.raw', 'markup.fenced_code', 'punctuation.definition.string'], settings: { foreground: p.string } },
		{ scope: ['string.regexp', 'constant.other.character-class', 'constant.character.escape', 'constant.other.placeholder'], settings: { foreground: p.property } },
		{ scope: ['constant.numeric', 'keyword.other.unit'], settings: { foreground: p.number } },
		{ scope: ['constant.language', 'constant.character', 'constant.other', 'support.constant', 'variable.other.enummember',
			'variable.other.constant', 'variable.other.constant.property'], settings: { foreground: p.constant } },
		{ scope: ['entity.name.function', 'support.function', 'meta.function-call entity.name.function', 'variable.function',
			'entity.name.function.member', 'support.function.builtin', 'markup.underline.link', 'string.other.link'], settings: { foreground: p.func } },
		{ scope: ['entity.name.type', 'entity.name.class', 'entity.name.struct', 'entity.name.enum', 'entity.name.interface', 'support.class',
			'support.type', 'entity.other.inherited-class', 'entity.name.namespace', 'entity.name.module', 'storage.type.java', 'storage.type.cs', 'support.type.primitive', 'keyword.other.type',
			'meta.decorator', 'entity.name.function.decorator', 'punctuation.decorator', 'entity.name.type.parameter'], settings: { foreground: p.typeColor } },
		{ scope: ['variable', 'variable.other.readwrite', 'meta.definition.variable', 'support.variable'], settings: { foreground: p.variable } },
		{ scope: ['variable.parameter', 'meta.parameter'], settings: { foreground: p.param } },
		// The `@` of a JSDoc tag (`@param`) takes the tag's declaration aqua instead of punctuation grey.
		{ scope: ['punctuation.definition.block.tag.jsdoc'], settings: { foreground: p.storage } },
		// The `$` sigil (PHP, shell, Perl) takes its variable's color instead of punctuation grey.
		{ scope: ['punctuation.definition.variable'], settings: { foreground: p.variable } },
		{ scope: ['variable.language punctuation.definition.variable'], settings: { foreground: p.storage } },
		{ scope: ['variable.parameter punctuation.definition.variable'], settings: { foreground: p.param } },
		{ scope: ['variable.other.property', 'variable.other.object.property', 'support.variable.property', 'meta.object-literal.key',
			'support.type.property-name', 'entity.other.attribute-name', 'entity.name.tag.yaml', 'meta.property-name'], settings: { foreground: p.property } },
		{ scope: ['markup.heading', 'markup.bold', 'entity.name.section'], settings: { fontStyle: '' } }, // no bold anywhere, by request
		{ scope: ['markup.italic'], settings: { fontStyle: 'italic' } },
		{ scope: ['markup.strikethrough'], settings: { fontStyle: 'strikethrough' } },
		{ scope: ['markup.quote'], settings: { foreground: p.comment, fontStyle: '' } },
		{ scope: ['markup.list.unnumbered', 'markup.list.numbered', 'punctuation.definition.list'], settings: { foreground: p.keyword } },
		{ scope: ['markup.inserted', 'meta.diff.header.to-file'], settings: { foreground: p.added } },
		{ scope: ['markup.deleted', 'meta.diff.header.from-file'], settings: { foreground: p.error } },
		{ scope: ['markup.changed'], settings: { foreground: p.warning } },
		{ scope: ['invalid', 'invalid.illegal'], settings: { foreground: p.error } },
		{ scope: ['invalid.deprecated'], settings: { foreground: p.warning, fontStyle: 'strikethrough' } },
	];

	const semanticTokenColors = {
		namespace: p.typeColor, type: p.typeColor, class: p.typeColor, interface: p.typeColor, struct: p.typeColor, enum: p.typeColor, typeParameter: p.typeColor,
		decorator: p.typeColor, function: p.func, method: p.func, macro: p.constant, parameter: p.param, variable: p.variable, property: p.property,
		enumMember: p.constant, event: p.keyword, keyword: p.keyword, label: p.fgMuted, comment: { foreground: p.comment, italic: false },
		string: p.string, number: p.number, regexp: p.property, operator: p.punct,
		'variable.defaultLibrary': p.constant, 'property.readonly': p.property, '*.deprecated': { strikethrough: true },
	};

	return { $schema: 'vscode://schemas/color-theme', name: p.name, type: p.type, semanticHighlighting: true, colors, tokenColors, semanticTokenColors };
}

// --- run -------------------------------------------------------------------
const themes = [gray, forest];
let failed = 0;
for (const p of themes) {
	for (const [what, fg, on, bg, min] of checks(p)) {
		const r = ratio(fg, bg);
		if (r < min) { failed++; console.error(`FAIL ${p.name}: ${what} ${fg} on ${on} ${bg} = ${r.toFixed(2)} (< ${min})`); }
	}
}
if (failed) { console.error(`${failed} contrast check(s) failed; themes not written.`); process.exit(1); }

const root = new URL('..', import.meta.url);
for (const p of themes) writeFileSync(new URL(`themes/${p.file}`, root), JSON.stringify(build(p), null, '\t') + '\n');
console.log(`All ${themes.reduce((n, p) => n + checks(p).length, 0)} contrast checks pass. Wrote ${themes.map(p => `themes/${p.file}`).join(', ')}.`);
