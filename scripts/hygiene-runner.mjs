#!/usr/bin/env node
/**
 * scripts/hygiene-runner.mjs
 * Starts Hygiene checks with repository-specific settings.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import console from 'node:console';
import { dirname, join, relative, resolve, sep } from 'node:path';
import process from 'node:process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as installedHygieneApi from '@terra-symposium/hygiene/cli';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const packagePath = relative(root, resolve(process.cwd()));
if (packagePath.startsWith('..' + sep) || packagePath === '..') throw new Error(`Hygiene must run inside ${root}`);
const repoPackage = packagePath === '' || packagePath === 'config';
const baseCfg = [join(root, 'hygiene.json'), join(root, 'config/hygiene.json')].find(existsSync);
if (!baseCfg) throw new Error(`Missing hygiene.json in ${root}`);
const args = process.argv.slice(2).filter(arg => arg !== '--');

if (process.env.HYGIENE_RUNNER_SCOPE_ONLY === '1') {
	console.log(
		JSON.stringify({
			root,
			package: packagePath || '.',
			scope: repoPackage ? 'repository' : 'package',
			config: baseCfg,
			args,
		}),
	);
	process.exit(0);
}

const raw = JSON.parse(readFileSync(baseCfg, 'utf8'));
raw.root = root;
raw.configRoot = existsSync(join(root, 'config')) ? join(root, 'config') : root;
const genLinks = [];
const scan = [root];
const pruned = new Set(['.git', 'node_modules', 'dist', 'target', '.venv', 'vendor']);
while (scan.length) {
	const dir = scan.pop();
	for (const entry of readdirSync(dir, { withFileTypes: true })) {
		const path = join(dir, entry.name);
		if (entry.isSymbolicLink()) {
			if (raw.extensions?.some(ext => entry.name.endsWith(ext)) && statSync(path, { throwIfNoEntry: false })?.isDirectory()) genLinks.push(relative(root, path));
		} else if (entry.isDirectory() && !pruned.has(entry.name)) scan.push(path);
	}
}
raw.skippedFiles = [...new Set([...(raw.skippedFiles ?? []), ...genLinks])];
/**
 * Separates build and test commands so Hygiene checks source without recursively launching full suites.
 *
 * @param entry - Configured command descriptor.
 *
 * @returns Whether the command belongs to a build or test gate.
 */
const isBuildOrTest = entry => {
	return /(^|[^a-z])(build|test)([^a-z]|$)/.test(String(entry.name ?? '').toLowerCase()) || (entry.args ?? []).map(String).some(arg => /^(?:test(?::.*)?|build(?::.*)?|docs:build)$/.test(arg));
};
const override = process.env.STANDARDS_HYGIENE_RUNNER;
const api = override ? await import(pathToFileURL(override).href) : installedHygieneApi;
const run = api.runHygieneFromCfg ?? api.runQualityFromCfg;
if (typeof run !== 'function') throw new Error('Installed Terra Hygiene has no supported config runner.');
const commandKey = api.runHygieneFromCfg ? 'hygieneCommands' : 'qualityCommands';
raw[commandKey] = (raw.hygieneCommands ?? raw.qualityCommands ?? []).filter(e => !isBuildOrTest(e));
delete raw[commandKey === 'hygieneCommands' ? 'qualityCommands' : 'hygieneCommands'];
const commandIndex = args.findIndex(a => /^(?:quality|hygiene)(?::(?:all|baseline))?$/.test(a));
if (commandIndex >= 0) args[commandIndex] = args[commandIndex].replace(/^(?:quality|hygiene)/, api.runHygieneFromCfg ? 'hygiene' : 'quality');
if (!repoPackage) {
	raw.sourceRoots = [packagePath];
	raw.includeRoots = [];
	raw.lintRoots = [packagePath];
	raw[commandKey] = [];
	raw.recommendationCommands = [];
	raw.enabledChecks = {
		...raw.enabledChecks,
		knip: false,
		diff: false,
		github: false,
		command: false,
		'documented-cmds': false,
	};
}
const cacheRoot = join(root, 'dist/cache/hygiene-runner');
mkdirSync(cacheRoot, { recursive: true });
const tmpDir = mkdtempSync(join(cacheRoot, 'run-'));
const cfgPath = join(tmpDir, 'hygiene.json');
writeFileSync(cfgPath, JSON.stringify(raw));
try {
	if (['quality', 'hygiene'].includes(args[commandIndex]) && !args.includes('--warn') && !args.includes('--fix') && !args.includes('--safe-fix')) args.push('--fix');
	await run(cfgPath, args);
} finally {
	rmSync(tmpDir, { recursive: true, force: true });
}
