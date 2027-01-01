/**
 * tests/documents/templates.test.ts
 * Validates native office document template output and invalid edit handling.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { createSpreadsheetTemplate, editSpreadsheetTemplate } from '../../src/documents/spreadsheet.ts';
import { applyPresentationBrand, createPresentationTemplate, editPresentationTemplate, replaceOfficeText } from '../../src/documents/presentation.ts';
import { createWordTemplate, editWordTemplate, writeWordTemplate } from '../../src/documents/document.ts';
import { createDocumentBrand, randomDocumentHue } from '../../src/documents/theme.ts';
import { createPowerPointTemplate } from '../../scripts/powerpoint-template.mjs';

// COMPONENTS
import ExcelJS from 'exceljs';
import JSZip from 'jszip';
import { Packer } from 'docx';

// TYPES
import type { TerraDocumentBrand } from '../../src/documents/theme.ts';

/*//////////////////////////////////////////////////
TESTS
//////////////////////////////////////////////////*/

test.describe('PowerPoint template package conversion', () => {
	// @terra-test-id styling.scripts.powerpoint-template.convert.presentation-type
	test('rewrites only the presentation content type and retains package entries', async () => {
		const dir = await mkdtemp(path.join(os.tmpdir(), 'styling-potx-'));
		try {
			const src = path.join(dir, 'source.pptx');
			const output = path.join(dir, 'output.potx');
			const zip = new JSZip();
			zip.file(
				'[Content_Types].xml',
				'<Types><Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/><Override PartName="/ppt/slides/slide1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/></Types>',
			);
			zip.file('ppt/presentation.xml', '<presentation/>');
			await writeFile(src, await zip.generateAsync({ type: 'nodebuffer' }));

			await createPowerPointTemplate(src, output);

			const converted = await JSZip.loadAsync(await readFile(output));
			const contentTypes = await converted.file('[Content_Types].xml')?.async('string');
			assert.match(contentTypes ?? '', /PartName="\/ppt\/presentation\.xml" ContentType="application\/vnd\.openxmlformats-officedocument\.presentationml\.template\.main\+xml"/u);
			assert.match(contentTypes ?? '', /PartName="\/ppt\/slides\/slide1\.xml" ContentType="application\/vnd\.openxmlformats-officedocument\.presentationml\.slide\+xml"/u);
			assert.ok(converted.file('ppt/presentation.xml'));
		} finally {
			await rm(dir, { recursive: true, force: true });
		}
	});
	test('rejects packages without content types', async () => {
		const dir = await mkdtemp(path.join(os.tmpdir(), 'styling-potx-invalid-'));
		try {
			const src = path.join(dir, 'missing-content-types.pptx');
			await writeFile(src, await new JSZip().file('ppt/presentation.xml', '<presentation/>').generateAsync({ type: 'nodebuffer' }));
			await assert.rejects(createPowerPointTemplate(src, path.join(dir, 'output.potx')), /Missing package content types in missing-content-types\.pptx\./u);
		} finally {
			await rm(dir, { recursive: true, force: true });
		}
	});
	test('rejects content types without a presentation override', async () => {
		const dir = await mkdtemp(path.join(os.tmpdir(), 'styling-potx-invalid-'));
		try {
			const src = path.join(dir, 'missing-presentation.pptx');
			await writeFile(src, await new JSZip().file('[Content_Types].xml', '<Types><Default Extension="xml" ContentType="application/xml"/></Types>').generateAsync({ type: 'nodebuffer' }));
			await assert.rejects(createPowerPointTemplate(src, path.join(dir, 'output.potx')), /Missing presentation content type in missing-presentation\.pptx\./u);
		} finally {
			await rm(dir, { recursive: true, force: true });
		}
	});
	test('surfaces destination write failures', async () => {
		const dir = await mkdtemp(path.join(os.tmpdir(), 'styling-potx-write-'));
		try {
			const src = path.join(dir, 'source.pptx');
			await writeFile(
				src,
				await new JSZip()
					.file('[Content_Types].xml', '<Types><Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/></Types>')
					.generateAsync({ type: 'nodebuffer' }),
			);
			await assert.rejects(createPowerPointTemplate(src, path.join(dir, 'missing', 'output.potx')), { code: 'ENOENT' });
		} finally {
			await rm(dir, { recursive: true, force: true });
		}
	});
});

// @terra-test-id styling.documents.theme.create-brand
test('document brand resolves deterministic hue and overrides', () => {
	const brand = createDocumentBrand({ hue: 210, logo: false, logoAlt: 'Northwind wordmark', colors: { primary: '#123456' }, fonts: { body: 'Test Sans' } });
	assert.equal(brand.hue, 210);
	assert.equal(brand.logo, false);
	assert.equal(brand.logoAlt, 'Northwind wordmark');
	assert.equal(brand.logoOnDark, false);
	assert.equal(brand.colors.primary, '#123456');
	assert.equal(brand.fonts.body, 'Test Sans');
	assert.equal(brand.fonts.display, 'Avara');
	assert.equal(brand.colors.accent, '#123456');
	assert.equal(brand.colors.primaryStrong, brand.colors.accentStrong);
	assert.equal(createDocumentBrand({ hue: 210, logo: false }).logoAlt, 'Organization logo');

	const legacy = createDocumentBrand({ hue: null, colors: { accent: '#abcdef', accentStrong: '#fedcba' } });
	assert.equal(legacy.colors.primary, '#abcdef');
	assert.equal(legacy.colors.accent, '#abcdef');
	assert.equal(legacy.colors.primaryStrong, '#fedcba');
	assert.equal(legacy.scales.primary, legacy.scales.gray);
	assert.match(brand.colors.paper, /^#[0-9a-f]{6}$/iu);
});

// @terra-test-id styling.documents.theme.random-hue
test('random document hue stays in the site hue range', () => {
	// hygiene-ignore single-use -- Preserve the original global RNG before stubbing it; restore it in finally.
	const original = Math.random;
	try {
		Math.random = () => 0;
		assert.equal(randomDocumentHue(), 0);
		Math.random = () => 0.999;
		assert.equal(randomDocumentHue(), 299.7);
	} finally {
		Math.random = original;
	}
});

// @terra-test-id styling.documents.spreadsheet.create-template
// @terra-test-id styling.documents.spreadsheet.argb
// @terra-test-id styling.documents.spreadsheet.style-header
// @terra-test-id styling.documents.spreadsheet.fill-region
// @terra-test-id styling.documents.spreadsheet.style-table-borders
test('spreadsheet template provides editable inputs and calculated overview', async () => {
	const workbook = createSpreadsheetTemplate({ title: 'Quarterly plan', brand: { hue: null, logo: false } });
	assert.equal(workbook.title, 'Quarterly plan');
	assert.deepEqual(
		workbook.worksheets.map(s => s.name),
		['Overview', 'Inputs'],
	);
	assert.equal(workbook.getWorksheet('Overview')?.getCell('A1').value, 'Quarterly plan');
	assert.equal(
		workbook.getWorksheet('Overview')?.getCell('B6').value && typeof workbook.getWorksheet('Overview')?.getCell('B6').value === 'object'
			? (workbook.getWorksheet('Overview')?.getCell('B6').value as ExcelJS.CellFormulaValue).formula
			: '',
		'COUNTA(Inputs!A6:A25)',
	);
	assert.equal(workbook.getWorksheet('Inputs')?.getCell('A6').value, 'Set the purpose');
	const overviewFill = workbook.getWorksheet('Overview')?.getCell('A5').fill;
	assert.ok(overviewFill?.type === 'pattern');
	assert.match(overviewFill.fgColor?.argb ?? '', /^FF[0-9A-F]{6}$/u);
	assert.equal(workbook.getWorksheet('Overview')?.getCell('A5').border.bottom?.style, 'thin');
	assert.match(workbook.getWorksheet('Overview')?.getCell('A5').border.bottom?.color?.argb ?? '', /^FF[0-9A-F]{6}$/u);
	const firstFill = workbook.getWorksheet('Inputs')?.getCell('A1').fill;
	const lastFill = workbook.getWorksheet('Inputs')?.getCell('E25').fill;
	assert.ok(firstFill?.type === 'pattern' && lastFill?.type === 'pattern');
	assert.equal(firstFill.fgColor?.argb, lastFill.fgColor?.argb);
});

// @terra-test-id styling.documents.spreadsheet.edit-template
test('spreadsheet edits persist to a new workbook and reject missing sheets or empty edits', async () => {
	const dir = await mkdtemp(path.join(os.tmpdir(), 'styling-xlsx-'));
	try {
		const src = path.join(dir, 'source.xlsx');
		const output = path.join(dir, 'output.xlsx');
		await createSpreadsheetTemplate({ title: 'Input fixture', brand: { hue: 100, logo: false } }).xlsx.writeFile(src);
		await editSpreadsheetTemplate(src, output, { Inputs: { A6: 'Reviewed item', D6: 'Complete' } });
		const updated = new ExcelJS.Workbook();
		await updated.xlsx.readFile(output);
		assert.equal(updated.getWorksheet('Inputs')?.getCell('A6').value, 'Reviewed item');
		assert.equal(updated.getWorksheet('Inputs')?.getCell('D6').value, 'Complete');
		await assert.rejects(editSpreadsheetTemplate(src, output, { Missing: { A1: 'x' } }), /No worksheet named "Missing"/u);
		await assert.rejects(editSpreadsheetTemplate(src, output, {}), /Provide at least one workbook cell edit/u);
	} finally {
		await rm(dir, { recursive: true, force: true });
	}
});

test('presentation template produces a readable Office package with configurable title', async () => {
	const dir = await mkdtemp(path.join(os.tmpdir(), 'styling-pptx-'));
	try {
		const file = path.join(dir, 'deck.pptx');
		await createPresentationTemplate({ title: 'Review deck', subtitle: 'Sample output', showcase: false, brand: { hue: 190, logo: false } }).writeFile({ fileName: file });
		const zip = await JSZip.loadAsync(await readFile(file));
		assert.ok(zip.file('ppt/presentation.xml'));
		assert.ok(zip.file('ppt/slides/slide1.xml'));
		assert.match((await zip.file('docProps/core.xml')?.async('string')) ?? '', /Review deck/u);
		assert.match((await zip.file('ppt/slides/slide1.xml')?.async('string')) ?? '', /Presentation title/u);
	} finally {
		await rm(dir, { recursive: true, force: true });
	}
});

test('presentation cover supporting text uses the saturated background foreground', async () => {
	const dir = await mkdtemp(path.join(os.tmpdir(), 'styling-pptx-contrast-'));
	try {
		const file = path.join(dir, 'deck.pptx');
		await createPresentationTemplate({ brand: { hue: 200 } }).writeFile({ fileName: file });
		const zip = await JSZip.loadAsync(await readFile(file));
		assert.ok(zip.file('ppt/presentation.xml'));
		const cover = (await zip.file('ppt/slides/slide1.xml')?.async('string')) ?? '';
		assert.ok(cover.includes('Four sessions.'));
		assert.match(cover, /<a:rPr[^>]*><a:solidFill><a:srgbClr val="F9FEFE"\/>.*?<\/a:rPr><a:t>Four sessions\./su);
		const master = (await zip.file('ppt/slideLayouts/slideLayout2.xml')?.async('string')) ?? '';
		assert.ok(master.includes('terra symposium'));
		assert.match(master, /<a:rPr[^>]*><a:solidFill><a:srgbClr val="F9FEFE"\/>.*?<\/a:rPr><a:t>terra symposium<\/a:t>/su);
	} finally {
		await rm(dir, { recursive: true, force: true });
	}
});

test('consumer logo descriptions are retained in Word and PowerPoint output', async () => {
	const dir = await mkdtemp(path.join(os.tmpdir(), 'styling-logo-alt-'));
	try {
		const logoPath = path.join(dir, 'synthetic-logo.png');
		await writeFile(logoPath, Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aK0sAAAAASUVORK5CYII=', 'base64'));
		const wordPath = path.join(dir, 'logo.docx');
		await writeWordTemplate(wordPath, { brand: { logo: logoPath, logoAlt: 'Synthetic Northwind mark' } });
		assert.match((await (await JSZip.loadAsync(await readFile(wordPath))).file('word/document.xml')?.async('string')) ?? '', /descr="Synthetic Northwind mark"/u);

		const deckPath = path.join(dir, 'logo.pptx');
		await createPresentationTemplate({ showcase: false, brand: { logo: logoPath, logoAlt: 'Synthetic Northwind mark' } }).writeFile({ fileName: deckPath });
		assert.ok(
			(
				await Promise.all(
					Object.values((await JSZip.loadAsync(await readFile(deckPath))).files)
						.filter(file => file.name.startsWith('ppt/') && file.name.endsWith('.xml'))
						.map(file => file.async('string')),
				)
			).some(part => part.includes('descr="Synthetic Northwind mark"')),
		);
	} finally {
		await rm(dir, { recursive: true, force: true });
	}
});

test('presentation edits replace slide text, preserve the package, and reject unmatched text', async () => {
	const dir = await mkdtemp(path.join(os.tmpdir(), 'styling-pptx-edit-'));
	try {
		const src = path.join(dir, 'source.pptx');
		const output = path.join(dir, 'nested', 'edited.pptx');
		await createPresentationTemplate({ showcase: false, brand: { hue: 190, logo: false } }).writeFile({ fileName: src });
		await editPresentationTemplate(src, output, { 'Presentation title': 'Updated slide title' });
		const updated = await JSZip.loadAsync(await readFile(output));
		assert.match((await updated.file('ppt/slides/slide1.xml')?.async('string')) ?? '', /Updated slide title/u);
		assert.ok(updated.file('ppt/presentation.xml'));
		await assert.rejects(editPresentationTemplate(src, output, { 'missing source phrase': 'replacement' }), /No editable text matched/u);
	} finally {
		await rm(dir, { recursive: true, force: true });
	}
});

test('presentation branding and scoped OOXML replacement update only selected package parts', async () => {
	const dir = await mkdtemp(path.join(os.tmpdir(), 'styling-pptx-brand-'));
	try {
		const src = path.join(dir, 'source.pptx');
		const output = path.join(dir, 'edited.pptx');
		await createPresentationTemplate({ showcase: false, title: 'Source deck', brand: { hue: 190, logo: false } }).writeFile({ fileName: src });
		const brand = createDocumentBrand({ hue: 240, logo: false });
		const legacyBrand: TerraDocumentBrand = {
			logo: brand.logo,
			logoOnDark: brand.logoOnDark,
			hue: brand.hue,
			colors: brand.colors,
			scales: brand.scales,
			fonts: brand.fonts,
		};
		assert.equal(legacyBrand.logo, false);
		assert.equal('logoAlt' in legacyBrand, false);
		await applyPresentationBrand(src, legacyBrand);
		// hygiene-ignore single-use -- Keep the rebranded archive readable for several focused package assertions.
		const branded = await JSZip.loadAsync(await readFile(src));
		// hygiene-ignore single-use -- Name the theme XML boundary so the branding assertion stays scoped to that part.
		const theme = (await branded.file('ppt/theme/theme1.xml')?.async('string')) ?? '';
		assert.ok(theme.includes(`<a:accent1><a:srgbClr val="${brand.colors.primary.slice(1).toUpperCase()}"/></a:accent1>`));
		await replaceOfficeText(src, output, { 'Presentation title': 'Scoped title' }, name => name === 'ppt/slides/slide1.xml');
		const edited = await JSZip.loadAsync(await readFile(output));
		assert.match((await edited.file('ppt/slides/slide1.xml')?.async('string')) ?? '', /Scoped title/u);
		assert.match((await edited.file('docProps/core.xml')?.async('string')) ?? '', /Source deck/u);
	} finally {
		await rm(dir, { recursive: true, force: true });
	}
});

// @terra-test-id styling.documents.word.create-template
// @terra-test-id styling.documents.word.color-fill
// @terra-test-id styling.documents.word.run-text
// @terra-test-id styling.documents.word.paragraph
// @terra-test-id styling.documents.word.heading
// @terra-test-id styling.documents.word.cell
// @terra-test-id styling.documents.word.make-table
// @terra-test-id styling.documents.word.table-text
// @terra-test-id styling.documents.word.table-total
// @terra-test-id styling.documents.word.write-template
// @terra-test-id styling.documents.word.edit-template
// @terra-test-id styling.documents.word.replace-text
// @terra-test-id styling.documents.word.escape-xml
test('Word templates write and edit exact text while retaining the DOCX package', async () => {
	const dir = await mkdtemp(path.join(os.tmpdir(), 'styling-docx-'));
	try {
		const src = path.join(dir, 'source.docx');
		const output = path.join(dir, 'nested', 'edited.docx');
		const inMemory = await JSZip.loadAsync(await Packer.toBuffer(createWordTemplate({ title: 'Quarterly update', showcase: true, brand: { hue: 200, logo: false } })));
		assert.ok(inMemory.file('word/document.xml'));
		const starterXml = (await inMemory.file('word/document.xml')?.async('string')) ?? '';
		assert.match(starterXml, /Quarterly update/u);
		assert.match(starterXml, /<w:tbl>/u);
		assert.match(starterXml, /<w:shd/u);
		const tables = [...starterXml.matchAll(/<w:tbl>[\s\S]*?<\/w:tbl>/gu)].map(([table]) => table);
		assert.equal(tables.length, 4);
		assert.equal((starterXml.match(/<w:tblHeader\b/gu) ?? []).length, 4);
		assert.ok(tables.every(table => !table.includes('Total due')));
		assert.match(starterXml, /<w:tabs><w:tab w:val="right" w:pos="9706"\/><\/w:tabs>/u);
		assert.match(starterXml, /Total due/u);
		await writeWordTemplate(src, { title: 'Quarterly update', brand: { hue: 200, logo: false } });
		await editWordTemplate(src, output, { 'Quarterly update': 'Reviewed & <approved>' });
		const updated = await JSZip.loadAsync(await readFile(output));
		assert.match((await updated.file('word/document.xml')?.async('string')) ?? '', /Reviewed &amp; &lt;approved&gt;/u);
		assert.ok(updated.file('[Content_Types].xml'));
		await assert.rejects(editWordTemplate(src, output, { 'missing source phrase': 'replacement' }), /No editable text matched/u);
	} finally {
		await rm(dir, { recursive: true, force: true });
	}
});
