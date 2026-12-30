/**
 * scripts/docs-site-process.mjs
 * Small, testable process adapters shared by the Styling Docs runner.
 */

import { spawnSync as nodeSpawnSync } from 'node:child_process';
import process from 'node:process';

// @terra-test-source styling.scripts.docs-site-process.run
/**
 * Runs a Docs child command and propagates launch and exit failures.
 *
 * @param cmd - Executable path or command name.
 * @param args - Arguments passed to the executable.
 * @param dependencies - Injectable spawn, process and environment dependencies.
 * @param overrides - Optional spawn settings overriding repository defaults.
 *
 * @returns Child process result if launch succeeds.
 */
export function run(cmd, args, dependencies = {}, overrides = {}) {
	const runtime = {
		spawn: dependencies.spawnSync ?? nodeSpawnSync,
		cwd: dependencies.cwd ?? process.cwd(),
		env: dependencies.env ?? process.env,
		exit: dependencies.exit ?? process.exit.bind(process),
	};
	const result = runtime.spawn.call(undefined, cmd, args, { cwd: runtime.cwd, env: runtime.env, stdio: 'inherit', ...overrides });
	if (result.error) throw result.error;
	if (result.status !== 0) runtime.exit.call(undefined, result.status ?? 1);
	return result;
}

// @terra-test-source styling.scripts.docs-site-process.child-exit
/**
 * Propagates the Docs child process result to its parent.
 */
export function handleChildExit(processApi, code, signal) {
	if (signal) processApi.kill(processApi.pid, signal);
	else processApi.exitCode = code ?? 1;
}

// @terra-test-source styling.scripts.docs-site-process.spawn-error
/**
 * Logs a child launch failure and marks the parent process as failed.
 */
export function handleSpawnErr(mode, { consoleApi = console, processApi = process }, err) {
	consoleApi.error(`Could not start the Styling Docs ${mode} server: ${err.message}`);
	processApi.exitCode = 1;
}

// @terra-test-source styling.scripts.docs-site-process.signal-forwarder
/**
 * Forwards one parent termination signal to its Docs server child.
 */
export function registerSignalForwarder(signal, child, processApi = process) {
	// @terra-test-source styling.scripts.docs-site-process.forward-signal
	function forwardSignal() {
		child.kill(signal);
	}
	processApi.on(signal, forwardSignal);
}
