/**
 * tests/package/prettier-config.test.ts
 * Verifies the repository formatter configuration through Prettier's API.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import assert from 'node:assert/strict';
import path from 'node:path';
import { createRequire } from 'node:module';
import prettier from 'prettier';
import test from 'node:test';

const root = process.cwd();
const prettierCfg = createRequire(import.meta.url)(path.join(root, 'config/prettier.config.cjs'));

/*//////////////////////////////////////////////////
TESTS
//////////////////////////////////////////////////*/

// @terra-test-id styling.config.prettier.output-contract
test('Prettier applies the repository TypeScript and MDX formatting contracts', async () => {
	const tsPath = path.join(root, 'tests/fixture.ts');
	assert.equal(prettierCfg?.singleQuote, true);
	assert.equal(prettierCfg?.useTabs, true);
	assert.equal(prettierCfg?.printWidth, 200);
	assert.equal(await prettier.format('const answer=(value)=>({label:"result",value});', { ...prettierCfg, filepath: tsPath }), "const answer = value => ({ label: 'result', value });\n");

	const mdxPath = path.join(root, 'docs/fixture.mdx');
	const mdxOverride = prettierCfg.overrides?.find((e: { files: string[] }) => e.files.includes('**/*.mdx'));
	assert.equal(mdxOverride?.options.parser, 'mdx');
	assert.equal(prettierCfg?.proseWrap, 'never');
	assert.equal(
		await prettier.format('# Title\n\nA paragraph with words that should remain on a single authored line even when it is longer than the configured print width.', {
			...prettierCfg,
			...mdxOverride?.options,
			filepath: mdxPath,
		}),
		'# Title\n\nA paragraph with words that should remain on a single authored line even when it is longer than the configured print width.\n',
	);
});
