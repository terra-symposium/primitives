/**
 * tests/package/tailwind-global.test.ts
 * Protects the published global Tailwind configuration contract.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import assert from 'node:assert/strict';
import test from 'node:test';

const cfg = (await import('../../config/tailwind.global.config.mjs')).default as { content: string[]; corePlugins: { preflight: boolean }; presets: unknown[]; safelist: string[] };
const { default: preset } = await import('../../dist/lib/tailwind-preset.js');

/*//////////////////////////////////////////////////
TESTS
//////////////////////////////////////////////////*/

// @terra-test-id styling.config.tailwind-global.package-config.behavior
test('global Tailwind config uses the package preset and shared content contract', () => {
	assert.deepEqual(cfg.presets, [preset]);
	assert.deepEqual(cfg.content, ['./src/components/**/*.{ts,tsx}']);
	assert.deepEqual(cfg.safelist, ['prose']);
	assert.equal(cfg.corePlugins.preflight, true);
});
