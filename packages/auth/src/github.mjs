/**
 * packages/auth/src/github.mjs
 * GitHub OAuth helpers for Terra Auth applications that need GitHub API access.
 */

/**
 * Starts a GitHub OAuth redirect using the application's Better Auth instance.
 *
 * @param auth - Application Better Auth instance.
 * @param req - Incoming request carrying session headers.
 * @param callbackURL - Destination after the OAuth provider completes.
 *
 * @returns HTTP redirect to the provider authorization URL.
 */
export async function startGitHubSignIn(auth, req, callbackURL = '/') {
	const result = await auth.api.signInSocial({
		body: { provider: 'github', callbackURL },
		headers: req.headers,
	});
	if (!result?.url) throw new Error('GitHub sign-in did not return a redirect URL.');
	return Response.redirect(result.url, 302);
}

/**
 * Returns a signed-in GitHub identity and refreshed API access token, when available.
 *
 * @param auth - Application Better Auth instance.
 * @param req - Incoming request with authenticated session headers.
 * @param fetcher - HTTP client used to read the authenticated GitHub identity.
 *
 * @returns GitHub session identity and access token, or null when unavailable.
 */
export async function getGitHubSession(auth, req, fetcher = fetch) {
	const session = await auth.api.getSession({ headers: req.headers });
	if (!session?.user?.id) return null;
	const accounts = await auth.api.listUserAccounts({ headers: req.headers });
	const account = accounts.find(i => i.providerId === 'github');
	if (!account?.accountId) return null;
	const tokens = await auth.api.getAccessToken({ body: { accountId: account.accountId }, headers: req.headers });
	if (!tokens.accessToken) return null;
	const res = await fetcher('https://api.github.com/user', {
		headers: { Authorization: `Bearer ${tokens.accessToken}`, Accept: 'application/vnd.github+json' },
	});
	if (!res.ok) return null;
	const profile = await res.json();
	if (!profile || typeof profile !== 'object' || typeof profile.id !== 'number' || typeof profile.login !== 'string') return null;
	return { github_user_id: profile.id, github_login: profile.login, access_token: tokens.accessToken };
}

/**
 * Revokes the current Better Auth session for the incoming request.
 *
 * @param auth - Application Better Auth instance.
 * @param req - Incoming authenticated request.
 *
 * @returns Sign-out response from Better Auth.
 */
export async function signOutTerraAuth(auth, req) {
	const url = new URL('/api/auth/sign-out', req.url);
	return auth.handler(new Request(url, { method: 'POST', headers: req.headers }));
}
