/**
 * packages/auth/src/github.mjs
 * GitHub OAuth helpers for Terra Auth applications that need GitHub API access.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

/** Starts a GitHub OAuth redirect using the application's Better Auth instance. */
export async function startGitHubSignIn(auth, request, callbackURL = '/') {
	const result = await auth.api.signInSocial({
		body: { provider: 'github', callbackURL },
		headers: request.headers,
	});
	if (!result?.url) throw new Error('GitHub sign-in did not return a redirect URL.');
	return Response.redirect(result.url, 302);
}

/** Returns a signed-in GitHub identity and refreshed API access token, when available. */
export async function getGitHubSession(auth, request, fetcher = fetch) {
	const session = await auth.api.getSession({ headers: request.headers });
	if (!session?.user?.id) return null;
	const accounts = await auth.api.listUserAccounts({ headers: request.headers });
	const account = accounts.find(item => item.providerId === 'github');
	if (!account?.accountId) return null;
	const tokens = await auth.api.getAccessToken({ body: { accountId: account.accountId }, headers: request.headers });
	if (!tokens.accessToken) return null;
	const response = await fetcher('https://api.github.com/user', {
		headers: { Authorization: `Bearer ${tokens.accessToken}`, Accept: 'application/vnd.github+json' },
	});
	if (!response.ok) return null;
	const profile = await response.json();
	if (!profile || typeof profile !== 'object' || typeof profile.id !== 'number' || typeof profile.login !== 'string') return null;
	return { github_user_id: profile.id, github_login: profile.login, access_token: tokens.accessToken };
}

/** Revokes the current Better Auth session for the incoming request. */
export async function signOutTerraAuth(auth, request) {
	const url = new URL('/api/auth/sign-out', request.url);
	return auth.handler(new Request(url, { method: 'POST', headers: request.headers }));
}
