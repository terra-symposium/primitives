/**
 * tests/ui/code-block.test.tsx
 * Covers the semantic code block structure and public presentation controls.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import assert from 'node:assert/strict';
import { renderToStaticMarkup } from 'react-dom/server';
import { test } from 'node:test';

// COMPONENTS
import React from 'react';
import { CodeBlock, CodeBlockActions, CodeBlockContent, CodeBlockCopyButton, CodeBlockFooter, CodeBlockHeader, CodeBlockLine, CodeBlockTitle } from '../../src/components/ui/code-block.js';

/*//////////////////////////////////////////////////
TESTS
//////////////////////////////////////////////////*/

test('code block renders named parts, textual line numbers and copy action', () => {
	const markup = renderToStaticMarkup(
		<CodeBlock variant='primary' size='sm'>
			<CodeBlockHeader>
				<CodeBlockTitle>Example</CodeBlockTitle>
				<CodeBlockActions>
					<CodeBlockCopyButton value={'one\ntwo'} />
				</CodeBlockActions>
			</CodeBlockHeader>
			<CodeBlockContent lineNumbers startLine={4} wrap>
				{'one\ntwo'}
			</CodeBlockContent>
			<CodeBlockFooter>Footer</CodeBlockFooter>
		</CodeBlock>,
	);
	for (const slot of ['code-block', 'code-block-header', 'code-block-title', 'code-block-actions', 'code-block-content', 'code-block-footer'])
		assert.match(markup, new RegExp('data-slot="' + slot + '"'));
	assert.match(markup, /aria-label="Copy code"/u);
	assert.match(markup, /data-variant="primary-ghost"/u);
	assert.match(markup, /<pre[^>]*tabindex="0"[^>]*dir="ltr"/iu);
	assert.match(markup, /whitespace-pre-wrap/u);
	assert.match(markup, /aria-hidden="true"[^>]*>4<\/span><span>one<\/span>/u);
	assert.match(markup, /aria-hidden="true"[^>]*>5<\/span><span>two<\/span>/u);
});

test('code block preserves selectable source nodes and line treatment', () => {
	const markup = renderToStaticMarkup(
		<CodeBlock>
			<CodeBlockContent>
				<CodeBlockLine variant='added'>new code</CodeBlockLine>
			</CodeBlockContent>
		</CodeBlock>,
	);
	assert.match(markup, /data-slot="code-block-line" data-variant="added"/u);
	assert.match(markup, />new code<\/span>/u);
	assert.match(markup, /whitespace-pre/u);
});
