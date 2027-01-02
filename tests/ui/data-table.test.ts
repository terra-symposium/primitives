/**
 * tests/ui/data-table.test.ts
 * Covers row rendering, column layout, editing, and accessible table interactions.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import assert from 'node:assert/strict';
import { renderToStaticMarkup } from 'react-dom/server';
import test from 'node:test';

// COMPONENTS
import React from 'react';
import { DataTable, DataTableCard, DataTableContent, DataTableRow } from '../../src/components/data-table.tsx';

// TYPES
import type { DataTableColumn, MappedFormField } from '@terra-symposium/styling/ui';

// @terra-test-id styling.components.data-table.content.rows
test('data table maps columns, missing values, custom renderers, detail rows, and pending row styling', () => {
	const markup = renderToStaticMarkup(
		React.createElement(DataTable, {
			rows: [{ id: 'student-1', name: 'Ada', age: null }],
			columns: [
				{ key: 'name', label: 'Student', rowHeader: true, width: 'wide' },
				{ key: 'age', label: 'Age' },
				{ key: 'custom', label: 'Position', render: (_row, i) => i },
			],
			rowKey: 'id',
			tableLayout: 'fixed',
			rowClassName: () => 'student-row',
			pendingRowKey: 'student-1',
			detail: () => React.createElement('span', null, 'Student detail'),
		}),
	);

	assert.strictEqual(DataTable, DataTableContent, 'the public component alias preserves the tested renderer');
	assert.match(markup, /<table[^>]*class="[^"]*table-fixed/u, 'table content uses constrained columns so cell text can truncate');
	assert.match(markup, /<th[^>]*>Student<\/th>/u);
	assert.match(
		markup,
		/<th[^>]*class="[^"]*min-w-56[^"]*"[^>]*scope="row"[^>]*><span[^>]*block min-w-0 truncate[^>]*title="Ada">Ada<\/span><\/th>/u,
		'fixed rows retain the configured column width and truncation',
	);
	assert.match(markup, /title="—">—<\/span>/u, 'null values use the visible missing-value marker');
	assert.match(markup, /title="0">0<\/span>/u, 'custom renderers receive the row index');
	assert.match(markup, /class="[^"]*opacity-60[^"]*student-row/u);
	assert.match(markup, /<td[^>]*colSpan="3"[^>]*><span>Student detail<\/span><\/td>/u);
	assert.doesNotMatch(
		renderToStaticMarkup(React.createElement(DataTable, { rows: [{ id: 'a' }], columns: [{ key: 'id', label: 'ID' }], rowKey: 'id' })),
		/<table[^>]*class="[^"]*table-fixed/u,
		'automatic sizing is the default; fixed sizing is opt-in',
	);
});

// @terra-test-id styling.components.data-table.row.presentation
test('data table row applies alignment, width, emphasis, and native row properties', () => {
	const markup = renderToStaticMarkup(
		React.createElement(DataTableRow, {
			rowProps: { 'aria-label': 'Student row' },
			emphasizeFirstColumn: true,
			cells: [
				{ key: 'student', content: 'Ada', rowHeader: true, width: 'wide', verticalAlign: 'top' },
				{ key: 'score', content: 9, align: 'right', width: 'compact', textSize: 'sm', height: 'auto' },
			],
		}),
	);

	assert.match(markup, /<tr[^>]*aria-label="Student row"/u);
	const rowHeader = markup.match(/<th[^>]*scope="row"[^>]*>/u)?.[0];
	assert.ok(rowHeader);
	assert.match(rowHeader, /class="[^"]*min-w-56[^"]*align-top[^"]*font-semibold/u);
	assert.match(markup, /<td[^>]*class="[^"]*text-right[^"]*w-px[^"]*h-auto[^"]*text-sm[^"]*"[^>]*><span[^>]*title="9">9<\/span><\/td>/u);
});

test('data table applies declared numeric/date typography and exposes opt-in row actions', () => {
	const markup = renderToStaticMarkup(
		React.createElement(DataTable, {
			rows: [{ id: 'r-1', amount: 42, date: '2026-06-01', target: 9 }],
			rowKey: 'id',
			columns: [
				{ key: 'amount', label: 'Amount', valueType: 'number' },
				{ key: 'date', label: 'Date', valueType: 'date' },
				{ key: 'target', label: 'Target', valueType: 'number', field: (): MappedFormField => ({ type: 'input', id: 'target', name: 'target', label: 'Target', value: '9' }) },
			],
			onDelete: () => undefined,
			rowActions: () => [{ label: 'Open', onSelect: () => undefined }],
			onReorder: () => undefined,
		}),
	);
	assert.match(markup, /<td[^>]*text-primary-11[^>]*font-mono/u);
	assert.match(markup, /aria-label="Delete row r-1"/u);
	assert.match(markup, /aria-label="More actions for row r-1"/u);
	assert.match(markup, /<button[^>]*disabled=""[^>]*aria-label="Move row r-1"/u);
	assert.match(markup, /<th[^>]*>Actions<\/th>/u);
	assert.match(markup, /<td[^>]*text-primary-11[^>]*font-mono[^>]*><span[^>]*>42<\/span>/u);
	assert.match(markup, /<input[^>]*class="[^"]*font-mono/u);
});

test('data table infers raw and editable number/date typography while preserving explicit overrides', () => {
	const markup = renderToStaticMarkup(
		React.createElement(DataTable, {
			rows: [{ id: 'r-1', rawAmount: 42, rawDate: new Date('2026-06-01T00:00:00Z'), amount: '9', date: '2026-06-02', formatted: 'Jun 3, 2026', ordinary: 12 }],
			rowKey: 'id',
			columns: [
				{ key: 'rawAmount', label: 'Raw amount' },
				{ key: 'rawDate', label: 'Raw date' },
				{ key: 'amount', label: 'Number input', field: (): MappedFormField => ({ type: 'input', id: 'number-input', name: 'number-input', label: 'Number input', inputType: 'number', value: '9' }) },
				{ key: 'date', label: 'Date input', field: (): MappedFormField => ({ type: 'input', id: 'date-input', name: 'date-input', label: 'Date input', inputType: 'date', value: '2026-06-02' }) },
				{ key: 'formatted', label: 'Formatted date', valueType: 'date' },
				{ key: 'ordinary', label: 'Explicit text', valueType: 'text' },
			],
		}),
	);
	assert.match(markup, /<td[^>]*font-mono[^>]*><span[^>]*title="42">42<\/span>/u, 'raw numeric values infer numeric typography');
	assert.match(markup, /<td[^>]*font-mono[^>]*><span[^>]*title="Mon Jun 01 2026/u, 'raw Date values infer date typography');
	assert.match(markup, /<input(?=[^>]*id="number-input")(?=[^>]*class="[^"]*font-mono)[^>]*>/u, 'number inputType infers typography without valueType');
	assert.match(markup, /<input(?=[^>]*id="date-input")(?=[^>]*class="[^"]*font-mono)[^>]*>/u, 'date inputType infers typography without valueType');
	assert.match(markup, /<td[^>]*font-mono[^>]*><span[^>]*title="Jun 3, 2026">Jun 3, 2026/u, 'formatted strings use explicit date metadata');
	const ordinaryCell = markup.match(/<td[^>]*><span[^>]*title="12">12<\/span><\/td>/u)?.[0];
	assert.ok(ordinaryCell);
	assert.doesNotMatch(ordinaryCell, /font-mono/u, 'explicit text metadata overrides a raw numeric value');

	const directRow = renderToStaticMarkup(
		React.createElement(DataTableRow, {
			cells: [
				{ key: 'amount', content: 42 },
				{ key: 'date', content: new Date('2026-06-01T00:00:00Z') },
				{ key: 'field', field: { type: 'input', id: 'direct-number', label: 'Number', inputType: 'number', value: '5' } },
			],
		}),
	);
	assert.match(directRow, /<td[^>]*font-mono[^>]*><span[^>]*title="42">42<\/span>/u);
	assert.match(directRow, /<td[^>]*font-mono[^>]*><span[^>]*title="Mon Jun 01 2026/u);
	assert.match(directRow, /<input(?=[^>]*id="direct-number")(?=[^>]*class="[^"]*font-mono)[^>]*>/u);
});

test('data table renders delete controls only for rows that pass canDelete', () => {
	/**
	 * Identifies a stage and whether it currently contains an item.
	 */
	type Stage = { id: string; occupied: boolean };
	const rows: readonly Stage[] = [
		{ id: 'empty-stage', occupied: false },
		{ id: 'occupied-stage', occupied: true },
	] as const;
	const markup = renderToStaticMarkup(
		React.createElement(DataTableCard<Stage>, {
			title: 'Pipeline',
			description: 'Stages',
			rows,
			columns: [{ key: 'id', label: 'Stage' }],
			rowKey: 'id',
			canDelete: row => !row.occupied,
			onDelete: () => undefined,
		}),
	);
	assert.match(markup, /aria-label="Delete row empty-stage"/u);
	assert.doesNotMatch(markup, /aria-label="Delete row occupied-stage"/u);
	assert.match(markup, /<th[^>]*>Actions<\/th>/u, 'shared actions column remains for at least one eligible row');

	const noneEligible = renderToStaticMarkup(
		React.createElement(DataTable<Stage>, {
			rows,
			columns: [{ key: 'id', label: 'Stage' }],
			rowKey: 'id',
			canDelete: () => false,
			onDelete: () => undefined,
		}),
	);
	assert.doesNotMatch(noneEligible, /aria-label="Delete row/u);
	assert.doesNotMatch(noneEligible, /<th[^>]*>Actions<\/th>/u, 'no empty shared actions column is added when no row is eligible');
});

// @terra-test-id styling.components.data-table.content.empty
test('empty data uses a table row by default and an editor empty state inside its overflow frame', () => {
	const cols = [{ key: 'name', label: 'Name' }];
	const defaultMarkup = renderToStaticMarkup(React.createElement(DataTableContent, { rows: [], columns: cols, emptyState: { title: 'No students', description: 'Add a student to begin.' } }));
	const editorMarkup = renderToStaticMarkup(
		React.createElement(DataTableContent, { rows: [], columns: cols, variant: 'editor', emptyState: { title: 'No students', description: 'Add a student to begin.' } }),
	);

	assert.match(defaultMarkup, /<td[^>]*class="[^"]*p-0[^"]*"[^>]*colSpan="1"/u);
	assert.match(defaultMarkup, /No students/u);
	assert.match(defaultMarkup, /Add a student to begin\./u);
	assert.match(editorMarkup, /border-gray-6 overflow-x-auto border-t/u);
	assert.match(editorMarkup, /No students/u);
	assert.doesNotMatch(editorMarkup, /<table/u);
});

// @terra-test-id styling.components.data-table.content.mapped-fields
test('public DataTable renders typed mapped field controls with their validation associations', async () => {
	const { DataTable: PublicDataTable } = await import('@terra-symposium/styling/ui');
	const markup = renderToStaticMarkup(
		React.createElement(PublicDataTable, {
			rows: [{ name: 'Ada' }],
			columns: [
				{
					key: 'name',
					label: 'Name',
					field: (): MappedFormField => ({
						type: 'input',
						id: 'student-name',
						name: 'student-name',
						label: 'Student name',
						value: 'Ada',
						description: 'Name shown in the student directory.',
						error: 'Enter a student name.',
					}),
				},
			] satisfies DataTableColumn<object>[],
		}),
	);

	assert.match(markup, /<input[^>]*id="student-name"[^>]*name="student-name"/u);
	assert.match(markup, /value="Ada"/u);
	assert.match(markup, /aria-describedby="student-name-description student-name-error"/u);
	assert.match(markup, /aria-invalid="true"/u);
	assert.match(markup, /<label[^>]*class="[^"]*sr-only"[^>]*for="student-name">Student name<\/label>/u);
	assert.match(markup, /id="student-name-description"[^>]*>Name shown in the student directory\.<\/p>/u);
	assert.match(markup, /id="student-name-error" role="alert"[^>]*>Enter a student name\.<\/p>/u);
});

test('data table card separates layout mode from its visual surface and inherits tonal controls', () => {
	const markup = renderToStaticMarkup(
		React.createElement(DataTableCard, {
			title: 'Secondary directory',
			description: 'A secondary surface',
			variant: 'secondary-ghost',
			controls: { sort: { value: 'name', options: [{ value: 'name', label: 'Name' }], onChange: () => undefined } },
		}),
	);
	assert.match(markup, /data-variant="secondary-ghost"/u);
	assert.match(markup, /data-variant="secondary-tonal"/u);
	const editor = renderToStaticMarkup(
		React.createElement(DataTableCard, {
			title: 'Editor',
			description: 'Editor mode',
			variant: 'editor',
			surfaceVariant: 'gray-ghost',
			rows: [],
			columns: [],
			emptyState: { title: 'Nothing to edit' },
		}),
	);
	assert.match(editor, /data-variant="gray-ghost"/u);
	assert.match(editor, /Nothing to edit/u);
});

test('data table card gives the table region full width without adding a header divider', () => {
	const markup = renderToStaticMarkup(
		React.createElement(DataTableCard, {
			title: 'Directory',
			description: 'Records',
			rows: [{ id: 'a' }],
			columns: [{ key: 'id', label: 'ID' }],
			rowKey: 'id',
		}),
	);
	const region = markup.match(/<div data-slot="data-table"[^>]*class="([^"]*)"/u)?.[1] ?? '';
	assert.equal(region, '');
	assert.match(region, /^$/u);
	assert.doesNotMatch(markup, /data-slot="data-table" class="border-gray-6 border-t"/u);
	const gray = renderToStaticMarkup(
		React.createElement(DataTableCard, {
			title: 'Directory',
			description: 'Records',
			variant: 'gray-tonal',
			rows: [{ id: 'a' }],
			columns: [{ key: 'id', label: 'ID' }],
			rowKey: 'id',
		}),
	);
	assert.match(gray, /<td[^>]*text-gray-11/u);
	assert.match(gray, /data-variant="gray-tonal"/u);
});

test('data table ghost surfaces remove card chrome and padding without changing their readable color treatment', () => {
	const variants = [
		['primary-ghost', 'text-primary-12'],
		['secondary-ghost', 'text-secondary-12'],
		['gray-ghost', 'text-gray-12'],
		['destructive-ghost', 'text-red-900'],
		['success-ghost', 'text-emerald-900'],
		['caution-ghost', 'text-amber-950'],
	] as const;

	for (const [variant, readableText] of variants) {
		const markup = renderToStaticMarkup(
			React.createElement(DataTableCard, {
				title: 'Directory',
				description: 'Ghost surface',
				variant,
				header: React.createElement('p', null, 'Additional heading'),
				toolbar: React.createElement('button', { type: 'button' }, 'Export'),
				pagination: React.createElement('span', null, 'Page 1'),
				rows: [{ id: 'row-1', name: 'Ada' }],
				columns: [{ key: 'name', label: 'Name' }],
				rowKey: 'id',
			}),
		);
		const card = markup.match(/<div data-slot="card"[^>]*class="([^"]*)"/u)?.[1];
		const header = markup.match(/<div data-slot="card-header"[^>]*class="([^"]*)"/u)?.[1];
		const content = markup.match(/<div data-slot="card-content"[^>]*class="([^"]*)"/u)?.[1];
		const footer = markup.match(/<div data-slot="card-footer"[^>]*class="([^"]*)"/u)?.[1];
		assert.ok(card);
		assert.ok(card.includes('border-0') && card.includes('bg-transparent') && card.includes('shadow-none'), `${variant} removes card chrome`);
		assert.ok(card.includes(readableText), `${variant} preserves readable text`);
		assert.match(header ?? '', /(?:^|\s)p-0(?:\s|$)/u, `${variant} removes header padding`);
		assert.match(content ?? '', /(?:^|\s)p-0(?:\s|$)/u, `${variant} removes content padding`);
		assert.ok(footer?.includes('border-0') && footer.includes('bg-transparent') && footer.includes('p-0'), `${variant} removes footer chrome and padding`);
		assert.match(markup, /class="p-0"><p>Additional heading<\/p>/u, `${variant} removes custom header padding`);
		assert.match(markup, /class="p-0"><button/u, `${variant} keeps toolbar rendering without card padding`);
		assert.match(markup, />Export<\/button>/u, `${variant} preserves toolbar content`);
		assert.match(markup, /<table/u, `${variant} preserves table content`);
	}
});

test('data table outline, tonal, and saturated surfaces retain their card padding and variant classes', () => {
	for (const [variant, surfaceClass] of [
		['secondary-outline', 'bg-secondary-1'],
		['primary-tonal', 'bg-primary-2'],
		['gray-saturated', 'bg-gray-9'],
	] as const) {
		const markup = renderToStaticMarkup(React.createElement(DataTableCard, { title: 'Directory', description: 'Styled surface', variant }));
		const card = markup.match(/<div data-slot="card"[^>]*class="([^"]*)"/u)?.[1];
		const header = markup.match(/<div data-slot="card-header"[^>]*class="([^"]*)"/u)?.[1];
		assert.match(markup, new RegExp(`data-variant="${variant}"`, 'u'));
		assert.ok(card?.includes(surfaceClass), `${variant} keeps its surface color`);
		assert.match(header ?? '', /p-3 pt-2/u, `${variant} keeps standard card padding`);
		assert.match(card ?? '', /(?:^|\s)shadow-sm(?:\s|$)/u, `${variant} keeps the standard card surface`);
	}
});
