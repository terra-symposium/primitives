/**
 * packages/auth/src/docs-hosted-policy.mjs
 * Hosted Docs authorization decisions backed by the shared Docs role policy.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import { resolveDocsAuthConfig } from './docs-config.mjs';
import { getDocsPathAccess } from './docs-access.mjs';
import { hasWarrant } from './docs-legacy-warrants.mjs';

/**
 * Merges project package settings with a hosted Docs config file.
 *
 * @param {object} cfg Hosted Docs config-file values.
 * @param {object} manifestDocs Project `docs` package settings.
 *
 * @returns {object} Merged hosted Docs settings.
 */
export function mergeHostedDocsAuthSettings(cfg, manifestDocs) {
	if (!manifestDocs?.auth) return cfg;
	return { ...cfg, auth: { ...manifestDocs.auth, ...cfg.auth } };
}

/**
 * Enables the shared role policy for a configured hosted deployment.
 *
 * @param {object} settings Project's Docs auth settings.
 * @param {NodeJS.ProcessEnv} [env] Environment overrides for auth configuration.
 *
 * @returns {object|null} Resolved hosted policy, or null for legacy deployments.
 */
export function resolveHostedDocsPolicy(settings, env = process.env) {
	if (
		!(
			settings &&
			(settings.enabled !== undefined ||
				settings.workflow !== undefined ||
				settings.roles !== undefined ||
				settings.warrants !== undefined ||
				settings.registration !== undefined ||
				settings.emailVerification !== undefined ||
				settings.methods !== undefined ||
				settings.database !== undefined)
		) &&
		env.DOCS_AUTH_ENABLED === undefined &&
		env.DOCS_AUTH_WORKFLOW === undefined &&
		env.DOCS_AUTH_WARRANTS_ENABLED === undefined
	)
		return null;
	const policy = resolveDocsAuthConfig({ ...settings, database: { ...settings?.database, provider: 'postgres' } }, env);
	if (policy.database.provider !== 'postgres') throw new Error('Hosted Docs requires a PostgreSQL auth database.');
	return policy;
}

/**
 * Checks whether a hosted user has the legacy global admin grant.
 *
 * @param user - Hosted identity and legacy warrant list.
 * @param adminEmails - Normalized email addresses granted legacy administration.
 *
 * @returns Whether the user has an explicit legacy administrator grant.
 */
function legacyAdmin(user, adminEmails) {
	const email = String(user?.email ?? '')
		.trim()
		.toLowerCase();
	return Boolean(user?.warrants?.includes('docs:admin') || adminEmails.includes(email));
}

/**
 * Resolves whether a hosted user may read a document.
 *
 * @param {object|null} policy Shared role and warrant policy, when enabled.
 * @param {object|null} user Signed-in user and access record.
 * @param {string} path Normalized Docs path.
 * @param {string[]} [adminEmails] Legacy global admin emails.
 * @param {string} [readAccess] Legacy public or warrant-based read mode.
 *
 * @returns {boolean} Whether the user may read the path.
 */
export function hostedDocsCanRead(policy, user, path, adminEmails = [], readAccess = 'public') {
	if (policy) return !policy.enabled || Boolean(user && getDocsPathAccess(user.docsAccess, path, policy).read);
	return readAccess !== 'warrants' || Boolean(user && (legacyAdmin(user, adminEmails) || hasWarrant(user.warrants ?? [], path, 'read')));
}

/**
 * Resolves whether a hosted user may write a document.
 *
 * @param {object|null} policy Shared role and warrant policy, when enabled.
 * @param {object|null} user Signed-in user and access record.
 * @param {string} path Normalized Docs path.
 * @param {string[]} [adminEmails] Legacy global admin emails.
 *
 * @returns {boolean} Whether the user may write the path.
 */
export function hostedDocsCanWrite(policy, user, path, adminEmails = []) {
	if (policy) return Boolean(policy.enabled && user && getDocsPathAccess(user.docsAccess, path, policy).write);
	return Boolean(user && (legacyAdmin(user, adminEmails) || hasWarrant(user.warrants ?? [], path, 'write')));
}

/**
 * Resolves whether a hosted user may manage access records.
 *
 * @param {object|null} policy Shared role and warrant policy, when enabled.
 * @param {object|null} user Signed-in user and access record.
 * @param {string[]} [adminEmails] Legacy global admin emails.
 *
 * @returns {boolean} Whether the user may change role or warrant records.
 */
export function hostedDocsCanManageUsers(policy, user, adminEmails = []) {
	if (policy) return Boolean(policy.enabled && user?.docsAccess && policy.roles[user.docsAccess.role]?.manageUsers);
	return legacyAdmin(user, adminEmails);
}
