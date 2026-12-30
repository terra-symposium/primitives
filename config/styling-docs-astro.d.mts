/**
 * config/styling-docs-astro.d.mts
 * Describes the local docs configuration and injectable browser-test route.
 */

/**
 * A resolver entry forwarding either a literal package alias or a regular expression.
 */
interface StylingAlias {
	find: string | RegExp;
	replacement: string;
}

/**
 * Converts one Vite alias to the entry used when merging resolver aliases.
 *
 * @param alias - Alias being converted.
 * @returns The lookup key and its replacement path.
 */
export function toStylingAliasEntry(alias: StylingAlias): [string | RegExp, string];

/**
 * Local docs settings inspected by repository tooling and tests.
 */
interface StylingDocsConfig {
	srcDir: string;
	vite: {
		resolve: { alias: StylingAlias[] | Record<string, string>; dedupe: string[] };
		ssr: { noExternal: string[] };
	};
	integrations: Array<{
		name: string;
		hooks?: { 'astro:config:setup'?: (options: { injectRoute: (route: { pattern: string; entrypoint: string }) => void }) => void };
	}>;
}

/** Actual repository-specific docs configuration. */
declare const config: StylingDocsConfig;
export default config;
