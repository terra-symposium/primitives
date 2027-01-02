/**
 * docs/0-styling/3-components/_configured-table-demo.tsx
 * Interactive configured table with an in-memory save adapter.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// COMPONENTS
import * as React from 'react';
import { ConfiguredDataTable, Button, Badge, Switch, Label } from '../../../src/ui/index.js';

// TYPES
import type { TableColumn } from '../../../src/ui/index.js';

/*//////////////////////////////////////////////////
TYPES
//////////////////////////////////////////////////*/

/**
 * Sample record used by the in-memory editor.
 */
type StageRow = { id: string; name: string; amount: number; status: string; due: string };

/*//////////////////////////////////////////////////
DATA
//////////////////////////////////////////////////*/

const ROWS: readonly StageRow[] = [
	{ id: 'one', name: 'Prospect', amount: 500, status: 'Open', due: '2027-01-03' },
	{ id: 'two', name: 'Qualification', amount: 1800, status: 'Open', due: '2027-01-06' },
	{ id: 'three', name: 'Proposal', amount: 2500, status: 'Review', due: '2027-01-09' },
	{ id: 'four', name: 'Negotiation', amount: 3000, status: 'Review', due: '2027-01-12' },
	{ id: 'five', name: 'Won', amount: 4200, status: 'Closed', due: '2027-01-15' },
];

const COLS: readonly TableColumn<StageRow>[] = [
	{ key: 'name', label: 'Stage', kind: 'text', width: 'wide', editable: true, validate: (_, row) => (row.name.trim() ? undefined : 'Enter a stage name.') },
	{ key: 'amount', label: 'Value', kind: 'number', editable: true, validate: (_, row) => (row.amount < 0 ? 'Enter a non-negative value.' : undefined) },
	{
		key: 'status',
		label: 'Status',
		kind: 'select',
		editable: true,
		options: ['Open', 'Review', 'Closed'].map(val => ({ value: val, label: val, content: <Badge variant='gray-tonal'>{val}</Badge> })),
	},
	{ key: 'due', label: 'Due date', kind: 'date', width: 'wide', editable: true },
];

/*//////////////////////////////////////////////////
COMPONENTS
//////////////////////////////////////////////////*/

/**
 * Mounts an actual configured editor with local persistence, failure and retry.
 *
 * @return An interactive editable table and its saved state.
 */
export function ConfiguredTableDemo(): React.JSX.Element {
	const [rows, setRows] = React.useState<readonly StageRow[]>(ROWS);
	const [fail, setFail] = React.useState(false);
	const [long, setLong] = React.useState(false);
	const [info, setInfo] = React.useState('No changes saved.');
	// Keep the sequence above the keyed editor so discarded drafts never release their row IDs.
	const stageSequence = React.useRef(0);
	return (
		<div className='min-w-0 space-y-3'>
			<div className='flex flex-wrap items-center gap-3'>
				<Label className='flex items-center gap-2'>
					<Switch checked={fail} onCheckedChange={setFail} aria-label='Reject next save' /> Reject saves
				</Label>
				<Button
					variant='gray-ghost'
					size='sm'
					onClick={() => {
						setLong(v => !v);
						setRows(long ? ROWS : [...ROWS, ...Array.from({ length: 7 }, (_, i) => ({ id: `extra-${i}`, name: `Extra stage ${i + 1}`, amount: 100, status: 'Open', due: '2027-01-20' }))]);
						setInfo('Switched dataset; unsaved staging reset.');
					}}
				>
					{long ? 'Use five rows' : 'Use twelve rows'}
				</Button>
			</div>
			<ConfiguredDataTable
				key={String(long)}
				title='Journey stages'
				search={long}
				tableWidth='wider'
				description={`A fictional, editable workflow. Columns: ${COLS.map(col => col.label).join(', ')}.`}
				rows={rows}
				rowKey={row => row.id}
				columns={COLS}
				canReorder
				reorderLabel={row => row.name}
				create={() => {
					stageSequence.current += 1;
					return { id: `new-${stageSequence.current}`, name: '', amount: 0, status: 'Open', due: '2027-01-01' };
				}}
				canRemove={row => row.status !== 'Closed'}
				rowActions={row => (
					<Button variant='gray-ghost' size='sm' onClick={() => setInfo(`Inspecting ${row.name}.`)}>
						Inspect
					</Button>
				)}
				save={async ({ rows: next, removedIds }) => {
					await new Promise(res => setTimeout(res, 250));
					if (fail) return { table: 'Example adapter rejected this save. Turn off Reject saves and retry.' };
					setRows(next);
					setInfo(`Saved ${next.length} rows; removed ${removedIds.length}. Order: ${next.map(row => row.name).join(' → ')}`);
					return { rows: next };
				}}
			/>
			<p role='status'>{info}</p>
		</div>
	);
}
