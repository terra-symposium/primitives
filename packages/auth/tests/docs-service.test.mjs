/**
 * packages/auth/tests/docs-service.test.mjs
 * Authentication package implementation and verification source.
 */
/*
 * packages/auth/tests/docs-service.test.mjs
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import assert from 'node:assert/strict';
import test from 'node:test';
import { openDocsAuthService, resolveDocsServiceConfig, resolveDocsServicePathAccess } from '../src/docs-service.mjs';

/*//////////////////////////////////////////////////
TESTS
//////////////////////////////////////////////////*/

test('Docs service uses project settings with CI overrides', () => {
	const cfg = resolveDocsServiceConfig(
		{ enabled: true, database: { provider: 'sqlite', pathEnv: 'PROJECT_DB' }, warrants: { enabled: true }, methods: { emailPassword: false } },
		{ DOCS_AUTH_WORKFLOW: 'api' },
	);
	assert.equal(cfg.workflow, 'api');
	assert.equal(cfg.database.pathEnv, 'PROJECT_DB');
	assert.equal(cfg.warrants.enabled, true);
	assert.equal(cfg.methods.emailPassword, false);
	assert.deepEqual(resolveDocsServicePathAccess({ role: 'reader', path: 'private.md', warrantsEnabled: true }), { read: false, write: false });
});

test('Docs service opens and closes the configured project SQLite database', async () => {
	const env = { DATABASE_FILE: ':memory:', BETTER_AUTH_URL: 'http://127.0.0.1:3000' };
	const cfg = resolveDocsServiceConfig({ enabled: true, emailVerification: { required: false } }, env);
	const service = await openDocsAuthService({ config: cfg, baseURL: env.BETTER_AUTH_URL, trustedOrigins: [env.BETTER_AUTH_URL], secret: 'test-secret-with-more-than-32-characters', env });
	assert.equal(service.database.prepare("SELECT name FROM sqlite_master WHERE name='docs_auth_access'").get()?.name, 'docs_auth_access');
	await service.close();
});
