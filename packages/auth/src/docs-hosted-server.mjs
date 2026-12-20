/**
 * packages/auth/src/docs-hosted-server.mjs
 * Authentication package implementation and verification source.
 */
/*
 * packages/auth/src/docs-hosted-server.mjs
 */

/**
 * Package-owned authentication endpoints for the hosted Docs runtime.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import { checkTerraAuthEmail, completeTerraAuthHandoff, startTerraAuthHandoff } from './server.mjs';

/** Creates a no-store JSON response for a hosted auth route. */
const json = (data, status = 200) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } });

/**
 * Resolves the SMTP and optional DKIM transport for a hosted Docs instance.
 *
 * @param {NodeJS.ProcessEnv} [env] SMTP and DKIM settings.
 * @returns {object|undefined} Nodemailer transport and sender configuration, if configured.
 */
export function resolveHostedDocsMailTransport(env = process.env) {
	const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, SMTP_FROM, BREVO_SMTP_KEY, NODEMAILER_DKIM } = env;
	const host = SMTP_HOST || (BREVO_SMTP_KEY ? 'smtp-relay.sendinblue.com' : '');
	const port = SMTP_PORT || (BREVO_SMTP_KEY ? '587' : '');
	const user = SMTP_USER || (BREVO_SMTP_KEY ? 'it@terrasymposium.com' : '');
	const password = SMTP_PASSWORD || BREVO_SMTP_KEY;
	if (!host || !port || !user || !password) return undefined;
	return {
		from: SMTP_FROM || 'Terra Symposium <kai@terrasymposium.com>',
		options: {
			host,
			port: Number(port),
			secure: Number(port) === 465,
			auth: { user, pass: password },
			...(NODEMAILER_DKIM ? { dkim: { domainName: 'terrasymposium.com', keySelector: 'node', privateKey: Buffer.from(NODEMAILER_DKIM, 'base64').toString('utf8') } } : {}),
		},
	};
}

/**
 * Creates the configured SMTP verification sender for a hosted Docs instance.
 *
 * @param {NodeJS.ProcessEnv} [env] SMTP and DKIM settings.
 * @param {{appName?: string}} [options] Message branding options.
 * @param {string} [options.appName] Product name included in the email subject and body.
 * @returns {((payload: {email: string, otp: string}) => Promise<void>)|undefined} OTP delivery callback, when SMTP is configured.
 */
export function createHostedDocsOtpSender(env = process.env, { appName = 'Docs' } = {}) {
	const settings = resolveHostedDocsMailTransport(env);
	if (!settings) return undefined;
	return async ({ email, otp }) => {
		const { default: nodemailer } = await import('nodemailer');
		const transport = nodemailer.createTransport(settings.options);
		await transport.sendMail({
			from: settings.from,
			to: email,
			subject: `Your ${appName} verification code`,
			text: `Your ${appName} verification code is ${otp}. It expires shortly.`,
		});
	};
}

/**
 * Checks the email existence endpoint used by the staged auth form.
 *
 * @param {Request} request Incoming JSON email lookup request.
 * @param {object} database Existing Better Auth database adapter.
 * @returns {Promise<Response>} JSON response describing email availability or validation failure.
 */
export async function checkHostedDocsEmail(request, database) {
	if (request.method !== 'POST') return json({ error: 'Method not allowed.' }, 405);
	const input = await request.json();
	const email = String(input.email ?? '').trim();
	if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(email)) return json({ error: 'Enter a valid email address.' }, 400);
	return json(await checkTerraAuthEmail(database, email));
}

/**
 * Routes the hosted Docs auth API through the shared Better Auth instance.
 *
 * @param {Request} request Incoming auth request.
 * @param {object} runtime Host database, auth instance, provider and broker configuration.
 * @returns {Promise<Response>} Auth endpoint response.
 */
export async function handleHostedDocsAuthRequest(request, runtime) {
	const url = new URL(request.url);
	if (url.pathname === '/api/auth/handoff/start')
		return startTerraAuthHandoff(request, {
			database: runtime.pool,
			client: runtime.config.auth?.client || 'julianna',
			brokerURL: runtime.brokerURL,
			providers: Object.keys(runtime.providerIds),
		});
	if (url.pathname === '/api/auth/handoff/callback')
		return completeTerraAuthHandoff(request, {
			auth: runtime.auth,
			database: runtime.pool,
			secret: runtime.secret,
			client: runtime.config.auth?.client || 'julianna',
			brokerURL: runtime.brokerURL,
			providers: Object.keys(runtime.providerIds),
		});
	if (!url.pathname.startsWith('/api/auth/')) url.pathname = `/api/auth${url.pathname.replace(/^\/.+?\//u, '/')}`;
	return runtime.auth.handler(new Request(url, request));
}
