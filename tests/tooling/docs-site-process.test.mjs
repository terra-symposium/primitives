/**
 * tests/tooling/docs-site-process.test.mjs
 * Verifies the contract: run applies defaults, allows overrides, and returns successful spawn results.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import assert from 'node:assert/strict';
import test from 'node:test';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { handleChildExit, handleSpawnErr, registerSignalForwarder, resolveDocsRenderer, run } from '../../scripts/docs-site-process.mjs';

// COMPONENTS
import { EventEmitter } from 'node:events';

/*//////////////////////////////////////////////////
TESTS
//////////////////////////////////////////////////*/

test('renderer resolution uses the sibling only when its actual Astro config exists and the source is not explicitly published', () => {
	const parent = mkdtempSync(join(tmpdir(), 'styling-docs-renderer-'));
	try {
		const consumer = join(parent, 'consumer');
		mkdirSync(consumer);
		const installed = resolveDocsRenderer(consumer, 'published');
		assert.equal(installed.published, true);
		assert.equal(existsSync(join(installed.root, 'package.json')), true);
		assert.deepEqual(resolveDocsRenderer(consumer, 'local'), installed);
		mkdirSync(join(parent, 'docs/src/site/config'), { recursive: true });
		writeFileSync(join(parent, 'docs/src/site/config/astro.config.mjs'), 'export default {};');
		assert.deepEqual(resolveDocsRenderer(consumer, 'local'), { root: join(parent, 'docs'), published: false });
		assert.deepEqual(resolveDocsRenderer(consumer, 'published'), installed);
	} finally {
		rmSync(parent, { recursive: true, force: true });
	}
});

// @terra-test-id styling.scripts.docs-site-process.run
test('run applies defaults, allows overrides, and returns successful spawn results', () => {
	const result = { status: 0 };
	let call;
	assert.equal(
		run(
			'node',
			['build'],
			{
				spawnSync: (...args) => {
					call = args;
					return result;
				},
				cwd: '/repo',
				env: { MODE: 'test' },
				exit: code => assert.fail(`unexpected exit ${code}`),
			},
			{ stdio: 'pipe', windowsHide: true },
		),
		result,
	);
	assert.deepEqual(call, ['node', ['build'], { cwd: '/repo', env: { MODE: 'test' }, stdio: 'pipe', windowsHide: true }]);
});

// @terra-test-id styling.scripts.docs-site-process.run-errors
test('run rethrows spawn errors and exits with the child status or failure fallback', () => {
	const launchErr = new Error('missing executable');
	assert.throws(
		() =>
			run('node', [], {
				spawnSync: () => ({ error: launchErr }),
				cwd: '/',
				env: {},
				exit() {},
			}),
		err => err === launchErr,
	);

	const exits = [];
	const deps = {
		spawnSync: () => ({ status: 9 }),
		cwd: '/',
		env: {},
		exit: code => exits.push(code),
	};
	assert.equal(run('node', [], deps).status, 9);
	assert.deepEqual(exits, [9]);
	assert.equal(
		run('node', [], {
			...deps,
			spawnSync: () => ({ status: null }),
			exit: code => exits.push(code),
		}).status,
		null,
	);
	assert.equal(exits.at(-1), 1);
});

// @terra-test-id styling.scripts.docs-site-process.spawn-error
test('spawn errors log the selected mode and set the process failure code', () => {
	const msgs = [];
	const processApi = {};
	handleSpawnErr('preview', { consoleApi: { error: msg => msgs.push(msg) }, processApi }, new Error('ENOENT'));
	assert.deepEqual(msgs, ['Could not start the Styling Docs preview server: ENOENT']);
	assert.equal(processApi.exitCode, 1);
});

// @terra-test-id styling.scripts.docs-site-process.child-exit
test('child exit propagates normal codes and forwards terminating signals', () => {
	const killed = [];
	const processApi = { pid: 42, kill: (...args) => killed.push(args) };
	handleChildExit(processApi, 7, null);
	assert.equal(processApi.exitCode, 7);
	handleChildExit(processApi, null, 'SIGTERM');
	assert.deepEqual(killed, [[42, 'SIGTERM']]);
	assert.equal(processApi.exitCode, 7);
	handleChildExit(processApi, null, null);
	assert.equal(processApi.exitCode, 1);
});

// @terra-test-id styling.scripts.docs-site-process.signal-forwarding
test('signal listeners forward the captured signal to the docs child', () => {
	const processApi = new EventEmitter();
	const calls = [];
	const child = { kill: signal => calls.push(signal) };
	registerSignalForwarder('SIGINT', child, processApi);
	assert.equal(processApi.listenerCount('SIGINT'), 1);
	processApi.emit('SIGINT');
	assert.deepEqual(calls, ['SIGINT']);
});
