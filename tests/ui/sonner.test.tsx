/**
 * tests/ui/sonner.test.tsx
 * Verifies the contract: public Toaster renders an accessible live notification region.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import assert from 'node:assert/strict';
import { renderToStaticMarkup } from 'react-dom/server';
import test from 'node:test';
import { toast as nativeToast } from 'sonner';
import { toast } from '@terra-symposium/styling/ui';

// COMPONENTS
import React from 'react';
import { Toaster } from '@terra-symposium/styling/ui';

/*//////////////////////////////////////////////////
TESTS
//////////////////////////////////////////////////*/

// @terra-test-id styling.components.ui.sonner.accessible-region
test('public Toaster renders an accessible live notification region', () => {
	const markup = renderToStaticMarkup(React.createElement(Toaster, {}));

	assert.match(markup, /^<section\b/u);
	assert.match(markup, /aria-label="Notifications alt\+T"/u);
	assert.match(markup, /aria-live="polite"/u);
	assert.match(markup, /aria-relevant="additions text"/u);
	assert.match(markup, /aria-atomic="false"/u);
});

// @terra-test-id styling.components.ui.sonner.native-dispatcher
test('the shared toast dispatcher is the native Sonner store', () => {
	assert.equal(toast, nativeToast);
	assert.equal(toast.error, nativeToast.error);
});
