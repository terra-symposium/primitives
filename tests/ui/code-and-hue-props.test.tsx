/**
 * tests/ui/code-and-hue-props.test.tsx
 * Checks typed code sample composition and accessible palette previews.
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
import { CodeBlock, CodeBlockActions, CodeBlockContent, CodeBlockCopyButton, CodeBlockFooter, CodeBlockHeader, CodeBlockLine, CodeBlockTitle } from '../../src/components/ui/code-block.js';
import { HueDemo, HueDemoPreview } from '../../src/lib/hue-demo.js';

// TYPES
import type {
	CodeBlockActionsProps,
	CodeBlockContentProps,
	CodeBlockCopyButtonProps,
	CodeBlockFooterProps,
	CodeBlockHeaderProps,
	CodeBlockLineProps,
	CodeBlockProps,
	CodeBlockTitleProps,
	HueDemoPreviewProps,
	HueDemoProps,
} from '../../src/lib/types.js';

/*//////////////////////////////////////////////////
TESTS
//////////////////////////////////////////////////*/

test('typed editor parts associate the code with its title, change summary and copy action', () => {
	const markup = renderToStaticMarkup(
		<CodeBlock {...({ variant: 'secondary', editor: true, fullHeight: true } satisfies CodeBlockProps)}>
			<CodeBlockHeader {...({ role: 'group', 'aria-label': 'Revision' } satisfies CodeBlockHeaderProps)}>
				<CodeBlockTitle {...({ id: 'revision-title', children: 'Revised settings' } satisfies CodeBlockTitleProps)} />
				<CodeBlockActions {...({ 'aria-label': 'Revision actions', role: 'group' } satisfies CodeBlockActionsProps)}>
					<CodeBlockCopyButton {...({ value: 'enabled = true', disabled: true } satisfies CodeBlockCopyButtonProps)} />
				</CodeBlockActions>
			</CodeBlockHeader>
			<CodeBlockContent {...({ 'aria-labelledby': 'revision-title', 'aria-describedby': 'revision-note', wrap: true } satisfies CodeBlockContentProps)}>
				<CodeBlockLine {...({ variant: 'removed', children: 'enabled = false' } satisfies CodeBlockLineProps)} />
				<CodeBlockLine {...({ variant: 'added', children: 'enabled = true' } satisfies CodeBlockLineProps)} />
			</CodeBlockContent>
			<CodeBlockFooter {...({ id: 'revision-note', children: 'One setting changed' } satisfies CodeBlockFooterProps)} />
		</CodeBlock>,
	);
	assert.match(markup, /data-variant="secondary"/u);
	assert.match(markup, /aria-label="Revision"/u);
	assert.match(markup, /aria-label="Revision actions"/u);
	assert.match(markup, /<button[^>]*data-variant="secondary-ghost"[^>]*disabled/u);
	assert.match(markup, /id="revision-title">Revised settings/u);
	assert.match(markup, /<pre[^>]*aria-labelledby="revision-title"[^>]*aria-describedby="revision-note"/u);
	assert.match(markup, /data-variant="removed"[^>]*>enabled = false/u);
	assert.match(markup, /data-variant="added"[^>]*>enabled = true/u);
	assert.match(markup, /id="revision-note">One setting changed/u);
});

test('typed dark preview exposes both scales without the controlled hue editor', () => {
	const preview = renderToStaticMarkup(<HueDemoPreview {...({ hue: 47, appearance: 'dark', compact: true } satisfies HueDemoPreviewProps)} />);
	const editor = renderToStaticMarkup(<HueDemo {...({ hue: 47, compact: true } satisfies HueDemoProps)} />);
	for (const markup of [preview, editor]) {
		assert.equal(markup.match(/aria-label="Copy Primary scale /gu)?.length, 12);
		assert.equal(markup.match(/aria-label="Copy Secondary scale /gu)?.length, 12);
	}
	assert.doesNotMatch(preview, /hue-demo-slider/u);
	assert.match(editor, /hue-demo-slider/u);
	assert.match(editor, /47°/u);
});
