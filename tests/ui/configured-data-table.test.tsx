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
			sort={{ value: 'name', options: [{ value: 'name', label: 'Name' }], onChange: () => undefined, label: 'Sort by task' }}
			filters={filters}
			search={{ value: 'Ada', label: 'Search people', onChange: () => undefined }}
			view={{ value: 'table', options: [{ value: 'table', label: 'Table' }], onChange: () => undefined }}
		/>,
	);
	assert.match(markup, /aria-label="Filter \(1 applied\)"/u);
	assert.match(markup, /aria-label="Search people"/u);
	assert.match(markup, /type="search"/u);
	assert.match(
		markup,
		/focus-visible:ring-0[^"]*focus-visible:ring-offset-0[^"]*focus-visible:outline-solid[^"]*focus-visible:\[outline-style:solid\][^"]*focus-visible:outline-2[^"]*focus-visible:outline-offset-\[-2px\][^"]*focus-visible:outline-primary-9/u,
	);
	assert.doesNotMatch(markup.match(/<input[^>]*type="search"[^>]*>/u)?.[0] ?? '', /focus-visible:outline-none|focus-visible:ring-offset-4/u);
	assert.match(markup, /aria-label="Sort"/u);
	assert.match(markup, /data-size="icon-sm"[^>]*aria-label="Add"/u);
	assert.doesNotMatch(markup, /SortAscending[^>]*>[^<]*Name/u);
	assert.match(markup, /aria-label="View: Table"/u);
	assert.doesNotMatch(markup, /Search people \(1 applied\)|aria-label="Sort: Name"/u);
	assert.doesNotMatch(markup, /role="combobox"/u);
	assert.ok(markup.indexOf('>Add<') < markup.indexOf('aria-label="Search people"'));
	assert.ok(markup.indexOf('aria-label="Search people"') < markup.indexOf('aria-label="Sort"'));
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
		for (const label of ['Add record', 'Sort', 'Filter (0 applied)', 'View: Table', 'Previous', 'Next']) {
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

test('toolbar preserves meaningful icon-only Add names and slotted native semantics', () => {
	const disabled = renderToStaticMarkup(
		<DataTableToolbar
			add={
				<Button disabled>
					<span>Add customer</span>
				</Button>
			}
		/>,
	);
	assert.match(disabled, /data-size="icon-sm"[^>]*disabled=""[^>]*aria-label="Add customer"/u);
	assert.doesNotMatch(disabled, /<span>Add customer<\/span>/u);
	const linked = renderToStaticMarkup(
		<DataTableToolbar
			add={variant => (
				<Button asChild variant={variant}>
					<a href='/new-record'>Add record</a>
				</Button>
			)}
		/>,
	);
	assert.match(linked, /<a[^>]*href="\/new-record"[^>]*data-size="icon-sm"[^>]*aria-label="Add record"/u);
	assert.doesNotMatch(linked, /<span>Add record<\/span>/u);
	const crm = renderToStaticMarkup(
		<DataTableToolbar
			add={variant => (
				<>
					<span data-testid='dialog-sibling'>Existing dialog content</span>
					<Button variant={variant} size='sm' aria-label='Add opportunity' title='Configure journey stages before adding opportunities' disabled>
						<span>Add opportunity</span>
					</Button>
				</>
			)}
		/>,
	);
	assert.match(crm, /data-testid="dialog-sibling">Existing dialog content/u);
	assert.match(crm, /data-size="icon-sm"[^>]*disabled=""[^>]*aria-label="Add opportunity"/u);
	assert.match(crm, /title="Configure journey stages before adding opportunities"/u);
	assert.doesNotMatch(crm, /<span>Add opportunity<\/span>/u);
});
