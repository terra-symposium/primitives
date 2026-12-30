/**
 * tests/ui/accordion.test.ts
 * Covers Accordion size context and per-part overrides through the public UI API.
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
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../../src/components/ui/index.js';

const variants = [
	{
		name: 'default',
		item: '[&>*]:my-0',
		trigger: 'my-0 py-0 text-lg font-bold',
		content: 'pb-4',
	},
	{
		name: 'sm',
		item: '[&>*]:my-0',
		trigger: 'my-0 py-0 text-base font-semibold',
		content: 'w-full min-w-0 pb-2 pt-0',
	},
	{
		name: 'xs',
		item: '[&>*]:my-0',
		trigger: 'my-0 py-0 text-sm font-semibold',
		content: 'pb-1',
	},
] as const;

/**
 * Renders the actual accordion variants into static markup for comparison.
 *
 * @param opts - Override variants for the root, item, trigger, and content.
 *
 * @returns Rendered accordion markup.
 */
function renderAccordion(
	opts: {
		rootVariant?: 'default' | 'sm' | 'xs';
		itemVariant?: 'default' | 'sm' | 'xs';
		triggerVariant?: 'default' | 'sm' | 'xs';
		contentVariant?: 'default' | 'sm' | 'xs';
	} = {},
): string {
	return renderToStaticMarkup(
		React.createElement(
			Accordion,
			{
				type: 'single',
				defaultValue: 'details',
				variant: opts.rootVariant,
				className: 'accordion-root',
			},
			React.createElement(
				AccordionItem,
				{
					value: 'details',
					variant: opts.itemVariant,
					className: 'item-extra',
				},
				React.createElement(AccordionTrigger, { variant: opts.triggerVariant, className: 'trigger-extra' }, 'Details'),
				React.createElement(AccordionContent, { variant: opts.contentVariant, className: 'content-extra' }, 'Course details'),
			),
		),
	);
}

/**
 * Reads the class attribute following the selected markup anchor.
 *
 * @param markup - Rendered accordion markup.
 * @param anchor - Text or attribute marking the selected element.
 *
 * @returns The matched class attribute value.
 */
function classAfter(markup: string, anchor: string): string {
	const valStart = markup.indexOf('class="', markup.indexOf(anchor)) + 'class="'.length;
	return markup.slice(valStart, markup.indexOf('"', valStart));
}

/**
 * Reads the class attribute preceding the selected markup anchor.
 *
 * @param markup - Rendered accordion markup.
 * @param anchor - Text or attribute marking the selected element.
 *
 * @returns The matched class attribute value.
 */
function classBefore(markup: string, anchor: string): string {
	const valStart = markup.lastIndexOf('class="', markup.indexOf(anchor)) + 'class="'.length;
	return markup.slice(valStart, markup.indexOf('"', valStart));
}

/*//////////////////////////////////////////////////
TESTS
//////////////////////////////////////////////////*/

// @terra-test-id styling.components.ui.accordion.root-variants
test('accordion root variant supplies item, trigger, and content classes', () => {
	for (const variant of variants) {
		const markup = renderAccordion({ rootVariant: variant.name }).replaceAll('&amp;', '&').replaceAll('&gt;', '>');
		const item = classBefore(markup, 'item-extra');
		const trigger = classAfter(markup, 'aria-expanded="true"');
		const content = classBefore(markup, 'content-extra');

		assert.ok(item, `${variant.name} item renders`);
		assert.ok(item.includes(variant.item), `${variant.name} item spacing is applied`);
		assert.match(item, /item-extra/u);
		assert.ok(trigger, `${variant.name} trigger renders`);
		assert.ok(trigger.includes(variant.trigger), `${variant.name} trigger spacing is applied: ${trigger}`);
		assert.match(markup, /class="my-0 py-0 min-w-0 truncate"/u);
		assert.match(markup, /class="my-0 flex w-full min-w-0 py-0 trigger-extra"/u);
		assert.ok(content, `${variant.name} content renders`);
		assert.ok(content.includes(variant.content), `${variant.name} content spacing is applied`);
		assert.match(content, /content-extra/u);
		assert.match(markup, /class="w-full min-w-0 accordion-root"/u);
		assert.match(markup, /Course details/u);
	}
});

// @terra-test-id styling.components.ui.accordion.part-overrides
test('accordion parts can override the parent size independently', () => {
	const markup = renderAccordion({
		rootVariant: 'default',
		itemVariant: 'xs',
		triggerVariant: 'sm',
		contentVariant: 'xs',
	})
		.replaceAll('&amp;', '&')
		.replaceAll('&gt;', '>');
	const item = classBefore(markup, 'item-extra');
	const trigger = classAfter(markup, 'aria-expanded="true"');
	const contentInner = classBefore(markup, 'content-extra');

	assert.ok(item);
	assert.ok(item.includes('[&>*]:my-0'));
	assert.ok(trigger);
	assert.ok(trigger.includes('my-0 py-0 text-base font-semibold'));
	assert.ok(contentInner);
	assert.ok(contentInner.includes('pb-1'));
	assert.ok(!contentInner.includes('pb-4'));
});
