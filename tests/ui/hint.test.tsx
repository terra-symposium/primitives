/**
 * tests/ui/hint.test.tsx
 * Tests the public Hint wrapper's trigger composition and focusable disabled-control path.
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
import { Hint } from '@terra-symposium/styling/ui';

/*//////////////////////////////////////////////////
TESTS
//////////////////////////////////////////////////*/

// @terra-test-id styling.components.ui.hint.default-icon
test('Hint prepends its decorative icon and preserves trigger attributes and child text', () => {
	const markup = renderToStaticMarkup(
		React.createElement(Hint, { content: 'Helpful details', children: React.createElement('button', { 'aria-label': 'Open details', 'data-testid': 'hint-trigger' }, 'Details') }),
	);

	assert.match(markup, /^<button\b/u);
	assert.match(markup, /aria-label="Open details"/u);
	assert.match(markup, /data-testid="hint-trigger"/u);
	assert.match(markup, /data-state="closed"/u);
	assert.match(markup, /<svg/u);
	assert.match(markup, /aria-hidden="true"/u);
	assert.match(markup, /class="mr-1 inline-block size-\[1em\] align-\[-0\.125em\]"/u);
	assert.match(markup, />Details<\/button>$/u);
});

// @terra-test-id styling.components.ui.hint.no-icon
test('Hint can omit its icon without replacing trigger children', () => {
	const markup = renderToStaticMarkup(
		React.createElement(Hint, { content: 'Helpful details', showIcon: false, children: React.createElement('button', null, React.createElement('span', null, 'Details')) }),
	);

	assert.match(markup, /<button data-state="closed"><span>Details<\/span><\/button>/u);
	assert.doesNotMatch(markup, /<svg/u);
});

// @terra-test-id styling.components.ui.hint.disabled-trigger
test('Hint wraps a disabled control in a keyboard-focusable trigger target when requested', () => {
	const markup = renderToStaticMarkup(
		React.createElement(Hint, { content: 'Why this is unavailable', disabledTrigger: true, children: React.createElement('button', { disabled: true }, 'Unavailable') }),
	);

	assert.match(markup, /^<div class="w-full" tabindex="0" data-state="closed"><button disabled="">/u);
	assert.match(markup, />Unavailable<\/button><\/div>$/u);
});
