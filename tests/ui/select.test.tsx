/**
 * tests/ui/select.test.tsx
 * Tests Select's public root and styled Radix option wrappers.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import assert from 'node:assert/strict';
import { renderToStaticMarkup } from 'react-dom/server';
import test from 'node:test';

// COMPONENTS
import React from 'react';
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectSeparator, SelectTrigger, SelectVal as SelectValue } from '../../src/components/ui/select.js';

/*//////////////////////////////////////////////////
TYPES
//////////////////////////////////////////////////*/

/**
 * Properties of the rendered wrapper, including its actual children.
 */
type ObservedProps = { children?: React.ReactNode; [key: string]: unknown };

/**
 * React forward-ref renderer used to examine actual select wrapper composition.
 */
type ForwardRenderer = {
	render: (props: Record<string, unknown>, ref: React.ForwardedRef<unknown>) => React.ReactElement<ObservedProps>;
};

/*//////////////////////////////////////////////////
TESTS
//////////////////////////////////////////////////*/

// @terra-test-id styling.components.ui.select.root-trigger
// @terra-test-id styling.components.ui.select.content-scroll-controls
test('Select composes a sized trigger and a non-portalled option panel', () => {
	const markup = renderToStaticMarkup(
		<Select open value='north' size='lg'>
			<SelectTrigger aria-label='Region' width='fit' data-testid='region-trigger'>
				<SelectValue placeholder='Choose a region' />
			</SelectTrigger>
			<SelectContent portalled={false} position='item-aligned' data-testid='region-options'>
				<SelectGroup>
					<SelectLabel>Regions</SelectLabel>
					<SelectItem value='north'>North</SelectItem>
					<SelectSeparator />
					<SelectItem value='south'>South</SelectItem>
				</SelectGroup>
			</SelectContent>
		</Select>,
	);
	assert.match(markup, /aria-label="Region"/u);
	assert.match(markup, /data-testid="region-trigger"/u);
	assert.match(markup, /w-fit/u);
	assert.match(markup, /data-testid="region-options"/u);
	assert.match(markup, /Regions/u);
	assert.match(markup, /North/u);
	assert.match(markup, /South/u);
	assert.match(markup, /role="group"/u);
	assert.match(markup, /role="option"[^>]*data-state="checked"/u);
	assert.match(markup, /border-primary-6/u);
});

// @terra-test-id styling.components.ui.select.trigger-variants
test('SelectTrigger forwards the chosen variant, size, and chevron option', () => {
	const markup = renderToStaticMarkup(
		<Select size='sm'>
			<SelectTrigger variant='secondary' size='lg' hideChevron className='trigger-extra'>
				<SelectValue placeholder='Choose one' />
			</SelectTrigger>
		</Select>,
	);
	assert.match(markup, /trigger-extra/u);
	assert.match(markup, /text-lg/u);
	assert.doesNotMatch(markup, /<svg/u);
});

// @terra-test-id styling.components.ui.select.content-scroll-controls
test('SelectContent builds both scroll controls when portals are disabled', () => {
	const element = (SelectContent as unknown as ForwardRenderer).render({ portalled: false, children: 'options', className: 'panel-extra' }, null);
	assert.match(String(element.props.className), /panel-extra/u);
	assert.equal(element.props.position, 'popper');
	const children = React.Children.toArray(element.props.children);
	assert.equal(children.length, 3);
	const up = children[0] as React.ReactElement<ObservedProps>;
	const down = children[2] as React.ReactElement<ObservedProps>;
	assert.equal((up.type as unknown as ForwardRenderer).render(up.props as Record<string, unknown>, null).props['aria-label'], 'Scroll up');
	assert.equal((down.type as unknown as ForwardRenderer).render(down.props as Record<string, unknown>, null).props['aria-label'], 'Scroll down');
});
