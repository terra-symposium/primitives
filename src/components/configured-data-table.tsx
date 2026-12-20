/** Typed, framework independent editing on the shared DataTable renderer. */
import * as React from 'react';
import { Add, ChevronLeft, ChevronRight, OverflowMenuVertical, Redo, TrashCan, Undo } from '@carbon/icons-react';
import { cn } from '../lib/cn.js';
import { DataTableContent } from './data-table.js';
import type { DataTableColumn } from './data-table.js';
import { Button } from './ui/button.js';
import { Input } from './ui/input.js';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select.js';
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from './ui/dropdown-menu.js';
import { DataTableCard } from './data-table.js';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './ui/card.js';
const FLEX_ITEMS_CENTER_GAP_2_CLASS = 'flex items-center gap-2';

type RowKey = string | number;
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
export type TableErrors<Row extends object> = {
	table?: string;
	fields?: Partial<Record<RowKey, Partial<Record<keyof Row, string>>>>;
};
export type TableSaveAdapter<Row extends object> = (draft: { rows: readonly Row[]; removedIds: readonly RowKey[]; baseline: readonly Row[] }) => Promise<{ rows: readonly Row[] } | TableErrors<Row>>;
export type TablePagination<Row extends object> = {
	total: number;
	page: number;
	onPageChange: (page: number) => void;
	search?: (query: string) => void;
	// An adapter supplies a page. The caller keeps the complete draft if pages change.
	rows: readonly Row[];
};
export type ConfiguredDataTableProps<Row extends object> = {
	title: string;
	description?: string;
	bare?: boolean;
	emptyState?: { title: string; description?: string };
	detail?: (row: Row) => React.ReactNode;
	rows: readonly Row[];
	rowKey: (row: Row) => RowKey;
	columns: readonly TableColumn<Row>[];
	create?: () => Row;
	createDialog?: React.ReactNode;
	header?: React.ReactNode;
	rowActions?: (row: Row) => React.ReactNode;
	rowDelete?: (row: Row) => React.ReactNode;
	save?: TableSaveAdapter<Row>;
	canRemove?: (row: Row) => boolean;
	canReorder?: boolean;
	confirmRemove?: (row: Row) => boolean | Promise<boolean>;
	serverPagination?: TablePagination<Row>;
	searchText?: (row: Row) => string;
};

function RowActionsMenu({ rowKey, actions }: { rowKey: RowKey; actions: React.ReactNode }): React.JSX.Element {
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
}

export function ConfiguredDataTable<Row extends object>({
	title,
	description,
	bare,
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
	confirmRemove,
	serverPagination,
	searchText,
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
	const filtered = serverPagination
		? serverPagination.rows.filter(row => !removedIds.includes(rowKey(row))).map(row => draftById.get(rowKey(row)) ?? row)
		: draft.filter(row => (searchText?.(row) ?? Object.values(row).join(' ')).toLocaleLowerCase().includes(query.toLocaleLowerCase()));
	const currPage = serverPagination?.page ?? page;
	const total = serverPagination?.total ?? filtered.length;
	const pages = Math.max(1, Math.ceil(total / 10));
	const serverDraftRow = focusId === null ? undefined : draft.find(row => rowKey(row) === focusId && !serverPagination?.rows.some(item => rowKey(item) === focusId));
	const visible = serverPagination ? (serverDraftRow ? [serverDraftRow, ...filtered] : filtered) : filtered.slice(currPage * 10, currPage * 10 + 10);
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
			const selectedOpt = col.kind === 'select' ? col.options?.find(opt => opt.value === String(val)) : undefined;
			const editable = save && (typeof col.editable === 'function' ? col.editable(row) : col.editable);
			const err = errs.fields?.[id]?.[col.key];
			if (editable && col.kind !== 'custom')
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
									<SelectValue>{selectedOpt?.content ?? selectedOpt?.label}</SelectValue>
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
						{err && (
							<span role='alert' className='text-destructive'>
								{err}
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
				<Button
					size='sm'
					variant='gray-ghost'
					draggable
					aria-label={`Move ${rowKey(row)}`}
					onDragStart={event => event.dataTransfer.setData('text/plain', String(rowKey(row)))}
					onKeyDown={event => {
						if (!event.altKey || (event.key !== 'ArrowUp' && event.key !== 'ArrowDown')) return;
						event.preventDefault();
						const index = draft.findIndex(item => rowKey(item) === rowKey(row));
						const tgt = index + (event.key === 'ArrowUp' ? -1 : 1);
						if (tgt < 0 || tgt >= draft.length) return;
						snapshot();
						setDraft(prev => {
							const next = [...prev];
							[next[index], next[tgt]] = [next[tgt]!, next[index]!];
							return next;
						});
					}}
				>
					⋮⋮
				</Button>
			),
		});
	if (rowActions || rowDelete || canRemove)
		tableCols.push({
			key: '__actions',
			label: 'Actions',
			width: rowActions ? 'actions' : 'icon',
			render: row => {
				const actions = rowActions?.(row);
				const deletion = rowDelete?.(row);
				const canStageRemoval = Boolean(save && canRemove?.(row) !== false && canRemove);
				return (
					<div className='flex items-center justify-end gap-1'>
						{deletion}
						{canStageRemoval && (
							<Button
								variant='destructive-ghost'
								size='icon-sm'
								className='!text-red-600'
								aria-label={`Remove ${String(rowKey(row))}`}
								title='Remove row'
								onClick={async () => {
									if (confirmRemove && !(await confirmRemove(row))) return;
									snapshot();
									setDraft(prev => prev.filter(item => rowKey(item) !== rowKey(row)));
									if (baselineById.has(rowKey(row))) setRemovedIds(prev => [...prev, rowKey(row)]);
								}}
							>
								<TrashCan aria-hidden='true' />
							</Button>
						)}
						{actions && <RowActionsMenu rowKey={rowKey(row)} actions={actions} />}
					</div>
				);
			},
		});
	const doSave = async () => {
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
			setErrs({});
			setFocusId(null);
		} catch (error) {
			setErrs({ table: error instanceof Error ? error.message : 'Save failed.' });
		} finally {
			setSaving(false);
		}
	};
	if (bare)
		return (
			<div className='min-w-0'>
				<div className={FLEX_ITEMS_CENTER_GAP_2_CLASS}>
					{create && !createDialog && (
						<Button
							variant='primary-tonal'
							size='icon-sm'
							aria-label='Add'
							title='Add'
							onClick={() => {
								const row = create();
								snapshot();
								setFuture([]);
								setDraft(prev => [row, ...prev]);
								setPage(0);
								setQuery('');
								setFocusId(rowKey(row));
							}}
						>
							<Add aria-hidden='true' />
						</Button>
					)}
					{createDialog}
					<Input
						type='search'
						aria-label={`Search ${title}`}
						placeholder='Search'
						value={query}
						onChange={event => {
							setQuery(event.target.value);
							setPage(0);
							serverPagination?.search?.(event.target.value);
						}}
					/>
				</div>
				{errs.table && (
					<p role='alert' className='text-destructive'>
						{errs.table}
					</p>
				)}
				<div className='overflow-x-auto'>
					<DataTableContent size='xs' tableLayout='fixed' rows={visible} columns={tableCols} rowKey={rowKey} emptyState={resolvedEmptyState} detail={detail} />
				</div>
				<div className='flex flex-wrap items-center justify-between gap-3 py-3'>
					<div className={FLEX_ITEMS_CENTER_GAP_2_CLASS}>
						<Button
							variant='gray-ghost'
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
							variant='gray-ghost'
							size='icon-sm'
							aria-label='Next'
							title='Next'
							disabled={currPage + 1 >= pages}
							onClick={() => (serverPagination ? serverPagination.onPageChange(currPage + 1) : setPage(currPage + 1))}
						>
							<ChevronRight aria-hidden='true' />
						</Button>
					</div>
					<div className={FLEX_ITEMS_CENTER_GAP_2_CLASS}>
						{save && (
							<Button variant='primary' size='sm' disabled={!dirty || saving} loading={saving} onClick={() => void doSave()}>
								Save
							</Button>
						)}
					</div>
				</div>
			</div>
		);
	return (
		<Card variant='gray-tonal' size='sm'>
			<CardHeader>
				<CardTitle>{title}</CardTitle>
				{description && <CardDescription>{description}</CardDescription>}
				{header}
			</CardHeader>
			<CardContent>
				<div className={FLEX_ITEMS_CENTER_GAP_2_CLASS}>
					{create && !createDialog && (
						<Button
							variant='primary-tonal'
							size='icon-sm'
							aria-label='Add'
							title='Add'
							onClick={() => {
								const row = create();
								snapshot();
								setFuture([]);
								setDraft(prev => [row, ...prev]);
								setPage(0);
								setQuery('');
								setFocusId(rowKey(row));
							}}
						>
							<Add aria-hidden='true' />
						</Button>
					)}
					{createDialog}
					<Input
						type='search'
						aria-label={`Search ${title}`}
						placeholder='Search'
						value={query}
						onChange={event => {
							setQuery(event.target.value);
							setPage(0);
							serverPagination?.search?.(event.target.value);
						}}
					/>
				</div>
				{errs.table && (
					<p role='alert' className='text-destructive'>
						{errs.table}
					</p>
				)}
				<div className='overflow-x-auto'>
					<DataTableContent
						size='xs'
						tableLayout='fixed'
						rows={visible}
						columns={tableCols}
						rowKey={rowKey}
						emptyState={resolvedEmptyState}
						detail={detail}
						onReorder={
							canReorder && save
								? (dragged, tgt, position) => {
										snapshot();
										setDraft(prev => {
											const next = [...prev];
											const src = next.findIndex(row => rowKey(row) === dragged);
											if (src < 0) return prev;
											const [moved] = next.splice(src, 1);
											const dest = next.findIndex(row => rowKey(row) === tgt);
											if (dest < 0) return prev;
											next.splice(dest + (position === 'after' ? 1 : 0), 0, moved);
											return next;
										});
									}
								: undefined
						}
					/>
				</div>
			</CardContent>
			<CardFooter className='flex flex-wrap items-center justify-between gap-3'>
				<div className={FLEX_ITEMS_CENTER_GAP_2_CLASS}>
					<Button
						variant='gray-ghost'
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
						variant='gray-ghost'
						size='icon-sm'
						aria-label='Next'
						title='Next'
						disabled={currPage + 1 >= pages}
						onClick={() => (serverPagination ? serverPagination.onPageChange(currPage + 1) : setPage(currPage + 1))}
					>
						<ChevronRight aria-hidden='true' />
					</Button>
				</div>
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
						<Button variant='primary' size='sm' disabled={!dirty || saving} loading={saving} onClick={() => void doSave()}>
							Save
						</Button>
					)}
				</div>
			</CardFooter>
		</Card>
	);
}
