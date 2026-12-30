/**
 * tests/ui/switch.test.ts
 * Tests public Switch mixed/boolean state and SwitchThumb forwarding contracts.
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
import * as RadixSwitch from '@radix-ui/react-switch';
import { Switch, SwitchThumb } from '@terra-symposium/styling/ui';

/*//////////////////////////////////////////////////
TESTS
//////////////////////////////////////////////////*/

// @terra-test-id styling.components.ui.switch.state
test('Switch exposes mixed and boolean checked states without losing the accessible role', () => {
	const mixed = renderToStaticMarkup(React.createElement<React.ComponentProps<typeof Switch> & { 'data-testid': string }>(Switch, { 'aria-label': 'Notifications', 'data-testid': 'notifications' }));
	assert.match(mixed, /role="switch" aria-checked="mixed" data-state="unchecked"/u);
	assert.match(mixed, /data-indeterminate="true"/u);
	assert.match(mixed, /aria-label="Notifications" data-testid="notifications"/u);
	assert.match(mixed, /!bg-primary-6/u);

	const unchecked = renderToStaticMarkup(React.createElement(Switch, { checked: false, 'aria-label': 'Notifications' }));
	assert.match(unchecked, /role="switch" aria-checked="false" data-state="unchecked"/u);
	assert.doesNotMatch(unchecked, /data-indeterminate=/u);

	const checked = renderToStaticMarkup(React.createElement(Switch, { checked: true, 'aria-label': 'Notifications' }));
	assert.match(checked, /role="switch" aria-checked="true" data-state="checked"/u);
});

// @terra-test-id styling.components.ui.switch.thumb
test('SwitchThumb forwards native attributes and caller classes inside its Radix root', () => {
	const markup = renderToStaticMarkup(
		React.createElement(
			RadixSwitch.Root,
			null,
			React.createElement<React.ComponentProps<typeof SwitchThumb> & { 'data-testid': string }>(SwitchThumb, { className: 'custom-thumb', 'data-testid': 'switch-thumb' }),
		),
	);
	assert.match(markup, /<span data-state="unchecked" class="[^"]*custom-thumb" data-testid="switch-thumb"><\/span>/u);
	assert.match(markup, /transition-transform data-\[state=checked\]:translate-x-4/u);
});
