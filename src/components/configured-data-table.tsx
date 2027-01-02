/**
 * src/components/configured-data-table.tsx
 * Typed, framework-independent editing on the shared DataTable renderer.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import { cn } from '../lib/cn.js';
import { getUiTonalVariantFromVariant } from './ui/variants.js';

// COMPONENTS
import * as React from 'react';
import { Add, ChevronLeft, ChevronRight, OverflowMenuVertical, Redo, TrashCan, Undo } from '@carbon/icons-react';
import { DataTableContent } from './data-table.js';
import { DataTableToolbar } from './data-table-toolbar.js';
import { DataTableReorderHandle } from './data-table-reorder.js';
import { Button } from './ui/button.js';
import { Input } from './ui/input.js';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select.js';
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from './ui/dropdown-menu.js';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './ui/card.js';

// TYPES
import type { DataTableColumn } from './data-table.js';
import type { CardVariant } from './ui/types.js';
import type { DataTableToolbarProps, DataTableToolbarFilter, DataTableToolbarSort, DataTableToolbarView } from './data-table-toolbar.js';

/*//////////////////////////////////////////////////
TYPES
//////////////////////////////////////////////////*/

const FLEX_ITEMS_CENTER_GAP_2_CLASS = 'flex items-center gap-2';

/**
 * Identifies one row consistently across draft changes and pages.
 */
type RowKey = string | number;
/**
 * Defines a typed row field and its display, editing and validation rules.
 */
export type TableColumn<Row extends object, Field extends keyof Row = keyof Row> = {
	key: Field;
	label: string;
	kind: 'text' | 'number' | 'date' | 'select' | 'custom';
	align?: 'left' | 'center' | 'right';
	width?: DataTableColumn<Row>['width'];
	mono?: boolean;
	editable?: boolean | ((row: Row) => boolean);
	options?: readonly { value: string; label: string; content?: React.ReactNode }[];
	format?: (val: Row[Field], row: Row) => string;
	parse?: (raw: string, row: Row) => Row[Field];
	render?: (row: Row) => React.ReactNode;
	validate?: (val: Row[Field], row: Row) => string | undefined;
};
/**
 * Reports persistence and field-validation failures without losing the draft.
 */
export type TableErrors<Row extends object> = {
	table?: string;
	fields?: Partial<Record<RowKey, Partial<Record<keyof Row, string>>>>;
};
/**
 * Persists a keyed draft and returns authoritative saved rows or validation errors.
 */
export type TableSaveAdapter<Row extends object> = (draft: { rows: readonly Row[]; removedIds: readonly RowKey[]; baseline: readonly Row[] }) => Promise<{ rows: readonly Row[] } | TableErrors<Row>>;
/**
 * Supplies server-paginated rows and navigation callbacks to the controlled table.
 */
export type TablePagination<Row extends object> = {
	total: number;
	page: number;
	onPageChange: (page: number) => void;
	search?: (query: string) => void;
	// An adapter supplies a page. The caller keeps the complete draft if pages change.
	rows: readonly Row[];
};
/**
 * Configures the data-driven table, optional editing, and persistence boundaries.
 */
export type ConfiguredDataTableProps<Row extends object> = {
	title: string;
	description?: string;
	bare?: boolean;
	variant?: CardVariant;
	tableWidth?: 'medium' | 'wide' | 'wider';
	emptyState?: { title: string; description?: string };
	detail?: (row: Row) => React.ReactNode;
	rows: readonly Row[];
	rowKey: (row: Row) => RowKey;
	columns: readonly TableColumn<Row>[];
	create?: () => Row;
	createDialog?: DataTableToolbarProps['add'];
	header?: React.ReactNode;
	rowActions?: (row: Row) => React.ReactNode;
	rowDelete?: (row: Row) => React.ReactNode;
	save?: TableSaveAdapter<Row>;
	canRemove?: (row: Row) => boolean;
	canReorder?: boolean;
	reorderLabel?: (row: Row) => string;
	confirmRemove?: (row: Row) => boolean | Promise<boolean>;
	serverPagination?: TablePagination<Row>;
	searchText?: (row: Row) => string;
	search?: boolean;
	view?: DataTableToolbarView;
	sort?: DataTableToolbarSort & { defaultValue?: string; compareRows?: (left: Row, right: Row, val: string) => number };
	filters?: readonly (DataTableToolbarFilter & { matchesRow?: (row: Row, val: string) => boolean })[];
	onClearFilters?: () => void;
};

/*//////////////////////////////////////////////////
COMPONENTS
//////////////////////////////////////////////////*/

const RowActions = {
	/**
	 * Renders the removal control for a draft row.
	 *
	 * @param label - Accessible name including the row identity.
	 * @param onClick - Confirms and stages removal.
	 *
	 * @return A destructive icon button.
	 */
	Remove({ label, onClick }: { label: string; onClick: () => Promise<void> }): React.JSX.Element {
		return (
			<Button variant='destructive-ghost' size='icon-sm' className='!text-red-600' aria-label={label} title='Remove row' onClick={onClick}>
				<TrashCan aria-hidden='true' />
			</Button>
		);
	},
	/**
	 * Presents a row's domain actions in the shared overflow menu.
	 *
	 * @param rowKey - Stable identity used by the trigger's accessible name.
	 * @param actions - Domain actions rendered in the menu.
	 *
	 * @return A controlled row actions menu.
	 */
	Menu({ rowKey, actions }: { rowKey: RowKey; actions: React.ReactNode }): React.JSX.Element {
		const [open, setOpen] = React.useState(false);
		return (
			<DropdownMenu open={open} onOpenChange={setOpen}>
				<DropdownMenuTrigger asChild>
					<Button variant='gray-ghost' size='icon-sm' aria-label={`More actions for ${String(rowKey)}`} title='More actions'>
						<OverflowMenuVertical aria-hidden='true' />
					</Button>
				</DropdownMenuTrigger>
				<DropdownMenuContent
					align='end'
					forceMount
					onClickCapture={event => {
						if ((event.target as HTMLElement).closest('button, a, [role="button"]')) setOpen(false);
					}}
				>
					<div className='flex flex-col items-stretch gap-1 [&_button]:justify-start [&_button]:text-left'>{actions}</div>
				</DropdownMenuContent>
			</DropdownMenu>
		);
	},
};

/**
 * Renders a defined record directory and retains its keyed editable draft until Save.
 *
 * @param title - Display and accessible search title.
 * @param description - Optional card description.
 * @param variant - Surface appearance; all toolbar controls inherit its color.
 * @param bare - Renders controls and table without a wrapping card.
 * @param tableWidth - Optional minimum width preset for contained horizontal overflow.
 * @param emptyState - Optional message for an empty directory.
 * @param detail - Optional additional content for each row.
 * @param rows - Initial authoritative row records.
 * @param rowKey - Extracts the stable row identity.
 * @param cols - Column display, editing and validation definitions.
 * @param create - Creates an unsaved inline record.
 * @param createDialog - Optional alternative creation workflow.
 * @param header - Additional card header content.
 * @param rowActions - Domain-specific row actions.
 * @param rowDelete - Domain-specific row deletion control.
 * @param save - Controlled batch persistence callback.
 * @param canRemove - Determines whether an individual record can be removed.
 * @param canReorder - Enables native draggable and keyboard row ordering.
 * @param reorderLabel - Optional human-readable name for each row reorder handle.
 * @param confirmRemove - Optional user confirmation before staging removal.
 * @param serverPagination - Optional externally paginated rows and callbacks.
 * @param searchText - Optional searchable text accessor enabling search.
 * @param search - Explicitly enables or disables search; defaults to a configured accessor or server search capability.
 * @param view - Optional controlled presentation choices.
 * @param sort - Optional controlled sort choices.
 * @param filters - Optional controlled filter criteria.
 * @param onClearFilters - Optional atomic filter reset callback.
 *
 * @return The configured, editable data directory.
 */
export function ConfiguredDataTable<Row extends object>({
	title,
	description,
	bare,
	variant = 'gray-tonal',
	tableWidth,
	emptyState,
	detail,
	rows,
	rowKey,
	columns: cols,
	create,
	createDialog,
	header,
	rowActions,
	rowDelete,
	save,
	canRemove,
	canReorder,
	reorderLabel,
	confirmRemove,
	serverPagination,
	searchText,
	search,
	view,
	sort,
	filters,
	onClearFilters,
}: ConfiguredDataTableProps<Row>): React.JSX.Element {
	const [baseline, setBaseline] = React.useState<readonly Row[]>(rows);
	const [draft, setDraft] = React.useState<readonly Row[]>(rows);
	const [removedIds, setRemovedIds] = React.useState<readonly RowKey[]>([]);
	const [query, setQuery] = React.useState('');
	const [page, setPage] = React.useState(0);
	const [errs, setErrs] = React.useState<TableErrors<Row>>({});
	const [saving, setSaving] = React.useState(false);
	const [focusId, setFocusId] = React.useState<RowKey | null>(null);
	const [history, setHistory] = React.useState<{ rows: readonly Row[]; removed: readonly RowKey[] }[]>([]);
	const [future, setFuture] = React.useState<{ rows: readonly Row[]; removed: readonly RowKey[] }[]>([]);
	const inputRef = React.useRef<HTMLInputElement>(null);
	const selectRef = React.useRef<HTMLButtonElement>(null);
	React.useEffect(() => {
		if (focusId !== null) (inputRef.current ?? selectRef.current)?.focus();
	}, [focusId]);
	React.useEffect(() => {
		if (!serverPagination) return;
		setBaseline(prev => {
			const known = new Set(prev.map(rowKey));
			const unseen = serverPagination.rows.filter(row => !known.has(rowKey(row)));
			return unseen.length ? [...prev, ...unseen] : prev;
		});
		setDraft(prev => {
			const known = new Set(prev.map(rowKey));
			const unseen = serverPagination.rows.filter(row => !known.has(rowKey(row)));
			return unseen.length ? [...prev, ...unseen] : prev;
		});
	}, [serverPagination?.rows]);
	const baselineById = new Map(baseline.map(row => [rowKey(row), row]));
	const dirty =
		removedIds.length > 0 ||
		draft.length !== baseline.length ||
		draft.some((row, i) => rowKey(row) !== rowKey(baseline[i]!) || Object.keys(row).some(key => !Object.is(row[key as keyof Row], baselineById.get(rowKey(row))?.[key as keyof Row])));
	const snapshot = () => setHistory(prev => [...prev, { rows: draft, removed: removedIds }]);
	const change = (id: RowKey, key: keyof Row, val: Row[keyof Row]) => {
		snapshot();
		setDraft(prev => prev.map(row => (rowKey(row) === id ? { ...row, [key]: val } : row)));
		setFuture([]);
		setErrs(prev => ({ ...prev, fields: { ...prev.fields, [id]: { ...prev.fields?.[id], [key]: undefined } } }));
	};
	const draftById = new Map(draft.map(row => [rowKey(row), row]));
	const searched = serverPagination
		? serverPagination.rows.filter(row => !removedIds.includes(rowKey(row))).map(row => draftById.get(rowKey(row)) ?? row)
		: draft.filter(row => (searchText?.(row) ?? Object.values(row).join(' ')).toLocaleLowerCase().includes(query.toLocaleLowerCase()));
	const filtered = serverPagination
		? searched
		: searched.filter(row => (filters ?? []).every(filter => filter.value === filter.defaultValue || !filter.matchesRow || filter.matchesRow(row, filter.value)));
	const ordered = !serverPagination && sort?.compareRows ? [...filtered].sort((left, right) => sort.compareRows!(left, right, sort.value)) : filtered;
	const currPage = serverPagination?.page ?? page;
	const pages = Math.max(1, Math.ceil((serverPagination?.total ?? filtered.length) / 10));
	const serverDraftRow = focusId === null ? undefined : draft.find(row => rowKey(row) === focusId && !serverPagination?.rows.some(item => rowKey(item) === focusId));
	const visible = serverPagination ? (serverDraftRow ? [serverDraftRow, ...filtered] : filtered) : ordered.slice(currPage * 10, currPage * 10 + 10);
	const reorderEnabled = Boolean(
		save &&
		canReorder &&
		!saving &&
		!serverPagination &&
		!query &&
		!filters?.some(filter => filter.value !== filter.defaultValue) &&
		(!sort || sort.value === sort.defaultValue) &&
		visible.length === draft.length &&
		visible.every((row, i) => rowKey(row) === rowKey(draft[i]!)) &&
		currPage === 0,
	);
	/**
	 * Stages a valid stable-key insertion and discards redo history for the new edit.
	 *
	 * @param dragged - Stable identity of the moving record.
	 * @param tgt - Stable identity of the target record.
	 * @param position - Insertion edge relative to the target.
	 */
	function reorderRows(dragged: React.Key, tgt: React.Key, position: 'before' | 'after'): void {
		if (!reorderEnabled || dragged === tgt) return;
		const src = draft.findIndex(row => rowKey(row) === dragged);
		const dest = draft.findIndex(row => rowKey(row) === tgt);
		if (src < 0 || dest < 0) return;
		const insertion = dest + (position === 'after' ? 1 : 0) - (src < dest ? 1 : 0);
		if (insertion === src) return;
		const next = [...draft];
		const [moved] = next.splice(src, 1);
		next.splice(insertion, 0, moved!);
		snapshot();
		setFuture([]);
		setDraft(next);
	}
	const resolvedEmptyState = query.trim()
		? { title: 'No matching results', description: 'Try a different search.' }
		: (emptyState ?? { title: 'No records yet', description: 'Records will appear here when available.' });
	const tableCols: DataTableColumn<Row>[] = cols.map(col => ({
		key: String(col.key),
		label: col.label,
		align: col.align ?? (col.kind === 'number' ? 'right' : 'left'),
		width: col.width ?? (col.kind === 'number' ? 'numeric' : col.kind === 'select' ? 'select' : undefined),
		render: row => {
			const id = rowKey(row);
			const val = row[col.key];
			const editor = {
				selected: col.kind === 'select' ? col.options?.find(opt => opt.value === String(val)) : undefined,
				editable: save && (typeof col.editable === 'function' ? col.editable(row) : col.editable),
				err: errs.fields?.[id]?.[col.key],
			};
			if (editor.editable && col.kind !== 'custom')
				return (
					<div className='min-w-0 max-w-full'>
						{col.kind === 'select' ? (
							<Select value={String(val ?? col.options?.[0]?.value ?? '')} onValueChange={raw => change(id, col.key, col.parse ? col.parse(raw, row) : (raw as Row[keyof Row]))} size='sm'>
								<SelectTrigger
									ref={focusId === id && col.key === cols.find(item => item.editable && item.kind !== 'custom')?.key ? selectRef : undefined}
									variant='ghost'
									width='full'
									className='min-w-0 truncate'
									aria-label={col.label}
									title={String(col.options?.find(opt => opt.value === val)?.label ?? val ?? '')}
								>
									<SelectValue>{editor.selected?.content ?? editor.selected?.label}</SelectValue>
								</SelectTrigger>
								<SelectContent>
									{col.options?.map(opt => (
										<SelectItem key={opt.value} value={opt.value}>
											{opt.content ?? opt.label}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						) : (
							<Input
								variant='primary-ghost'
								size='sm'
								className='truncate'
								ref={focusId === id && col.key === cols.find(item => item.editable && item.kind !== 'custom')?.key ? inputRef : undefined}
								aria-label={col.label}
								type={col.kind === 'number' ? 'number' : col.kind === 'date' ? 'date' : 'text'}
								value={val == null ? '' : String(val)}
								onChange={event =>
									change(
										id,
										col.key,
										(col.parse ? col.parse(event.target.value, row) : col.kind === 'number' ? (event.target.value === '' ? null : Number(event.target.value)) : event.target.value) as Row[keyof Row],
									)
								}
							/>
						)}
						{editor.err && (
							<span role='alert' className='text-destructive'>
								{editor.err}
							</span>
						)}
					</div>
				);
			if (col.render) return col.render(row);
			const label =
				col.format?.(val, row) ??
				(val == null
					? '—'
					: col.kind === 'date'
						? new Date(String(val)).toLocaleDateString()
						: col.kind === 'number'
							? new Intl.NumberFormat().format(Number(val))
							: col.kind === 'select'
								? (col.options?.find(opt => opt.value === val)?.label ?? String(val))
								: String(val));
			return (
				<span className={cn('block min-w-0 truncate text-primary-11', (col.mono || col.kind === 'date' || col.kind === 'number') && 'font-mono')} title={label}>
					{label}
				</span>
			);
		},
	}));
	if (save && canReorder)
		tableCols.unshift({
			key: '__reorder',
			label: 'Order',
			width: 'icon',
			render: row => (
				<DataTableReorderHandle
					rowKey={rowKey(row)}
					label={reorderLabel?.(row)}
					disabled={!reorderEnabled}
					canMoveUp={reorderEnabled && rowKey(row) !== rowKey(draft[0]!)}
					canMoveDown={reorderEnabled && rowKey(row) !== rowKey(draft[draft.length - 1]!)}
					onMove={direction => {
						const tgt = draft[draft.findIndex(item => rowKey(item) === rowKey(row)) + direction];
						if (tgt) reorderRows(rowKey(row), rowKey(tgt), direction === -1 ? 'before' : 'after');
					}}
				/>
			),
		});
	if (rowActions || rowDelete || canRemove)
		tableCols.push({
			key: '__actions',
			label: 'Actions',
			width: rowActions ? 'actions' : 'icon',
			render: row => {
				const actions = rowActions?.(row);
				return (
					<div className='flex items-center justify-end gap-1'>
						{rowDelete?.(row)}
						{save && canRemove && canRemove(row) !== false && (
							<RowActions.Remove
								label={`Remove ${String(rowKey(row))}`}
								onClick={async () => {
									if (confirmRemove && !(await confirmRemove(row))) return;
									snapshot();
									setDraft(prev => prev.filter(item => rowKey(item) !== rowKey(row)));
									if (baselineById.has(rowKey(row))) setRemovedIds(prev => [...prev, rowKey(row)]);
								}}
							/>
						)}
						{actions && <RowActions.Menu rowKey={rowKey(row)} actions={actions} />}
					</div>
				);
			},
		});
	const draftActions = {
		add: () => {
			if (!create) return;

			const row = create();
			snapshot();
			setFuture([]);
			setDraft(prev => [row, ...prev]);
			setPage(0);
			setQuery('');
			setFocusId(rowKey(row));
		},
		save: async () => {
			if (!save || !dirty || saving) return;
			const fields: TableErrors<Row>['fields'] = {};
			for (const row of draft)
				for (const col of cols) {
					const error = col.validate?.(row[col.key], row);
					if (error) fields[rowKey(row)] = { ...fields[rowKey(row)], [col.key]: error };
				}
			if (Object.keys(fields).length) {
				setErrs({ table: 'Correct the marked fields.', fields });
				return;
			}
			setSaving(true);
			try {
				const result = await save({ rows: draft, removedIds, baseline });
				if (!('rows' in result)) {
					setErrs(result);
					return;
				}
				setBaseline(result.rows);
				setDraft(result.rows);
				setRemovedIds([]);
				setHistory([]);
				setFuture([]);
				setErrs({});
				setFocusId(null);
			} catch (error) {
				setErrs({ table: error instanceof Error ? error.message : 'Save failed.' });
			} finally {
				setSaving(false);
			}
		},
	};
	const draftControls = (
		<div className='flex flex-wrap items-center gap-2'>
			{save && (
				<>
					<Button
						variant='gray-ghost'
						size='icon-sm'
						aria-label='Undo'
						title='Undo'
						disabled={!history.length || saving}
						onClick={() => {
							const last = history.at(-1);
							if (!last) return;
							setFuture(prev => [...prev, { rows: draft, removed: removedIds }]);
							setDraft(last.rows);
							setRemovedIds(last.removed);
							setHistory(prev => prev.slice(0, -1));
						}}
					>
						<Undo aria-hidden='true' />
					</Button>
					<Button
						variant='gray-ghost'
						size='icon-sm'
						aria-label='Redo'
						title='Redo'
						disabled={!future.length || saving}
						onClick={() => {
							const next = future.at(-1);
							if (!next) return;
							setHistory(prev => [...prev, { rows: draft, removed: removedIds }]);
							setDraft(next.rows);
							setRemovedIds(next.removed);
							setFuture(prev => prev.slice(0, -1));
						}}
					>
						<Redo aria-hidden='true' />
					</Button>
					<Button
						variant='primary-tonal'
						size='sm'
						disabled={!dirty || saving}
						onClick={() => {
							setDraft(baseline);
							setRemovedIds([]);
							setHistory([]);
							setFuture([]);
							setErrs({});
						}}
					>
						Discard
					</Button>
				</>
			)}
			{save && (
				<Button variant='primary' size='sm' disabled={!dirty || saving} loading={saving} onClick={() => void draftActions.save()}>
					Save
				</Button>
			)}
		</div>
	);
	const tableToolbar = (
		<DataTableToolbar
			toolbarVariant={getUiTonalVariantFromVariant(variant)}
			sort={
				sort && {
					...sort,
					onChange(val) {
						setPage(0);
						sort.onChange(val);
					},
				}
			}
			filters={filters?.map(filter => ({
				...filter,
				onChange(val) {
					setPage(0);
					filter.onChange(val);
				},
			}))}
			onClearFilters={
				onClearFilters &&
				(() => {
					setPage(0);
					onClearFilters();
				})
			}
			search={
				(search ?? Boolean(searchText || serverPagination?.search)) && (!serverPagination || serverPagination.search)
					? {
							value: query,
							label: `Search ${title}`,
							onChange(val) {
								setQuery(val);
								setPage(0);
								serverPagination?.search?.(val);
							},
						}
					: undefined
			}
			view={view}
			add={
				createDialog ??
				(create ? (
					<Button type='button' variant={getUiTonalVariantFromVariant(variant)} size='icon-sm' aria-label='Add' title='Add' onClick={draftActions.add}>
						<Add aria-hidden='true' />
					</Button>
				) : undefined)
			}
		/>
	);
	if (bare)
		return (
			<div className='min-w-0'>
				{tableToolbar}
				{errs.table && (
					<p role='alert' className='text-destructive'>
						{errs.table}
					</p>
				)}
				<div className='overflow-x-auto'>
					<DataTableContent
						size='xs'
						tableLayout='fixed'
						tableWidth={tableWidth}
						rows={visible}
						columns={tableCols}
						rowKey={rowKey}
						emptyState={resolvedEmptyState}
						detail={detail}
						onReorder={reorderEnabled ? reorderRows : undefined}
					/>
				</div>
				<div className='flex flex-wrap items-center justify-between gap-3 py-3'>
					<div className={FLEX_ITEMS_CENTER_GAP_2_CLASS}>
						<Button
							variant={getUiTonalVariantFromVariant(variant)}
							size='icon-sm'
							aria-label='Previous'
							title='Previous'
							disabled={currPage <= 0}
							onClick={() => (serverPagination ? serverPagination.onPageChange(currPage - 1) : setPage(currPage - 1))}
						>
							<ChevronLeft aria-hidden='true' />
						</Button>
						<span>
							{currPage + 1} / {pages}
						</span>
						<Button
							variant={getUiTonalVariantFromVariant(variant)}
							size='icon-sm'
							aria-label='Next'
							title='Next'
							disabled={currPage + 1 >= pages}
							onClick={() => (serverPagination ? serverPagination.onPageChange(currPage + 1) : setPage(currPage + 1))}
						>
							<ChevronRight aria-hidden='true' />
						</Button>
					</div>
					{draftControls}
				</div>
			</div>
		);
	return (
		<Card className='not-prose [&_:where(h1,h2,h3,h4,h5,h6,p,ul,ol,blockquote,hr,pre,img,video)]:m-0' variant={variant} size='sm'>
			<CardHeader>
				<CardTitle>{title}</CardTitle>
				{description && <CardDescription>{description}</CardDescription>}
				{header}
			</CardHeader>
			<CardContent>
				{tableToolbar}
				{errs.table && (
					<p role='alert' className='text-destructive'>
						{errs.table}
					</p>
				)}
				<div className='overflow-x-auto'>
					<DataTableContent
						size='xs'
						tableLayout='fixed'
						tableWidth={tableWidth}
						rows={visible}
						columns={tableCols}
						rowKey={rowKey}
						emptyState={resolvedEmptyState}
						detail={detail}
						onReorder={reorderEnabled ? reorderRows : undefined}
					/>
				</div>
			</CardContent>
			<CardFooter className='flex flex-wrap items-center justify-between gap-3'>
				<div className={FLEX_ITEMS_CENTER_GAP_2_CLASS}>
					<Button
						variant={getUiTonalVariantFromVariant(variant)}
						size='icon-sm'
						aria-label='Previous'
						title='Previous'
						disabled={currPage <= 0}
						onClick={() => (serverPagination ? serverPagination.onPageChange(currPage - 1) : setPage(currPage - 1))}
					>
						<ChevronLeft aria-hidden='true' />
					</Button>
					<span>
						{currPage + 1} / {pages}
					</span>
					<Button
						variant={getUiTonalVariantFromVariant(variant)}
						size='icon-sm'
						aria-label='Next'
						title='Next'
						disabled={currPage + 1 >= pages}
						onClick={() => (serverPagination ? serverPagination.onPageChange(currPage + 1) : setPage(currPage + 1))}
					>
						<ChevronRight aria-hidden='true' />
					</Button>
				</div>
				{draftControls}
			</CardFooter>
		</Card>
	);
}
