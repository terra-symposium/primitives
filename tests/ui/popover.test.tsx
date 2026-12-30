/**
 * tests/ui/popover.test.tsx
 * Tests public Popover content defaults and local scroll containment.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import assert from 'node:assert/strict';
import test from 'node:test';

// COMPONENTS
import React from 'react';
import { PopoverContent } from '@terra-symposium/styling/ui';

const renderContent = (
	PopoverContent as unknown as {
		render: (
			props: React.ComponentProps<typeof PopoverContent> & { 'data-testid'?: string },
			ref: React.Ref<HTMLDivElement>,
		) => React.ReactElement<{ children?: React.ReactNode; [key: string]: unknown }>;
	}
).render;

/*//////////////////////////////////////////////////
TESTS
//////////////////////////////////////////////////*/

// @terra-test-id styling.components.ui.popover.content
// @terra-test-id styling.components.ui.popover.stop-scroll
test('PopoverContent supplies overlay defaults and contains wheel and touch scrolling', () => {
	const ref = React.createRef<HTMLDivElement>();
	const props = (
		renderContent(
			{
				children: 'Filter options',
				'data-testid': 'filter-popover',
				className: 'custom-panel',
			},
			ref,
		).props.children as React.ReactElement<{ children?: React.ReactNode; [key: string]: unknown }>
	).props;

	assert.equal(props.align, 'center');
	assert.equal(props.sideOffset, 4);
	assert.equal(props.collisionPadding, 8);
	assert.equal(props.ref, ref);
	assert.equal(props['data-testid'], 'filter-popover');
	assert.match(String(props.className), /z-\[110\]/u);
	assert.match(String(props.className), /rounded-md/u);
	assert.match(String(props.className), /custom-panel/u);
	assert.equal(typeof props.onWheel, 'function');
	assert.equal(typeof props.onTouchMove, 'function');

	for (const handler of [props.onWheel, props.onTouchMove] as Array<(event: React.SyntheticEvent<HTMLDivElement>) => void>) {
		let stopped = false;
		handler({
			stopPropagation: () => {
				stopped = true;
			},
		} as React.SyntheticEvent<HTMLDivElement>);
		assert.equal(stopped, true);
	}
});
