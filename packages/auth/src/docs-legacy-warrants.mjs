/**
 * packages/auth/src/docs-legacy-warrants.mjs
 * Authentication package implementation and verification source.
 */
/*
 * packages/auth/src/docs-legacy-warrants.mjs
 */

const DRAFTS_U_REGEX = /^drafts\./u;
/**
 * Shared Docs warrant parsing and access checks for the hosted runtime.
 */

const GLOBAL_WRITE_WARRANTS = new Set(['docs:admin', 'docs:write', 'docs/*', 'docs/write/*']);

/**
 * Normalizes a Docs path the same way as Terra's former section and group warrants.
 *
 * @param {string} val - A document path or warrant target.
 *
 * @returns {string} A lowercase path without its Markdown or index suffix.
 */
export function normalizeWarrantTarget(val) {
	return (
		String(val ?? '')
			.trim()
			.toLowerCase()
			.replace(DRAFTS_U_REGEX, '')
			.replace(/(?:\/index)?\.mdx?$/u, '')
			.replace(/^\/+|\/+$/gu, '')
			.split('/')
			.filter(Boolean)
			.map((s, i) => (i === 0 ? s : s.replace(/^\d+-/u, '')))
			.join('/') || 'index'
	);
}

/**
 * Parses a stored Docs warrant, including the former unprefixed section and group format.
 *
 * @param {string} warrant - A stored warrant value.
 *
 * @returns {{ permission: 'read'|'write', target: string|null, scope: 'section'|'group'|'document'|null, global: boolean, legacy: boolean }|null} Its access rule.
 */
export function parseWarrant(warrant) {
	const original = String(warrant ?? '').trim();
	const val = original.toLowerCase().replace(DRAFTS_U_REGEX, '');
	if (GLOBAL_WRITE_WARRANTS.has(val)) return { permission: 'write', target: null, scope: null, global: true, legacy: false };
	if (val === 'docs/read/*') return { permission: 'read', target: null, scope: null, global: true, legacy: false };

	const match = val.match(/^docs\/(read|write)\/(.+)$/u);
	if (match && match[2] !== '*') {
		const target = normalizeWarrantTarget(match[2]);
		const segmentCount = target.split('/').length;
		return { permission: match[1], target, scope: segmentCount === 1 ? 'section' : segmentCount === 2 ? 'group' : 'document', global: false, legacy: false };
	}

	if (val.startsWith('docs/') || val.startsWith('share/')) return null;
	const target = normalizeWarrantTarget(original);
	const segmentCount = target.split('/').length;
	if (segmentCount > 2) return null;
	return { permission: 'write', target, scope: segmentCount === 1 ? 'section' : 'group', global: false, legacy: true };
}

/**
 * Checks whether a normalized Docs subject falls under a parsed warrant.
 *
 * @param rule - Parsed warrant containing scope and target.
 * @param subject - Normalized Docs path being authorized.
 *
 * @returns Whether the warrant covers the requested subject.
 */
function applies(rule, subject) {
	return rule.global || subject === rule.target || (rule.scope !== 'document' && subject.startsWith(`${rule.target}/`));
}

/**
 * Checks whether a stored warrant grants access to a Docs path.
 *
 * @param {string[]} warrants - Warrant strings stored on a user.
 * @param {string} path - Markdown document path.
 * @param {'read'|'write'} [permission='write'] - Requested access level.
 *
 * @returns {boolean} Whether a matching warrant grants the requested access.
 */
export function hasWarrant(warrants, path, permission = 'write') {
	const subject = normalizeWarrantTarget(path);
	return (Array.isArray(warrants) ? warrants : []).some(w => {
		const rule = parseWarrant(w);
		return Boolean(rule && (rule.permission === permission || (permission === 'read' && rule.permission === 'write')) && applies(rule, subject));
	});
}

/**
 * Resolves a user's effective access and whether a page-level grant can be changed.
 *
 * @param {string[]} warrants - Warrant strings stored on a user.
 * @param {'read'|'write'} permission - Access level displayed by the admin dashboard.
 * @param {string} resource - Markdown path without its file extension.
 *
 * @returns {{ granted: boolean, managedHere: boolean }} Effective access and editability.
 */
export function warrantAccess(warrants, permission, resource) {
	const subject = normalizeWarrantTarget(resource);
	const rules = (Array.isArray(warrants) ? warrants : []).map(parseWarrant).filter(r => r && applies(r, subject));
	const writeRules = rules.filter(r => r.permission === 'write');
	const readRules = rules.filter(r => r.permission === 'read');
	const granted = permission === 'write' ? writeRules.length > 0 : writeRules.length > 0 || readRules.length > 0;
	const managedHere = permission === 'write' ? !writeRules.some(r => r.global || r.target !== subject) : !rules.some(r => r.global || r.permission === 'write' || r.target !== subject);

	return { granted, managedHere };
}
