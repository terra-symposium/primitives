/**
 * scripts/docs-site-process.d.mts
 * Types the renderer selection and process helpers for TypeScript callers.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// TYPES
import type { ChildProcess, SpawnSyncOptions, SpawnSyncReturns } from 'node:child_process';

/*//////////////////////////////////////////////////
API
//////////////////////////////////////////////////*/

/**
 * Resolves the exact renderer shared by the Docs runner and browser tests.
 *
 * @param projectRoot - Consumer repository root.
 * @param source - Optional explicit renderer source.
 *
 * @returns Selected package directory and installed-package flag.
 */
export function resolveDocsRenderer(projectRoot: string, source?: string): { root: string; published: boolean };

/**
 * Launches a synchronous Docs child command.
 *
 * @param cmd - Executable name or path.
 * @param args - Command arguments.
 * @param dependencies - Optional injectable process adapters.
 * @param overrides - Optional child-process launch options.
 *
 * @returns Child process result.
 */
export function run(
	cmd: string,
	args: string[],
	dependencies?: { spawnSync?: (cmd: string, args: string[], options: SpawnSyncOptions) => SpawnSyncReturns<Buffer>; cwd?: string; env?: NodeJS.ProcessEnv; exit?: (code: number) => void },
	overrides?: SpawnSyncOptions,
): SpawnSyncReturns<Buffer>;

/**
 * Propagates a child process exit or terminating signal to its parent.
 *
 * @param processApi - Parent process adapter.
 * @param code - Child exit status or null when signalled.
 * @param signal - Child termination signal, if any.
 */
export function handleChildExit(processApi: Pick<NodeJS.Process, 'kill' | 'pid' | 'exitCode'>, code: number | null, signal: NodeJS.Signals | null): void;

/**
 * Logs a child launch error and marks its parent process as failed.
 *
 * @param mode - Docs command name.
 * @param dependencies - Optional logging and process adapters.
 * @param err - Launch error.
 */
export function handleSpawnErr(mode: string, dependencies: { consoleApi?: Pick<Console, 'error'>; processApi?: Pick<NodeJS.Process, 'exitCode'> }, err: Error): void;

/**
 * Forwards a termination signal from the parent to the Docs child process.
 *
 * @param signal - Signal to register.
 * @param child - Child process to terminate.
 * @param processApi - Optional parent event adapter.
 */
export function registerSignalForwarder(signal: NodeJS.Signals, child: Pick<ChildProcess, 'kill'>, processApi?: Pick<NodeJS.Process, 'on'>): void;
