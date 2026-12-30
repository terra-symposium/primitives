/**
 * tests/ui/portal-container.test.ts
 * Tests scoped portal target lookup and forwarding through the public UI API.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import assert from 'node:assert/strict';
import { renderToStaticMarkup } from 'react-dom/server';
import test from 'node:test';
import { createTerraPortal, usePortalContainer } from '@terra-symposium/styling/ui';

// COMPONENTS
import React from 'react';
import { PortalContainerProvider } from '@terra-symposium/styling/ui';

/**
 * Displays the actual portal container selected by the provider.
 *
 * @returns A stable output element carrying the container identifier.
 */
function ContainerProbe(): React.JSX.Element {
	return React.createElement('output', { 'data-container': usePortalContainer()?.id ?? 'none' });
}

/*//////////////////////////////////////////////////
TESTS
//////////////////////////////////////////////////*/

// @terra-test-id styling.components.ui.portal-container.hook
// @terra-test-id styling.components.ui.portal-container.provider
test('portal target lookup is empty outside the provider and follows its current container', () => {
	assert.equal(renderToStaticMarkup(React.createElement(ContainerProbe)), '<output data-container="none"></output>');
	assert.equal(
		renderToStaticMarkup(React.createElement(PortalContainerProvider, { container: { id: 'dialog-root' } as HTMLElement, children: React.createElement(ContainerProbe) })),
		'<output data-container="dialog-root"></output>',
	);
	assert.equal(renderToStaticMarkup(React.createElement(PortalContainerProvider, { container: null, children: React.createElement(ContainerProbe) })), '<output data-container="none"></output>');
});

// @terra-test-id styling.components.ui.portal-container.portal
test('created portal uses the nearest target by default and preserves an explicit target override', () => {
	const ScopedPortal = createTerraPortal(function PortalProbe({ container, children }: { container?: Element | DocumentFragment | null; children?: React.ReactNode }): React.JSX.Element {
		return React.createElement('section', { 'data-portal-target': (container as HTMLElement | null | undefined)?.id ?? 'none' }, children);
	});
	const defaultTgt = { id: 'dialog-root' } as HTMLElement;
	assert.equal(
		renderToStaticMarkup(React.createElement(PortalContainerProvider, { container: defaultTgt, children: React.createElement(ScopedPortal, null, 'dialog') })),
		'<section data-portal-target="dialog-root">dialog</section>',
	);
	assert.equal(
		renderToStaticMarkup(
			React.createElement(PortalContainerProvider, { container: defaultTgt, children: React.createElement(ScopedPortal, { container: { id: 'popover-root' } as HTMLElement }, 'popover') }),
		),
		'<section data-portal-target="popover-root">popover</section>',
	);
});
