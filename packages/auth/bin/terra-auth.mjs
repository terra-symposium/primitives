#!/usr/bin/env node
/**
 * packages/auth/bin/terra-docs-auth.mjs
 * Runs Better Auth migrations with the consumer project's configured database.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const [cmd, ...arguments_] = process.argv.slice(2);
if (cmd !== 'migrate') {
	console.error('Usage: terra-auth migrate [--yes]');
	process.exitCode = 2;
} else {
	const cli = fileURLToPath(new URL('./index.mjs', import.meta.resolve('auth/api')));
	const cfg = fileURLToPath(new URL('../src/docs-cli-config.mjs', import.meta.url));
	const child = spawn(process.execPath, [cli, 'migrate', '--config', cfg, ...arguments_], { cwd: process.cwd(), env: process.env, stdio: 'inherit' });
	child.on('error', err => {
		console.error(`Could not start auth migration: ${err.message}`);
		process.exitCode = 1;
	});
	child.on('exit', (code, signal) => {
		process.exitCode = signal ? 1 : (code ?? 1);
	});
}
