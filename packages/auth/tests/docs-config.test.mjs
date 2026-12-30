/**
 * packages/auth/tests/docs-config.test.mjs
 * Authentication package implementation and verification source.
 */
/*
 * packages/auth/tests/docs-config.test.mjs
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveDocsAuthConfig, guardDocsAuthRequest } from '../src/docs-config.mjs';
import { ensureDocsAccessSchema, getDocsAuthAccess, getDocsPathAccess } from '../src/docs-access.mjs';
import { createDocsAuth } from '../src/docs-config.mjs';
import { createTerraAuth } from '../src/server.mjs';

// COMPONENTS
import { DatabaseSync } from 'node:sqlite';

test('Docs auth defaults to email/password, verified email, SQLite, and registration', () => {
	const cfg = resolveDocsAuthConfig({}, {});
	assert.equal(cfg.enabled, true);
	assert.equal(cfg.workflow, 'form');
	assert.equal(cfg.registrationEnabled, true);
	assert.equal(cfg.methods.emailPassword, true);
	assert.equal(cfg.requireEmailVerification, true);
	assert.equal(cfg.database.provider, 'sqlite');
});

test('CI overrides package settings and validates database providers', () => {
	const cfg = resolveDocsAuthConfig(
		{ database: { provider: 'sqlite' } },
		{ DOCS_AUTH_DATABASE_PROVIDER: 'postgres', DOCS_AUTH_REQUIRE_EMAIL_VERIFICATION: 'false', DOCS_AUTH_REGISTRATION_ENABLED: '0' },
	);
	assert.equal(cfg.database.provider, 'postgres');
	assert.equal(cfg.requireEmailVerification, false);
	assert.equal(cfg.registrationEnabled, false);
	assert.throws(() => resolveDocsAuthConfig({}, { DOCS_AUTH_DATABASE_PROVIDER: 'mysql' }), /sqlite or postgres/);
	assert.equal(resolveDocsAuthConfig({ workflow: 'form' }, { DOCS_AUTH_WORKFLOW: 'api' }).workflow, 'api');
	assert.throws(() => resolveDocsAuthConfig({ workflow: 'unknown' }, {}), /form or api/);
});

test('Terra Auth supports a project-local GitHub provider for API-only applications', async () => {
	const database = new DatabaseSync(':memory:');
	const auth = createTerraAuth({
		database,
		baseURL: 'http://127.0.0.1:3000',
		trustedOrigins: ['http://127.0.0.1:3000'],
		secret: 'github-provider-test-secret-with-32-characters',
		github: { clientId: 'github-client', clientSecret: 'github-secret' },
		emailPasswordEnabled: false,
	});
	try {
		const context = await auth.$context;
		assert.equal(context.options.socialProviders.github.clientId, 'github-client');
		assert.deepEqual(context.options.account.accountLinking.trustedProviders, ['google', 'microsoft', 'github']);
	} finally {
		database.close();
	}
});

test('role capabilities require booleans and wildcard warrants cover the whole site', () => {
	assert.throws(() => resolveDocsAuthConfig({ roles: { reader: { write: 'false' } } }, {}), /must be true or false/);
	assert.throws(() => resolveDocsAuthConfig({ roles: { administrator: { read: true } } }, {}), /Unknown Docs auth role/);
	assert.throws(() => resolveDocsAuthConfig({ warrants: { enabled: 'false' } }, {}), /must be true or false/);
	const cfg = resolveDocsAuthConfig({ warrants: { enabled: true } }, {});
	assert.deepEqual(getDocsPathAccess({ role: 'editor', warrants: '[{"path":"**","permission":"write"}]' }, 'any/path.md', cfg), { read: true, write: true });
});

test('registration guard blocks missing mailer and disabled methods', () => {
	const cfg = resolveDocsAuthConfig({}, {});
	assert.deepEqual(guardDocsAuthRequest({ path: '/api/auth/sign-up/email' }, cfg), { status: 503, message: 'Verified registration is unavailable because the project mailer is not configured.' });
	assert.equal(guardDocsAuthRequest({ path: '/api/auth/sign-up/email' }, cfg, { mailerConfigured: true }), null);
	const disabled = resolveDocsAuthConfig({ methods: { emailPassword: false } }, {});
	assert.equal(guardDocsAuthRequest({ path: '/api/auth/sign-up/email' }, disabled, { mailerConfigured: true }).status, 403);
});

test('role permissions and warrants are enforced by path', () => {
	const cfg = resolveDocsAuthConfig({ warrants: { enabled: true } }, {});
	const access = {
		role: 'editor',
		warrants: JSON.stringify([
			{ path: 'guides/**', permission: 'write' },
			{ path: 'start', permission: 'read' },
		]),
	};
	assert.deepEqual(getDocsPathAccess(access, 'guides/setup', cfg), { read: true, write: true });
	assert.deepEqual(getDocsPathAccess(access, 'start', cfg), { read: true, write: false });
	assert.deepEqual(getDocsPathAccess(access, 'private', cfg), { read: false, write: false });
});

test('warrants off applies role policy to every path', () => {
	const cfg = resolveDocsAuthConfig({}, {});
	assert.deepEqual(getDocsPathAccess({ role: 'reader', warrants: '[]' }, 'anywhere', cfg), { read: true, write: false });
	assert.deepEqual(getDocsPathAccess(null, 'anywhere', cfg), { read: false, write: false });
	assert.deepEqual(getDocsPathAccess({ role: 'unknown', warrants: '[]' }, 'anywhere', cfg), { read: false, write: false });
});

test('Better Auth stores an unverified registered account in the supplied project database', async () => {
	const database = new DatabaseSync(':memory:');
	const delivered = [];
	const { auth } = createDocsAuth({
		database,
		env: { BETTER_AUTH_SECRET: 'test-secret-with-more-than-32-characters', BETTER_AUTH_URL: 'http://127.0.0.1:3000' },
		sendVerificationOTP: async message => delivered.push(message),
	});
	try {
		await auth.$context.then(ctx => ctx.runMigrations());
		await ensureDocsAccessSchema(database);
		const response = await auth.handler(
			new Request('http://127.0.0.1:3000/api/auth/sign-up/email', {
				method: 'POST',
				headers: { 'content-type': 'application/json', origin: 'http://127.0.0.1:3000' },
				body: JSON.stringify({ name: 'Auth Package Test', firstName: 'Auth', lastName: 'Package', email: 'auth-package-test@example.com', password: 'correct-password-123' }),
			}),
		);
		assert.ok([200, 201].includes(response.status), await response.text());
		const otpResponse = await auth.handler(
			new Request('http://127.0.0.1:3000/api/auth/email-otp/send-verification-otp', {
				method: 'POST',
				headers: { 'content-type': 'application/json', origin: 'http://127.0.0.1:3000' },
				body: JSON.stringify({ email: 'auth-package-test@example.com', type: 'email-verification' }),
			}),
		);
		assert.equal(otpResponse.status, 200, await otpResponse.text());
		assert.equal(delivered.length, 1);
		assert.equal(delivered[0].type, 'email-verification');
		let user = database.prepare('SELECT id, email, emailVerified FROM user WHERE email = ?').get('auth-package-test@example.com');
		assert.equal(user.email, 'auth-package-test@example.com');
		assert.equal(user.emailVerified, 0);
		const verifyResponse = await auth.handler(
			new Request('http://127.0.0.1:3000/api/auth/email-otp/verify-email', {
				method: 'POST',
				headers: { 'content-type': 'application/json', origin: 'http://127.0.0.1:3000' },
				body: JSON.stringify({ email: delivered[0].email, otp: delivered[0].otp }),
			}),
		);
		assert.equal(verifyResponse.status, 200, await verifyResponse.text());
		user = database.prepare('SELECT id, email, emailVerified FROM user WHERE email = ?').get('auth-package-test@example.com');
		assert.equal(user.emailVerified, 1);
		assert.equal((await getDocsAuthAccess(database, user.id)).role, 'owner');
		const secondResponse = await auth.handler(
			new Request('http://127.0.0.1:3000/api/auth/sign-up/email', {
				method: 'POST',
				headers: { 'content-type': 'application/json', origin: 'http://127.0.0.1:3000' },
				body: JSON.stringify({ name: 'Second Account', firstName: 'Second', lastName: 'Account', email: 'second-auth-test@example.com', password: 'another-password-123' }),
			}),
		);
		assert.ok([200, 201].includes(secondResponse.status), await secondResponse.text());
		const second = database.prepare('SELECT id FROM user WHERE email = ?').get('second-auth-test@example.com');
		assert.equal((await getDocsAuthAccess(database, second.id)).role, 'reader');
	} finally {
		database.close();
	}
});

test('SSO defaults to configured credentials and honors explicit disable', () => {
	const env = { GOOGLE_CLIENT_ID: 'google-id', GOOGLE_CLIENT_SECRET: 'google-secret', MICROSOFT_CLIENT_ID: 'ms-id', MICROSOFT_CLIENT_SECRET: 'ms-secret' };
	const defaults = resolveDocsAuthConfig({}, env);
	assert.equal(defaults.google.clientId, 'google-id');
	assert.equal(defaults.microsoft.clientId, 'ms-id');
	assert.equal(resolveDocsAuthConfig({ providers: { google: { enabled: false } } }, env).google, undefined);
	assert.equal(resolveDocsAuthConfig({}, { GOOGLE_CLIENT_ID: 'incomplete' }).google, undefined);
});

test('shared provider discovery exposes names only', async () => {
	const auth = createTerraAuth({
		database: new DatabaseSync(':memory:'),
		baseURL: 'http://127.0.0.1:3000',
		trustedOrigins: ['http://127.0.0.1:3000'],
		secret: 'provider-discovery-test-secret-32-characters',
		google: { clientId: 'test-id', clientSecret: 'test-secret' },
	});
	const { getMigrations } = await import('better-auth/db/migration');
	const migrations = await getMigrations((await auth.$context).options);
	await migrations.runMigrations();
	const response = await auth.handler(new Request('http://127.0.0.1:3000/api/auth/terra-providers'));
	assert.equal(response.status, 200);
	assert.deepEqual(await response.json(), { providers: ['google'] });
});

test('Terra Auth enables configured Google and Microsoft without provider options', async () => {
	const keys = ['GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET', 'MICROSOFT_CLIENT_ID', 'MICROSOFT_CLIENT_SECRET'];
	const previous = Object.fromEntries(keys.map(key => [key, process.env[key]]));
	const database = new DatabaseSync(':memory:');
	try {
		for (const key of keys) process.env[key] = 'test-' + key;
		const auth = createTerraAuth({
			database,
			baseURL: 'http://127.0.0.1:3000',
			trustedOrigins: ['http://127.0.0.1:3000'],
			secret: 'default-social-provider-test-secret-32-characters',
		});
		const context = await auth.$context;
		assert.equal(context.options.socialProviders.google.clientId, 'test-GOOGLE_CLIENT_ID');
		assert.equal(context.options.socialProviders.microsoft.clientId, 'test-MICROSOFT_CLIENT_ID');
	} finally {
		for (const key of keys) {
			if (previous[key] === undefined) delete process.env[key];
			else process.env[key] = previous[key];
		}
		database.close();
	}
});

test('independent consumers start Google OAuth on their own origin with their own client', async () => {
	const consumers = [
		{ origin: 'http://127.0.0.1:37631', clientId: 'julianna-client-id' },
		{ origin: 'http://127.0.0.1:4030', clientId: 'strike-counter-client-id' },
	];
	const instances = consumers.map(({ origin, clientId }) => {
		const database = new DatabaseSync(':memory:');
		const auth = createTerraAuth({
			database,
			baseURL: origin,
			trustedOrigins: [origin],
			secret: `${clientId}-test-secret-with-at-least-32-chars`,
			google: { clientId, clientSecret: `${clientId}-secret` },
		});
		return { database, auth, origin, clientId };
	});

	try {
		for (const { auth } of instances) await (await auth.$context).runMigrations();
		for (const { auth, origin, clientId } of instances) {
			const response = await auth.handler(
				new Request(`${origin}/api/auth/sign-in/social`, {
					method: 'POST',
					headers: { 'content-type': 'application/json', origin },
					body: JSON.stringify({ provider: 'google', callbackURL: '/account' }),
				}),
			);
			assert.equal(response.status, 200);
			const { url } = await response.json();
			const authorization = new URL(url);
			assert.equal(authorization.origin, 'https://accounts.google.com');
			assert.equal(authorization.searchParams.get('client_id'), clientId);
			assert.equal(authorization.searchParams.get('redirect_uri'), `${origin}/api/auth/callback/google`);
			assert.doesNotMatch(url, /terrasymposium\.com/iu);
		}
		assert.notEqual(instances[0].clientId, instances[1].clientId);
	} finally {
		for (const { database } of instances) database.close();
	}
});

test('Docs explicitly disabled providers stay disabled in the auth instance', async () => {
	const database = new DatabaseSync(':memory:');
	try {
		const { auth } = createDocsAuth({
			database,
			secret: 'disabled-provider-test-secret-32-characters',
			settings: { providers: { google: { enabled: false } } },
			env: { GOOGLE_CLIENT_ID: 'test-id', GOOGLE_CLIENT_SECRET: 'test-secret' },
		});
		assert.equal((await auth.$context).options.socialProviders.google, undefined);
	} finally {
		database.close();
	}
});
