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

// COMPONENTS
import React from 'react';
import { ConfiguredDataTable } from '../../src/components/configured-data-table.tsx';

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
