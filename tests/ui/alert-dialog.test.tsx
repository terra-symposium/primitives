/**
 * tests/ui/alert-dialog.test.tsx
 * Covers the alert-dialog wrappers through the public UI package API.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import assert from 'node:assert/strict';
import test from 'node:test';

// COMPONENTS
import React from 'react';
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogOverlay,
	AlertDialogPortal,
	AlertDialogTitle,
} from '../../src/components/ui/index.js';

/**
 * Returns React element props for assertions about actual wrapper composition.
 *
 * @param element - Rendered wrapper element.
 *
 * @returns Its observable forwarded attributes.
 */
function propsOf(element: React.ReactElement): Record<string, unknown> {
	return element.props as Record<string, unknown>;
}

/*//////////////////////////////////////////////////
TESTS
//////////////////////////////////////////////////*/

// @terra-test-id styling.components.ui.alert-dialog.root
test('alert dialog root adds its slot and forwards root props', () => {
	const props = propsOf(
		AlertDialog({
			open: true,
			...{ 'data-state': 'confirming' },
			children: <span>Confirm deletion</span>,
		}),
	);

	assert.equal(props['data-slot'], 'alert-dialog');
	assert.equal(props['data-state'], 'confirming');
	assert.equal(props.open, true);
	assert.equal((props.children as React.ReactElement).type, 'span');
});

// @terra-test-id styling.components.ui.alert-dialog.portal
// @terra-test-id styling.components.ui.alert-dialog.overlay
// @terra-test-id styling.components.ui.alert-dialog.content
// @terra-test-id styling.components.ui.alert-dialog.header
// @terra-test-id styling.components.ui.alert-dialog.footer
// @terra-test-id styling.components.ui.alert-dialog.title
// @terra-test-id styling.components.ui.alert-dialog.description
test('alert dialog composition renders portal, overlay, sized content, and semantic copy', () => {
	const portalProps = propsOf(
		AlertDialogPortal({
			children: <span>Portal child</span>,
			...{ 'data-testid': 'portal' },
		}),
	);
	assert.equal(portalProps['data-slot'], 'alert-dialog-portal');
	assert.equal(portalProps['data-testid'], 'portal');
	const overlayProps = propsOf(
		AlertDialogOverlay({
			className: 'overlay-extra',
			...{ 'data-backdrop': 'confirm' },
		}),
	);
	assert.equal(overlayProps['data-slot'], 'alert-dialog-overlay');
	assert.equal(overlayProps['data-backdrop'], 'confirm');
	assert.match(String(overlayProps.className), /fixed inset-0/u);
	assert.match(String(overlayProps.className), /overlay-extra/u);

	const content = AlertDialogContent({
		size: 'lg',
		className: 'content-extra',
		style: { marginBlock: '1rem' },
		'aria-describedby': 'confirm-copy',
		children: 'Dialog body',
	});
	const contentProps = propsOf(content);
	assert.equal(content.type, AlertDialogPortal);
	const contentChildren = contentProps.children as React.ReactElement[];
	assert.equal(contentChildren.length, 2);
	const dialogSurface = propsOf(contentChildren[1]!);
	assert.equal(dialogSurface['data-slot'], 'alert-dialog-content');
	assert.equal(dialogSurface['data-size'], 'lg');
	assert.equal(dialogSurface['aria-describedby'], 'confirm-copy');
	assert.match(String(dialogSurface.className), /max-w-lg/u);
	assert.match(String(dialogSurface.className), /content-extra/u);
	assert.match(String(dialogSurface.className), /(?:^|\s)inset-0(?:\s|$)/u);
	assert.match(String(dialogSurface.className), /(?:^|\s)h-max(?:\s|$)/u);
	assert.doesNotMatch(String(dialogSurface.className), /-translate-[xy]-1\/2/u);
	assert.equal((dialogSurface.style as React.CSSProperties).margin, 'auto');
	assert.equal((dialogSurface.style as React.CSSProperties).marginBlock, '1rem');

	const header = propsOf(AlertDialogHeader({ className: 'header-extra', id: 'header' }));
	const footer = propsOf(AlertDialogFooter({ className: 'footer-extra', id: 'footer' }));
	const title = propsOf(
		AlertDialogTitle({
			className: 'title-extra',
			id: 'confirm-title',
			children: 'Delete course?',
		}),
	);
	const desc = propsOf(
		AlertDialogDescription({
			className: 'description-extra',
			id: 'confirm-copy',
			children: 'This action cannot be undone.',
		}),
	);
	assert.equal(header['data-slot'], 'alert-dialog-header');
	assert.match(String(header.className), /header-extra/u);
	assert.equal(footer['data-slot'], 'alert-dialog-footer');
	assert.match(String(footer.className), /footer-extra/u);
	assert.equal(title['data-slot'], 'alert-dialog-title');
	assert.equal(title.id, 'confirm-title');
	assert.match(String(title.className), /title-extra/u);
	assert.equal(desc['data-slot'], 'alert-dialog-description');
	assert.equal(desc.id, 'confirm-copy');
	assert.match(String(desc.className), /description-extra/u);
});

// @terra-test-id styling.components.ui.alert-dialog.action
// @terra-test-id styling.components.ui.alert-dialog.cancel
test('alert dialog actions preserve Radix semantics and expose busy copy', () => {
	const action = propsOf(
		AlertDialogAction({
			loading: true,
			loadingText: 'Deleting…',
			...{ 'data-action': 'confirm' },
			children: 'Delete',
		}),
	);
	assert.equal(action.variant, 'primary-saturated');
	assert.equal(action.size, 'md');
	assert.equal(action.loading, true);
	const actionProps = propsOf(action.children as React.ReactElement);
	assert.equal(actionProps['data-slot'], 'alert-dialog-action');
	assert.equal(actionProps['data-action'], 'confirm');
	assert.equal(actionProps.children, 'Deleting…');

	const cancel = propsOf(AlertDialogCancel({ ...{ 'data-action': 'cancel' }, children: 'Keep course' }));
	assert.equal(cancel.variant, 'gray-outline');
	assert.equal(cancel.size, 'md');
	const cancelProps = propsOf(cancel.children as React.ReactElement);
	assert.equal(cancelProps['data-slot'], 'alert-dialog-cancel');
	assert.equal(cancelProps['data-action'], 'cancel');
	assert.equal(cancelProps.children, 'Keep course');
});
