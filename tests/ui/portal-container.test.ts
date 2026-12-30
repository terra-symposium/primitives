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
	const container = usePortalContainer();
	return React.createElement('output', { 'data-container': container?.id ?? 'none' });
}

/*//////////////////////////////////////////////////
TESTS
//////////////////////////////////////////////////*/

// @terra-test-id styling.components.ui.portal-container.hook
// @terra-test-id styling.components.ui.portal-container.provider
test('portal target lookup is empty outside the provider and follows its current container', () => {
	const outside = renderToStaticMarkup(React.createElement(ContainerProbe));
	const tgt = { id: 'dialog-root' } as HTMLElement;
	const inside = renderToStaticMarkup(React.createElement(PortalContainerProvider, { container: tgt, children: React.createElement(ContainerProbe) }));
	const pending = renderToStaticMarkup(React.createElement(PortalContainerProvider, { container: null, children: React.createElement(ContainerProbe) }));

	assert.equal(outside, '<output data-container="none"></output>');
	assert.equal(inside, '<output data-container="dialog-root"></output>');
	assert.equal(pending, '<output data-container="none"></output>');
});

// @terra-test-id styling.components.ui.portal-container.portal
test('created portal uses the nearest target by default and preserves an explicit target override', () => {
	function PortalProbe({ container, children }: { container?: Element | DocumentFragment | null; children?: React.ReactNode }): React.JSX.Element {
		const tgt = container as HTMLElement | null | undefined;
		return React.createElement('section', { 'data-portal-target': tgt?.id ?? 'none' }, children);
	}

	const ScopedPortal = createTerraPortal(PortalProbe);
	const defaultTgt = { id: 'dialog-root' } as HTMLElement;
	const explicitTgt = { id: 'popover-root' } as HTMLElement;
	const defaultMarkup = renderToStaticMarkup(React.createElement(PortalContainerProvider, { container: defaultTgt, children: React.createElement(ScopedPortal, null, 'dialog') }));
	const explicitMarkup = renderToStaticMarkup(
		React.createElement(PortalContainerProvider, { container: defaultTgt, children: React.createElement(ScopedPortal, { container: explicitTgt }, 'popover') }),
	);

	assert.equal(defaultMarkup, '<section data-portal-target="dialog-root">dialog</section>');
	assert.equal(explicitMarkup, '<section data-portal-target="popover-root">popover</section>');
});
