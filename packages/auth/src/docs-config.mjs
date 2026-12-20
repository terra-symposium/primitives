/**
 * packages/auth/src/docs-config.mjs
 * Authentication package implementation and verification source.
 */
/*
 * packages/auth/src/docs-config.mjs
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import { createTerraAuth } from './server.mjs';

/**
 * Parses a boolean setting and returns its configured default when unset.
 *
 * @param {NodeJS.ProcessEnv} env Environment containing the setting.
 * @param {string} name Environment variable name.
 * @param {boolean} fallback Default value when the setting is absent.
 * @returns {boolean} Parsed boolean setting.
 */
function bool(env, name, fallback) {
	const val = env[name];
	if (val === undefined || val === '') {
		if (typeof fallback === 'boolean') return fallback;
		throw new Error(`${name} must be true or false.`);
	}
	if (typeof val === 'boolean') return val;
	if (/^(?:true|1|yes|on)$/i.test(val)) return true;
	if (/^(?:false|0|no|off)$/i.test(val)) return false;
	throw new Error(`${name} must be true or false.`);
}

/**
 * Resolves an optional social provider and validates its client credentials.
 *
 * @param {object} settings Consumer provider settings.
 * @param {NodeJS.ProcessEnv} env Environment containing provider credentials.
 * @param {string} name Provider name.
 * @param {string} prefix Provider environment variable prefix.
 * @returns {{clientId: string, clientSecret: string}|undefined} Enabled provider config.
 */
function provider(settings, env, name, prefix) {
	const src = settings.providers?.[name] ?? {};
	const clientId = env[src.clientIdEnv ?? `${prefix}_CLIENT_ID`];
	const clientSecret = env[src.clientSecretEnv ?? `${prefix}_CLIENT_SECRET`];
	if (!bool(env, `DOCS_AUTH_${prefix}_ENABLED`, src.enabled ?? Boolean(clientId && clientSecret))) return undefined;
	if (!clientId || !clientSecret) throw new Error(`${name} auth is enabled but its client credentials are missing.`);
	return { clientId, clientSecret };
}

/**
 * Resolves the configurable Docs authentication policy from package settings and environment overrides.
 *
 * @param {object} [settings] The consumer's `docs.auth` package settings.
 * @param {NodeJS.ProcessEnv} [env] Runtime environment overrides.
 * @returns {object} Normalized Docs authentication configuration.
 */
export function resolveDocsAuthConfig(settings = {}, env = process.env) {
	const databaseProvider = env.DOCS_AUTH_DATABASE_PROVIDER ?? settings.database?.provider ?? 'sqlite';
	if (!['sqlite', 'postgres'].includes(databaseProvider)) throw new Error('Docs auth database provider must be sqlite or postgres.');
	const workflow = env.DOCS_AUTH_WORKFLOW ?? settings.workflow ?? 'form';
	if (!['form', 'api'].includes(workflow)) throw new Error('Docs auth workflow must be form or api.');
	const roleDefaults = {
		reader: { read: true, write: false, manageUsers: false },
		editor: { read: true, write: true, manageUsers: false },
		owner: { read: true, write: true, manageUsers: true },
	};
	for (const name of Object.keys(settings.roles ?? {})) {
		if (!Object.hasOwn(roleDefaults, name)) throw new Error(`Unknown Docs auth role ${name}.`);
	}
	const roles = Object.fromEntries(
		Object.entries(roleDefaults).map(([name, policy]) => {
			const configured = settings.roles?.[name] ?? {};
			for (const capability of Object.keys(configured)) {
				if (!Object.hasOwn(policy, capability)) throw new Error(`Unknown Docs auth capability ${name}.${capability}.`);
			}
			for (const capability of ['read', 'write', 'manageUsers']) {
				if (configured[capability] !== undefined && typeof configured[capability] !== 'boolean') throw new Error(`Docs auth role ${name}.${capability} must be true or false.`);
			}
			return [name, { ...policy, ...configured }];
		}),
	);
	return {
		enabled: bool(env, 'DOCS_AUTH_ENABLED', settings.enabled ?? true),
		secretEnv: env.DOCS_AUTH_SECRET_ENV ?? settings.secretEnv ?? 'BETTER_AUTH_SECRET',
		workflow,
		registrationEnabled: bool(env, 'DOCS_AUTH_REGISTRATION_ENABLED', settings.registration?.enabled ?? true),
		requireEmailVerification: bool(env, 'DOCS_AUTH_REQUIRE_EMAIL_VERIFICATION', settings.emailVerification?.required ?? true),
		methods: {
			emailPassword: bool(env, 'DOCS_AUTH_EMAIL_PASSWORD_ENABLED', settings.methods?.emailPassword ?? true),
		},
		warrantsEnabled: bool(env, 'DOCS_AUTH_WARRANTS_ENABLED', settings.warrants?.enabled ?? false),
		database: { ...settings.database, provider: databaseProvider },
		roles,
		google: provider(settings, env, 'google', 'GOOGLE'),
		microsoft: provider(settings, env, 'microsoft', 'MICROSOFT'),
		github: provider(settings, env, 'github', 'GITHUB'),
	};
}

/**
 * Creates the shared auth instance for a Docs project using its existing database connection.
 *
 * @param {object} settings Consumer `docs.auth` settings.
 * @param {object} database Better Auth database adapter for the project database.
 * @param {Function} [sendVerificationOTP] Consumer-owned verification code delivery callback.
 * @param {NodeJS.ProcessEnv} [env] Environment values used to resolve auth policy and defaults.
 * @param {string} [configuredBaseURL] Public auth URL, overriding `BETTER_AUTH_URL`.
 * @param {string[]} [configuredOrigins] Browser origins allowed to use this auth instance.
 * @param {string} [configuredSecret] Better Auth signing secret, overriding `BETTER_AUTH_SECRET`.
 * @returns {{auth: import('better-auth').Auth<any>, config: object}} Auth instance and normalized policy.
 */
export function createDocsAuth({ settings = {}, database, sendVerificationOTP, env = process.env, baseURL: configuredBaseURL, trustedOrigins: configuredOrigins, secret: configuredSecret }) {
	const cfg = resolveDocsAuthConfig(settings, env);
	if (!cfg.enabled) throw new Error('Docs authentication is disabled in package settings.');
	const host = env.HOST || '127.0.0.1';
	const port = Number(env.PORT || 3000);
	const baseURL = configuredBaseURL || env.BETTER_AUTH_URL || `http://${host}:${port}`;
	const secret = configuredSecret || env[cfg.secretEnv];
	if (!secret || secret.length < 32) throw new Error('Set BETTER_AUTH_SECRET to at least 32 random characters.');
	return {
		config: cfg,
		auth: createTerraAuth({
			baseURL,
			trustedOrigins: configuredOrigins || [new URL(baseURL).origin],
			secret,
			database,
			registrationEnabled: cfg.registrationEnabled,
			emailPasswordEnabled: cfg.methods.emailPassword,
			google: cfg.google ?? false,
			microsoft: cfg.microsoft ?? false,
			...(cfg.github ? { github: cfg.github } : {}),
			sendVerificationOTP,
			requireEmailVerification: cfg.requireEmailVerification,
		}),
	};
}

/**
 * Applies Docs policy checks before forwarding an auth API request to Better Auth.
 *
 * @param {object} request Incoming auth request path and method.
 * @param {DocsAuthConfig} cfg Resolved package settings.
 * @param {{mailerConfigured?: boolean}} [runtime] Runtime capabilities supplied by the host.
 * @param {boolean} [runtime.mailerConfigured] Whether the verification email sender is ready.
 *
 * @returns {{status: number, message: string}|null} A blocked response or null when allowed.
 */
export function guardDocsAuthRequest(request, cfg, runtime = {}) {
	if (!cfg.enabled) return { status: 404, message: 'Authentication is disabled.' };
	if (!cfg.methods.emailPassword && ['/api/auth/sign-in/email', '/api/auth/sign-up/email'].includes(request.path)) return { status: 403, message: 'Email and password authentication is disabled.' };
	if (request.path === '/api/auth/sign-up/email') {
		if (!cfg.registrationEnabled) return { status: 403, message: 'Account registration is disabled.' };
		if (cfg.requireEmailVerification && !runtime.mailerConfigured) return { status: 503, message: 'Verified registration is unavailable because the project mailer is not configured.' };
	}
	return null;
}
