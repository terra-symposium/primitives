/**
 * tests/tooling/hygiene-runner.test.mjs
 * Verifies argument forwarding in the current Hygiene runner wrapper.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

/*//////////////////////////////////////////////////
TESTS
//////////////////////////////////////////////////*/

// @terra-test-id styling.scripts.hygiene-runner.arguments
test('Hygiene runner resolves repository scope and forwards non-delimiter arguments', () => {
	const root = process.cwd();
	const output = execFileSync(process.execPath, ['scripts/hygiene-runner.mjs', '--', '--warn', '--', '--name=--', 'quality'], {
		cwd: root,
		env: { ...process.env, HYGIENE_RUNNER_SCOPE_ONLY: '1' },
		encoding: 'utf8',
	});
	const result = JSON.parse(output);
	assert.equal(result.root, path.resolve(root));
	assert.equal(result.scope, 'repository');
	assert.deepEqual(result.args, ['--warn', '--name=--', 'quality']);
});

// @terra-test-id styling.scripts.hygiene-runner.compatibility
test('forwards the complete configured check set through both installed runner API versions', async () => {
	const dir = await mkdtemp(path.join(os.tmpdir(), 'styling-hygiene-api-'));
	try {
		const runner = path.resolve('scripts/hygiene-runner.mjs');
		const stub = path.join(dir, 'runner.mjs');
		for (const [api, cmd, key] of [
			['runQualityFromCfg', 'quality', 'qualityCommands'],
			['runHygieneFromCfg', 'hygiene', 'hygieneCommands'],
		]) {
			await writeFile(stub, `import { readFileSync } from 'node:fs'; export function ${api}(file, args) { console.log(JSON.stringify({ args, config: JSON.parse(readFileSync(file, 'utf8')) })); }`);
			const result = JSON.parse(
				execFileSync(process.execPath, [runner, 'quality', '--all', '--warn'], {
					env: { ...process.env, STANDARDS_HYGIENE_RUNNER: stub, HYGIENE_RUNNER_SCOPE_ONLY: '0' },
					encoding: 'utf8',
				}),
			);
			assert.deepEqual(result.args, [cmd, '--all', '--warn']);
			assert.deepEqual(result.config[key], []);
			assert.equal(result.config.enabledChecks['documented-cmds'], true);
			assert.deepEqual(result.config.documentation.cmdRoots, ['.']);
			assert.equal(result.config.enabledChecks.security, true);
			assert.equal(result.config.enabledChecks.type, true);
		}
	} finally {
		await rm(dir, { recursive: true, force: true });
	}
});
