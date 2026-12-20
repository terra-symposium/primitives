/**
 * packages/auth/src/docs-service.mjs
 * Authentication package implementation and verification source.
 */
/*
 * packages/auth/src/docs-service.mjs
 */

/**
 * Project database and mail adapter for a Docs consumer.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import { createTransport } from 'nodemailer';
import { createDocsAuth, resolveDocsAuthConfig } from './docs-config.mjs';
import { ensureDocsAccessSchema, getDocsAuthAccess, getDocsPathAccess } from './docs-access.mjs';

// COMPONENTS
import { DatabaseSync } from 'node:sqlite';
import { Pool } from 'pg';

/**
 * Resolves package settings and CI overrides for a Docs consumer.
 *
 * @param {object} [settings] Consumer `docs.auth` settings.
 * @param {NodeJS.ProcessEnv} [env] CI and runtime environment values.
 * @returns {object} Normalized database, mail, workflow, role, and warrant settings.
 */
export function resolveDocsServiceConfig(settings = {}, env = process.env) {
	const shared = resolveDocsAuthConfig({ ...settings, enabled: settings.enabled ?? false }, env);
	const database =
		shared.database.provider === 'sqlite'
			? { provider: 'sqlite', pathEnv: env.DOCS_AUTH_DATABASE_PATH_ENV ?? settings.database?.pathEnv ?? 'DATABASE_FILE', path: settings.database?.path }
			: { provider: 'postgres', urlEnv: env.DOCS_AUTH_DATABASE_URL_ENV ?? settings.database?.urlEnv ?? 'DATABASE_URL' };
	const providerSettings = name => {
		const src = settings.providers?.[name] ?? {};
		const prefix = name.toUpperCase();
		return { enabled: Boolean(shared[name]), clientIdEnv: src.clientIdEnv ?? `${prefix}_CLIENT_ID`, clientSecretEnv: src.clientSecretEnv ?? `${prefix}_CLIENT_SECRET` };
	};
	return {
		enabled: shared.enabled,
		secretEnv: shared.secretEnv,
		workflow: shared.workflow,
		database,
		registration: { enabled: shared.registrationEnabled },
		methods: { emailPassword: shared.methods.emailPassword },
		emailVerification: {
			required: shared.requireEmailVerification,
			smtpUrlEnv: env.DOCS_AUTH_SMTP_URL_ENV ?? settings.emailVerification?.smtpUrlEnv ?? 'SMTP_URL',
			fromEnv: env.DOCS_AUTH_SMTP_FROM_ENV ?? settings.emailVerification?.fromEnv ?? 'SMTP_FROM',
		},
		providers: { google: providerSettings('google'), microsoft: providerSettings('microsoft'), github: providerSettings('github') },
		warrants: { enabled: shared.warrantsEnabled },
		roles: shared.roles,
		firstAccountRole: 'owner',
		laterAccountRole: 'reader',
	};
}

/**
 * Opens the configured project database and creates the shared auth instance.
 *
 * @param {object} options Resolved configuration and Better Auth server options.
 * @param {object} options.config Normalized Docs auth configuration.
 * @param {string} options.baseURL Public Docs origin.
 * @param {string[]} [options.trustedOrigins] Browser origins allowed by the auth server.
 * @param {string} options.secret Better Auth signing secret.
 * @param {Function} [options.sendVerificationOTP] Consumer OTP delivery callback.
 * @param {NodeJS.ProcessEnv} [options.env] Runtime settings and database connection values.
 * @returns {Promise<object>} Auth instance, project database, registration policy, and close method.
 */
export async function openDocsAuthService({ config: cfg, baseURL, trustedOrigins, secret, sendVerificationOTP, env = process.env }) {
	if (!cfg.enabled) throw new Error('Docs authentication is disabled.');
	if (!secret || secret.length < 32) throw new Error('BETTER_AUTH_SECRET must contain at least 32 characters.');
	let deliverCode = sendVerificationOTP;
	if (cfg.emailVerification.required && !deliverCode) {
		const smtpUrl = env[cfg.emailVerification.smtpUrlEnv];
		const from = env[cfg.emailVerification.fromEnv];
		if (!smtpUrl || !from) throw new Error(`Email verification is required. Set ${cfg.emailVerification.smtpUrlEnv} and ${cfg.emailVerification.fromEnv}, or supply sendVerificationOTP.`);
		const transport = createTransport(smtpUrl);
		deliverCode = async ({ email, otp, type }) => {
			await transport.sendMail({
				from,
				to: email,
				subject: type === 'email-verification' ? 'Verify your Docs account' : 'Your Docs sign-in code',
				text: `Your Docs verification code is ${otp}. It expires shortly.`,
			});
		};
	}
	const variable = cfg.database.provider === 'sqlite' ? cfg.database.pathEnv : cfg.database.urlEnv;
	const dbVal = env[variable] || (cfg.database.provider === 'sqlite' ? cfg.database.path : undefined);
	if (!dbVal) throw new Error(`Set ${variable}${cfg.database.provider === 'sqlite' ? ' or docs.auth.database.path' : ''} to the existing project database.`);
	const database = cfg.database.provider === 'sqlite' ? new DatabaseSync(dbVal) : new Pool({ connectionString: dbVal });
	try {
		await ensureDocsAccessSchema(database, cfg.database.provider);
		const { auth } = createDocsAuth({ settings: cfg, database, baseURL, trustedOrigins, secret, env, sendVerificationOTP: deliverCode });
		return {
			auth,
			database,
			registrationEnabled: cfg.registration.enabled,
			async close() {
				if (cfg.database.provider === 'sqlite') database.close();
				else await database.end();
			},
		};
	} catch (err) {
		if (cfg.database.provider === 'sqlite') database.close();
		else await database.end();
		throw err;
	}
}

/**
 * Assigns the first signed-in user owner access and parses its path warrants.
 *
 * @param {object} database Existing SQLite or PostgreSQL project database.
 * @param {'sqlite'|'postgres'} provider Project database driver.
 * @param {string} userId Better Auth user ID.
 * @returns {Promise<object>} User role and normalized path warrants.
 */
export async function ensureDocsServiceAccess(database, provider, userId) {
	const access = await getDocsAuthAccess(database, userId, provider);
	return { role: access.role, warrants: JSON.parse(access.warrants || '[]') };
}

/**
 * Resolves a user's effective path permission from role and warrants.
 *
 * @param {object} options Role, warrant list, target path, and policy settings.
 * @param {string} options.role Configured reader, editor, or owner role.
 * @param {Array<object>} [options.warrants] Path grants for the user.
 * @param {string} options.path Target Docs path.
 * @param {boolean} [options.warrantsEnabled] Whether matching warrants are required.
 * @param {object} [options.roles] Effective role capabilities.
 * @returns {{read: boolean, write: boolean}} Effective path permissions.
 */
export function resolveDocsServicePathAccess({ role, warrants = [], path, warrantsEnabled = false, roles }) {
	const defaultRoles = {
		reader: { read: true, write: false, manageUsers: false },
		editor: { read: true, write: true, manageUsers: false },
		owner: { read: true, write: true, manageUsers: true },
	};
	return getDocsPathAccess({ role, warrants }, path, { roles: roles ?? defaultRoles, warrantsEnabled });
}
