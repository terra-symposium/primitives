/**
 * tests/ui/configured-data-table.test.tsx
 * Verifies the contract: configured table renders typed readonly values and inactive save.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import assert from 'node:assert/strict';
import test from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { countDataTableFilters } from '../../src/components/data-table-toolbar.tsx';

// COMPONENTS
import React from 'react';
import { ConfiguredDataTable } from '../../src/components/configured-data-table.tsx';
import { Button } from '../../src/components/ui/button.tsx';
import { DataTableToolbar } from '../../src/components/data-table-toolbar.tsx';

/*//////////////////////////////////////////////////
TYPES
//////////////////////////////////////////////////*/

/**
 * Representative typed record covering each configured column kind.
 */
type Row = { id: string; name: string; amount: number; date: string; status: string };
const rows: Row[] = [{ id: 'a', name: 'First', amount: 1200, date: '2026-12-17', status: 'active' }];

/*//////////////////////////////////////////////////
TESTS
//////////////////////////////////////////////////*/

test('configured table renders typed readonly values and inactive save', () => {
	const markup = renderToStaticMarkup(
		<ConfiguredDataTable
			title='Records'
			rows={rows}
			rowKey={r => r.id}
			columns={[
				{ key: 'name', label: 'Name', kind: 'text' },
				{ key: 'amount', label: 'Amount', kind: 'number' },
				{ key: 'date', label: 'Date', kind: 'date' },
				{ key: 'status', label: 'Status', kind: 'select', options: [{ value: 'active', label: 'Active' }] },
			]}
			save={async () => ({ rows })}
		/>,
	);
	assert.match(markup, /text-primary-11[^"]*" title="First">First<\/span>/);
	assert.match(markup, /font-mono[^"]*" title="1,200">1,200<\/span>/);
	assert.match(markup, /text-primary-11[^"]*font-mono/);
	assert.match(markup, /Active/);
	assert.match(markup, /disabled[^>]*>Save<\/button>/);
});

test('configured table supplies a shared empty state', () => {
	assert.match(renderToStaticMarkup(<ConfiguredDataTable title='Records' rows={[]} rowKey={(r: Row) => r.id} columns={[{ key: 'name', label: 'Name', kind: 'text' }]} />), /No records yet/);
});

test('configured width is opt-in and forwarded in bare and card modes', () => {
	for (const bare of [false, true]) {
		const props = { title: 'Records', rows, rowKey: (row: Row) => row.id, columns: [{ key: 'name', label: 'Name', kind: 'text' }] } as const;
		const wideMarkup = renderToStaticMarkup(<ConfiguredDataTable {...props} bare={bare} tableWidth='wide' />);
		assert.doesNotMatch(renderToStaticMarkup(<ConfiguredDataTable {...props} bare={bare} />), /min-w-\[52rem\]/u);
		assert.match(wideMarkup, /overflow-x-auto/u);
		assert.match(wideMarkup, /min-w-\[52rem\]/u);
	}
});

test('toolbar omits every unconfigured control and uses actual applied counts', () => {
	assert.equal(renderToStaticMarkup(<DataTableToolbar />), '');
	const filters = [
		{
			id: 'status',
			label: 'Status',
			value: 'open',
			defaultValue: 'all',
			options: [
				{ value: 'all', label: 'All' },
				{ value: 'open', label: 'Open' },
			],
			onChange: () => undefined,
		},
		{ id: 'kind', label: 'Kind', value: 'all', defaultValue: 'all', options: [{ value: 'all', label: 'All' }], onChange: () => undefined },
	];
	assert.equal(countDataTableFilters(filters), 1);
	const markup = renderToStaticMarkup(
		<DataTableToolbar
			add={<Button type='button'>Add</Button>}
			sort={{ value: 'name', options: [{ value: 'name', label: 'Name' }], onChange: () => undefined }}
			filters={filters}
			search={{ value: 'Ada', label: 'Search people', onChange: () => undefined }}
			view={{ value: 'table', options: [{ value: 'table', label: 'Table' }], onChange: () => undefined }}
		/>,
	);
	assert.match(markup, /aria-label="Filter \(1 applied\)"/u);
	assert.match(markup, /aria-label="Search people"/u);
	assert.match(markup, /type="search"/u);
	assert.match(markup, /aria-label="Sort: Name"/u);
	assert.match(markup, /aria-label="View: Table"/u);
	assert.doesNotMatch(markup, /Search people \(1 applied\)/u);
	assert.doesNotMatch(markup, /role="combobox"/u);
	assert.ok(markup.indexOf('>Add<') < markup.indexOf('aria-label="Search people"'));
	assert.ok(markup.indexOf('aria-label="Search people"') < markup.indexOf('aria-label="Sort: Name"'));
	assert.doesNotMatch(
		renderToStaticMarkup(<ConfiguredDataTable title='Structural records' rows={rows} rowKey={row => row.id} columns={[{ key: 'name', label: 'Name', kind: 'text' }]} />),
		/data-slot="data-table-toolbar"|Search Structural records/u,
	);
	assert.match(
		renderToStaticMarkup(<ConfiguredDataTable title='Records' search rows={rows} rowKey={row => row.id} columns={[{ key: 'name', label: 'Name', kind: 'text' }]} />),
		/aria-label="Search Records"/u,
	);
});

test('configured table owns surface and tonal toolbar controls for gray and secondary', () => {
	for (const color of ['gray', 'secondary'] as const) {
		const variant = `${color}-ghost` as const;
		const tonal = `${color}-tonal`;
		const markup = renderToStaticMarkup(
			<ConfiguredDataTable
				title='Records'
				variant={variant}
				rows={rows}
				rowKey={row => row.id}
				columns={[{ key: 'name', label: 'Name', kind: 'text' }]}
				createDialog={
					<Button variant='primary-ghost' aria-label='Add record'>
						Add
					</Button>
				}
				sort={{ value: 'name', options: [{ value: 'name', label: 'Name' }], onChange: () => undefined }}
				filters={[{ id: 'status', label: 'Status', value: 'all', defaultValue: 'all', options: [{ value: 'all', label: 'All' }], onChange: () => undefined }]}
				view={{ value: 'table', options: [{ value: 'table', label: 'Table' }], onChange: () => undefined }}
			/>,
		);
		assert.ok(markup.includes(`data-variant="${variant}"`));
		for (const label of ['Add record', 'Sort: Name', 'Filter (0 applied)', 'View: Table', 'Previous', 'Next']) {
			assert.ok(
				markup
					.match(/<button[^>]+>/gu)
					?.find(tag => tag.includes(`aria-label="${label}"`))
					?.includes(`data-variant="${tonal}"`),
				label,
			);
		}
	}
});
