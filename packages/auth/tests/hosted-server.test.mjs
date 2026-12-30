/**
 * packages/auth/tests/hosted-server.test.mjs
 * Authentication package implementation and verification source.
 */
/*
 * packages/auth/tests/hosted-server.test.mjs
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import assert from 'node:assert/strict';
import test from 'node:test';
import { checkHostedDocsEmail, createHostedDocsOtpSender, handleHostedDocsAuthRequest, resolveHostedDocsMailTransport } from '../src/docs-hosted-server.mjs';

/*//////////////////////////////////////////////////
TESTS
//////////////////////////////////////////////////*/

test('hosted Docs OTP sender requires SMTP credentials', () => {
	assert.equal(createHostedDocsOtpSender({}), undefined);
	assert.equal(typeof createHostedDocsOtpSender({ SMTP_HOST: 'localhost', SMTP_PORT: '2525', SMTP_USER: 'sender', SMTP_PASSWORD: 'credential' }), 'function');
});

test('hosted Docs Brevo and DKIM transport matches Website settings', () => {
	assert.deepEqual(resolveHostedDocsMailTransport({ BREVO_SMTP_KEY: 'test-only', NODEMAILER_DKIM: Buffer.from('test-private-key').toString('base64') }), {
		from: 'Terra Symposium <kai@terrasymposium.com>',
		options: {
			host: 'smtp-relay.sendinblue.com',
			port: 587,
			secure: false,
			auth: { user: 'it@terrasymposium.com', pass: 'test-only' },
			dkim: { domainName: 'terrasymposium.com', keySelector: 'node', privateKey: 'test-private-key' },
		},
	});
});

test('hosted Docs email check validates input before querying the database', async () => {
	const database = {
		query() {
			throw new Error('unexpected query');
		},
	};
	const invalid = await checkHostedDocsEmail(new Request('http://localhost/api/docs/auth/check-email', { method: 'POST', body: JSON.stringify({ email: 'bad' }) }), database);
	assert.equal(invalid.status, 400);
	assert.match((await invalid.json()).error, /valid email/);
	const wrongMethod = await checkHostedDocsEmail(new Request('http://localhost/api/docs/auth/check-email'), database);
	assert.equal(wrongMethod.status, 405);
});

test('hosted Docs forwards Better Auth routes to the supplied auth instance', async () => {
	let observed;
	const runtime = {
		auth: {
			handler(req) {
				observed = req;
				return Response.json({ ok: true });
			},
		},
		config: { auth: {} },
		providerIds: {},
	};
	const req = new Request('http://localhost/api/auth/get-session');
	const res = await handleHostedDocsAuthRequest(req, runtime);
	assert.equal(res.status, 200);
	assert.equal(new URL(observed.url).pathname, '/api/auth/get-session');
});
