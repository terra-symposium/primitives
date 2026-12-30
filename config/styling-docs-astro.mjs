/**
 * config/styling-docs-astro.mjs
 * Configures the Astro site used to document Styling components.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const projectRoot = process.cwd();

// @terra-test-source styling.config.docs.alias-entry
/**
 * Converts a Vite alias record to the key-value pair accepted by Object.fromEntries.
 *
 * @param s - Styling alias whose find pattern and replacement path become one Vite entry.
 *
 * @return {[string, string]} Alias key and replacement path.
 */
export function toStylingAliasEntry(s) {
	return [s.find, s.replacement];
}

const localDocsRoot = resolve(projectRoot, '../docs');
const docsRoot =
	process.env.STYLING_DOCS_SOURCE !== 'published' && existsSync(resolve(localDocsRoot, 'src/site/config/astro.config.mjs'))
		? localDocsRoot
		: resolve(dirname(fileURLToPath(import.meta.resolve('@terra-symposium/docs'))), '../../..');
const docsSiteRoot = resolve(docsRoot, docsRoot === localDocsRoot ? 'src/site' : 'site');
const { default: docsCfg } = await import(/* @vite-ignore */ pathToFileURL(resolve(docsSiteRoot, 'config/astro.config.mjs')).href);
const configuredAliases = docsCfg.vite?.resolve?.alias ?? [];
const stylingAliases = [
	{ find: '@terra-symposium/docs-site-catalog', replacement: resolve(docsSiteRoot, 'src/lib/catalog.ts') },
	{ find: '@terra-symposium/docs-site-catchall', replacement: resolve(docsSiteRoot, 'src/pages/[...slug].astro') },
	{ find: '@terra-symposium/docs-site-prose', replacement: resolve(docsRoot, 'dist/lib/prose.css') },
	{ find: '@terra-symposium/docs-site-utilities', replacement: resolve(docsRoot, 'dist/lib/utilities.css') },
];
export default {
	...docsCfg,
	vite: {
		...docsCfg.vite,
		ssr: { ...docsCfg.vite?.ssr, noExternal: [...new Set([...(docsCfg.vite?.ssr?.noExternal ?? []), 'sonner'])] },
		resolve: {
			...docsCfg.vite?.resolve,
			dedupe: [...new Set([...(docsCfg.vite?.resolve?.dedupe ?? []), 'react', 'react-dom'])],
			alias: Array.isArray(configuredAliases) ? [...stylingAliases, ...configuredAliases] : { ...Object.fromEntries(stylingAliases.map(toStylingAliasEntry)), ...configuredAliases },
		},
	},
	integrations: [
		...(docsCfg.integrations ?? []),
		{
			name: 'styling-test-routes',
			hooks: {
				// @terra-test-source styling.config.docs.browser-test-route
				'astro:config:setup': ({ injectRoute }) => {
					if (process.env.STYLING_BROWSER_TESTS !== 'true') return;
					injectRoute({ pattern: '/browser-test/[name]', entrypoint: resolve(projectRoot, 'tests/harnesses/browser-test.astro') });
				},
			},
		},
	],
};
