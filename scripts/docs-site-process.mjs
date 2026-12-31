/**
 * scripts/docs-site-process.mjs
 * Small, testable process adapters shared by the Styling Docs runner.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import { spawnSync as nodeSpawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

/**
 * Resolves the exact Docs renderer used by builds and browser tests.
 *
 * @param projectRoot - Consumer repository root.
 * @param source - Renderer source override, defaulting to the command environment.
 *
 * @returns The selected package directory and whether it is installed rather than local.
 */
export function resolveDocsRenderer(projectRoot, source = process.env.STYLING_DOCS_SOURCE) {
	const localRoot = resolve(projectRoot, '../docs');
	if (source !== 'published' && existsSync(resolve(localRoot, 'src/site/config/astro.config.mjs'))) return { root: localRoot, published: false };
	return { root: resolve(dirname(fileURLToPath(import.meta.resolve('@terra-symposium/docs'))), '../../..'), published: true };
}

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
 *
 * @param processApi - Parent process receiving the child result.
 * @param code - Child exit code when it exits normally.
 * @param signal - Termination signal when it exits by signal.
 */
export function handleChildExit(processApi, code, signal) {
	if (signal) processApi.kill(processApi.pid, signal);
	else processApi.exitCode = code ?? 1;
}

// @terra-test-source styling.scripts.docs-site-process.spawn-error
/**
 * Logs a child launch failure and marks the parent process as failed.
 *
 * @param mode - Docs command being launched.
 * @param consoleApi - Logger receiving the launch failure.
 * @param processApi - Parent process whose exit code is set.
 * @param err - Child process launch error.
 */
export function handleSpawnErr(mode, { consoleApi = console, processApi = process }, err) {
	consoleApi.error(`Could not start the Styling Docs ${mode} server: ${err.message}`);
	processApi.exitCode = 1;
}

// @terra-test-source styling.scripts.docs-site-process.signal-forwarder
/**
 * Forwards one parent termination signal to its Docs server child.
 *
 * @param signal - Parent signal being registered.
 * @param child - Spawned Docs process receiving the signal.
 * @param processApi - Parent process where the handler is registered.
 */
export function registerSignalForwarder(signal, child, processApi = process) {
	processApi.on(
		signal,
		// @terra-test-source styling.scripts.docs-site-process.forward-signal
		function forwardSignal() {
			child.kill(signal);
		},
	);
}
