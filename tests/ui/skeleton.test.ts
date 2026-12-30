/**
 * tests/ui/skeleton.test.ts
 * Tests the public Skeleton component's accessible defaults and caller overrides.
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
import { Skeleton } from '@terra-symposium/styling/ui';

/*//////////////////////////////////////////////////
TESTS
//////////////////////////////////////////////////*/

// @terra-test-id styling.components.ui.skeleton.default-status
test('Skeleton is a hidden loading status by default', () => {
	const markup = renderToStaticMarkup(React.createElement(Skeleton));

	assert.match(markup, /^<div role="status" aria-hidden="true" aria-label="Loading\.\.\."/u);
	assert.match(markup, /animate-pulse rounded-md bg-gray-100 dark:bg-gray-800/u);
});

// @terra-test-id styling.components.ui.skeleton.accessible-override
test('Skeleton exposes a named status and forwards attributes and classes', () => {
	const markup = renderToStaticMarkup(
		React.createElement<React.ComponentProps<typeof Skeleton> & { 'data-state': string; 'data-testid': string }>(Skeleton, {
			'aria-label': 'Loading courses',
			'data-state': 'pending',
			className: 'w-48',
			'data-testid': 'course-skeleton',
		}),
	);

	assert.match(markup, /role="status" aria-label="Loading courses"/u);
	assert.match(markup, /data-state="pending"/u);
	assert.match(markup, /data-testid="course-skeleton"/u);
	assert.match(markup, /class="[^"]*animate-pulse[^"]*w-48/u);
});

// @terra-test-id styling.components.ui.skeleton.explicit-visibility
test('Skeleton allows an explicit aria-hidden override', () => {
	const markup = renderToStaticMarkup(React.createElement(Skeleton, { 'aria-hidden': false }));

	assert.match(markup, /role="status" aria-hidden="false" aria-label="Loading\.\.\."/u);
});
