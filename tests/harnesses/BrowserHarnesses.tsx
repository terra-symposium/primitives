/**
 * tests/harnesses/BrowserHarnesses.tsx
 * Mounts real Styling controls and exposes state changes for browser interaction assertions.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import { useForm } from 'react-hook-form';

// COMPONENTS
import React from 'react';
import { Form } from '../../src/components/ui/form.js';
import { Button } from '../../src/components/ui/button.js';
import { Checkbox } from '../../src/components/ui/checkbox.js';
import { Calendar } from '../../src/components/ui/calendar.js';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrev } from '../../src/components/ui/carousel.js';
import { Empty } from '../../src/components/ui/empty.js';
import { FormSelect, FormSelectOpts } from '../../src/components/ui/form-select.js';
import { PasswordInput } from '../../src/components/ui/password-input.js';
import { Combobox } from '../../src/components/ui/combobox.js';
import RadioGroupHarness from './RadioGroupHarness.js';
import { DataTableContent } from '../../src/components/data-table.js';
import { ConfiguredDataTable } from '../../src/components/configured-data-table.js';

// TYPES
import type { CarouselApi } from '../../src/components/ui/types.js';

/*//////////////////////////////////////////////////
COMPONENTS
//////////////////////////////////////////////////*/

/**
 * Renders the observable harness state under a stable browser-test selector.
 *
 * @param name - Stable test identifier for the output.
 * @param val - Current observable fixture state.
 *
 * @return The native output element used by the browser assertion.
 */
function Output({ name, value: val }: { name: string; value: string }) {
	return <output data-testid={name}>{val}</output>;
}

/**
 * Mounts a form-bound checkbox and exposes value, dirty/touched state and callback ordering.
 *
 * @return The interactive browser harness.
 */
export function CheckboxHarness() {
	const form = useForm({ defaultValues: { terms: undefined as boolean | undefined } });
	const [callback, setCallback] = React.useState('none');
	return (
		<Form {...form}>
			<Checkbox name='terms' defaultChecked aria-label='Accept the terms' onCheckedChange={() => setCallback(`${form.getValues('terms')}:${String(form.formState.isDirty)}`)} />
			<Output name='form-value' value={String(form.watch('terms'))} />
			<Output name='form-dirty' value={String(form.formState.isDirty)} />
			<Output name='form-touched' value={String(form.formState.touchedFields.terms ?? false)} />
			<Output name='callback' value={callback} />
		</Form>
	);
}

/**
 * Mounts a calendar focused on its selected current day.
 *
 * @return The interactive browser harness.
 */
export function CalendarHarness() {
	const today = new Date();
	return <Calendar autoFocus mode='single' selected={today} onSelect={() => undefined} month={today} today={today} />;
}

/**
 * Mounts a three-slide carousel and exposes selection plus listener cleanup on unmount.
 *
 * @return The interactive browser harness.
 */
export function CarouselHarness() {
	const [mounted, setMounted] = React.useState(true);
	const [api, setApi] = React.useState<CarouselApi>(undefined);
	const [selected, setSelected] = React.useState(0);
	const [removedSelect, setRemovedSelect] = React.useState(0);
	const [removedReInit, setRemovedReInit] = React.useState(0);
	React.useEffect(() => {
		if (!api) return;
		const originalOff = api.off;
		const trackSelection = () => setSelected(api.selectedScrollSnap());
		api.off = (event, listener) => {
			if (event === 'select') setRemovedSelect(n => n + 1);
			if (event === 'reInit') setRemovedReInit(n => n + 1);
			return originalOff.call(api, event, listener);
		};
		api.on('select', trackSelection);
		return () => {
			// Restore the original method before removing the harness's own listener.
			api.off = originalOff;
			api.off('select', trackSelection);
		};
	}, [api]);
	return (
		<>
			{mounted && (
				<div style={{ padding: '32px 64px 0' }}>
					<Carousel setApi={setApi} opts={{ align: 'start' }} aria-label='Story carousel' style={{ width: 600, maxWidth: '100%' }}>
						<CarouselContent>
							{[0, 1, 2].map(n => (
								<CarouselItem key={n}>Slide {n + 1}</CarouselItem>
							))}
						</CarouselContent>
						<CarouselPrev />
						<CarouselNext />
					</Carousel>
				</div>
			)}
			<Output name='selected-slide' value={String(selected)} />
			<Output name='removed-select-listeners' value={String(removedSelect)} />
			<Output name='removed-reinit-listeners' value={String(removedReInit)} />
			<Button type='button' onClick={() => setMounted(false)}>
				Unmount carousel
			</Button>
		</>
	);
}

/**
 * Mounts real upload controls and exposes accepted filenames and disabled-state toggles.
 *
 * @return The interactive browser harness.
 */
export function EmptyHarness() {
	const [uploads, setUploads] = React.useState<string[]>([]);
	const [disabled, setDisabled] = React.useState(false);
	return (
		<>
			<Empty title='Drop or select files' uploadLabel='Select files' onUpload={file => setUploads(curr => [...curr, file.name])} uploadDisabled={disabled}>
				<span data-testid='drop-child'>Child</span>
			</Empty>
			<Output name='uploads' value={uploads.join(',')} />
			<Button type='button' onClick={() => setDisabled(v => !v)}>
				Toggle upload disabled
			</Button>
		</>
	);
}

/**
 * Mounts a reorderable table and exposes the actual drag result and row identities.
 *
 * @return The interactive browser harness.
 */
export function DataTableHarness() {
	const [rows, setRows] = React.useState([
		{ id: 'ada', name: 'Ada' },
		{ id: 'grace', name: 'Grace' },
	]);
	const [lastDrop, setLastDrop] = React.useState('none');
	return (
		<>
			<DataTableContent
				rows={rows}
				rowKey='id'
				rowProps={(r): React.HTMLAttributes<HTMLTableRowElement> & { 'data-testid': string } => ({ 'data-testid': `row-${r.id}` })}
				onReorder={(draggedKey, tgtKey, position) => {
					setLastDrop(`${draggedKey}:${tgtKey}:${position}`);
					setRows(curr => {
						const next = [...curr];
						const from = next.findIndex(r => r.id === draggedKey);
						if (from < 0) return curr;
						const [dragged] = next.splice(from, 1);
						const tgt = next.findIndex(r => r.id === tgtKey);
						if (tgt < 0) return curr;
						next.splice(tgt + (position === 'after' ? 1 : 0), 0, dragged);
						return next;
					});
				}}
				columns={[
					{ key: 'name', label: 'Name' },
					{
						key: 'handle',
						label: 'Reorder',
						render: r => (
							<Button type='button' draggable aria-label={`Drag ${r.name}`}>
								Move
							</Button>
						),
					},
				]}
			/>
			<Output name='row-order' value={rows.map(r => r.id).join(',')} />
			<Output name='last-drop' value={lastDrop} />
		</>
	);
}

/**
 * Mounts a form select and exposes the form value and selection callback.
 *
 * @return The interactive browser harness.
 */
export function FormSelectHarness() {
	const form = useForm({ defaultValues: { delivery: 'email' } });
	const [callback, setCallback] = React.useState('none');
	return (
		<Form {...form}>
			<FormSelect
				name='delivery'
				aria-label='Delivery method'
				options={[
					{ value: 'email', label: 'Email' },
					{ value: 'post', label: 'Post' },
					{ value: 'unavailable', label: 'Unavailable', disabled: true },
					{ value: '', label: 'No preference' },
				]}
				onValueChange={next => setCallback(`${form.getValues('delivery')}:${next}`)}
			/>
			<FormSelect aria-label='Composed option list' placeholder='Choose option'>
				<FormSelectOpts
					options={[
						{ value: 'one', label: 'One' },
						{ value: 'two', label: 'Two' },
						{ value: 'three', label: 'Three' },
					]}
				/>
			</FormSelect>
			<Output name='form-value' value={form.watch('delivery')} />
			<Output name='form-dirty' value={String(form.formState.isDirty)} />
			<Output name='form-touched' value={String(form.formState.touchedFields.delivery ?? false)} />
			<Output name='callback' value={callback} />
		</Form>
	);
}

/**
 * Mounts the password input for visibility and interaction assertions.
 *
 * @return The interactive browser harness.
 */
export function PasswordHarness() {
	return <PasswordInput aria-label='Account password' autoComplete='current-password' defaultValue='test-secret' />;
}

/**
 * Mounts a form-bound combobox and exposes the selected value and callback.
 *
 * @return The interactive browser harness.
 */
export function ComboboxHarness() {
	const [opts, setOpts] = React.useState([
		{ value: 'au', label: 'Australia' },
		{ value: 'nz', label: 'New Zealand' },
	]);
	const [val, setVal] = React.useState<string | null>('au');
	const [search, setSearch] = React.useState('');
	return (
		<>
			<Combobox
				aria-label='Country'
				opts={opts}
				value={val ?? undefined}
				onValueChange={setVal}
				search={search}
				onSearchChange={setSearch}
				placeholder='Select country...'
				label={{ value: 'country', plural: 'countries' }}
				emptyMessage='No countries found'
				renderOption={opt => <span data-testid={`option-${opt.value}`}>{opt.value === 'nz' ? 'New Zealand region' : opt.label}</span>}
			/>
			<Output name='selected' value={val ?? 'none'} />
			<Output name='search' value={search} />
			<Button type='button' onClick={() => setOpts(curr => curr.filter(opt => opt.value !== val))}>
				Remove selected option
			</Button>
			<Combobox aria-label='Unobserved country' opts={opts} defaultValue='au' placeholder='Select country...' label={{ value: 'country', plural: 'countries' }} />
		</>
	);
}

/**
 * Mounts the delivery-method radio control and exposes form state and callback ordering.
 *
 * @return The interactive browser harness.
 */
export function RadioHarness() {
	return <RadioGroupHarness />;
}

/**
 * Mounts editable records with validation, save failures and conflict handling.
 *
 * @param reorder - Enables the native ordering handle.
 * @param bare - Uses the table without a wrapping card.
 * @param count - Number of records in the draft.
 *
 * @return The interactive browser harness.
 */
export function ConfiguredTableHarness({ reorder = false, bare = false, count = 12 }: { reorder?: boolean; bare?: boolean; count?: number } = {}) {
	const [saved, setSaved] = React.useState('none');
	const [savedOrder, setSavedOrder] = React.useState('none');
	const [fail, setFail] = React.useState(false);
	const [conflict, setConflict] = React.useState(false);
	return (
		<>
			<ConfiguredDataTable
				title='Test records'
				search
				bare={bare}
				canReorder={reorder}
				reorderLabel={bare ? row => row.name : undefined}
				rows={Array.from({ length: count }, (_, i) => ({ id: `r${i + 1}`, name: `Record ${i + 1}`, amount: i + 1 }))}
				rowKey={r => r.id}
				columns={[
					{ key: 'name', label: 'Name', kind: 'text', editable: true, validate: val => (typeof val === 'string' && val.trim() ? undefined : 'Name required') },
					{ key: 'amount', label: 'Amount', kind: 'number', editable: true },
				]}
				create={() => ({ id: crypto.randomUUID(), name: '', amount: 0 })}
				canRemove={() => true}
				save={async ({ rows: rs, removedIds }) => {
					if (fail) return { table: 'Save failed' };
					if (conflict) return { table: 'This change conflicts with a newer update.', fields: { r11: { name: 'This record changed elsewhere.' } } };
					setSaved(`${rs.length}:${removedIds.join(',')}:${rs.find(r => r.id === 'r11')?.name}`);
					setSavedOrder(rs.map(r => r.id).join(','));
					return { rows: rs };
				}}
				rowActions={() => <Button type='button'>Inspect</Button>}
			/>
			<Button type='button' onClick={() => setFail(val => !val)}>
				Toggle failure
			</Button>
			<Button type='button' onClick={() => setConflict(val => !val)}>
				Toggle conflict
			</Button>
			<Output name='saved' value={saved} />
			<Output name='saved-order' value={savedOrder} />
		</>
	);
}

/**
 * Mounts a server-paginated record table and exposes saved-row state.
 *
 * @return The interactive browser harness.
 */
export function ServerTableHarness() {
	const rows = React.useMemo(() => Array.from({ length: 12 }, (_, i) => ({ id: `s${i + 1}`, name: `Server ${i + 1}`, value: i + 1 })), []);
	const [page, setPage] = React.useState(0);
	const [saved, setSaved] = React.useState('none');
	return (
		<>
			<ConfiguredDataTable
				title='Server records'
				canReorder
				rows={rows.slice(0, 10)}
				rowKey={r => r.id}
				columns={[
					{ key: 'name', label: 'Name', kind: 'text', editable: r => r.id !== 's1' },
					{ key: 'value', label: 'Value', kind: 'number' },
				]}
				canRemove={r => r.id !== 's1'}
				serverPagination={{ total: rows.length, page, rows: rows.slice(page * 10, page * 10 + 10), onPageChange: setPage }}
				save={async ({ rows: draft }) => {
					setSaved(draft.find(r => r.id === 's11')?.name ?? 'missing');
					return { rows: draft };
				}}
			/>
			<Output name='server-saved' value={saved} />
		</>
	);
}

/**
 * Exercises the standard toolbar with independently controlled sort, filter and
 * search choices, plus a directory that deliberately has no toolbar controls.
 *
 * @return An interactive synthetic directory with two filter criteria.
 */
export function DataTableToolbarHarness() {
	/**
	 * Synthetic record used to exercise all directory controls.
	 */
	type Row = { id: string; name: string; status: string; kind: string; amount: number };
	const rows: Row[] = [
		{ id: 'a', name: 'Alpha', status: 'open', kind: 'local', amount: 20 },
		{ id: 'b', name: 'Beta', status: 'closed', kind: 'local', amount: 40 },
		{ id: 'c', name: 'Gamma', status: 'open', kind: 'remote', amount: 30 },
		{ id: 'd', name: 'Delta', status: 'open', kind: 'local', amount: 10 },
	];
	const [order, setOrder] = React.useState('original');
	const [view, setView] = React.useState('table');
	const [status, setStatus] = React.useState('all');
	const [kind, setKind] = React.useState('all');
	return (
		<div className='grid gap-4'>
			<ConfiguredDataTable
				title='Toolbar records'
				variant='gray-ghost'
				rows={rows}
				rowKey={row => row.id}
				columns={[
					{ key: 'name', label: 'Name', kind: 'text', editable: true },
					{ key: 'amount', label: 'Amount', kind: 'number' },
				]}
				search
				view={{
					value: view,
					options: [
						{ value: 'table', label: 'Table' },
						{ value: 'kanban', label: 'Kanban' },
					],
					onChange: setView,
				}}
				sort={{
					value: order,
					defaultValue: 'original',
					options: [
						{ value: 'original', label: 'Original order' },
						{ value: 'asc', label: 'Amount ascending' },
						{ value: 'desc', label: 'Amount descending' },
					],
					onChange: setOrder,
					compareRows: (left, right, val) => (val === 'asc' ? left.amount - right.amount : val === 'desc' ? right.amount - left.amount : 0),
				}}
				filters={[
					{
						id: 'status',
						label: 'Status',
						value: status,
						defaultValue: 'all',
						options: [
							{ value: 'all', label: 'All statuses' },
							{ value: 'open', label: 'Open' },
							{ value: 'closed', label: 'Closed' },
						],
						onChange: setStatus,
						matchesRow: (row, val) => row.status === val,
					},
					{
						id: 'kind',
						label: 'Kind',
						value: kind,
						defaultValue: 'all',
						options: [
							{ value: 'all', label: 'All kinds' },
							{ value: 'local', label: 'Local' },
							{ value: 'remote', label: 'Remote' },
						],
						onChange: setKind,
						matchesRow: (row, val) => row.kind === val,
					},
				]}
				onClearFilters={() => {
					setStatus('all');
					setKind('all');
				}}
				create={() => ({ id: 'new', name: '', status: 'open', kind: 'local', amount: 0 })}
				save={async ({ rows: next }) => ({ rows: next })}
			/>
			<ConfiguredDataTable title='Structural records' rows={[rows[0]!]} rowKey={row => row.id} columns={[{ key: 'name', label: 'Name', kind: 'text' }]} />
			<output data-testid='toolbar-view'>{view}</output>
		</div>
	);
}
