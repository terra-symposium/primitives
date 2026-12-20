/**
 * packages/auth/src/server.mjs
 * Builds the shared Better Auth instance for Terra applications.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import { betterAuth } from 'better-auth';
import { createAuthEndpoint } from 'better-auth/api';
import { setSessionCookie } from 'better-auth/cookies';
import { emailOTP, organization, twoFactor } from 'better-auth/plugins';
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { z } from 'zod/v4';

// COMPONENTS
import { Buffer } from 'node:buffer';

const HANDOFF_TABLE = 'terra_auth_handoffs';
const HANDOFF_COOKIE = 'terra_docs_handoff';
export const TERRA_AUTH_BROKER_URL = 'https://terrasymposium.com';
const socialIdentitySchema = z.object({
	provider: z.enum(['google', 'microsoft']),
	accountId: z.string().min(1).max(512),
	email: z.email().max(320),
	emailVerified: z.literal(true),
	name: z.string().max(256),
	image: z.string().max(2048).nullable().optional(),
	firstName: z.string().max(128).optional(),
	lastName: z.string().max(128).optional(),
});

/**
 * Parses a social identity returned by the trusted central broker.
 *
 * @param {unknown} val - Broker response value.
 *
 * @returns {import('zod/v4').infer<typeof socialIdentitySchema> | null} Validated identity.
 */
function parseSocialIdentity(val) {
	const result = socialIdentitySchema.safeParse(val);
	return result.success ? result.data : null;
}

/**
 * Creates a cache-preventing JSON response.
 *
 * @param {unknown} data - Response body.
 * @param {number} [status] - HTTP status code.
 * @param {HeadersInit} [headers] - Additional response headers.
 *
 * @returns {Response} JSON response.
 */
function json(data, status = 200, headers = {}) {
	return Response.json(data, {
		status,
		headers: { 'Cache-Control': 'no-store', ...headers },
	});
}

/**
 * Hashes a one-time handoff value before it is persisted.
 *
 * @param {string} val - Raw handoff value.
 *
 * @returns {string} SHA-256 digest.
 */
function hash(val) {
	return createHash('sha256').update(val).digest('hex');
}

/**
 * Escapes text for an HTML attribute.
 *
 * @param {string} val - Untrusted attribute value.
 *
 * @returns {string} HTML-safe text.
 */
function escapeHtml(val) {
	return String(val).replace(
		/[&<>"']/gu,
		character =>
			({
				'&': '&amp;',
				'<': '&lt;',
				'>': '&gt;',
				'"': '&quot;',
				"'": '&#39;',
			})[character],
	);
}

/**
 * Reads a cookie value by name.
 *
 * @param {Request} request - Incoming request.
 * @param {string} name - Cookie name.
 *
 * @returns {string | undefined} Cookie value.
 */
function getCookie(request, name) {
	return (request.headers.get('cookie') ?? '')
		.split(';')
		.map(part => part.trim())
		.find(part => part.startsWith(`${name}=`))
		?.slice(name.length + 1);
}

/**
 * Checks that a state value has the fixed encoding and entropy length used by this package.
 *
 * @param {unknown} val - Candidate state value.
 *
 * @returns {value is string} Whether the value is valid.
 */
function validState(val) {
	return typeof val === 'string' && /^[A-Za-z0-9_-]{43}$/u.test(val);
}

/**
 * Compares state values without leaking the first differing byte.
 *
 * @param {unknown} left - Submitted state.
 * @param {unknown} right - Cookie state.
 *
 * @returns {boolean} Whether both values match.
 */
function sameSecret(left, right) {
	if (typeof left !== 'string' || typeof right !== 'string') return false;
	const a = Buffer.from(left);
	const b = Buffer.from(right);
	return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * Formats the short-lived, cross-site callback cookie.
 *
 * @param {string} state - Random one-time state.
 * @param {number} maxAge - Cookie lifetime in seconds.
 *
 * @returns {string} Set-Cookie header value.
 */
function handoffCookie(state, maxAge) {
	return `${HANDOFF_COOKIE}=${state}; Path=/; HttpOnly; Secure; SameSite=None; Max-Age=${maxAge}`;
}

/**
 * Creates the central broker's single-use-code table when it is first used.
 *
 * @param {import('./server.d.ts').TerraAuthQueryable} database - Better Auth database pool.
 *
 * @returns {Promise<void>} Resolves after the table exists.
 */
async function ensureHandoffTable(database) {
	await database.query(`
    CREATE TABLE IF NOT EXISTS ${HANDOFF_TABLE} (
      code_hash text PRIMARY KEY,
      client text NOT NULL,
      state_hash text NOT NULL,
      provider text NOT NULL,
      user_id text NOT NULL,
      expires_at timestamptz NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now()
    )
  `);
}

/**
 * Signs identities returned by the central broker before submitting them to Better Auth.
 *
 * @param {string} secret - Instance Better Auth secret.
 * @param {object} payload - Broker identity, local return route, and short expiry.
 *
 * @returns {string} Base64url HMAC.
 */
function signHandoff(secret, payload) {
	return createHmac('sha256', secret).update(JSON.stringify(payload)).digest('base64url');
}

/**
 * Adds a package-owned endpoint for social identities verified by Terra's central broker.
 *
 * @param {string} secret - Instance Better Auth secret used to authenticate internal requests.
 *
 * @returns {import('better-auth').BetterAuthPlugin} Trusted identity sign-in endpoint.
 */
function terraHandoffPlugin(secret, providers = []) {
	const payloadSchema = z.object({
		identity: socialIdentitySchema,
		returnTo: z.string().min(1).max(2048),
		expiresAt: z.number().int(),
	});

	return {
		id: 'terra-auth-handoff',
		endpoints: {
			terraProviders: createAuthEndpoint('/terra-providers', { method: 'GET' }, async ctx => ctx.json({ providers })),
			signInTerraHandoff: createAuthEndpoint(
				'/sign-in/terra-handoff',
				{
					method: 'POST',
					requireHeaders: true,
					body: z.object({
						payload: payloadSchema,
						signature: z.string().length(43),
					}),
				},
				async ctx => {
					const { payload, signature } = ctx.body;
					const origin = ctx.request.headers.get('origin');
					if (origin && origin !== new URL(ctx.context.baseURL).origin) return ctx.json({ error: 'Cross-origin sign-in is not allowed.' }, 403);

					const now = Date.now();
					if (!sameSecret(signature, signHandoff(secret, payload)) || payload.expiresAt < now || payload.expiresAt > now + 60_000)
						return ctx.json({ error: 'This sign-in handoff is invalid or expired.' }, 401);

					if (new URL(payload.returnTo, ctx.context.baseURL).origin !== new URL(ctx.context.baseURL).origin) return ctx.json({ error: 'Invalid return page.' }, 400);

					const { identity } = payload;
					const { provider: providerId, accountId } = identity;
					const adapter = ctx.context.internalAdapter;
					const owner = await adapter.findAccountOwnerByKey({
						providerId,
						accountId,
					});
					if (owner?.kind === 'orphaned') return ctx.json({ error: 'This social account needs administrator assistance.' }, 409);

					let user = owner?.kind === 'owned' ? owner.user : null;
					if (!user) {
						const existing = await adapter.findUserByEmail(identity.email);
						user = existing?.user ?? null;
						if (user && !user.emailVerified) return ctx.json({ error: 'Verify this email address before linking it.' }, 409);

						if (!user) {
							user = await adapter.createUser(
								{
									email: identity.email.toLowerCase(),
									emailVerified: true,
									name: identity.name,
									...(identity.image ? { image: identity.image } : {}),
									...(identity.firstName ? { firstName: identity.firstName } : {}),
									...(identity.lastName ? { lastName: identity.lastName } : {}),
								},
								{ method: 'oauth', oauth: { providerId, profile: identity } },
							);
							if (!user) return ctx.json({ error: 'Could not create the Docs account.' }, 500);
						}

						try {
							await adapter.createAccount({
								providerId,
								accountId,
								userId: user.id,
							});
						} catch {
							const racedOwner = await adapter.findAccountOwnerByKey({
								providerId,
								accountId,
							});
							if (racedOwner?.kind !== 'owned') return ctx.json({ error: 'Could not link this account.' }, 409);
							user = racedOwner.user;
						}
					}

					if (!user.emailVerified) return ctx.json({ error: 'Verify this account before signing in.' }, 403);

					const session = await adapter.createSession(user.id);
					if (!session) return ctx.json({ error: 'Could not create a Docs session.' }, 500);
					await setSessionCookie(ctx, { session, user });
					return ctx.json({ ok: true });
				},
			),
		},
	};
}

/**
 * Creates the Better Auth configuration shared by Terra applications.
 *
 * Password storage and hashing stay inside Better Auth; applications provide their database and delivery services.
 *
 * @param {import('./server.d.ts').TerraAuthOptions} opts - Database, origin, providers, and application hooks.
 *
 * @returns {ReturnType<typeof betterAuth>} The configured Better Auth instance.
 */
export function createTerraAuth(opts) {
	const {
		appName,
		baseURL,
		trustedOrigins,
		secret,
		database,
		google = process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET ? { clientId: process.env.GOOGLE_CLIENT_ID, clientSecret: process.env.GOOGLE_CLIENT_SECRET } : undefined,
		microsoft = process.env.MICROSOFT_CLIENT_ID && process.env.MICROSOFT_CLIENT_SECRET ? { clientId: process.env.MICROSOFT_CLIENT_ID, clientSecret: process.env.MICROSOFT_CLIENT_SECRET } : undefined,
		github,
		registrationEnabled = true,
		emailPasswordEnabled = true,
		issuer = 'Terra Symposium',
		organizations: orgs = false,
		additionalUserFields = {},
		databaseHooks,
		sendVerificationOTP,
		sendVerificationEmail,
		sendResetPassword,
		advanced,
		twoFactorOptions: twoFactorOpts = {},
		requireEmailVerification = true,
	} = opts;

	const socialProviders = {};
	if (google?.clientId)
		socialProviders.google = {
			...google,
			disableSignUp: !registrationEnabled,
			clientSecret: google.clientSecret ?? '',
			mapProfileToUser: profile => ({
				firstName: profile.given_name ?? profile.first_name ?? '',
				lastName: profile.family_name ?? profile.last_name ?? '',
				...((profile.picture ?? profile.image) ? { image: profile.picture ?? profile.image } : {}),
			}),
		};
	if (microsoft?.clientId)
		socialProviders.microsoft = {
			...microsoft,
			disableSignUp: !registrationEnabled,
			clientSecret: microsoft.clientSecret ?? '',
			mapProfileToUser: profile => ({
				firstName: profile.givenName ?? '',
				lastName: profile.surname ?? '',
				...((profile.picture ?? profile.image) ? { image: profile.picture ?? profile.image } : {}),
			}),
		};
	if (github?.clientId)
		socialProviders.github = {
			...github,
			disableSignUp: !registrationEnabled,
			clientSecret: github.clientSecret ?? '',
			mapProfileToUser: profile => ({
				firstName: profile.name?.split(/\s+/u)[0] ?? profile.login ?? '',
				lastName: profile.name?.split(/\s+/u).slice(1).join(' ') ?? '',
				...((profile.avatar_url ?? profile.image) ? { image: profile.avatar_url ?? profile.image } : {}),
			}),
		};

	return betterAuth({
		...(appName ? { appName } : {}),
		baseURL,
		trustedOrigins,
		trustHost: true,
		secret,
		database,
		account: {
			accountLinking: {
				enabled: true,
				trustedProviders: ['google', 'microsoft', 'github'],
				requireLocalEmailVerified: true,
				updateUserInfoOnLink: false,
			},
		},
		user: {
			additionalFields: {
				firstName: { type: 'string' },
				lastName: { type: 'string' },
				warrants: { type: 'string[]', required: false },
				...additionalUserFields,
			},
		},
		socialProviders,
		emailAndPassword: {
			enabled: emailPasswordEnabled,
			autoSignIn: false,
			requireEmailVerification,
			...(sendResetPassword ? { sendResetPassword } : {}),
		},
		...(sendVerificationEmail ? { emailVerification: { sendOnSignUp: true, autoSignInAfterVerification: true, sendVerificationEmail } } : {}),
		plugins: [
			terraHandoffPlugin(secret, Object.keys(socialProviders)),
			...(orgs ? [organization()] : []),
			twoFactor({
				issuer,
				allowPasswordless: true,
				accountLockout: {
					enabled: true,
					maxFailedAttempts: 10,
					durationSeconds: 900,
				},
				...twoFactorOpts,
			}),
			emailOTP({
				changeEmail: { enabled: true, verifyCurrentEmail: true },
				async sendVerificationOTP(payload) {
					if (!sendVerificationOTP) throw new Error('Email verification delivery is not configured.');
					await sendVerificationOTP(payload);
				},
			}),
		],
		...(databaseHooks ? { databaseHooks } : {}),
		...(advanced ? { advanced } : {}),
	});
}

/**
 * Starts a Docs-instance OAuth handoff without exposing an identity-provider token to the browser.
 *
 * @param {Request} request - Same-origin Docs request from the sign-in dialog.
 * @param {import('./server.d.ts').TerraAuthHandoffClientOptions} opts - Local database and broker settings.
 *
 * @returns {Promise<Response>} The central broker URL and a one-time state cookie.
 */
export async function startTerraAuthHandoff(request, opts) {
	const origin = new URL(request.url).origin;
	if (request.headers.get('origin') !== origin) return json({ error: 'Sign-in must start from this Docs site.' }, 403);
	if (request.method !== 'POST') return json({ error: 'Method not allowed.' }, 405);

	const input = await request.json().catch(() => ({}));
	const provider = input.provider;
	if (!opts.providers.includes(provider)) return json({ error: 'This sign-in provider is unavailable.' }, 400);

	const returnTo = typeof input.returnTo === 'string' ? input.returnTo : '/';
	let returnUrl;
	try {
		returnUrl = new URL(returnTo, origin);
	} catch {
		return json({ error: 'Choose a valid return page.' }, 400);
	}
	if (returnUrl.origin !== origin || returnUrl.pathname.startsWith('//')) return json({ error: 'Choose a valid return page.' }, 400);

	const state = randomBytes(32).toString('base64url');
	await opts.database.query('DELETE FROM docs_auth_handoffs WHERE expires_at <= now()');
	await opts.database.query(
		`INSERT INTO docs_auth_handoffs(state_hash, provider, return_to, expires_at)
     VALUES($1,$2,$3,now() + interval '5 minutes')`,
		[hash(state), provider, `${returnUrl.pathname}${returnUrl.search}${returnUrl.hash}`],
	);

	const brokerURL = new URL('/api/auth/terra-handoff/start', opts.brokerURL ?? TERRA_AUTH_BROKER_URL);
	brokerURL.search = new URLSearchParams({
		client: opts.client,
		provider,
		state,
	}).toString();
	return json({ url: brokerURL.toString() }, 200, {
		'Set-Cookie': handoffCookie(state, 300),
	});
}

/**
 * Completes the local part of a brokered social login and creates the Docs database session.
 *
 * @param {Request} request - Form POST from the trusted Terra broker.
 * @param {import('./server.d.ts').TerraAuthHandoffCompleteOptions} opts - Local auth and database settings.
 *
 * @returns {Promise<Response>} A redirect with the session cookie issued by Better Auth.
 */
export async function completeTerraAuthHandoff(request, opts) {
	if (request.method !== 'POST') return json({ error: 'Method not allowed.' }, 405);
	const form = await request.formData().catch(() => null);
	const state = form?.get('state');
	const code = form?.get('code');
	const cookieState = getCookie(request, HANDOFF_COOKIE);
	if (!validState(state) || !sameSecret(state, cookieState) || typeof code !== 'string')
		return json({ error: 'This sign-in link is invalid or has expired.' }, 400, {
			'Set-Cookie': handoffCookie('', 0),
		});

	const handoff = (
		await opts.database.query(
			`UPDATE docs_auth_handoffs SET used_at = now()
     WHERE state_hash = $1 AND expires_at > now() AND used_at IS NULL
     RETURNING provider, return_to`,
			[hash(state)],
		)
	).rows[0];
	if (!handoff)
		return json({ error: 'This sign-in link is invalid or has expired.' }, 400, {
			'Set-Cookie': handoffCookie('', 0),
		});

	const brokerURL = opts.brokerURL ?? TERRA_AUTH_BROKER_URL;
	let identityResponse;
	try {
		identityResponse = await fetch(new URL('/api/auth/terra-handoff/exchange', brokerURL), {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				client: opts.client,
				code,
				state,
			}),
			signal: AbortSignal.timeout(10000),
		});
	} catch {
		return json({ error: 'Terra sign-in is temporarily unavailable. Please try again.' }, 503, {
			'Set-Cookie': handoffCookie('', 0),
		});
	}
	if (!identityResponse.ok)
		return json({ error: 'This sign-in link is invalid or has expired.' }, 400, {
			'Set-Cookie': handoffCookie('', 0),
		});
	const identity = parseSocialIdentity(await identityResponse.json());
	if (!identity || identity.provider !== handoff.provider || !opts.providers.includes(identity.provider))
		return json({ error: 'Terra returned an invalid sign-in response.' }, 400, {
			'Set-Cookie': handoffCookie('', 0),
		});

	const origin = new URL(request.url).origin;
	const payload = {
		identity,
		returnTo: handoff.return_to,
		expiresAt: Date.now() + 30_000,
	};
	const authResponse = await opts.auth.handler(
		new Request(new URL('/api/auth/sign-in/terra-handoff', origin), {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				Origin: origin,
			},
			body: JSON.stringify({
				payload,
				signature: signHandoff(opts.secret, payload),
			}),
		}),
	);
	if (!authResponse.ok)
		return json({ error: 'Terra could not sign you in. Please start again.' }, 401, {
			'Set-Cookie': handoffCookie('', 0),
		});

	const headers = new Headers({
		Location: handoff.return_to,
		'Cache-Control': 'no-store',
		'Set-Cookie': handoffCookie('', 0),
	});
	for (const cookie of authResponse.headers.getSetCookie()) headers.append('Set-Cookie', cookie);
	return new Response(null, { status: 303, headers });
}

/**
 * Handles the central broker endpoints for a registered Terra application.
 *
 * @param {Request} request - Request sent to the central Terra Website.
 * @param {import('./server.d.ts').TerraAuthHandoffBrokerOptions} opts - Central auth, provider, database and client registry.
 *
 * @returns {Promise<Response>} Broker response, or `null` when the path is not handled.
 */
export async function handleTerraAuthHandoffBrokerRequest(request, opts) {
	const url = new URL(request.url);
	const prefix = '/api/auth/terra-handoff/';
	if (!url.pathname.startsWith(prefix)) return null;
	const route = url.pathname.slice(prefix.length);

	if (route === 'providers' && request.method === 'GET') return json({ providers: opts.providerIds });

	if (route === 'start' && request.method === 'GET') {
		const clientId = url.searchParams.get('client');
		const provider = url.searchParams.get('provider');
		const state = url.searchParams.get('state');
		if (!opts.clients[clientId] || !validState(state) || !['google', 'microsoft'].includes(provider) || !opts.providerIds[provider])
			return json({ error: 'This Terra sign-in request is invalid.' }, 400);

		const callback = new URL('/api/auth/terra-handoff/complete', opts.baseURL);
		callback.search = new URLSearchParams({
			client: clientId,
			provider,
			state,
		}).toString();
		const brokerOrigin = new URL(opts.baseURL).origin;
		const authRequest = new Request(new URL('/api/auth/sign-in/social', brokerOrigin), {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				Origin: brokerOrigin,
				...(request.headers.get('cookie') ? { Cookie: request.headers.get('cookie') } : {}),
			},
			body: JSON.stringify({
				provider,
				callbackURL: callback.toString(),
				errorCallbackURL: callback.toString(),
				newUserCallbackURL: callback.toString(),
			}),
		});
		const authResponse = await opts.auth.handler(authRequest);
		const result = await authResponse.json().catch(() => ({}));
		if (!authResponse.ok || typeof result.url !== 'string') return json({ error: 'Terra could not start the selected sign-in provider.' }, 502);
		const headers = new Headers({
			Location: result.url,
			'Cache-Control': 'no-store',
		});
		for (const cookie of authResponse.headers.getSetCookie()) headers.append('Set-Cookie', cookie);
		return new Response(null, { status: 303, headers });
	}

	if (route === 'complete' && request.method === 'GET') {
		const clientId = url.searchParams.get('client');
		const provider = url.searchParams.get('provider');
		const state = url.searchParams.get('state');
		const client = opts.clients[clientId];
		if (!client || !validState(state) || !['google', 'microsoft'].includes(provider)) return json({ error: 'This Terra sign-in request is invalid.' }, 400);
		const session = await opts.auth.api.getSession({
			headers: request.headers,
		});
		if (!session?.user?.id) return json({ error: 'Sign in to Terra before returning to Docs.' }, 401);
		await ensureHandoffTable(opts.database);
		const row = (
			await opts.database.query(
				`SELECT a."accountId" AS account_id,
              u.email,
              u.name,
              u.image,
              u."firstName" AS first_name,
              u."lastName" AS last_name,
              u."emailVerified" AS email_verified
       FROM "account" a JOIN "user" u ON u.id = a."userId"
       WHERE a."userId" = $1 AND a."providerId" = $2
         AND u."emailVerified" = true
       ORDER BY a."updatedAt" DESC LIMIT 1`,
				[session.user.id, provider],
			)
		).rows[0];
		if (!row || typeof row.account_id !== 'string' || !row.email_verified) return json({ error: 'The selected provider did not return a verified account.' }, 401);

		const code = randomBytes(32).toString('base64url');
		await opts.database.query(
			`INSERT INTO ${HANDOFF_TABLE}(code_hash,client,state_hash,provider,user_id,expires_at)
       VALUES($1,$2,$3,$4,$5,now() + interval '2 minutes')`,
			[hash(code), clientId, hash(state), provider, session.user.id],
		);
		const tgt = new URL(client.callbackURL);
		if (tgt.protocol !== 'https:' || tgt.username || tgt.password) return json({ error: 'The Docs callback registration is invalid.' }, 500);
		const nonce = randomBytes(18).toString('base64url');
		const form = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Returning to Docs</title><body><form id="handoff" method="post" action="${escapeHtml(tgt.toString())}"><input type="hidden" name="code" value="${escapeHtml(code)}"><input type="hidden" name="state" value="${escapeHtml(state)}"><button type="submit">Continue to Docs</button></form><script nonce="${nonce}">document.getElementById("handoff").submit()</script></body></html>`;
		return new Response(form, {
			headers: {
				'Content-Type': 'text/html; charset=utf-8',
				'Cache-Control': 'no-store',
				'Referrer-Policy': 'no-referrer',
				'Content-Security-Policy': `default-src 'none'; form-action ${tgt.origin}; script-src 'nonce-${nonce}'; base-uri 'none'; frame-ancestors 'none'`,
			},
		});
	}

	if (route === 'exchange' && request.method === 'POST') {
		const input = await request.json().catch(() => ({}));
		const clientId = input.client;
		const state = input.state;
		const code = input.code;
		if (!opts.clients[clientId] || !validState(state) || typeof code !== 'string' || code.length !== 43) return json({ error: 'This Terra sign-in handoff is invalid.' }, 400);
		await ensureHandoffTable(opts.database);
		const record = (
			await opts.database.query(
				`DELETE FROM ${HANDOFF_TABLE}
       WHERE code_hash = $1 AND client = $2 AND state_hash = $3 AND expires_at > now()
       RETURNING provider,user_id`,
				[hash(code), clientId, hash(state)],
			)
		).rows[0];
		if (!record) return json({ error: 'This Terra sign-in handoff has expired.' }, 400);
		const identity = (
			await opts.database.query(
				`SELECT a."accountId" AS "accountId",
              u.email,
              u."emailVerified" AS "emailVerified",
              u.name,
              u.image,
              u."firstName" AS "firstName",
              u."lastName" AS "lastName",
              $2 AS provider
       FROM "account" a JOIN "user" u ON u.id = a."userId"
       WHERE a."userId" = $1 AND a."providerId" = $2
         AND u."emailVerified" = true
       ORDER BY a."updatedAt" DESC LIMIT 1`,
				[record.user_id, record.provider],
			)
		).rows[0];
		if (!identity || typeof identity.accountId !== 'string') return json({ error: 'Terra could not verify this account.' }, 401);
		return json(identity);
	}

	return json({ error: 'Terra handoff route not found.' }, 404);
}

/**
 * Looks up the credential state used to route Terra's email-first sign-in form.
 *
 * @param {import('./server.d.ts').TerraAuthQueryable} database - Shared Better Auth database pool.
 * @param {string} email - Email address to inspect.
 *
 * @returns {Promise<import('./server.d.ts').TerraAuthEmailStatus>} Account status for the email address.
 */
export async function checkTerraAuthEmail(database, email) {
	const user = (await database.query('SELECT id, "emailVerified" FROM "user" WHERE LOWER(email) = $1 LIMIT 1', [String(email).trim().toLowerCase()])).rows[0];
	if (!user) return { exists: false, isVerified: false, hasPassword: false };

	return {
		exists: true,
		isVerified: Boolean(user.emailVerified),
		hasPassword: (await database.query('SELECT "providerId", password FROM "account" WHERE "userId" = $1 ORDER BY "providerId"', [user.id])).rows.some(
			account => account.providerId === 'credential' && Boolean(account.password),
		),
	};
}
