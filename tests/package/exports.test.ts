/**
 * tests/package/exports.test.ts
 * Checks built JavaScript entrypoints and packaged document templates.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';

const root = process.cwd();

/*//////////////////////////////////////////////////
TESTS
//////////////////////////////////////////////////*/

test('every JavaScript package export resolves to a built artifact', async () => {
	const manifest = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8')) as { exports: Record<string, string | { import?: string }> };
	for (const [subpath, tgt] of Object.entries(manifest.exports)) {
		if (subpath.endsWith('.css')) continue;
		const file = typeof tgt === 'string' ? tgt : tgt.import;
		assert.ok(file, `${subpath} must declare an import target`);
		assert.ok(Object.keys(await import(path.resolve(root, file))).length > 0, `${subpath} should expose its public API`);
	}
});

// @terra-test-id styling.documents.resolve-template.packaged-starters
test('document API exposes template files and resolves every packaged starter', async () => {
	const docs = await import('../../dist/documents/index.js');
	for (const name of Object.values(docs.DOCUMENT_TEMPLATE_FILES)) {
		const { access } = await import('node:fs/promises');
		await access(docs.resolveDocumentTemplate(name));
	}
	assert.equal(typeof docs.createSpreadsheetTemplate, 'function');
	assert.equal(typeof docs.editSpreadsheetTemplate, 'function');
	assert.equal(typeof docs.createPresentationTemplate, 'function');
	assert.equal(typeof docs.createWordTemplate, 'function');
});

test('legacy reorder stylesheet is derived from the current shared global rules', async () => {
	const globalCss = await readFile(path.join(root, 'dist/global.css'), 'utf8');
	const compat = await readFile(path.join(root, 'dist/data-table-reorder.css'), 'utf8');
	const selectors = ['.opacity-40', '.cursor-grab', '.active\\:cursor-grabbing:active', '.data-table-drop-before>td', '.data-table-drop-after>td'];
	for (const selector of selectors) {
		const start = compat.indexOf(`${selector}{`);
		assert.ok(start >= 0, selector);
		const rule = compat.slice(start, compat.indexOf('}', start) + 1);
		assert.ok(globalCss.includes(rule), `Compatibility rule must match global output: ${selector}`);
	}
});
