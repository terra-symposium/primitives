/**
 * packages/auth/src/docs-cli-config.mjs
 * Authentication package implementation and verification source.
 */
/*
 * packages/auth/src/docs-cli-config.mjs
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import { readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { createDocsAuth, resolveDocsAuthConfig } from './docs-config.mjs';

// COMPONENTS
import { DatabaseSync } from 'node:sqlite';

const root = resolve(process.cwd());
const manifest = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'));
const settings = manifest.terra?.auth ?? manifest.docs?.auth ?? {};
const cfg = resolveDocsAuthConfig(settings);
let database;
if (cfg.database.provider === 'sqlite') {
	const pathEnv = process.env.DOCS_AUTH_DATABASE_PATH_ENV || cfg.database.pathEnv || 'DATABASE_FILE';
	const path = process.env[pathEnv] || settings.database?.path;
	if (!path) throw new Error(`Set ${pathEnv} or package auth database.path to the project SQLite database before migrating auth.`);
	database = new DatabaseSync(resolve(root, path));
} else {
	const { Pool } = await import('pg');
	const connectionStringEnv = process.env.DOCS_AUTH_DATABASE_URL_ENV || cfg.database.urlEnv || 'DATABASE_URL';
	const connectionString = process.env[connectionStringEnv];
	if (!connectionString) throw new Error(`Set ${connectionStringEnv} for the Docs auth PostgreSQL connection.`);
	database = new Pool({ connectionString });
}
const { auth } = createDocsAuth({
	settings,
	database,
	sendVerificationOTP: async () => {
		throw new Error('OTP delivery is only available from the running Docs host.');
	},
});
export default auth;
