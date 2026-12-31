/**
 * tests/ui/sheet.test.tsx
 * Covers public Sheet composition, placement, and accessible wrappers.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import { propsOf, renderForwarded } from '../helpers/element-inspection.js';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { it } from 'node:test';

// COMPONENTS
import React from 'react';
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from '../../src/components/ui/sheet.js';

// TYPES
import type { ObservedProps as ElementProps } from '../helpers/element-inspection.js';

/*//////////////////////////////////////////////////
TESTS
//////////////////////////////////////////////////*/

it('preserves Radix root and trigger configuration', () => {
	assert.equal(
		propsOf(
			React.createElement(Sheet, {
				open: true,
				onOpenChange: () => undefined,
			}),
		).open,
		true,
	);

	const trigger = React.createElement<React.ComponentProps<typeof SheetTrigger> & { 'data-action': string }>(SheetTrigger, {
		className: 'trigger-extra',
		'data-action': 'open',
		children: 'Open sheet',
	});
	assert.equal(trigger.props.className, 'trigger-extra');
	assert.equal(trigger.props['data-action'], 'open');
	assert.equal(trigger.props.children, 'Open sheet');
});

// @terra-test-id styling.components.ui.sheet.content-render
// @terra-test-id styling.components.ui.sheet.overlay-render
it('composes the portal, overlay, edge placement, surface variant, and close affordance', () => {
	const [overlay, content] = propsOf(
		renderForwarded(SheetContent, {
			side: 'left',
			variant: 'control',
			className: 'panel-extra',
			id: 'settings',
			children: 'Settings',
		}),
	).children as React.ReactElement<ElementProps>[];
	assert.equal((overlay.type as { displayName?: string }).displayName, 'SheetOverlay');
	assert.match(String(renderForwarded(overlay.type, propsOf(overlay)).props.className), /fixed inset-0/u);

	assert.ok(content.type);
	assert.equal(propsOf(content).id, 'settings');
	assert.match(String(propsOf(content).className), /left-0 h-full w-3\/4/u);
	assert.match(String(propsOf(content).className), /panel-extra/u);
	const [panelCopy, close] = React.Children.toArray(propsOf(content).children) as React.ReactElement<ElementProps>[];
	assert.equal(panelCopy, 'Settings');
	assert.equal(close.props['aria-label'], 'Close sheet');
});

it('merges native fast mobile-sidebar motion without changing other Sheet durations', () => {
	const sidebar = readFileSync(new URL('../../src/components/ui/sidebar.tsx', import.meta.url), 'utf8');
	const mobileSidebar = sidebar.match(/if \(isMobile\) \{[\s\S]*?<SheetContent[\s\S]*?className='([^']+)'/u)?.[1];
	assert.ok(mobileSidebar);
	const mobileOverlayClass = sidebar.match(/if \(isMobile\) \{[\s\S]*?<SheetContent[\s\S]*?overlayClassName='([^']+)'/u)?.[1];
	assert.ok(mobileOverlayClass);
	const [mobileOverlay, mobileContent] = propsOf(renderForwarded(SheetContent, { side: 'left', className: mobileSidebar, overlayClassName: mobileOverlayClass }))
		.children as React.ReactElement<ElementProps>[];
	const mobileClass = String(propsOf(mobileContent).className);
	assert.match(mobileClass, /data-\[state=open\]:duration-150/u);
	assert.match(mobileClass, /data-\[state=closed\]:duration-150/u);
	assert.match(mobileClass, /motion-reduce:!animate-none/u);
	assert.match(mobileClass, /motion-reduce:!transition-none/u);
	assert.doesNotMatch(mobileClass, /data-\[state=open\]:duration-500|data-\[state=closed\]:duration-300/u);
	const mobileOverlayMergedClass = String(renderForwarded(mobileOverlay.type, propsOf(mobileOverlay)).props.className);
	assert.match(mobileOverlayMergedClass, /motion-reduce:!animate-none/u);
	assert.match(mobileOverlayMergedClass, /motion-reduce:!transition-none/u);
	assert.equal(propsOf(mobileContent).overlayClassName, undefined);

	const [defaultOverlay, defaultContent] = propsOf(renderForwarded(SheetContent, {})).children as React.ReactElement<ElementProps>[];
	const defaultOverlayClass = String(renderForwarded(defaultOverlay.type, propsOf(defaultOverlay)).props.className);
	assert.doesNotMatch(defaultOverlayClass, /motion-reduce:!animate-none/u);
	const defaultClass = String(propsOf(defaultContent).className);
	assert.match(defaultClass, /data-\[state=open\]:duration-500/u);
	assert.match(defaultClass, /data-\[state=closed\]:duration-300/u);
});

// @terra-test-id styling.components.ui.sheet.header
// @terra-test-id styling.components.ui.sheet.footer
// @terra-test-id styling.components.ui.sheet.title-render
// @terra-test-id styling.components.ui.sheet.description-render
it('renders accessible sheet copy and layout wrappers with caller attributes', () => {
	const header = renderToStaticMarkup(
		<SheetHeader id='heading-group' className='header-extra'>
			Heading
		</SheetHeader>,
	);
	assert.match(header, /id="heading-group"/u);
	assert.match(header, /header-extra/u);
	const footer = SheetFooter({
		id: 'actions',
		className: 'footer-extra',
		children: 'Actions',
	});
	assert.match(String(footer.props.className), /flex-col-reverse sm:flex-row/u);
	assert.match(String(footer.props.className), /footer-extra/u);
	assert.equal(footer.props.id, 'actions');

	const title = renderForwarded(SheetTitle, {
		id: 'sheet-title',
		className: 'title-extra',
		children: 'Settings',
	});
	assert.equal(title.props.id, 'sheet-title');
	assert.match(String(title.props.className), /text-lg font-semibold/u);
	assert.match(String(title.props.className), /title-extra/u);

	const desc = renderForwarded(SheetDescription, {
		id: 'sheet-description',
		children: 'Change preferences.',
	});
	assert.equal(desc.props.id, 'sheet-description');
	assert.equal(desc.props.children, 'Change preferences.');
	assert.equal(
		propsOf(
			renderForwarded(SheetDescription, {
				tooltip: 'More detail',
				children: 'Change preferences.',
			}),
		).content,
		'More detail',
	);
});
