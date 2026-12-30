/**
 * packages/auth/tests/github.test.mjs
 * Verifies package-owned GitHub sign-in, session, and sign-out helpers.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import assert from 'node:assert/strict';
import test from 'node:test';
import { getGitHubSession, signOutTerraAuth, startGitHubSignIn } from '../src/github.mjs';

/*//////////////////////////////////////////////////
TESTS
//////////////////////////////////////////////////*/

test('GitHub OAuth sign-in uses the Better Auth instance and callback URL', async () => {
	let input;
	const auth = { api: { signInSocial: async val => ((input = val), { url: 'https://github.com/oauth' }) } };
	const req = new Request('http://localhost/api/login');
	const res = await startGitHubSignIn(auth, req, '/dashboard');
	assert.equal(res.status, 302);
	assert.equal(res.headers.get('location'), 'https://github.com/oauth');
	assert.equal(input.body.provider, 'github');
	assert.equal(input.body.callbackURL, '/dashboard');
	assert.equal(input.headers, req.headers);
});

test('GitHub session uses Better Auth token refresh and verifies the API profile', async () => {
	const req = new Request('https://example.test/private', { headers: { cookie: 'better-auth.session_token=ok' } });
	let accessTokenCall;
	let profileCall;
	const auth = {
		api: {
			getSession: async () => ({ user: { id: 'terra-user-id' } }),
			listUserAccounts: async () => [{ providerId: 'github', accountId: '12345' }],
			getAccessToken: async input => ((accessTokenCall = input), { accessToken: 'fresh-token' }),
		},
	};
	const session = await getGitHubSession(auth, req, async (url, opts) => {
		profileCall = { url, options: opts };
		return Response.json({ id: 12345, login: 'terra-user' });
	});
	assert.deepEqual(session, { github_user_id: 12345, github_login: 'terra-user', access_token: 'fresh-token' });
	assert.equal(accessTokenCall.body.accountId, '12345');
	assert.equal(profileCall.url, 'https://api.github.com/user');
	assert.equal(profileCall.options.headers.Authorization, 'Bearer fresh-token');
});

test('GitHub session denies requests without a verified GitHub profile', async () => {
	const auth = { api: { getSession: async () => null } };
	assert.equal(await getGitHubSession(auth, new Request('https://example.test')), null);
});

test('sign-out delegates session removal to Better Auth', async () => {
	let received;
	const auth = { handler: async req => ((received = req), new Response(null, { status: 204, headers: { 'Set-Cookie': 'better-auth.session_token=; Max-Age=0' } })) };
	const req = new Request('https://example.test', { headers: { cookie: 'token' } });
	const res = await signOutTerraAuth(auth, req);
	assert.equal(res.status, 204);
	assert.match(res.headers.get('set-cookie'), /Max-Age=0/u);
	assert.equal(received.headers.get('cookie'), req.headers.get('cookie'));
	assert.equal(new URL(received.url).pathname, '/api/auth/sign-out');
});
