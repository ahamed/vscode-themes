// Builds themes/*.json from the two palettes below and fails if any text/background
// pair misses WCAG AAA (7:1 text, 3:1 UI boundaries). Run: node scripts/build.mjs
import { writeFileSync } from 'node:fs';

// Colors picked from the sunlit flower-field photo, softened about a third for long sessions:
// zinnia magenta, petunia violet, sky blue, leaf green, marigold, pollen yellow, scarlet coral.
// Role keys: magenta = keywords + brand (badges, active tab), accent = focus/links/buttons,
// func = functions, highlight = find matches and other "look here" marks.
const dark = {
	name: 'Fulera', type: 'dark', uiTheme: 'vs-dark',
	bg: '#151a17', bgSide: '#121613', bgDeep: '#0f1210', bgWidget: '#1b211d', bgInput: '#1b211d',
	lineHi: '#1b211d', border: '#27302a', borderStrong: '#66736a',
	fg: '#e2e4dc', fgMuted: '#bbc1ba', fgDim: '#bac0ba',
	comment: '#7c8b80', punct: '#bbc1b9', lineNo: '#bac0bb',
	magenta: '#ff7ccf', accent: '#7fc6ff', func: '#b899ff', string: '#53c11c', number: '#ff8c28',
	typeColor: '#55b0ff', property: '#ffe862', param: '#72e5d6', highlight: '#ff8c28',
	error: '#ffa8a4', warning: '#ffb53e', info: '#7fc6ff', hint: '#b899ff', added: '#7fe476',
	onAccent: '#0f1210', // text on sky/magenta filled controls
	selection: '#a8457a4d', selectionHi: '#a8457a29', listSel: '#2c2430', listHover: '#1e2520', listInactive: '#232a25',
	buttonHover: '#9ed4ff', secondaryBtn: '#27302a', secondaryBtnHover: '#313b34',
	shadow: '#0000005c',
	ansi: {
		black: '#27302a', red: '#ff7e7e', green: '#88d981', yellow: '#f7d85f', blue: '#6ebeff', magenta: '#ff76b9', cyan: '#63dcd2', white: '#e2e4dc',
		brightBlack: '#a0a8a1', brightRed: '#ff9a94', brightGreen: '#abe7a1', brightYellow: '#fde78f', brightBlue: '#9bd1ff', brightMagenta: '#ff9acb', brightCyan: '#91e8e0', brightWhite: '#f5f7f0',
	},
};

const light = {
	name: 'Fulera Light', type: 'light', uiTheme: 'vs',
	bg: '#faf6f1', bgSide: '#f3eee7', bgDeep: '#ece6de', bgWidget: '#fdfbf8', bgInput: '#fdfbf8',
	lineHi: '#f2ece5', border: '#e0d8cd', borderStrong: '#857d74',
	fg: '#343a35', fgMuted: '#424541', fgDim: '#424540',
	comment: '#636d65', punct: '#414541', lineNo: '#424540',
	magenta: '#880345', accent: '#004481', func: '#4c1fad', string: '#194d09', number: '#633a00',
	typeColor: '#004481', property: '#4f4300', param: '#004c45', highlight: '#633a00',
	error: '#8d0005', warning: '#5d3d00', info: '#004481', hint: '#4c1fad', added: '#0f4e12',
	onAccent: '#ffffff',
	selection: '#b02a6c1c', selectionHi: '#b02a6c12', listSel: '#f0dbe5', listHover: '#efe9e1', listInactive: '#ece5dc',
	buttonHover: '#003462', secondaryBtn: '#e9e2d8', secondaryBtnHover: '#e0d8cc',
	shadow: '#34302d26',
	ansi: {
		black: '#343a35', red: '#a90006', green: '#1b5f1f', yellow: '#655000', blue: '#0c5493', magenta: '#9d185b', cyan: '#085d57', white: '#857d74',
		brightBlack: '#50544f', brightRed: '#a90206', brightGreen: '#1a5f1e', brightYellow: '#665000', brightBlue: '#0c5396', brightMagenta: '#99165b', brightCyan: '#075d57', brightWhite: '#50544f',
	},
};

const TEXT_MIN = 7; // WCAG AAA for all text
// By request, these roles are held to AA (4.5:1) only inside selections and find/word highlights,
// which buys a deeper color; they stay AAA on the editor, current line and widgets.
const AA_IN_HIGHLIGHTS = { dark: ['func', 'magenta', 'number', 'typeColor', 'string'], light: [] };
// By request, comments are muted: AA (4.5:1) on the editor, 3:1 inside selections and find highlights.
const COMMENT_MIN = { plain: 4.5, highlights: 3 };

// Alpha (2-digit hex) of the find/word highlight fills, shared by the theme and the checks.
const HI = { find: '24', findAll: '14', word: '1c' };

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
	const code = ['fg', 'comment', 'punct', 'magenta', 'func', 'string', 'number', 'typeColor', 'property', 'param', 'error', 'warning', 'added'];
	// Code is read on the plain editor, the current line, inside a selection, and in peek/hover widgets.
	const codeSurfaces = { editor: p.bg, lineHighlight: p.lineHi, selection: over(p.selection, p.bg), widget: p.bgWidget,
		findMatch: over(p.highlight + HI.find, p.bg), wordHighlight: over(p.accent + HI.word, p.bg) };
	const out = [];
	const highlights = ['selection', 'findMatch', 'wordHighlight'];
	for (const [s, bg] of Object.entries(codeSurfaces)) for (const k of code)
		out.push([k, p[k], s, bg, k === 'comment' ? COMMENT_MIN[highlights.includes(s) ? 'highlights' : 'plain']
			: AA_IN_HIGHLIGHTS[p.type].includes(k) && highlights.includes(s) ? 4.5 : TEXT_MIN]);
	const ui = [
		['lineNo', p.lineNo, 'editor', p.bg], ['fg', p.fg, 'sidebar', p.bgSide], ['fgMuted', p.fgMuted, 'sidebar', p.bgSide],
		['fgMuted', p.fgMuted, 'statusBar', p.bgDeep], ['fgDim', p.fgDim, 'activityBar', p.bgDeep], ['fgMuted', p.fgMuted, 'inactiveTab', p.bgSide],
		['fg', p.fg, 'listSelection', p.listSel], ['fgMuted', p.fgMuted, 'listSelection', p.listSel], ['cyan', p.accent, 'listSelection', p.listSel],
		['fgMuted', p.fgMuted, 'listHover', p.listHover], ['cyan', p.accent, 'listHover', p.listHover],
		['fg', p.fg, 'input', p.bgInput], ['fgDim', p.fgDim, 'input (placeholder)', p.bgInput], ['fgMuted', p.fgMuted, 'widget', p.bgWidget],
		['onAccent', p.onAccent, 'button', p.accent], ['onAccent', p.onAccent, 'buttonHover', p.buttonHover], ['onAccent', p.onAccent, 'badge', p.magenta],
		['fg', p.fg, 'secondaryButton', p.secondaryBtn], ['cyan', p.accent, 'link on sidebar', p.bgSide],
		['fg', p.fg, 'terminal', p.bg], ['onAccent', p.onAccent, 'errorStatus', p.error], ['onAccent', p.onAccent, 'warningStatus', p.warning],
	].map(r => [...r, TEXT_MIN]);
	const boundaries = [
		['focusBorder', p.accent, 'editor', p.bg], ['focusBorder', p.accent, 'sidebar', p.bgSide], ['focusBorder', p.accent, 'input', p.bgInput],
		['inputBorder', p.borderStrong, 'input', p.bgInput], ['inputBorder', p.borderStrong, 'sidebar', p.bgSide],
		['checkboxBorder', p.borderStrong, 'sidebar', p.bgSide], ['activeTabBorder', p.magenta, 'tab', p.bg], ['cursor', p.magenta, 'editor', p.bg],
	].map(r => [...r, 3]);
	// ANSI: dark themes skip black, light themes skip white (convention; VS Code's minimumContrastRatio also guards).
	const ansi = Object.entries(p.ansi).filter(([k]) => p.type === 'dark' ? !/^black$/.test(k) : !/^white$/.test(k))
		.map(([k, v]) => [`ansi.${k}`, v, 'terminal', p.bg, TEXT_MIN]);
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
		'textCodeBlock.background': p.bgWidget, 'textBlockQuote.background': p.bgSide, 'textBlockQuote.border': p.typeColor,
		'textPreformat.foreground': p.string, 'textPreformat.background': p.bgWidget, 'textSeparator.foreground': p.border,
		'toolbar.hoverBackground': p.listHover, 'toolbar.activeBackground': p.listSel,

		// buttons, badges, inputs
		'button.background': p.accent, 'button.foreground': p.onAccent, 'button.hoverBackground': p.buttonHover, 'button.border': null,
		'button.secondaryBackground': p.secondaryBtn, 'button.secondaryForeground': p.fg, 'button.secondaryHoverBackground': p.secondaryBtnHover,
		'button.separator': a(p.onAccent, '66'),
		'badge.background': p.magenta, 'badge.foreground': p.onAccent,
		'activityBarBadge.background': p.magenta, 'activityBarBadge.foreground': p.onAccent,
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
		'activityBar.activeBorder': p.magenta, 'activityBar.border': p.border, 'activityBar.activeFocusBorder': p.accent,
		'sideBar.background': p.bgSide, 'sideBar.foreground': p.fg, 'sideBar.border': p.border,
		'sideBarTitle.foreground': p.fgMuted, 'sideBarSectionHeader.background': p.bgSide, 'sideBarSectionHeader.foreground': p.fg, 'sideBarSectionHeader.border': p.border,
		'titleBar.activeBackground': p.bgDeep, 'titleBar.activeForeground': p.fg, 'titleBar.inactiveBackground': p.bgDeep, 'titleBar.inactiveForeground': p.fgMuted, 'titleBar.border': p.border,
		'menu.background': p.bgWidget, 'menu.foreground': p.fg, 'menu.selectionBackground': p.listSel, 'menu.selectionForeground': p.fg, 'menu.separatorBackground': p.border, 'menu.border': p.border,
		'menubar.selectionBackground': p.listHover, 'menubar.selectionForeground': p.fg,
		'commandCenter.background': p.bgSide, 'commandCenter.foreground': p.fgMuted, 'commandCenter.activeBackground': p.listHover, 'commandCenter.border': p.border,
		'statusBar.background': p.bgDeep, 'statusBar.foreground': p.fgMuted, 'statusBar.border': p.border,
		'statusBar.debuggingBackground': p.magenta, 'statusBar.debuggingForeground': p.onAccent, 'statusBar.debuggingBorder': p.magenta,
		'statusBar.noFolderBackground': p.bgDeep, 'statusBar.noFolderForeground': p.fgMuted, 'statusBar.focusBorder': p.accent,
		'statusBarItem.hoverBackground': p.listHover, 'statusBarItem.activeBackground': p.listSel, 'statusBarItem.focusBorder': p.accent,
		'statusBarItem.remoteBackground': p.accent, 'statusBarItem.remoteForeground': p.onAccent, 'statusBarItem.remoteHoverBackground': p.buttonHover,
		'statusBarItem.errorBackground': p.error, 'statusBarItem.errorForeground': p.onAccent,
		'statusBarItem.warningBackground': p.warning, 'statusBarItem.warningForeground': p.onAccent,
		'statusBarItem.prominentBackground': p.listSel, 'statusBarItem.prominentForeground': p.fg,
		'panel.background': p.bgSide, 'panel.border': p.border, 'panelTitle.activeForeground': p.fg, 'panelTitle.inactiveForeground': p.fgMuted, 'panelTitle.activeBorder': p.magenta,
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
		'tab.activeBackground': p.bg, 'tab.activeForeground': p.fg, 'tab.activeBorderTop': p.magenta, 'tab.activeBorder': p.bg,
		'tab.inactiveBackground': p.bgSide, 'tab.inactiveForeground': p.fgMuted, 'tab.border': p.border,
		'tab.hoverBackground': p.listHover, 'tab.hoverForeground': p.fg,
		'tab.unfocusedActiveBackground': p.bg, 'tab.unfocusedActiveForeground': p.fgMuted, 'tab.unfocusedActiveBorderTop': p.borderStrong,
		'tab.unfocusedInactiveForeground': p.fgMuted, 'tab.unfocusedHoverBackground': p.listHover,
		'tab.activeModifiedBorder': p.highlight, 'tab.inactiveModifiedBorder': a(p.highlight, '99'),

		// editor
		'editor.background': p.bg, 'editor.foreground': p.fg,
		'editorLineNumber.foreground': p.lineNo, 'editorLineNumber.activeForeground': p.fg,
		'editorCursor.foreground': p.magenta, 'editor.lineHighlightBackground': p.lineHi, 'editor.lineHighlightBorder': p.lineHi,
		'editor.selectionBackground': p.selection, 'editor.inactiveSelectionBackground': p.selectionHi, 'editor.selectionHighlightBackground': p.selectionHi,
		// Highlight fills stay faint so token text keeps AA; the borders carry the visibility.
		'editor.wordHighlightBackground': a(p.accent, HI.word), 'editor.wordHighlightStrongBackground': a(p.accent, HI.word),
		'editor.wordHighlightTextBackground': a(p.accent, HI.word), 'editor.wordHighlightBorder': a(p.accent, '80'), 'editor.wordHighlightStrongBorder': p.accent,
		'editor.findMatchBackground': a(p.highlight, HI.find), 'editor.findMatchBorder': p.highlight,
		'editor.findMatchHighlightBackground': a(p.highlight, HI.findAll), 'editor.findMatchHighlightBorder': a(p.highlight, '80'), 'editor.findRangeHighlightBackground': a(p.typeColor, '1a'),
		'editor.rangeHighlightBackground': a(p.typeColor, '14'), 'editor.hoverHighlightBackground': a(p.accent, '1f'),
		'editor.linkedEditingBackground': a(p.magenta, '1f'), 'editor.foldBackground': a(p.typeColor, '14'),
		'editorBracketMatch.background': a(p.accent, '26'), 'editorBracketMatch.border': p.accent,
		'editorBracketHighlight.foreground1': p.string, 'editorBracketHighlight.foreground2': p.typeColor, 'editorBracketHighlight.foreground3': p.accent,
		'editorBracketHighlight.foreground4': p.number, 'editorBracketHighlight.foreground5': p.property, 'editorBracketHighlight.foreground6': p.magenta,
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
		'editorOverviewRuler.infoForeground': p.info, 'editorOverviewRuler.findMatchForeground': p.highlight, 'editorOverviewRuler.selectionHighlightForeground': p.magenta,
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
		'minimap.background': p.bg, 'minimap.selectionHighlight': a(p.magenta, '66'), 'minimap.findMatchHighlight': a(p.highlight, '99'),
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
		'scmGraph.foreground1': p.magenta, 'scmGraph.foreground2': p.accent, 'scmGraph.foreground3': p.string, 'scmGraph.foreground4': p.typeColor, 'scmGraph.foreground5': p.property,

		// terminal
		'terminal.background': p.bg, 'terminal.foreground': p.fg, 'terminal.border': p.border,
		'terminal.selectionBackground': p.selection, 'terminalCursor.foreground': p.magenta,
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
		'debugTokenExpression.number': p.number, 'debugTokenExpression.boolean': p.number, 'debugTokenExpression.error': p.error,
		'testing.iconPassed': p.added, 'testing.iconFailed': p.error, 'testing.iconErrored': p.error, 'testing.iconQueued': p.highlight, 'testing.iconSkipped': p.fgDim,
		'problemsErrorIcon.foreground': p.error, 'problemsWarningIcon.foreground': p.warning, 'problemsInfoIcon.foreground': p.info,
		'charts.foreground': p.fg, 'charts.lines': p.fgDim, 'charts.red': p.error, 'charts.blue': p.accent, 'charts.yellow': p.highlight,
		'charts.orange': p.number, 'charts.green': p.added, 'charts.purple': p.typeColor,

		// symbols (outline, breadcrumbs, suggest)
		'symbolIcon.functionForeground': p.func, 'symbolIcon.methodForeground': p.func, 'symbolIcon.constructorForeground': p.func,
		'symbolIcon.classForeground': p.typeColor, 'symbolIcon.interfaceForeground': p.typeColor, 'symbolIcon.structForeground': p.typeColor,
		'symbolIcon.typeParameterForeground': p.typeColor, 'symbolIcon.enumeratorForeground': p.typeColor, 'symbolIcon.moduleForeground': p.typeColor,
		'symbolIcon.namespaceForeground': p.typeColor, 'symbolIcon.enumeratorMemberForeground': p.number, 'symbolIcon.constantForeground': p.number,
		'symbolIcon.numberForeground': p.number, 'symbolIcon.booleanForeground': p.number, 'symbolIcon.stringForeground': p.string,
		'symbolIcon.propertyForeground': p.property, 'symbolIcon.fieldForeground': p.property, 'symbolIcon.variableForeground': p.fg,
		'symbolIcon.keywordForeground': p.magenta, 'symbolIcon.eventForeground': p.magenta, 'symbolIcon.operatorForeground': p.punct,
	};

	const tokenColors = [
		{ scope: ['comment', 'punctuation.definition.comment', 'string.comment'], settings: { foreground: p.comment, fontStyle: '' } },
		{ scope: ['keyword', 'storage.type', 'storage.modifier', 'keyword.control', 'keyword.operator.new', 'keyword.operator.expression',
			'keyword.operator.typeof', 'keyword.operator.instanceof', 'keyword.other', 'variable.language', 'support.type.primitive',
			'entity.name.tag', 'punctuation.definition.template-expression', 'punctuation.section.embedded', 'markup.heading'],
		settings: { foreground: p.magenta } },
		{ scope: ['keyword.operator', 'punctuation', 'meta.brace', 'punctuation.separator', 'punctuation.terminator', 'punctuation.accessor', 'punctuation.definition.tag'],
			settings: { foreground: p.punct } },
		{ scope: ['string', 'markup.inline.raw', 'markup.fenced_code', 'punctuation.definition.string'], settings: { foreground: p.string } },
		{ scope: ['string.regexp', 'constant.other.character-class', 'constant.character.escape', 'constant.other.placeholder'], settings: { foreground: p.property } },
		{ scope: ['constant.numeric', 'constant.language', 'constant.character', 'constant.other', 'support.constant', 'keyword.other.unit',
			'variable.other.enummember', 'variable.other.constant.property'], settings: { foreground: p.number } },
		{ scope: ['entity.name.function', 'support.function', 'meta.function-call entity.name.function', 'variable.function',
			'entity.name.function.member', 'support.function.builtin', 'markup.underline.link', 'string.other.link'], settings: { foreground: p.func } },
		{ scope: ['entity.name.type', 'entity.name.class', 'entity.name.struct', 'entity.name.enum', 'entity.name.interface', 'support.class',
			'support.type', 'entity.other.inherited-class', 'entity.name.namespace', 'entity.name.module', 'storage.type.java', 'storage.type.cs',
			'meta.decorator', 'entity.name.function.decorator', 'punctuation.decorator', 'entity.name.type.parameter'], settings: { foreground: p.typeColor } },
		{ scope: ['variable', 'variable.other.readwrite', 'meta.definition.variable', 'support.variable'], settings: { foreground: p.fg } },
		{ scope: ['variable.parameter', 'meta.parameter'], settings: { foreground: p.param } },
		// The `$` sigil (PHP, shell, Perl) takes its variable's color instead of punctuation grey.
		{ scope: ['punctuation.definition.variable'], settings: { foreground: p.fg } },
		{ scope: ['variable.language punctuation.definition.variable'], settings: { foreground: p.magenta } },
		{ scope: ['variable.parameter punctuation.definition.variable'], settings: { foreground: p.param } },
		{ scope: ['variable.other.property', 'variable.other.object.property', 'support.variable.property', 'meta.object-literal.key',
			'support.type.property-name', 'entity.other.attribute-name', 'entity.name.tag.yaml', 'meta.property-name'], settings: { foreground: p.property } },
		{ scope: ['markup.heading', 'markup.bold', 'entity.name.section'], settings: { fontStyle: '' } }, // no bold anywhere, by request
		{ scope: ['markup.italic'], settings: { fontStyle: 'italic' } },
		{ scope: ['markup.strikethrough'], settings: { fontStyle: 'strikethrough' } },
		{ scope: ['markup.quote'], settings: { foreground: p.comment, fontStyle: '' } },
		{ scope: ['markup.list.unnumbered', 'markup.list.numbered', 'punctuation.definition.list'], settings: { foreground: p.magenta } },
		{ scope: ['markup.inserted', 'meta.diff.header.to-file'], settings: { foreground: p.added } },
		{ scope: ['markup.deleted', 'meta.diff.header.from-file'], settings: { foreground: p.error } },
		{ scope: ['markup.changed'], settings: { foreground: p.warning } },
		{ scope: ['invalid', 'invalid.illegal'], settings: { foreground: p.error } },
		{ scope: ['invalid.deprecated'], settings: { foreground: p.warning, fontStyle: 'strikethrough' } },
	];

	const semanticTokenColors = {
		namespace: p.typeColor, type: p.typeColor, class: p.typeColor, interface: p.typeColor, struct: p.typeColor, enum: p.typeColor, typeParameter: p.typeColor,
		decorator: p.typeColor, function: p.func, method: p.func, macro: p.number, parameter: p.param, variable: p.fg, property: p.property,
		enumMember: p.number, event: p.magenta, keyword: p.magenta, label: p.fgMuted, comment: { foreground: p.comment, italic: false },
		string: p.string, number: p.number, regexp: p.property, operator: p.punct,
		'variable.defaultLibrary': p.number, 'property.readonly': p.property, '*.deprecated': { strikethrough: true },
	};

	return { $schema: 'vscode://schemas/color-theme', name: p.name, type: p.type, semanticHighlighting: true, colors, tokenColors, semanticTokenColors };
}

// --- run -------------------------------------------------------------------
let failed = 0;
for (const p of [dark, light]) {
	for (const [what, fg, on, bg, min] of checks(p)) {
		const r = ratio(fg, bg);
		if (r < min) { failed++; console.error(`FAIL ${p.name}: ${what} ${fg} on ${on} ${bg} = ${r.toFixed(2)} (< ${min})`); }
	}
}
if (failed) { console.error(`${failed} contrast check(s) failed; themes not written.`); process.exit(1); }

const root = new URL('..', import.meta.url);
writeFileSync(new URL('themes/fulera-color-theme.json', root), JSON.stringify(build(dark), null, '\t') + '\n');
writeFileSync(new URL('themes/fulera-light-color-theme.json', root), JSON.stringify(build(light), null, '\t') + '\n');
console.log(`All ${checks(dark).length + checks(light).length} contrast checks pass. Wrote themes/fulera-color-theme.json and themes/fulera-light-color-theme.json.`);
