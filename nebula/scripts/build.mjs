// Builds themes/*.json from the two palettes below and fails if any text/background
// pair misses WCAG AA (4.5:1 text, 3:1 UI boundaries). Run: node scripts/build.mjs
import { writeFileSync } from 'node:fs';

// Colors picked from the Eagle Nebula "Pillars of Creation" photo:
// sky slate, nebula rose, pillar-tip peach, star-core cream, star cyan, haze lavender.
const dark = {
	name: 'Nebula Pillars', type: 'dark', uiTheme: 'vs-dark',
	bg: '#16171f', bgSide: '#13141a', bgDeep: '#101117', bgWidget: '#1d1e28', bgInput: '#1d1e28',
	lineHi: '#1d1e28', border: '#2a2b38', borderStrong: '#6d6980',
	fg: '#d9d5de', fgMuted: '#a39eae', fgDim: '#8e899c',
	comment: '#8a8399', punct: '#a8a3b4', lineNo: '#86818f',
	rose: '#ee8a93', cyan: '#7fc6dd', cream: '#e5c992', peach: '#f0a77f',
	lavender: '#c3a8e3', teal: '#8ccfc2', param: '#b6c3ec',
	error: '#ff7a5c', warning: '#e8b45c', info: '#7fc6dd', hint: '#c3a8e3', added: '#8cd0a4',
	onAccent: '#11131a', // text on cyan/rose filled controls
	selection: '#8a4a624d', selectionHi: '#8a4a6229', listSel: '#2c2532', listHover: '#1f2029', listInactive: '#23232e',
	buttonHover: '#9bd3e6', secondaryBtn: '#2a2b38', secondaryBtnHover: '#343545',
	shadow: '#0000005c',
	ansi: {
		black: '#2a2b36', red: '#f0787a', green: '#8cd0a4', yellow: '#e5c992', blue: '#88aae8', magenta: '#d79ad8', cyan: '#7fc6dd', white: '#d9d5de',
		brightBlack: '#8e899c', brightRed: '#ff9a92', brightGreen: '#a8e0bb', brightYellow: '#f0dcae', brightBlue: '#a6c0f0', brightMagenta: '#e6b6e7', brightCyan: '#a3d8e9', brightWhite: '#f2eff5',
	},
};

const light = {
	name: 'Nebula Pillars Light', type: 'light', uiTheme: 'vs',
	bg: '#f6f2ef', bgSide: '#efe9e5', bgDeep: '#e9e2dd', bgWidget: '#fbf9f7', bgInput: '#fbf9f7',
	lineHi: '#efe7e3', border: '#ddd3cd', borderStrong: '#857b86',
	fg: '#3a3340', fgMuted: '#5f5765', fgDim: '#665e6b',
	comment: '#706476', punct: '#5f5866', lineNo: '#6f6772',
	rose: '#a83549', cyan: '#1a6580', cream: '#7d580c', peach: '#9a471d',
	lavender: '#6e46a6', teal: '#186a5e', param: '#45559c',
	error: '#b02f16', warning: '#815500', info: '#1a6580', hint: '#6e46a6', added: '#256b42',
	onAccent: '#ffffff',
	selection: '#a835491c', selectionHi: '#a8354912', listSel: '#ead9dc', listHover: '#ede5e1', listInactive: '#e8e0dc',
	buttonHover: '#185a72', secondaryBtn: '#e6ddd8', secondaryBtnHover: '#ddd2cc',
	shadow: '#3a334026',
	ansi: {
		black: '#3a3340', red: '#b8323c', green: '#2b7a4b', yellow: '#86600f', blue: '#3559a8', magenta: '#93408f', cyan: '#1d6c88', white: '#8f8590',
		brightBlack: '#6b6370', brightRed: '#a52a33', brightGreen: '#236b40', brightYellow: '#74530c', brightBlue: '#2c4c95', brightMagenta: '#82367e', brightCyan: '#185a72', brightWhite: '#5f5765',
	},
};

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
	const code = ['fg', 'comment', 'punct', 'rose', 'cyan', 'cream', 'peach', 'lavender', 'teal', 'param', 'error', 'warning', 'added'];
	// Code is read on the plain editor, the current line, inside a selection, and in peek/hover widgets.
	const codeSurfaces = { editor: p.bg, lineHighlight: p.lineHi, selection: over(p.selection, p.bg), widget: p.bgWidget,
		findMatch: over(p.cream + HI.find, p.bg), wordHighlight: over(p.cyan + HI.word, p.bg) };
	const out = [];
	// By request, comments are muted: AA (4.5:1) on the editor, 3:1 inside selections and find highlights.
	const highlights = ['selection', 'findMatch', 'wordHighlight'];
	for (const [s, bg] of Object.entries(codeSurfaces)) for (const k of code)
		out.push([k, p[k], s, bg, k === 'comment' && highlights.includes(s) ? 3 : 4.5]);
	const ui = [
		['lineNo', p.lineNo, 'editor', p.bg], ['fg', p.fg, 'sidebar', p.bgSide], ['fgMuted', p.fgMuted, 'sidebar', p.bgSide],
		['fgMuted', p.fgMuted, 'statusBar', p.bgDeep], ['fgDim', p.fgDim, 'activityBar', p.bgDeep], ['fgMuted', p.fgMuted, 'inactiveTab', p.bgSide],
		['fg', p.fg, 'listSelection', p.listSel], ['fgMuted', p.fgMuted, 'listSelection', p.listSel], ['cyan', p.cyan, 'listSelection', p.listSel],
		['fgMuted', p.fgMuted, 'listHover', p.listHover], ['cyan', p.cyan, 'listHover', p.listHover],
		['fg', p.fg, 'input', p.bgInput], ['fgDim', p.fgDim, 'input (placeholder)', p.bgInput], ['fgMuted', p.fgMuted, 'widget', p.bgWidget],
		['onAccent', p.onAccent, 'button', p.cyan], ['onAccent', p.onAccent, 'buttonHover', p.buttonHover], ['onAccent', p.onAccent, 'badge', p.rose],
		['fg', p.fg, 'secondaryButton', p.secondaryBtn], ['cyan', p.cyan, 'link on sidebar', p.bgSide],
		['fg', p.fg, 'terminal', p.bg], ['onAccent', p.onAccent, 'errorStatus', p.error], ['onAccent', p.onAccent, 'warningStatus', p.warning],
	].map(r => [...r, 4.5]);
	const boundaries = [
		['focusBorder', p.cyan, 'editor', p.bg], ['focusBorder', p.cyan, 'sidebar', p.bgSide], ['focusBorder', p.cyan, 'input', p.bgInput],
		['inputBorder', p.borderStrong, 'input', p.bgInput], ['inputBorder', p.borderStrong, 'sidebar', p.bgSide],
		['checkboxBorder', p.borderStrong, 'sidebar', p.bgSide], ['activeTabBorder', p.rose, 'tab', p.bg], ['cursor', p.rose, 'editor', p.bg],
	].map(r => [...r, 3]);
	// ANSI: dark themes skip black, light themes skip white (convention; VS Code's minimumContrastRatio also guards).
	const ansi = Object.entries(p.ansi).filter(([k]) => p.type === 'dark' ? !/^black$/.test(k) : !/^white$/.test(k))
		.map(([k, v]) => [`ansi.${k}`, v, 'terminal', p.bg, 4.5]);
	return [...out, ...ui, ...boundaries, ...ansi];
}

// --- theme -------------------------------------------------------------------
const a = (hex, alpha) => hex + alpha; // append 2-digit hex alpha

function build(p) {
	const colors = {
		// base
		'foreground': p.fg, 'descriptionForeground': p.fgMuted, 'disabledForeground': p.fgDim, 'errorForeground': p.error,
		'icon.foreground': p.fgMuted, 'focusBorder': p.cyan, 'contrastBorder': null, 'widget.shadow': p.shadow, 'widget.border': p.border,
		'selection.background': p.selection, 'sash.hoverBorder': p.cyan, 'scrollbar.shadow': p.shadow,
		'textLink.foreground': p.cyan, 'textLink.activeForeground': p.buttonHover,
		'textCodeBlock.background': p.bgWidget, 'textBlockQuote.background': p.bgSide, 'textBlockQuote.border': p.lavender,
		'textPreformat.foreground': p.cream, 'textPreformat.background': p.bgWidget, 'textSeparator.foreground': p.border,
		'toolbar.hoverBackground': p.listHover, 'toolbar.activeBackground': p.listSel,

		// buttons, badges, inputs
		'button.background': p.cyan, 'button.foreground': p.onAccent, 'button.hoverBackground': p.buttonHover, 'button.border': null,
		'button.secondaryBackground': p.secondaryBtn, 'button.secondaryForeground': p.fg, 'button.secondaryHoverBackground': p.secondaryBtnHover,
		'button.separator': a(p.onAccent, '66'),
		'badge.background': p.rose, 'badge.foreground': p.onAccent,
		'activityBarBadge.background': p.rose, 'activityBarBadge.foreground': p.onAccent,
		'input.background': p.bgInput, 'input.foreground': p.fg, 'input.border': p.borderStrong, 'input.placeholderForeground': p.fgDim,
		'inputOption.activeBackground': a(p.cyan, '33'), 'inputOption.activeBorder': p.cyan, 'inputOption.activeForeground': p.fg,
		'inputValidation.errorBackground': p.bgWidget, 'inputValidation.errorBorder': p.error, 'inputValidation.errorForeground': p.fg,
		'inputValidation.warningBackground': p.bgWidget, 'inputValidation.warningBorder': p.warning, 'inputValidation.warningForeground': p.fg,
		'inputValidation.infoBackground': p.bgWidget, 'inputValidation.infoBorder': p.info, 'inputValidation.infoForeground': p.fg,
		'dropdown.background': p.bgInput, 'dropdown.listBackground': p.bgWidget, 'dropdown.border': p.borderStrong, 'dropdown.foreground': p.fg,
		'checkbox.background': p.bgInput, 'checkbox.border': p.borderStrong, 'checkbox.foreground': p.fg, 'checkbox.selectBackground': p.bgWidget, 'checkbox.selectBorder': p.cyan,
		'keybindingLabel.background': p.bgWidget, 'keybindingLabel.foreground': p.fg, 'keybindingLabel.border': p.border, 'keybindingLabel.bottomBorder': p.borderStrong,
		'progressBar.background': p.cyan,

		// lists and trees
		'list.activeSelectionBackground': p.listSel, 'list.activeSelectionForeground': p.fg, 'list.activeSelectionIconForeground': p.fg,
		'list.inactiveSelectionBackground': p.listInactive, 'list.inactiveSelectionForeground': p.fg,
		'list.hoverBackground': p.listHover, 'list.hoverForeground': p.fg,
		'list.focusOutline': p.cyan, 'list.focusAndSelectionOutline': p.cyan, 'list.inactiveFocusOutline': p.borderStrong,
		'list.highlightForeground': p.cyan, 'list.focusHighlightForeground': p.cyan,
		'list.errorForeground': p.error, 'list.warningForeground': p.warning, 'list.invalidItemForeground': p.error,
		'list.dropBackground': a(p.cyan, '26'), 'tree.indentGuidesStroke': p.border, 'tree.inactiveIndentGuidesStroke': a(p.border, '99'),
		'listFilterWidget.background': p.bgWidget, 'listFilterWidget.outline': p.cyan, 'listFilterWidget.noMatchesOutline': p.error,
		'quickInput.background': p.bgWidget, 'quickInput.foreground': p.fg, 'quickInputTitle.background': p.bgSide,
		'quickInputList.focusBackground': p.listSel, 'quickInputList.focusForeground': p.fg, 'pickerGroup.foreground': p.lavender, 'pickerGroup.border': p.border,

		// workbench chrome
		'activityBar.background': p.bgDeep, 'activityBar.foreground': p.fg, 'activityBar.inactiveForeground': p.fgDim,
		'activityBar.activeBorder': p.rose, 'activityBar.border': p.border, 'activityBar.activeFocusBorder': p.cyan,
		'sideBar.background': p.bgSide, 'sideBar.foreground': p.fg, 'sideBar.border': p.border,
		'sideBarTitle.foreground': p.fgMuted, 'sideBarSectionHeader.background': p.bgSide, 'sideBarSectionHeader.foreground': p.fg, 'sideBarSectionHeader.border': p.border,
		'titleBar.activeBackground': p.bgDeep, 'titleBar.activeForeground': p.fg, 'titleBar.inactiveBackground': p.bgDeep, 'titleBar.inactiveForeground': p.fgMuted, 'titleBar.border': p.border,
		'menu.background': p.bgWidget, 'menu.foreground': p.fg, 'menu.selectionBackground': p.listSel, 'menu.selectionForeground': p.fg, 'menu.separatorBackground': p.border, 'menu.border': p.border,
		'menubar.selectionBackground': p.listHover, 'menubar.selectionForeground': p.fg,
		'commandCenter.background': p.bgSide, 'commandCenter.foreground': p.fgMuted, 'commandCenter.activeBackground': p.listHover, 'commandCenter.border': p.border,
		'statusBar.background': p.bgDeep, 'statusBar.foreground': p.fgMuted, 'statusBar.border': p.border,
		'statusBar.debuggingBackground': p.rose, 'statusBar.debuggingForeground': p.onAccent, 'statusBar.debuggingBorder': p.rose,
		'statusBar.noFolderBackground': p.bgDeep, 'statusBar.noFolderForeground': p.fgMuted, 'statusBar.focusBorder': p.cyan,
		'statusBarItem.hoverBackground': p.listHover, 'statusBarItem.activeBackground': p.listSel, 'statusBarItem.focusBorder': p.cyan,
		'statusBarItem.remoteBackground': p.cyan, 'statusBarItem.remoteForeground': p.onAccent, 'statusBarItem.remoteHoverBackground': p.buttonHover,
		'statusBarItem.errorBackground': p.error, 'statusBarItem.errorForeground': p.onAccent,
		'statusBarItem.warningBackground': p.warning, 'statusBarItem.warningForeground': p.onAccent,
		'statusBarItem.prominentBackground': p.listSel, 'statusBarItem.prominentForeground': p.fg,
		'panel.background': p.bgSide, 'panel.border': p.border, 'panelTitle.activeForeground': p.fg, 'panelTitle.inactiveForeground': p.fgMuted, 'panelTitle.activeBorder': p.rose,
		'panelSection.border': p.border, 'panelInput.border': p.borderStrong,
		'notifications.background': p.bgWidget, 'notifications.foreground': p.fg, 'notifications.border': p.border,
		'notificationCenterHeader.background': p.bgSide, 'notificationCenterHeader.foreground': p.fg, 'notificationToast.border': p.border, 'notificationCenter.border': p.border,
		'notificationsErrorIcon.foreground': p.error, 'notificationsWarningIcon.foreground': p.warning, 'notificationsInfoIcon.foreground': p.info,
		'banner.background': p.listSel, 'banner.foreground': p.fg, 'banner.iconForeground': p.cyan,
		'breadcrumb.foreground': p.fgMuted, 'breadcrumb.focusForeground': p.fg, 'breadcrumb.activeSelectionForeground': p.fg, 'breadcrumbPicker.background': p.bgWidget,
		'settings.headerForeground': p.fg, 'settings.modifiedItemIndicator': p.cyan, 'settings.focusedRowBackground': p.listHover, 'settings.rowHoverBackground': p.listHover, 'settings.focusedRowBorder': p.cyan,
		'welcomePage.tileBackground': p.bgWidget, 'welcomePage.tileHoverBackground': p.listHover, 'welcomePage.tileBorder': p.border,
		'walkThrough.embeddedEditorBackground': p.bgSide,
		'extensionButton.prominentBackground': p.cyan, 'extensionButton.prominentForeground': p.onAccent, 'extensionButton.prominentHoverBackground': p.buttonHover,
		'extensionBadge.remoteBackground': p.cyan, 'extensionBadge.remoteForeground': p.onAccent,
		'extensionIcon.starForeground': p.cream, 'extensionIcon.verifiedForeground': p.cyan,

		// tabs and editor groups
		'editorGroupHeader.tabsBackground': p.bgSide, 'editorGroupHeader.tabsBorder': p.border, 'editorGroupHeader.noTabsBackground': p.bg,
		'editorGroup.border': p.border, 'editorGroup.dropBackground': a(p.cyan, '1f'), 'editorGroup.emptyBackground': p.bg,
		'tab.activeBackground': p.bg, 'tab.activeForeground': p.fg, 'tab.activeBorderTop': p.rose, 'tab.activeBorder': p.bg,
		'tab.inactiveBackground': p.bgSide, 'tab.inactiveForeground': p.fgMuted, 'tab.border': p.border,
		'tab.hoverBackground': p.listHover, 'tab.hoverForeground': p.fg,
		'tab.unfocusedActiveBackground': p.bg, 'tab.unfocusedActiveForeground': p.fgMuted, 'tab.unfocusedActiveBorderTop': p.borderStrong,
		'tab.unfocusedInactiveForeground': p.fgMuted, 'tab.unfocusedHoverBackground': p.listHover,
		'tab.activeModifiedBorder': p.cream, 'tab.inactiveModifiedBorder': a(p.cream, '99'),

		// editor
		'editor.background': p.bg, 'editor.foreground': p.fg,
		'editorLineNumber.foreground': p.lineNo, 'editorLineNumber.activeForeground': p.fg,
		'editorCursor.foreground': p.rose, 'editor.lineHighlightBackground': p.lineHi, 'editor.lineHighlightBorder': p.lineHi,
		'editor.selectionBackground': p.selection, 'editor.inactiveSelectionBackground': p.selectionHi, 'editor.selectionHighlightBackground': p.selectionHi,
		// Highlight fills stay faint so token text keeps AA; the borders carry the visibility.
		'editor.wordHighlightBackground': a(p.cyan, HI.word), 'editor.wordHighlightStrongBackground': a(p.cyan, HI.word),
		'editor.wordHighlightTextBackground': a(p.cyan, HI.word), 'editor.wordHighlightBorder': a(p.cyan, '80'), 'editor.wordHighlightStrongBorder': p.cyan,
		'editor.findMatchBackground': a(p.cream, HI.find), 'editor.findMatchBorder': p.cream,
		'editor.findMatchHighlightBackground': a(p.cream, HI.findAll), 'editor.findMatchHighlightBorder': a(p.cream, '80'), 'editor.findRangeHighlightBackground': a(p.lavender, '1a'),
		'editor.rangeHighlightBackground': a(p.lavender, '14'), 'editor.hoverHighlightBackground': a(p.cyan, '1f'),
		'editor.linkedEditingBackground': a(p.rose, '1f'), 'editor.foldBackground': a(p.lavender, '14'),
		'editorBracketMatch.background': a(p.cyan, '26'), 'editorBracketMatch.border': p.cyan,
		'editorBracketHighlight.foreground1': p.cream, 'editorBracketHighlight.foreground2': p.lavender, 'editorBracketHighlight.foreground3': p.cyan,
		'editorBracketHighlight.foreground4': p.peach, 'editorBracketHighlight.foreground5': p.teal, 'editorBracketHighlight.foreground6': p.rose,
		'editorBracketHighlight.unexpectedBracket.foreground': p.error,
		'editorIndentGuide.background1': p.border, 'editorIndentGuide.activeBackground1': p.borderStrong,
		'editorWhitespace.foreground': p.border, 'editorRuler.foreground': p.border,
		'editorCodeLens.foreground': p.fgDim, 'editorLink.activeForeground': p.cyan,
		'editorInlayHint.background': a(p.lavender, '1a'), 'editorInlayHint.foreground': p.fgMuted,
		'editorLightBulb.foreground': p.cream, 'editorLightBulbAutoFix.foreground': p.cyan,
		'editorError.foreground': p.error, 'editorWarning.foreground': p.warning, 'editorInfo.foreground': p.info, 'editorHint.foreground': p.hint,
		'editorUnnecessaryCode.opacity': '#000000a0',
		'editorGutter.background': p.bg, 'editorGutter.addedBackground': p.added, 'editorGutter.modifiedBackground': p.cyan, 'editorGutter.deletedBackground': p.error,
		'editorGutter.foldingControlForeground': p.fgMuted,
		'editorOverviewRuler.border': p.border, 'editorOverviewRuler.errorForeground': p.error, 'editorOverviewRuler.warningForeground': p.warning,
		'editorOverviewRuler.infoForeground': p.info, 'editorOverviewRuler.findMatchForeground': p.cream, 'editorOverviewRuler.selectionHighlightForeground': p.rose,
		'editorOverviewRuler.addedForeground': p.added, 'editorOverviewRuler.modifiedForeground': p.cyan, 'editorOverviewRuler.deletedForeground': p.error,
		'editorWidget.background': p.bgWidget, 'editorWidget.foreground': p.fg, 'editorWidget.border': p.border, 'editorWidget.resizeBorder': p.cyan,
		'editorSuggestWidget.background': p.bgWidget, 'editorSuggestWidget.border': p.border, 'editorSuggestWidget.foreground': p.fg,
		'editorSuggestWidget.selectedBackground': p.listSel, 'editorSuggestWidget.selectedForeground': p.fg,
		'editorSuggestWidget.highlightForeground': p.cyan, 'editorSuggestWidget.focusHighlightForeground': p.cyan,
		'editorHoverWidget.background': p.bgWidget, 'editorHoverWidget.border': p.border, 'editorHoverWidget.foreground': p.fg, 'editorHoverWidget.statusBarBackground': p.bgSide,
		'editorStickyScroll.background': p.bg, 'editorStickyScroll.shadow': p.shadow, 'editorStickyScrollHover.background': p.listHover,
		'peekView.border': p.lavender, 'peekViewTitle.background': p.bgSide, 'peekViewTitleLabel.foreground': p.fg, 'peekViewTitleDescription.foreground': p.fgMuted,
		'peekViewEditor.background': p.bgWidget, 'peekViewEditor.matchHighlightBackground': a(p.cream, '33'),
		'peekViewResult.background': p.bgSide, 'peekViewResult.fileForeground': p.fg, 'peekViewResult.lineForeground': p.fgMuted,
		'peekViewResult.selectionBackground': p.listSel, 'peekViewResult.selectionForeground': p.fg, 'peekViewResult.matchHighlightBackground': a(p.cream, '33'),
		'editorMarkerNavigation.background': p.bgWidget, 'editorMarkerNavigationError.background': p.error, 'editorMarkerNavigationWarning.background': p.warning,
		'minimap.background': p.bg, 'minimap.selectionHighlight': a(p.rose, '66'), 'minimap.findMatchHighlight': a(p.cream, '99'),
		'minimap.errorHighlight': p.error, 'minimap.warningHighlight': p.warning, 'minimapSlider.background': a(p.borderStrong, '33'),
		'minimapSlider.hoverBackground': a(p.borderStrong, '4d'), 'minimapSlider.activeBackground': a(p.borderStrong, '66'),
		'scrollbarSlider.background': a(p.borderStrong, '40'), 'scrollbarSlider.hoverBackground': a(p.borderStrong, '66'), 'scrollbarSlider.activeBackground': a(p.borderStrong, '8c'),

		// diff and merge
		'diffEditor.insertedTextBackground': a(p.added, '2b'), 'diffEditor.removedTextBackground': a(p.error, '2b'),
		'diffEditor.insertedLineBackground': a(p.added, '14'), 'diffEditor.removedLineBackground': a(p.error, '14'),
		'diffEditor.diagonalFill': p.border, 'diffEditor.border': p.border,
		'diffEditorGutter.insertedLineBackground': a(p.added, '26'), 'diffEditorGutter.removedLineBackground': a(p.error, '26'),
		'merge.currentHeaderBackground': a(p.added, '4d'), 'merge.currentContentBackground': a(p.added, '1a'),
		'merge.incomingHeaderBackground': a(p.cyan, '4d'), 'merge.incomingContentBackground': a(p.cyan, '1a'),
		'merge.commonHeaderBackground': a(p.lavender, '4d'), 'merge.commonContentBackground': a(p.lavender, '1a'), 'merge.border': p.border,
		'mergeEditor.change.background': a(p.cyan, '1f'), 'mergeEditor.change.word.background': a(p.cyan, '33'),
		'mergeEditor.conflict.unhandledUnfocused.border': p.warning, 'mergeEditor.conflict.unhandledFocused.border': p.warning,
		'mergeEditor.conflict.handledUnfocused.border': p.added, 'mergeEditor.conflict.handledFocused.border': p.added,

		// source control
		'gitDecoration.addedResourceForeground': p.added, 'gitDecoration.modifiedResourceForeground': p.cyan, 'gitDecoration.deletedResourceForeground': p.error,
		'gitDecoration.renamedResourceForeground': p.teal, 'gitDecoration.untrackedResourceForeground': p.added, 'gitDecoration.ignoredResourceForeground': p.fgDim,
		'gitDecoration.conflictingResourceForeground': p.lavender, 'gitDecoration.stageModifiedResourceForeground': p.cyan, 'gitDecoration.stageDeletedResourceForeground': p.error,
		'gitDecoration.submoduleResourceForeground': p.peach,
		'scmGraph.foreground1': p.rose, 'scmGraph.foreground2': p.cyan, 'scmGraph.foreground3': p.cream, 'scmGraph.foreground4': p.lavender, 'scmGraph.foreground5': p.teal,

		// terminal
		'terminal.background': p.bg, 'terminal.foreground': p.fg, 'terminal.border': p.border,
		'terminal.selectionBackground': p.selection, 'terminalCursor.foreground': p.rose,
		'terminal.findMatchBackground': a(p.cream, '4d'), 'terminal.findMatchHighlightBackground': a(p.cream, '26'),
		'terminalCommandDecoration.defaultBackground': p.fgDim, 'terminalCommandDecoration.successBackground': p.added, 'terminalCommandDecoration.errorBackground': p.error,
		...Object.fromEntries(Object.entries(p.ansi).map(([k, v]) => [`terminal.ansi${k[0].toUpperCase()}${k.slice(1)}`, v])),

		// debugging and testing
		'debugToolBar.background': p.bgWidget, 'debugToolBar.border': p.border,
		'editor.stackFrameHighlightBackground': a(p.cream, '26'), 'editor.focusedStackFrameHighlightBackground': a(p.added, '26'),
		'debugIcon.breakpointForeground': p.error, 'debugIcon.breakpointDisabledForeground': p.fgDim, 'debugIcon.breakpointUnverifiedForeground': p.fgMuted,
		'debugIcon.startForeground': p.added, 'debugIcon.pauseForeground': p.cyan, 'debugIcon.stopForeground': p.error,
		'debugIcon.disconnectForeground': p.error, 'debugIcon.restartForeground': p.added, 'debugIcon.stepOverForeground': p.cyan,
		'debugIcon.stepIntoForeground': p.cyan, 'debugIcon.stepOutForeground': p.cyan, 'debugIcon.continueForeground': p.added,
		'debugConsole.infoForeground': p.info, 'debugConsole.warningForeground': p.warning, 'debugConsole.errorForeground': p.error, 'debugConsole.sourceForeground': p.fgMuted,
		'debugTokenExpression.name': p.lavender, 'debugTokenExpression.value': p.fg, 'debugTokenExpression.string': p.cream,
		'debugTokenExpression.number': p.peach, 'debugTokenExpression.boolean': p.peach, 'debugTokenExpression.error': p.error,
		'testing.iconPassed': p.added, 'testing.iconFailed': p.error, 'testing.iconErrored': p.error, 'testing.iconQueued': p.cream, 'testing.iconSkipped': p.fgDim,
		'problemsErrorIcon.foreground': p.error, 'problemsWarningIcon.foreground': p.warning, 'problemsInfoIcon.foreground': p.info,
		'charts.foreground': p.fg, 'charts.lines': p.fgDim, 'charts.red': p.error, 'charts.blue': p.cyan, 'charts.yellow': p.cream,
		'charts.orange': p.peach, 'charts.green': p.added, 'charts.purple': p.lavender,

		// symbols (outline, breadcrumbs, suggest)
		'symbolIcon.functionForeground': p.cyan, 'symbolIcon.methodForeground': p.cyan, 'symbolIcon.constructorForeground': p.cyan,
		'symbolIcon.classForeground': p.lavender, 'symbolIcon.interfaceForeground': p.lavender, 'symbolIcon.structForeground': p.lavender,
		'symbolIcon.typeParameterForeground': p.lavender, 'symbolIcon.enumeratorForeground': p.lavender, 'symbolIcon.moduleForeground': p.lavender,
		'symbolIcon.namespaceForeground': p.lavender, 'symbolIcon.enumeratorMemberForeground': p.peach, 'symbolIcon.constantForeground': p.peach,
		'symbolIcon.numberForeground': p.peach, 'symbolIcon.booleanForeground': p.peach, 'symbolIcon.stringForeground': p.cream,
		'symbolIcon.propertyForeground': p.teal, 'symbolIcon.fieldForeground': p.teal, 'symbolIcon.variableForeground': p.fg,
		'symbolIcon.keywordForeground': p.rose, 'symbolIcon.eventForeground': p.rose, 'symbolIcon.operatorForeground': p.punct,
	};

	const tokenColors = [
		{ scope: ['comment', 'punctuation.definition.comment', 'string.comment'], settings: { foreground: p.comment, fontStyle: '' } },
		{ scope: ['keyword', 'storage.type', 'storage.modifier', 'keyword.control', 'keyword.operator.new', 'keyword.operator.expression',
			'keyword.operator.typeof', 'keyword.operator.instanceof', 'keyword.other', 'variable.language', 'support.type.primitive',
			'entity.name.tag', 'punctuation.definition.template-expression', 'punctuation.section.embedded', 'markup.heading'],
		settings: { foreground: p.rose } },
		{ scope: ['keyword.operator', 'punctuation', 'meta.brace', 'punctuation.separator', 'punctuation.terminator', 'punctuation.accessor', 'punctuation.definition.tag'],
			settings: { foreground: p.punct } },
		{ scope: ['string', 'markup.inline.raw', 'markup.fenced_code', 'punctuation.definition.string'], settings: { foreground: p.cream } },
		{ scope: ['string.regexp', 'constant.other.character-class', 'constant.character.escape', 'constant.other.placeholder'], settings: { foreground: p.teal } },
		{ scope: ['constant.numeric', 'constant.language', 'constant.character', 'constant.other', 'support.constant', 'keyword.other.unit',
			'variable.other.enummember', 'variable.other.constant.property'], settings: { foreground: p.peach } },
		{ scope: ['entity.name.function', 'support.function', 'meta.function-call entity.name.function', 'variable.function',
			'entity.name.function.member', 'support.function.builtin', 'markup.underline.link', 'string.other.link'], settings: { foreground: p.cyan } },
		{ scope: ['entity.name.type', 'entity.name.class', 'entity.name.struct', 'entity.name.enum', 'entity.name.interface', 'support.class',
			'support.type', 'entity.other.inherited-class', 'entity.name.namespace', 'entity.name.module', 'storage.type.java', 'storage.type.cs',
			'meta.decorator', 'entity.name.function.decorator', 'punctuation.decorator', 'entity.name.type.parameter'], settings: { foreground: p.lavender } },
		{ scope: ['variable', 'variable.other.readwrite', 'meta.definition.variable', 'support.variable'], settings: { foreground: p.fg } },
		{ scope: ['variable.parameter', 'meta.parameter'], settings: { foreground: p.param } },
		// The `$` sigil (PHP, shell, Perl) takes its variable's color instead of punctuation grey.
		{ scope: ['punctuation.definition.variable'], settings: { foreground: p.fg } },
		{ scope: ['variable.language punctuation.definition.variable'], settings: { foreground: p.rose } },
		{ scope: ['variable.parameter punctuation.definition.variable'], settings: { foreground: p.param } },
		{ scope: ['variable.other.property', 'variable.other.object.property', 'support.variable.property', 'meta.object-literal.key',
			'support.type.property-name', 'entity.other.attribute-name', 'entity.name.tag.yaml', 'meta.property-name'], settings: { foreground: p.teal } },
		{ scope: ['markup.heading', 'markup.bold', 'entity.name.section'], settings: { fontStyle: '' } }, // no bold anywhere, by request
		{ scope: ['markup.italic'], settings: { fontStyle: 'italic' } },
		{ scope: ['markup.strikethrough'], settings: { fontStyle: 'strikethrough' } },
		{ scope: ['markup.quote'], settings: { foreground: p.comment, fontStyle: '' } },
		{ scope: ['markup.list.unnumbered', 'markup.list.numbered', 'punctuation.definition.list'], settings: { foreground: p.rose } },
		{ scope: ['markup.inserted', 'meta.diff.header.to-file'], settings: { foreground: p.added } },
		{ scope: ['markup.deleted', 'meta.diff.header.from-file'], settings: { foreground: p.error } },
		{ scope: ['markup.changed'], settings: { foreground: p.warning } },
		{ scope: ['invalid', 'invalid.illegal'], settings: { foreground: p.error } },
		{ scope: ['invalid.deprecated'], settings: { foreground: p.warning, fontStyle: 'strikethrough' } },
	];

	const semanticTokenColors = {
		namespace: p.lavender, type: p.lavender, class: p.lavender, interface: p.lavender, struct: p.lavender, enum: p.lavender, typeParameter: p.lavender,
		decorator: p.lavender, function: p.cyan, method: p.cyan, macro: p.peach, parameter: p.param, variable: p.fg, property: p.teal,
		enumMember: p.peach, event: p.rose, keyword: p.rose, label: p.fgMuted, comment: { foreground: p.comment, italic: false },
		string: p.cream, number: p.peach, regexp: p.teal, operator: p.punct,
		'variable.defaultLibrary': p.peach, 'property.readonly': p.teal, '*.deprecated': { strikethrough: true },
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
writeFileSync(new URL('themes/nebula-color-theme.json', root), JSON.stringify(build(dark), null, '\t') + '\n');
writeFileSync(new URL('themes/nebula-light-color-theme.json', root), JSON.stringify(build(light), null, '\t') + '\n');
console.log(`All ${checks(dark).length + checks(light).length} contrast checks pass. Wrote themes/nebula-color-theme.json and themes/nebula-light-color-theme.json.`);
