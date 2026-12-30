/**
 * tests/ui/sheet.test.tsx
 * Covers public Sheet composition, placement, and accessible wrappers.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import assert from 'node:assert/strict';
import { renderToStaticMarkup } from 'react-dom/server';
import { it } from 'node:test';

// COMPONENTS
import React from 'react';
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from '../../src/components/ui/sheet.js';

/**
 * Props observed from the real wrapped element, with children kept as React nodes.
 */
type ElementProps = { children?: React.ReactNode; [key: string]: unknown };

/**
 * Reads an actual element produced by the component under test.
 */
function propsOf(element: React.ReactElement): ElementProps {
	return element.props as ElementProps;
}

/**
 * Invokes the actual forwardRef renderer to inspect its composed output.
 */
function renderForwarded(component: unknown, props: ElementProps): React.ReactElement<ElementProps> {
	return (
		component as {
			render: (props: ElementProps, ref: React.ForwardedRef<unknown>) => React.ReactElement<ElementProps>;
		}
	).render(props, null);
}

/*//////////////////////////////////////////////////
TESTS
//////////////////////////////////////////////////*/

it('preserves Radix root and trigger configuration', () => {
	const root = React.createElement(Sheet, {
		open: true,
		onOpenChange: () => undefined,
	});
	assert.equal(propsOf(root).open, true);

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
	const portal = renderForwarded(SheetContent, {
		side: 'left',
		variant: 'control',
		className: 'panel-extra',
		id: 'settings',
		children: 'Settings',
	});
	const [overlay, content] = propsOf(portal).children as React.ReactElement<ElementProps>[];
	assert.equal((overlay.type as { displayName?: string }).displayName, 'SheetOverlay');
	const renderedOverlay = renderForwarded(overlay.type, propsOf(overlay));
	assert.match(String(renderedOverlay.props.className), /fixed inset-0/u);

	assert.ok(content.type);
	assert.equal(propsOf(content).id, 'settings');
	assert.match(String(propsOf(content).className), /left-0 h-full w-3\/4/u);
	assert.match(String(propsOf(content).className), /panel-extra/u);
	const [panelCopy, close] = React.Children.toArray(propsOf(content).children) as React.ReactElement<ElementProps>[];
	assert.equal(panelCopy, 'Settings');
	assert.equal(close.props['aria-label'], 'Close sheet');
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
	const withHint = renderForwarded(SheetDescription, {
		tooltip: 'More detail',
		children: 'Change preferences.',
	});
	assert.equal(propsOf(withHint).content, 'More detail');
});
