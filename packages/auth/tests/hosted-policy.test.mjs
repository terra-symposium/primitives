/**
 * packages/auth/tests/hosted-policy.test.mjs
 * Authentication package implementation and verification source.
 */
/*
 * packages/auth/tests/hosted-policy.test.mjs
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import assert from 'node:assert/strict';
import test from 'node:test';
import { hostedDocsCanManageUsers, hostedDocsCanRead, hostedDocsCanWrite, mergeHostedDocsAuthSettings, resolveHostedDocsPolicy } from '../src/docs-hosted-policy.mjs';

/*//////////////////////////////////////////////////
TESTS
//////////////////////////////////////////////////*/

test('hosted Docs reads package auth settings with config-file overrides', () => {
	assert.deepEqual(mergeHostedDocsAuthSettings({ title: 'Docs', auth: { workflow: 'api' } }, { auth: { enabled: true, workflow: 'form' } }), {
		title: 'Docs',
		auth: { enabled: true, workflow: 'api' },
	});
});

test('hosted Docs retains legacy public and warrant modes without shared settings', () => {
	assert.equal(resolveHostedDocsPolicy(undefined, {}), null);
	assert.equal(hostedDocsCanRead(null, null, 'index.md', [], 'public'), true);
	assert.equal(hostedDocsCanRead(null, null, 'index.md', [], 'warrants'), false);
	assert.equal(hostedDocsCanWrite(null, { warrants: ['docs/write/*'] }, 'index.md'), true);
});

test('hosted Docs shared policy requires an account and enforces role plus path warrants', () => {
	const policy = resolveHostedDocsPolicy({ enabled: true, warrants: { enabled: true } }, {});
	assert.equal(hostedDocsCanRead(policy, null, 'index.md'), false);
	const reader = { docsAccess: { role: 'reader', warrants: '[{"path":"guides/**","permission":"write"}]' } };
	assert.equal(hostedDocsCanRead(policy, reader, 'guides/setup.md'), true);
	assert.equal(hostedDocsCanWrite(policy, reader, 'guides/setup.md'), false);
	assert.equal(hostedDocsCanRead(policy, reader, 'private.md'), false);
	const owner = { docsAccess: { role: 'owner', warrants: '[]' } };
	assert.equal(hostedDocsCanManageUsers(policy, owner), true);
	assert.equal(hostedDocsCanRead(policy, owner, 'private.md'), false);
});
