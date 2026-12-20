/**
 * packages/auth/src/docs-access.mjs
 * Authentication package implementation and verification source.
 */
/*
 * packages/auth/src/docs-access.mjs
 */

/**
 * Creates the Docs role and warrant table in the application's existing database.
 *
 * @param {object} database Existing SQLite DatabaseSync or PostgreSQL query pool.
 * @param {string} provider Database provider name.
 *
 * @returns {Promise<void>} Resolves after the package-owned access schema exists.
 */
export async function ensureDocsAccessSchema(database, provider = 'sqlite') {
	if (provider === 'sqlite') {
		database.exec(`CREATE TABLE IF NOT EXISTS docs_auth_access (
      user_id TEXT PRIMARY KEY REFERENCES user(id) ON DELETE CASCADE,
      role TEXT NOT NULL CHECK (role IN ('reader', 'editor', 'owner')) DEFAULT 'reader',
      warrants TEXT NOT NULL DEFAULT '[]'
    );
    CREATE UNIQUE INDEX IF NOT EXISTS docs_auth_one_owner
      ON docs_auth_access(role) WHERE role = 'owner';`);
		return;
	}
	if (provider === 'postgres') {
		await database.query(`CREATE TABLE IF NOT EXISTS docs_auth_access (
      user_id TEXT PRIMARY KEY REFERENCES "user"(id) ON DELETE CASCADE,
      role TEXT NOT NULL CHECK (role IN ('reader', 'editor', 'owner')) DEFAULT 'reader',
      warrants JSONB NOT NULL DEFAULT '[]'::jsonb
    )`);
		await database.query(`CREATE UNIQUE INDEX IF NOT EXISTS docs_auth_one_owner
      ON docs_auth_access(role) WHERE role = 'owner'`);
		return;
	}
	throw new Error('Docs auth database provider must be sqlite or postgres.');
}

/**
 * Gets or initializes one user's project-local Docs access record.
 *
 * @param {object} database Existing SQLite DatabaseSync or PostgreSQL query pool.
 * @param {string} userId Better Auth user ID.
 * @param {string} [provider] Database provider name.
 *
 * @returns {Promise<{role: string, warrants: string}>} Persisted access record.
 */
export async function getDocsAuthAccess(database, userId, provider = 'sqlite') {
	if (provider === 'sqlite') {
		let access = database.prepare('SELECT role, warrants FROM docs_auth_access WHERE user_id = ?').get(userId);
		if (!access) {
			database
				.prepare(
					`INSERT OR IGNORE INTO docs_auth_access (user_id, role)
        VALUES (?, CASE WHEN EXISTS (SELECT 1 FROM docs_auth_access WHERE role = 'owner') THEN 'reader' ELSE 'owner' END)`,
				)
				.run(userId);
			access = database.prepare('SELECT role, warrants FROM docs_auth_access WHERE user_id = ?').get(userId);
		}
		if (!access) throw new Error('Could not initialize Docs access for this account.');
		return access;
	}
	if (provider === 'postgres') {
		let result = await database.query('SELECT role, warrants FROM docs_auth_access WHERE user_id = $1', [userId]);
		if (!result.rows[0]) {
			try {
				await database.query(
					`INSERT INTO docs_auth_access (user_id, role)
          SELECT $1, CASE WHEN EXISTS (SELECT 1 FROM docs_auth_access WHERE role = 'owner') THEN 'reader' ELSE 'owner' END
          ON CONFLICT (user_id) DO NOTHING`,
					[userId],
				);
			} catch (err) {
				if (err?.code !== '23505') throw err;
				await database.query("INSERT INTO docs_auth_access (user_id, role) VALUES ($1, 'reader') ON CONFLICT (user_id) DO NOTHING", [userId]);
			}
			result = await database.query('SELECT role, warrants FROM docs_auth_access WHERE user_id = $1', [userId]);
		}
		if (!result.rows[0]) throw new Error('Could not initialize Docs access for this account.');
		const access = result.rows[0];
		return { role: access.role, warrants: typeof access.warrants === 'string' ? access.warrants : JSON.stringify(access.warrants ?? []) };
	}
	throw new Error('Docs auth database provider must be sqlite or postgres.');
}

/**
 * Resolves read and write permissions for a Docs path under role and warrant policy.
 *
 * @param {object} access Persisted role and warrant values.
 * @param {string} pagePath Normalized Docs leaf path.
 * @param {object} cfg Resolved Docs auth settings.
 *
 * @returns {{read: boolean, write: boolean}} Effective path permissions.
 */
export function getDocsPathAccess(access, pagePath, cfg) {
	const role = access?.role;
	if (!role || !Object.hasOwn(cfg.roles, role)) return { read: false, write: false };
	const policy = cfg.roles[role] ?? cfg.roles.reader;
	if (!cfg.warrantsEnabled) return { read: Boolean(policy.read || policy.write), write: Boolean(policy.write) };
	let warrants;
	try {
		warrants = typeof access.warrants === 'string' ? JSON.parse(access.warrants) : access.warrants;
	} catch {
		warrants = [];
	}
	if (!Array.isArray(warrants)) warrants = [];
	const matches = warrants.filter(warrant => {
		if (!warrant || typeof warrant.path !== 'string' || !['read', 'write'].includes(warrant.permission)) return false;
		if (warrant.path === '**') return true;
		const prefix = warrant.path.endsWith('/**') ? warrant.path.slice(0, -3) : null;
		return prefix ? pagePath === prefix || pagePath.startsWith(`${prefix}/`) : pagePath === warrant.path;
	});
	return {
		read: Boolean(policy.read || policy.write) && matches.length > 0,
		write: Boolean(policy.write) && matches.some(warrant => warrant.permission === 'write'),
	};
}
