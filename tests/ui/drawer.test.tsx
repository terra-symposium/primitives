/**
 * tests/ui/drawer.test.tsx
 * Covers the public Drawer wrappers and their Vaul composition contracts.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import assert from 'node:assert/strict';
import { it } from 'node:test';

// COMPONENTS
import React from 'react';
import { Drawer, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle } from '../../src/components/ui/index.js';

/**
 * Props observed from the real wrapped element, with children kept as React nodes.
 */
type ElementProps = { children?: React.ReactNode; [key: string]: unknown };

/**
 * Reads an actual element produced by the component under test.
 */
function propsOf(element: React.ReactElement): ElementProps {
	return element.props as ElementProps;
}

/**
 * Invokes the actual forwardRef renderer to inspect its composed output.
 */
function renderForwarded(component: unknown, props: ElementProps): React.ReactElement<ElementProps> {
	return (
		component as {
			render: (props: ElementProps, ref: React.ForwardedRef<unknown>) => React.ReactElement<ElementProps>;
		}
	).render(props, null);
}

/*//////////////////////////////////////////////////
TESTS
//////////////////////////////////////////////////*/

// @terra-test-id styling.components.ui.drawer.root
it('defaults background scaling and forwards root state', () => {
	const defaultRoot = propsOf(Drawer({ open: true, onOpenChange: () => undefined }));
	assert.equal(defaultRoot.shouldScaleBackground, true);
	assert.equal(defaultRoot.open, true);

	const unscaledRoot = propsOf(Drawer({ shouldScaleBackground: false, ...{ 'data-state': 'closed' } }));
	assert.equal(unscaledRoot.shouldScaleBackground, false);
	assert.equal(unscaledRoot['data-state'], 'closed');
});

// @terra-test-id styling.components.ui.drawer.overlay
// @terra-test-id styling.components.ui.drawer.content
it('composes the portal panel, overlay, handle, and forwarded content props', () => {
	const content = renderForwarded(DrawerContent, {
		className: 'panel-extra',
		id: 'drawer-panel',
		children: <p>Panel copy</p>,
	});
	const [overlay, panel] = propsOf(content).children as React.ReactElement<ElementProps>[];
	assert.equal((overlay.type as { displayName?: string }).displayName, 'DrawerOverlay');
	assert.equal(propsOf(panel).id, 'drawer-panel');
	assert.match(String(propsOf(panel).className), /rounded-t-\[10px\]/u);
	assert.match(String(propsOf(panel).className), /panel-extra/u);

	const overlayElement = renderForwarded(overlay.type, {
		className: 'backdrop-extra',
		'data-backdrop': 'drawer',
	});
	assert.match(String(overlayElement.props.className), /fixed inset-0 z-50 bg-black\/80/u);
	assert.match(String(overlayElement.props.className), /backdrop-extra/u);
	assert.equal(overlayElement.props['data-backdrop'], 'drawer');

	const panelChildren = React.Children.toArray(propsOf(panel).children) as React.ReactElement<ElementProps>[];
	assert.equal((panelChildren[0] as React.ReactElement<ElementProps>).props['aria-hidden'], 'true');
	assert.equal((panelChildren[1] as React.ReactElement<ElementProps>).type, 'p');
});

// @terra-test-id styling.components.ui.drawer.title
// @terra-test-id styling.components.ui.drawer.description
it('preserves accessible copy semantics, refs, and caller classes', () => {
	const titleRef = React.createRef<HTMLHeadingElement>();
	const title = renderForwarded(DrawerTitle, {
		ref: titleRef,
		id: 'drawer-title',
		className: 'title-extra',
		children: 'Edit settings',
	});
	assert.equal(title.props.ref, titleRef);
	assert.equal(title.props.id, 'drawer-title');
	assert.match(String(title.props.className), /text-lg font-semibold/u);
	assert.match(String(title.props.className), /title-extra/u);

	const descRef = React.createRef<HTMLParagraphElement>();
	const desc = renderForwarded(DrawerDescription, {
		ref: descRef,
		id: 'drawer-description',
		className: 'description-extra',
		children: 'Choose what to show.',
	});
	assert.equal(desc.props.ref, descRef);
	assert.equal(desc.props.id, 'drawer-description');
	assert.equal(desc.props.children, 'Choose what to show.');
	assert.match(String(desc.props.className), /text-sm/u);
	assert.match(String(desc.props.className), /description-extra/u);
});

// @terra-test-id styling.components.ui.drawer.header
// @terra-test-id styling.components.ui.drawer.footer
it('renders layout wrappers with defaults, caller classes, attributes, and children', () => {
	const header = propsOf(
		DrawerHeader({
			id: 'drawer-heading',
			className: 'header-extra',
			children: 'Heading',
		}),
	);
	assert.match(String(header.className), /grid gap-1\.5 p-4 text-center sm:text-left/u);
	assert.match(String(header.className), /header-extra/u);
	assert.equal(header.id, 'drawer-heading');
	assert.equal(header.children, 'Heading');

	const footer = propsOf(
		DrawerFooter({
			id: 'drawer-actions',
			className: 'footer-extra',
			children: 'Actions',
		}),
	);
	assert.match(String(footer.className), /mt-auto flex flex-col gap-2 p-4/u);
	assert.match(String(footer.className), /footer-extra/u);
	assert.equal(footer.id, 'drawer-actions');
	assert.equal(footer.children, 'Actions');
});
