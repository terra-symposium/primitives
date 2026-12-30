/**
 * packages/auth/tests/docs-cli.test.mjs
 * Authentication package implementation and verification source.
 */
/*
 * packages/auth/tests/docs-cli.test.mjs
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { test } from 'node:test';

// COMPONENTS
import { DatabaseSync } from 'node:sqlite';

const cli = resolve('bin/terra-docs-auth.mjs');

/*//////////////////////////////////////////////////
TESTS
//////////////////////////////////////////////////*/

test('Docs migration uses the configured project SQLite database', () => {
	const project = mkdtempSync(join(tmpdir(), 'terra-docs-auth-'));
	const databasePath = join(project, 'project.sqlite');
	try {
		writeFileSync(join(project, 'package.json'), JSON.stringify({ docs: { auth: { enabled: true, database: { provider: 'sqlite', pathEnv: 'PROJECT_DATABASE_FILE' } } } }));
		const result = spawnSync(process.execPath, [cli, 'migrate', '--yes'], {
			cwd: project,
			env: { PATH: process.env.PATH, HOME: process.env.HOME, BETTER_AUTH_SECRET: 'test-secret-123456789012345678901234567890', PROJECT_DATABASE_FILE: databasePath },
			encoding: 'utf8',
			timeout: 30000,
		});
		assert.equal(result.status, 0, result.stderr || result.stdout);
		const database = new DatabaseSync(databasePath);
		try {
			const tables = database.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name IN ('user', 'session', 'account', 'verification')").all();
			assert.deepEqual(tables.map(t => t.name).sort(), ['account', 'session', 'user', 'verification']);
		} finally {
			database.close();
		}
	} finally {
		rmSync(project, { recursive: true, force: true });
	}
});

test('Docs migration accepts a project-local SQLite path from package settings', () => {
	const project = mkdtempSync(join(tmpdir(), 'terra-docs-auth-path-'));
	try {
		writeFileSync(join(project, 'package.json'), JSON.stringify({ docs: { auth: { enabled: true, database: { provider: 'sqlite', pathEnv: 'PROJECT_DATABASE_FILE', path: 'project.sqlite' } } } }));
		const result = spawnSync(process.execPath, [cli, 'migrate', '--yes'], {
			cwd: project,
			env: { PATH: process.env.PATH, HOME: process.env.HOME, BETTER_AUTH_SECRET: 'test-secret-123456789012345678901234567890' },
			encoding: 'utf8',
			timeout: 30000,
		});
		assert.equal(result.status, 0, result.stderr || result.stdout);
		const database = new DatabaseSync(join(project, 'project.sqlite'));
		try {
			assert.equal(database.prepare("SELECT COUNT(*) AS count FROM sqlite_master WHERE type = 'table' AND name = 'user'").get().count, 1);
		} finally {
			database.close();
		}
	} finally {
		rmSync(project, { recursive: true, force: true });
	}
});

test('generic auth migration reads terra.auth package settings', () => {
	const project = mkdtempSync(join(tmpdir(), 'terra-auth-config-'));
	const databasePath = join(project, 'project.sqlite');
	try {
		writeFileSync(join(project, 'package.json'), JSON.stringify({ terra: { auth: { enabled: true, database: { provider: 'sqlite', pathEnv: 'PROJECT_DATABASE_FILE' } } } }));
		const result = spawnSync(process.execPath, [cli, 'migrate', '--yes'], {
			cwd: project,
			env: { PATH: process.env.PATH, HOME: process.env.HOME, BETTER_AUTH_SECRET: 'test-secret-123456789012345678901234567890', PROJECT_DATABASE_FILE: databasePath },
			encoding: 'utf8',
			timeout: 30000,
		});
		assert.equal(result.status, 0, result.stderr || result.stdout);
		const database = new DatabaseSync(databasePath);
		try {
			assert.equal(database.prepare("SELECT COUNT(*) AS count FROM sqlite_master WHERE type = 'table' AND name = 'account'").get().count, 1);
		} finally {
			database.close();
		}
	} finally {
		rmSync(project, { recursive: true, force: true });
	}
});

test('Docs migration rejects a missing project database setting', () => {
	for (const [provider, database, variable] of [
		['sqlite', { provider: 'sqlite', pathEnv: 'PROJECT_DATABASE_FILE' }, 'PROJECT_DATABASE_FILE'],
		['postgres', { provider: 'postgres', urlEnv: 'PROJECT_DATABASE_URL' }, 'PROJECT_DATABASE_URL'],
	]) {
		const project = mkdtempSync(join(tmpdir(), `terra-docs-auth-${provider}-`));
		try {
			writeFileSync(join(project, 'package.json'), JSON.stringify({ docs: { auth: { enabled: true, database } } }));
			const result = spawnSync(process.execPath, [cli, 'migrate', '--yes'], {
				cwd: project,
				env: { PATH: process.env.PATH, HOME: process.env.HOME, BETTER_AUTH_SECRET: 'test-secret-123456789012345678901234567890' },
				encoding: 'utf8',
				timeout: 30000,
			});
			assert.notEqual(result.status, 0);
			assert.match(result.stderr + result.stdout, new RegExp(variable));
		} finally {
			rmSync(project, { recursive: true, force: true });
		}
	}
});
