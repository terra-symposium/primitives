/**
 * tests/package/postcss-config.test.ts
 * Verifies Styling's configured PostCSS pipeline against isolated CSS inputs.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import postcss from 'postcss';
import test from 'node:test';

// TYPES
import type { AcceptedPlugin } from 'postcss';

const cfg = createRequire(import.meta.url)('../../config/tailwind.postcss.config.cjs') as { plugins: Array<AcceptedPlugin & { postcssPlugin?: string }> };

/*//////////////////////////////////////////////////
TESTS
//////////////////////////////////////////////////*/

// @terra-test-id styling.config.tailwind-postcss.pipeline.behavior
test('PostCSS config expands imports and flattens nested selectors in plugin order', async () => {
	const dir = await mkdtemp(path.join(os.tmpdir(), 'styling-postcss-'));
	try {
		const inputDir = path.join(dir, 'styles');
		await mkdir(inputDir, { recursive: true });
		await writeFile(path.join(inputDir, 'tokens.css'), ':root { --fixture-token: 1; }');
		const srcPath = path.join(inputDir, 'input.css');
		await writeFile(srcPath, '@import "./tokens.css";\n.parent { & .child { color: red; } }');

		assert.deepEqual(
			cfg.plugins.map(p => p.postcssPlugin),
			['postcss-import', 'tailwindcss/nesting', 'tailwindcss'],
		);
		const result = await postcss(cfg.plugins).process(await readFile(srcPath, 'utf8'), { from: srcPath });
		assert.match(result.css, /--fixture-token: 1/u);
		assert.match(result.css, /\.parent \.child\s*\{\s*color: red;\s*\}/u);
		assert.doesNotMatch(result.css, /@import/u);
	} finally {
		await rm(dir, { recursive: true, force: true });
	}
});
