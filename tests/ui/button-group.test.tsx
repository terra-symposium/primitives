/**
 * tests/ui/button-group.test.tsx
 * Verifies the public ButtonGroup layout and forwarded group attributes.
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
import { Button, ButtonGroup } from '../../src/components/ui/index.js';

/*//////////////////////////////////////////////////
TESTS
//////////////////////////////////////////////////*/

// @terra-test-id styling.components.ui.button-group
test('button group renders an accessible group with orientation and forwarded attributes', () => {
	const horizontal = renderToStaticMarkup(
		React.createElement(
			ButtonGroup,
			{
				id: 'actions',
				'aria-label': 'Record actions',
				className: 'actions-extra',
			},
			React.createElement(Button, null, 'Save'),
		),
	);
	const vertical = renderToStaticMarkup(
		React.createElement<React.ComponentProps<typeof ButtonGroup> & { 'data-testid': string }>(
			ButtonGroup,
			{ orientation: 'vertical', 'data-testid': 'stacked-actions' },
			React.createElement(Button, null, 'Save'),
		),
	);

	assert.match(horizontal, /^<div role="group" data-slot="button-group" class="[^"]*actions-extra" id="actions" aria-label="Record actions">/u);
	assert.match(horizontal, /rounded-l-none/u);
	assert.match(horizontal, /<button[^>]*>Save<\/button><\/div>$/u);
	assert.match(vertical, /role="group" data-slot="button-group" data-orientation="vertical" class="[^"]*flex-col/u);
	assert.match(vertical, /data-testid="stacked-actions"/u);
});
