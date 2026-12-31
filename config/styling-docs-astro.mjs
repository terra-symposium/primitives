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
const docsSiteRoot = resolve(docsRoot, existsSync(resolve(docsRoot, 'src/site/config/astro.config.mjs')) ? 'src/site' : 'site');
const { default: docsCfg } = await import(/* @vite-ignore */ pathToFileURL(resolve(docsSiteRoot, 'config/astro.config.mjs')).href);
const configuredAliases = docsCfg.vite?.resolve?.alias ?? [];
const stylingAliases = [
	{ find: '@terra-symposium/docs-site-catalog', replacement: resolve(docsSiteRoot, 'src/lib/catalog.ts') },
	{ find: '@terra-symposium/docs-site-catchall', replacement: resolve(docsSiteRoot, 'src/pages/[...slug].astro') },
	{ find: '@terra-symposium/docs-site-prose', replacement: resolve(docsRoot, 'dist/lib/prose.css') },
	{ find: '@terra-symposium/docs-site-utilities', replacement: resolve(docsRoot, 'dist/lib/utilities.css') },
];
// The package's own historic redirects target Docs authoring/developer pages,
// not this consumer's content. Retain only the verified Primitives move map.
export default {
	...docsCfg,
	redirects: {
		// Two installed Docs demonstration pages link to the upstream setup guide.
		'/0-consumer/0-installation/0-getting-started': 'https://github.com/terra-symposium/docs/blob/main/docs/0-consumer/0-installation/0-getting-started.mdx',
		'/styling/1-styling/0-workflow/_SKILL': '/0-styling/0-advice/0-agents/_SKILL',
		'/styling/1-styling/0-workflow': '/0-styling/0-advice/0-agents',
		'/styling/1-styling/0-workflow/references/browser-accessibility': '/0-styling/0-advice/0-agents/references/browser-accessibility',
		'/styling/1-styling/0-workflow/references/responsive-layout': '/0-styling/0-advice/0-agents/references/responsive-layout',
		'/styling/1-styling/0-workflow/references/terra-design-language': '/0-styling/0-advice/0-agents/references/terra-design-language',
		'/styling/1-styling/0-workflow/secret-management': '/0-styling/0-advice/0-agents/secret-management',
		'/styling/1-styling/3-iconography': '/0-styling/0-advice/3-iconography',
		'/styling/1-styling/3-layout': '/0-styling/0-advice/3-layout',
		'/styling/1-styling/3-visual-hierarchy': '/0-styling/0-advice/3-visual-hierarchy',
		'/styling/1-styling/4-typography': '/0-styling/0-advice/4-typography',
		'/styling/1-styling/1-hue': '/0-styling/1-colouring/1-hue',
		'/styling/1-styling/2-components': '/0-styling/1-colouring/2-components',
		'/styling/1-styling/5-configured-data-table': '/0-styling/3-components/5-configured-data-table',
		'/styling/1-styling/6-authentication': '/0-styling/3-components/6-authentication',
		'/styling/1-styling/6-authentication/_SKILL': '/0-styling/3-components/6-authentication/_SKILL',
		'/styling/2-artifacts/document': '/1-artifacts/document',
		'/styling/2-artifacts/presentation': '/1-artifacts/presentation',
		'/styling/2-artifacts/presentation/_SKILL': '/1-artifacts/presentation/_SKILL',
		'/styling/2-artifacts/spreadsheet': '/1-artifacts/spreadsheet',
		...Object.fromEntries(
			[
				'accordion',
				'alert-dialog',
				'alert',
				'avatar',
				'badge',
				'block/accordions',
				'block/asides',
				'block/code',
				'block/diagrams',
				'block/embeds-and-custom-blocks',
				'block/frontmatter',
				'block/images',
				'block/lists-and-links',
				'block/math',
				'block/prose',
				'block/quiz',
				'block/tables',
				'block/tabs',
				'block/typescript-docs',
				'bubble',
				'button-group',
				'button',
				'calendar',
				'card',
				'carousel',
				'checkbox',
				'code-block',
				'collapsible',
				'combobox',
				'command',
				'context-menu',
				'data-table',
				'dialog',
				'docs-toolbar-frame',
				'drawer',
				'dropdown-menu',
				'empty',
				'field',
				'fieldset',
				'form-select',
				'form',
				'hint',
				'input-otp',
				'input',
				'label',
				'mapped-form-fields',
				'mapped-form',
				'marquee',
				'message-scroller',
				'message',
				'pagination',
				'password-input',
				'popover',
				'portal-container',
				'progress',
				'radio-group',
				'resizable',
				'scroll-area',
				'select',
				'separator',
				'sheet',
				'sidebar',
				'skeleton',
				'slider',
				'spinner',
				'switch',
				'table',
				'tabs',
				'textarea',
				'toaster',
				'toggle-group',
				'toggle',
				'tooltip',
			].map(slug => [`/styling/1-styling/2-components/${slug}`, `/0-styling/1-colouring/2-components/${slug}`]),
		),
	},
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
