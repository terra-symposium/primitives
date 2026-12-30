/**
 * tests/ui/tooltip.test.tsx
 * Tests public Tooltip wrapper states, content presentation, and decorative arrow.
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
import { TextTooltip, TooltipContent, TooltipProvider } from '@terra-symposium/styling/ui';

const renderContent = (
	TooltipContent as unknown as {
		render: (
			props: React.ComponentProps<typeof TooltipContent> & { 'data-testid'?: string },
			ref: React.Ref<HTMLDivElement>,
		) => React.ReactElement<{ children?: React.ReactNode; [key: string]: unknown }>;
	}
).render;

/*//////////////////////////////////////////////////
TESTS
//////////////////////////////////////////////////*/

// @terra-test-id styling.components.ui.tooltip.content
// @terra-test-id styling.components.ui.tooltip.arrow
test('TooltipContent applies shared positioning and renders its decorative arrow', () => {
	const ref = React.createRef<HTMLDivElement>();
	const content = renderContent(
		{
			children: 'More information',
			'data-testid': 'tooltip-content',
			size: 'lg',
			className: 'custom-tooltip',
		},
		ref,
	).props.children as React.ReactElement<{ children?: React.ReactNode; [key: string]: unknown }>;
	const children = React.Children.toArray(content.props.children);
	const arrowWrapper = children.find(c => React.isValidElement(c) && c.type !== 'string') as React.ReactElement<{ children?: React.ReactNode; [key: string]: unknown }>;

	assert.equal(content.props.sideOffset, -8);
	assert.equal(content.props.collisionPadding, 8);
	assert.equal(content.props.ref, ref);
	assert.equal(content.props['data-testid'], 'tooltip-content');
	assert.match(String(content.props.className), /text-base/u);
	assert.match(String(content.props.className), /px-3 py-1\.5/u);
	assert.match(String(content.props.className), /custom-tooltip/u);
	assert.ok(children.some(c => c === 'More information'));
	assert.ok(React.isValidElement(arrowWrapper));
	assert.equal(arrowWrapper.props.asChild, true);
	assert.match(String(arrowWrapper.props.className), /fill-white stroke-gray-6 dark:fill-black/u);

	const arrow = arrowWrapper.props.children as React.ReactElement<{ children?: React.ReactNode; [key: string]: unknown }>;
	const Arrow = arrow.type as React.ComponentType<React.SVGProps<SVGSVGElement>>;
	const markup = renderToStaticMarkup(React.createElement(Arrow, arrow.props));
	assert.match(markup, /^<svg[^>]*width="15"[^>]*height="15"[^>]*viewBox="0 0 15 15"[^>]*aria-hidden="true"/u);
	assert.match(markup, /<mask id="stroke-mask">/u);
	assert.match(markup, /<path/u);
});

// @terra-test-id styling.components.ui.tooltip.text
test('TextTooltip returns its child when empty and configures an accessible trigger when populated', () => {
	const child = React.createElement('button', { className: 'button-class', type: 'button' }, 'Save');
	assert.equal(TextTooltip({ content: '', children: child }), child);

	const tooltip = TextTooltip({
		'aria-label': 'Save help',
		className: 'tooltip-trigger',
		content: 'Save your changes',
		delayDuration: 250,
		side: 'bottom',
		align: 'end',
		size: 'xl',
		children: child,
	}) as React.ReactElement<{ children?: React.ReactNode; [key: string]: unknown }>;
	assert.equal(tooltip.props.delayDuration, 250);
	const [trigger, content] = React.Children.toArray(tooltip.props.children) as React.ReactElement<{ children?: React.ReactNode; [key: string]: unknown }>[];
	assert.equal(trigger.props.asChild, true);
	const clonedButton = trigger.props.children as React.ReactElement<{ children?: React.ReactNode; [key: string]: unknown }>;
	assert.equal(clonedButton.props['aria-label'], 'Save help');
	assert.match(String(clonedButton.props.className), /rounded tooltip-trigger button-class/u);
	assert.equal(content.props.side, 'bottom');
	assert.equal(content.props.align, 'end');
	assert.equal(content.props.size, 'xl');
	assert.equal(content.props.children, 'Save your changes');

	const textOnly = TextTooltip({
		content: 'Explain this',
		children: 'More details',
		title: 'Help',
	});
	const markup = renderToStaticMarkup(React.createElement(TooltipProvider, null, textOnly));
	assert.match(markup, /title="Help"/u);
	assert.match(markup, />More details<\/span>/u);
});
