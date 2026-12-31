/**
 * tests/package/docs-config.test.ts
 * Covers the local docs-site aliases and resolver settings used by the package.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import assert from 'node:assert/strict';
import test from 'node:test';
import { join } from 'node:path';
import { existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import config, { toStylingAliasEntry } from '../../config/styling-docs-astro.mjs';

/*//////////////////////////////////////////////////
TESTS
//////////////////////////////////////////////////*/

// @terra-test-id styling.config.docs.alias-entry.shapes
test('object-shaped alias entries preserve string and regular-expression keys', () => {
	const pattern = /^\.\.\/dist\/style\.css$/;
	assert.deepEqual(toStylingAliasEntry({ find: '@styling/theme', replacement: '/theme.css' }), ['@styling/theme', '/theme.css']);
	assert.deepEqual(toStylingAliasEntry({ find: pattern, replacement: '/theme.css' }), [pattern, '/theme.css']);
});

test('docs-site config maps the local catalog, catchall, and stylesheet entries', () => {
	const aliases = config.vite?.resolve?.alias;
	assert.ok(Array.isArray(aliases));
	const findAlias = (find: string) => aliases.find(a => a.find === find);

	assert.match(config.srcDir, /\/(?:src\/)?site\/src$/);
	assert.equal(findAlias('@terra-symposium/docs-site-catalog')?.replacement, join(config.srcDir, 'lib/catalog.ts'));
	assert.equal(findAlias('@terra-symposium/docs-site-catchall')?.replacement, join(config.srcDir, 'pages/[...slug].astro'));
	assert.match(findAlias('@terra-symposium/docs-site-catalog')?.replacement ?? '', /\/(?:src\/)?site\/src\/lib\/catalog\.ts$/);
	assert.match(findAlias('@terra-symposium/docs-site-catchall')?.replacement ?? '', /\/site\/src\/pages\/\[\.\.\.slug\]\.astro$/);
	assert.match(findAlias('@terra-symposium/docs-site-prose')?.replacement ?? '', /\/dist\/lib\/prose\.css$/);
	assert.match(findAlias('@terra-symposium/docs-site-utilities')?.replacement ?? '', /\/dist\/lib\/utilities\.css$/);
	for (const name of ['catalog', 'catchall', 'prose', 'utilities']) assert.ok(existsSync(findAlias(`@terra-symposium/docs-site-${name}`)?.replacement ?? ''), `real Docs ${name} target exists`);
});

test('docs-site config preserves unique React and SSR resolver requirements', () => {
	const { dedupe = [] } = config.vite?.resolve ?? {};
	const noExternal = config.vite?.ssr?.noExternal;
	assert.ok(dedupe.includes('react'));
	assert.ok(dedupe.includes('react-dom'));
	assert.equal(new Set(dedupe).size, dedupe.length);
	assert.ok(noExternal?.includes('sonner'));
	assert.equal(new Set(noExternal).size, noExternal?.length);
});

// @terra-test-id styling.config.docs.browser-test-route.enabled
test('browser test integration injects its harness route only when enabled', async () => {
	const integration = config.integrations?.find(i => i.name === 'styling-test-routes');
	assert.ok(integration);
	const setup = integration.hooks?.['astro:config:setup'];
	assert.ok(typeof setup === 'function');
	const prev = process.env.STYLING_BROWSER_TESTS;
	const routes: unknown[] = [];
	try {
		process.env.STYLING_BROWSER_TESTS = 'true';
		setup({ injectRoute: (route: unknown) => routes.push(route) });
		assert.equal(routes.length, 1);
		assert.equal((routes[0] as { pattern: string }).pattern, '/browser-test/[name]');
		assert.match((routes[0] as { entrypoint: string }).entrypoint, /tests\/harnesses\/browser-test\.astro$/);
	} finally {
		if (prev === undefined) delete process.env.STYLING_BROWSER_TESTS;
		else process.env.STYLING_BROWSER_TESTS = prev;
	}
});

// @terra-test-id styling.config.docs.published-fallback
test('docs configuration resolves the installed package when a sibling Docs checkout is absent', () => {
	const root = mkdtempSync(join(tmpdir(), 'styling-docs-config-'));
	try {
		mkdirSync(join(root, 'docs'));
		writeFileSync(join(root, 'package.json'), readFileSync('package.json'));
		const result = spawnSync(
			process.execPath,
			[
				'--input-type=module',
				'-e',
				`import cfg from ${JSON.stringify(pathToFileURL(join(process.cwd(), 'config/styling-docs-astro.mjs')).href)}; console.log(JSON.stringify({dir:cfg.srcDir, aliases:cfg.vite.resolve.alias}));`,
			],
			{
				cwd: root,
				env: { ...process.env, DOCS_ROOT: root },
				encoding: 'utf8',
			},
		);
		assert.equal(result.status, 0, result.stderr);
		const { dir, aliases } = JSON.parse(result.stdout.trim().split('\n').at(-1) ?? '{}') as { dir: string; aliases: { find: string; replacement: string }[] };
		assert.match(dir, /\/node_modules\/@terra-symposium\/docs\/(?:src\/)?site\/src$/);
		for (const name of ['catalog', 'catchall', 'prose', 'utilities'])
			assert.ok(existsSync(aliases.find(a => a.find === `@terra-symposium/docs-site-${name}`)?.replacement ?? ''), `installed Docs ${name} target exists`);
	} finally {
		rmSync(root, { recursive: true, force: true });
	}
});

test('consumer route policy retains moved Primitives leaves without inheriting Docs package redirects', () => {
	const redirects = config.redirects;
	assert.equal(Object.keys(redirects).length, 93);
	assert.equal(redirects['/styling/1-styling/2-components/data-table'], '/0-styling/1-colouring/2-components/data-table');
	assert.equal(redirects['/styling/1-styling/5-configured-data-table'], '/0-styling/3-components/5-configured-data-table');
	assert.equal(redirects['/styling/1-styling/0-workflow'], '/0-styling/0-advice/0-agents');
	assert.ok(Object.keys(redirects).every(route => route.startsWith('/styling/') || route === '/0-consumer/0-installation/0-getting-started'));
	assert.match(redirects['/0-consumer/0-installation/0-getting-started'], /^https:\/\/github\.com\/terra-symposium\/docs\//u);
});
