/**
 * docs/0-styling/1-colouring/2-components/_demos/data-table.tsx
 * Controlled directory with practical workbench interactions.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// COMPONENTS
import * as React from 'react';

// DATA
import * as UI from '../../../../../src/ui/index.js';

/*//////////////////////////////////////////////////
TYPES
//////////////////////////////////////////////////*/

/**
 * Illustrates a stable keyed record with formatted and derived cells.
 */
type RecordRow = { id: string; name: string; stage: string; amount: number; note: string };

/*//////////////////////////////////////////////////
DATA
//////////////////////////////////////////////////*/

const RECORDS: readonly RecordRow[] = [
	{ id: 'a', name: 'Acacia', stage: 'New', amount: 1200, note: 'First conversation scheduled.' },
	{ id: 'b', name: 'Banksia', stage: 'Review', amount: 8400, note: 'Confirm the delivery commitment.' },
	{ id: 'c', name: 'Cedar', stage: 'Won', amount: 4200, note: 'Handover completed.' },
	{ id: 'd', name: 'Dahlia', stage: 'New', amount: 750, note: 'Awaiting a discovery call.' },
	{ id: 'e', name: 'Elm', stage: 'Review', amount: 3500, note: 'Review the requested changes.' },
	{ id: 'f', name: 'Fig', stage: 'Won', amount: 6100, note: 'Customer accepted the proposal.' },
];
const STAGES = [...new Set(RECORDS.map(row => row.stage))];

/*//////////////////////////////////////////////////
COMPONENTS
//////////////////////////////////////////////////*/

/**
 * Renders real shared tables from controlled filtering, sorting and selection state.
 *
 * @param variant - Table empty-state presentation.
 *
 * @return An interactive directory with six synthetic records.
 */
export default function DataTableDemo({ variant }: { variant?: string }): React.JSX.Element {
	const [query, setQuery] = React.useState('');
	const [stage, setStage] = React.useState('all');
	const [descending, setDescending] = React.useState(false);
	const [page, setPage] = React.useState(0);
	const [selected, setSelected] = React.useState<readonly string[]>([]);
	const [expanded, setExpanded] = React.useState<string | null>(null);
	const [pending, setPending] = React.useState<string | null>(null);
	const [grouped, setGrouped] = React.useState(false);
	const [loadState, setLoadState] = React.useState<'ready' | 'loading' | 'error'>('ready');
	const detail = (row: RecordRow) => (expanded === row.id ? <p className='m-0 p-2'>{row.note}</p> : null);
	const rows = RECORDS.filter(row => (stage === 'all' || row.stage === stage) && row.name.toLowerCase().includes(query.toLowerCase())).sort((a, b) =>
		descending ? b.amount - a.amount : a.amount - b.amount,
	);
	const cols: UI.DataTableColumn<RecordRow>[] = [
		{
			key: 'select',
			label: 'Select',
			width: 'icon',
			render: row => (
				<UI.Checkbox
					aria-label={`Select ${row.name}`}
					checked={selected.includes(row.id)}
					onCheckedChange={checked => setSelected(ids => (checked ? [...ids, row.id] : ids.filter(id => id !== row.id)))}
				/>
			),
		},
		{ key: 'name', label: 'Customer', rowHeader: true, fontWeight: 'semibold' },
		{ key: 'stage', label: 'Stage', render: row => <UI.Badge variant={row.stage === 'Won' ? 'success-tonal' : 'gray-tonal'}>{row.stage}</UI.Badge> },
		{
			key: 'amount',
			label: 'Value',
			width: 'numeric',
			align: 'right',
			render: row => new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD', maximumFractionDigits: 0 }).format(row.amount),
		},
		{
			key: 'actions',
			label: 'Actions',
			width: 'icon',
			render: row => (
				<UI.Button size='sm' variant='gray-ghost' aria-expanded={expanded === row.id} onClick={() => setExpanded(id => (id === row.id ? null : row.id))}>
					Details
				</UI.Button>
			),
		},
	];
	return (
		<div className='min-w-0 space-y-3'>
			<div className='flex flex-wrap items-center gap-2'>
				<UI.Input
					size='sm'
					aria-label='Search customers'
					placeholder='Search customers'
					value={query}
					onChange={e => {
						setQuery(e.target.value);
						setPage(0);
					}}
				/>
				<UI.Select
					value={stage}
					onValueChange={v => {
						setStage(v);
						setPage(0);
					}}
				>
					<UI.SelectTrigger aria-label='Filter stage'>
						<UI.SelectValue />
					</UI.SelectTrigger>
					<UI.SelectContent>
						{['all', ...STAGES].map(val => (
							<UI.SelectItem key={val} value={val}>
								{val === 'all' ? 'All stages' : val}
							</UI.SelectItem>
						))}
					</UI.SelectContent>
				</UI.Select>
				<UI.Button
					size='sm'
					variant='gray-outline'
					onClick={() => {
						setDescending(v => !v);
						setPage(0);
					}}
				>
					{descending ? 'Value: high to low' : 'Value: low to high'}
				</UI.Button>
				<UI.Button
					size='sm'
					variant='gray-outline'
					aria-pressed={grouped}
					onClick={() => {
						setGrouped(v => !v);
						setPage(0);
					}}
				>
					{grouped ? 'Table view' : 'Group by stage'}
				</UI.Button>
				<UI.Button size='sm' variant='gray-ghost' onClick={() => setLoadState('loading')}>
					Show loading
				</UI.Button>
				<UI.Button size='sm' variant='gray-ghost' onClick={() => setLoadState('error')}>
					Show load error
				</UI.Button>
				<UI.Button size='sm' variant='gray-ghost' onClick={() => setPending(id => (id ? null : (rows[0]?.id ?? null)))}>
					{pending ? 'Clear pending' : 'Mark first row pending'}
				</UI.Button>
			</div>
			<p role='status'>
				{rows.length} matching · {selected.length} selected
			</p>
			{loadState === 'loading' ? (
				<UI.Card variant='gray-tonal' size='sm'>
					<UI.CardHeader>
						<UI.CardTitle>Loading customers</UI.CardTitle>
					</UI.CardHeader>
					<UI.CardContent>
						<p role='status'>Waiting for records…</p>
						<UI.Skeleton className='h-3 w-32' />
						<UI.Button size='sm' onClick={() => setLoadState('ready')}>
							Complete loading
						</UI.Button>
					</UI.CardContent>
				</UI.Card>
			) : loadState === 'error' ? (
				<UI.AlertError title='Could not load customers'>
					This is a local simulated error.{' '}
					<UI.Button size='sm' variant='gray-ghost' onClick={() => setLoadState('loading')}>
						Retry loading
					</UI.Button>
				</UI.AlertError>
			) : grouped ? (
				STAGES.map(label => (
					<UI.DataTableCard
						key={label}
						title={label}
						description='Host-filtered group'
						detail={detail}
						pendingRowKey={pending}
						rows={rows.filter(row => row.stage === label)}
						columns={cols}
						rowKey='id'
						size='xs'
						tableWidth='medium'
						emptyState={{ title: 'No matching records' }}
					/>
				))
			) : (
				<UI.DataTableCard
					title='Customer directory'
					description='Explore six sample records'
					rows={rows.slice(page * 3, page * 3 + 3)}
					columns={cols}
					rowKey='id'
					size='xs'
					tableWidth='medium'
					variant={variant as React.ComponentProps<typeof UI.DataTable>['variant']}
					pendingRowKey={pending}
					emptyState={{ title: 'No matching customers', description: 'Change the search or stage filter.' }}
					detail={detail}
					pagination={
						<div className='flex flex-wrap items-center gap-2'>
							<UI.Button size='sm' variant='gray-ghost' disabled={page === 0} onClick={() => setPage(v => v - 1)}>
								Previous
							</UI.Button>
							<span>
								{page + 1} / {Math.max(1, Math.ceil(rows.length / 3))}
							</span>
							<UI.Button size='sm' variant='gray-ghost' disabled={(page + 1) * 3 >= rows.length} onClick={() => setPage(v => v + 1)}>
								Next
							</UI.Button>
						</div>
					}
				/>
			)}
		</div>
	);
}

export const exampleCode =
	"import * as React from 'react';\n\nimport { AlertError, Badge, Button, Card, CardContent, CardHeader, CardTitle, Checkbox, DataTable, DataTableCard, Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Skeleton } from '@terra-symposium/styling/ui';\nimport type { DataTableColumn } from '@terra-symposium/styling/ui';\n\n\n/**\n * Illustrates a stable keyed record with formatted and derived cells.\n */\ntype RecordRow = { id: string; name: string; stage: string; amount: number; note: string };\n\n\nconst RECORDS: readonly RecordRow[] = [\n\t{ id: 'a', name: 'Acacia', stage: 'New', amount: 1200, note: 'First conversation scheduled.' },\n\t{ id: 'b', name: 'Banksia', stage: 'Review', amount: 8400, note: 'Confirm the delivery commitment.' },\n\t{ id: 'c', name: 'Cedar', stage: 'Won', amount: 4200, note: 'Handover completed.' },\n\t{ id: 'd', name: 'Dahlia', stage: 'New', amount: 750, note: 'Awaiting a discovery call.' },\n\t{ id: 'e', name: 'Elm', stage: 'Review', amount: 3500, note: 'Review the requested changes.' },\n\t{ id: 'f', name: 'Fig', stage: 'Won', amount: 6100, note: 'Customer accepted the proposal.' },\n];\nconst STAGES = [...new Set(RECORDS.map(row => row.stage))];\n\n\n/**\n * Renders real shared tables from controlled filtering, sorting and selection state.\n *\n * @param variant - Table empty-state presentation.\n *\n * @return An interactive directory with six synthetic records.\n */\nexport default function DataTableDemo({ variant }: { variant?: string }): React.JSX.Element {\n\tconst [query, setQuery] = React.useState('');\n\tconst [stage, setStage] = React.useState('all');\n\tconst [descending, setDescending] = React.useState(false);\n\tconst [page, setPage] = React.useState(0);\n\tconst [selected, setSelected] = React.useState<readonly string[]>([]);\n\tconst [expanded, setExpanded] = React.useState<string | null>(null);\n\tconst [pending, setPending] = React.useState<string | null>(null);\n\tconst [grouped, setGrouped] = React.useState(false);\n\tconst [loadState, setLoadState] = React.useState<'ready' | 'loading' | 'error'>('ready');\n\tconst detail = (row: RecordRow) => (expanded === row.id ? <p className='m-0 p-2'>{row.note}</p> : null);\n\tconst rows = RECORDS.filter(row => (stage === 'all' || row.stage === stage) && row.name.toLowerCase().includes(query.toLowerCase())).sort((a, b) =>\n\t\tdescending ? b.amount - a.amount : a.amount - b.amount,\n\t);\n\tconst cols: DataTableColumn<RecordRow>[] = [\n\t\t{\n\t\t\tkey: 'select',\n\t\t\tlabel: 'Select',\n\t\t\twidth: 'icon',\n\t\t\trender: row => (\n\t\t\t\t<Checkbox\n\t\t\t\t\taria-label={`Select ${row.name}`}\n\t\t\t\t\tchecked={selected.includes(row.id)}\n\t\t\t\t\tonCheckedChange={checked => setSelected(ids => (checked ? [...ids, row.id] : ids.filter(id => id !== row.id)))}\n\t\t\t\t/>\n\t\t\t),\n\t\t},\n\t\t{ key: 'name', label: 'Customer', rowHeader: true, fontWeight: 'semibold' },\n\t\t{ key: 'stage', label: 'Stage', render: row => <Badge variant={row.stage === 'Won' ? 'success-tonal' : 'gray-tonal'}>{row.stage}</Badge> },\n\t\t{\n\t\t\tkey: 'amount',\n\t\t\tlabel: 'Value',\n\t\t\twidth: 'numeric',\n\t\t\talign: 'right',\n\t\t\trender: row => new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD', maximumFractionDigits: 0 }).format(row.amount),\n\t\t},\n\t\t{\n\t\t\tkey: 'actions',\n\t\t\tlabel: 'Actions',\n\t\t\twidth: 'icon',\n\t\t\trender: row => (\n\t\t\t\t<Button size='sm' variant='gray-ghost' aria-expanded={expanded === row.id} onClick={() => setExpanded(id => (id === row.id ? null : row.id))}>\n\t\t\t\t\tDetails\n\t\t\t\t</Button>\n\t\t\t),\n\t\t},\n\t];\n\treturn (\n\t\t<div className='min-w-0 space-y-3'>\n\t\t\t<div className='flex flex-wrap items-center gap-2'>\n\t\t\t\t<Input\n\t\t\t\t\tsize='sm'\n\t\t\t\t\taria-label='Search customers'\n\t\t\t\t\tplaceholder='Search customers'\n\t\t\t\t\tvalue={query}\n\t\t\t\t\tonChange={e => {\n\t\t\t\t\t\tsetQuery(e.target.value);\n\t\t\t\t\t\tsetPage(0);\n\t\t\t\t\t}}\n\t\t\t\t/>\n\t\t\t\t<Select\n\t\t\t\t\tvalue={stage}\n\t\t\t\t\tonValueChange={v => {\n\t\t\t\t\t\tsetStage(v);\n\t\t\t\t\t\tsetPage(0);\n\t\t\t\t\t}}\n\t\t\t\t>\n\t\t\t\t\t<SelectTrigger aria-label='Filter stage'>\n\t\t\t\t\t\t<SelectValue />\n\t\t\t\t\t</SelectTrigger>\n\t\t\t\t\t<SelectContent>\n\t\t\t\t\t\t{['all', ...STAGES].map(val => (\n\t\t\t\t\t\t\t<SelectItem key={val} value={val}>\n\t\t\t\t\t\t\t\t{val === 'all' ? 'All stages' : val}\n\t\t\t\t\t\t\t</SelectItem>\n\t\t\t\t\t\t))}\n\t\t\t\t\t</SelectContent>\n\t\t\t\t</Select>\n\t\t\t\t<Button\n\t\t\t\t\tsize='sm'\n\t\t\t\t\tvariant='gray-outline'\n\t\t\t\t\tonClick={() => {\n\t\t\t\t\t\tsetDescending(v => !v);\n\t\t\t\t\t\tsetPage(0);\n\t\t\t\t\t}}\n\t\t\t\t>\n\t\t\t\t\t{descending ? 'Value: high to low' : 'Value: low to high'}\n\t\t\t\t</Button>\n\t\t\t\t<Button\n\t\t\t\t\tsize='sm'\n\t\t\t\t\tvariant='gray-outline'\n\t\t\t\t\taria-pressed={grouped}\n\t\t\t\t\tonClick={() => {\n\t\t\t\t\t\tsetGrouped(v => !v);\n\t\t\t\t\t\tsetPage(0);\n\t\t\t\t\t}}\n\t\t\t\t>\n\t\t\t\t\t{grouped ? 'Table view' : 'Group by stage'}\n\t\t\t\t</Button>\n\t\t\t\t<Button size='sm' variant='gray-ghost' onClick={() => setLoadState('loading')}>\n\t\t\t\t\tShow loading\n\t\t\t\t</Button>\n\t\t\t\t<Button size='sm' variant='gray-ghost' onClick={() => setLoadState('error')}>\n\t\t\t\t\tShow load error\n\t\t\t\t</Button>\n\t\t\t\t<Button size='sm' variant='gray-ghost' onClick={() => setPending(id => (id ? null : (rows[0]?.id ?? null)))}>\n\t\t\t\t\t{pending ? 'Clear pending' : 'Mark first row pending'}\n\t\t\t\t</Button>\n\t\t\t</div>\n\t\t\t<p role='status'>\n\t\t\t\t{rows.length} matching · {selected.length} selected\n\t\t\t</p>\n\t\t\t{loadState === 'loading' ? (\n\t\t\t\t<Card variant='gray-tonal' size='sm'>\n\t\t\t\t\t<CardHeader>\n\t\t\t\t\t\t<CardTitle>Loading customers</CardTitle>\n\t\t\t\t\t</CardHeader>\n\t\t\t\t\t<CardContent>\n\t\t\t\t\t\t<p role='status'>Waiting for records…</p>\n\t\t\t\t\t\t<Skeleton className='h-3 w-32' />\n\t\t\t\t\t\t<Button size='sm' onClick={() => setLoadState('ready')}>\n\t\t\t\t\t\t\tComplete loading\n\t\t\t\t\t\t</Button>\n\t\t\t\t\t</CardContent>\n\t\t\t\t</Card>\n\t\t\t) : loadState === 'error' ? (\n\t\t\t\t<AlertError title='Could not load customers'>\n\t\t\t\t\tThis is a local simulated error.{' '}\n\t\t\t\t\t<Button size='sm' variant='gray-ghost' onClick={() => setLoadState('loading')}>\n\t\t\t\t\t\tRetry loading\n\t\t\t\t\t</Button>\n\t\t\t\t</AlertError>\n\t\t\t) : grouped ? (\n\t\t\t\tSTAGES.map(label => (\n\t\t\t\t\t<DataTableCard\n\t\t\t\t\t\tkey={label}\n\t\t\t\t\t\ttitle={label}\n\t\t\t\t\t\tdescription='Host-filtered group'\n\t\t\t\t\t\tdetail={detail}\n\t\t\t\t\t\tpendingRowKey={pending}\n\t\t\t\t\t\trows={rows.filter(row => row.stage === label)}\n\t\t\t\t\t\tcolumns={cols}\n\t\t\t\t\t\trowKey='id'\n\t\t\t\t\t\tsize='xs'\n\t\t\t\t\t\ttableWidth='medium'\n\t\t\t\t\t\temptyState={{ title: 'No matching records' }}\n\t\t\t\t\t/>\n\t\t\t\t))\n\t\t\t) : (\n\t\t\t\t<DataTableCard\n\t\t\t\t\ttitle='Customer directory'\n\t\t\t\t\tdescription='Explore six sample records'\n\t\t\t\t\trows={rows.slice(page * 3, page * 3 + 3)}\n\t\t\t\t\tcolumns={cols}\n\t\t\t\t\trowKey='id'\n\t\t\t\t\tsize='xs'\n\t\t\t\t\ttableWidth='medium'\n\t\t\t\t\tvariant={variant as React.ComponentProps<typeof DataTable>['variant']}\n\t\t\t\t\tpendingRowKey={pending}\n\t\t\t\t\temptyState={{ title: 'No matching customers', description: 'Change the search or stage filter.' }}\n\t\t\t\t\tdetail={detail}\n\t\t\t\t\tpagination={\n\t\t\t\t\t\t<div className='flex flex-wrap items-center gap-2'>\n\t\t\t\t\t\t\t<Button size='sm' variant='gray-ghost' disabled={page === 0} onClick={() => setPage(v => v - 1)}>\n\t\t\t\t\t\t\t\tPrevious\n\t\t\t\t\t\t\t</Button>\n\t\t\t\t\t\t\t<span>\n\t\t\t\t\t\t\t\t{page + 1} / {Math.max(1, Math.ceil(rows.length / 3))}\n\t\t\t\t\t\t\t</span>\n\t\t\t\t\t\t\t<Button size='sm' variant='gray-ghost' disabled={(page + 1) * 3 >= rows.length} onClick={() => setPage(v => v + 1)}>\n\t\t\t\t\t\t\t\tNext\n\t\t\t\t\t\t\t</Button>\n\t\t\t\t\t\t</div>\n\t\t\t\t\t}\n\t\t\t\t/>\n\t\t\t)}\n\t\t</div>\n\t);\n}";
