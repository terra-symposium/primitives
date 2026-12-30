/**
 * packages/auth/tests/docs-ui.test.mjs
 * Checks hosted authentication markup and theme style contracts.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

/*//////////////////////////////////////////////////
TESTS
//////////////////////////////////////////////////*/

test('hosted Docs sign-in surfaces use theme-mapped palette tokens', async () => {
	const src = await readFile(fileURLToPath(new URL('../src/docs-ui.mjs', import.meta.url)), 'utf8');
	const dialogStyles = src.match(/\.auth-dialog\{([^}]+)\}/u)?.[1] ?? '';
	assert.match(dialogStyles, /background:rgb\(var\(--primary-1\)\)/u);
	assert.match(dialogStyles, /color:rgb\(var\(--primary-12\)\)/u);
	assert.doesNotMatch(dialogStyles, /primaryLight/u);
});
