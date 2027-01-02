/**
 * src/components/data-table.tsx
 * Data-driven table rendering for searchable and editable entity directories.
 * https://ui.shadcn.com/docs/components/table
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import { cn } from '../lib/cn.js';
import { getUiColorFromVariant, getUiTonalVariantFromVariant } from './ui/variants.js';
import { useDataTableReorder } from './data-table-reorder.js';
import { hasDataTableToolbarControls } from './data-table-toolbar.js';

// COMPONENTS
import * as React from 'react';
import { OverflowMenuVertical, TrashCan } from '@carbon/icons-react';
import { Button } from './ui/button.js';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './ui/card.js';
import { DataTableReorderHandle } from './data-table-reorder.js';
import { DataTableToolbar } from './data-table-toolbar.js';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from './ui/dropdown-menu.js';
import { Empty } from './ui/empty.js';
import { Fragment } from 'react';
import { MappedFormFields } from './forms.js';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table.js';

// TYPES
import type { ComponentProps, JSX, Key, ReactNode } from 'react';
import type { DataTableToolbarProps } from './data-table-toolbar.js';
import type { MappedFormField } from './forms.js';
import type { TableSize } from './ui/table.js';
import type { CardVariant } from './ui/types.js';

/*//////////////////////////////////////////////////
TYPES
//////////////////////////////////////////////////*/

// TABLE CONTRACTS
/**
 * Defines a data-driven table column backed by a row property or custom content.
 */
export type DataTableColumn<Row extends object> = {
	key: string;
	label: ReactNode;
	align?: 'left' | 'center' | 'right';
	width?: 'compact' | 'icon' | 'actions' | 'wide' | 'wide-wrapped' | 'wider-wrapped' | 'numeric' | 'select';
	rowHeader?: boolean;
	verticalAlign?: 'top' | 'middle';
	height?: 'auto';
	textSize?: 'sm';
	fontWeight?: 'semibold';
	// Explicit semantic type used for fixed-width numeric/date typography.
	valueType?: 'text' | 'number' | 'date';
	render?: (row: Row, index: number) => ReactNode;
	field?: (row: Row, index: number) => MappedFormField | undefined;
};

/**
 * A contextual action shown in a row's overflow menu.
 */
export type DataTableRowAction = {
	label: string;
	onSelect: () => void;
	destructive?: boolean;
	disabled?: boolean;
};

/**
 * Models a table cell's static content or mapped control and its presentation.
 */
export type DataTableCell = {
	key: string;
	content?: ReactNode | Date;
	field?: MappedFormField;
	align?: 'left' | 'center' | 'right';
	width?: 'compact' | 'icon' | 'actions' | 'wide' | 'wide-wrapped' | 'wider-wrapped' | 'numeric' | 'select';
	rowHeader?: boolean;
	verticalAlign?: 'top' | 'middle';
	height?: 'auto';
	textSize?: 'sm';
	fontWeight?: 'semibold';
	valueType?: 'text' | 'number' | 'date';
};

/*//////////////////////////////////////////////////
CONFIG
//////////////////////////////////////////////////*/

// ALIGNMENT AND WIDTH
const ALIGN_CLASS = { left: '', center: 'text-center', right: 'text-right' };
const WIDTH_CLASS = {
	compact: 'w-px whitespace-nowrap',
	icon: 'w-12 whitespace-nowrap',
	actions: 'w-32 whitespace-nowrap',
	wide: 'min-w-56',
	'wide-wrapped': 'min-w-56 whitespace-normal',
	'wider-wrapped': 'min-w-72 whitespace-normal',
	numeric: 'w-20 min-w-20 max-w-20 whitespace-nowrap',
	select: 'w-52 min-w-52 max-w-52 whitespace-nowrap',
};
const TEXT_COLOR_CLASS = {
	primary: 'text-primary-11',
	secondary: 'text-secondary-11',
	gray: 'text-gray-11',
	destructive: 'text-red-900 dark:text-red-300',
	success: 'text-emerald-900 dark:text-emerald-300',
	caution: 'text-amber-900 dark:text-amber-300',
} as const;

/*//////////////////////////////////////////////////
HELPERS
//////////////////////////////////////////////////*/

// CELL PRESENTATION CLASSES
// @terra-test-source styling.components.data-table.cell-classes
// hygiene-ignore single-use -- Keep cellContentClass as a named declaration so its authored TSDoc stays attached. TSDoc: Builds the presentation classes shared by data-table cells.
/**
 * Builds the presentation classes shared by data-table cells.
 *
 * @param cell Cell-level alignment, height, text-size, and weight settings.
 * @param emphasize Whether this cell should be emphasized.
 *
 * @return The combined class string, or an empty string when no setting adds a class.
 */
function cellContentClass(cell: Pick<DataTableCell, 'verticalAlign' | 'height' | 'textSize' | 'fontWeight'>, emphasize: boolean): string | undefined {
	return cn(cell.verticalAlign === 'top' && 'align-top', cell.height === 'auto' && 'h-auto', cell.textSize === 'sm' && 'text-sm', (cell.fontWeight === 'semibold' || emphasize) && 'font-semibold');
}

/**
 * Applies the same compact control layout to direct cells and mapped columns.
 *
 * @param variant - Appearance selected by the table.
 * @param className - Additional classes supplied by the field.
 *
 * @return The input or select overrides for a narrow cell.
 */
function tableControlProps(variant: 'primary' | 'primary-ghost', className?: string) {
	return { variant, size: 'sm' as const, controlClassName: cn(className, 'w-full min-w-0 max-w-full truncate px-0 py-0') };
}

/**
 * Resolves fixed-width numeric/date typography from explicit metadata or safe raw types.
 *
 * @param explicit - Optional column or cell declaration; an explicit `text` disables inference.
 * @param field - Mapped control whose native input type may identify a number or date.
 * @param val - Unformatted raw cell value used only when its runtime type is unambiguous.
 *
 * @return The effective cell value type.
 */
function dataTableValType(explicit: DataTableCell['valueType'], field: MappedFormField | undefined, val: unknown): NonNullable<DataTableCell['valueType']> {
	if (explicit !== undefined) return explicit;
	const inputType = field && 'inputType' in field && (field.type === 'input' || field.type === 'display') ? field.inputType : undefined;
	if (inputType === 'number') return 'number';
	if (inputType === 'date') return 'date';
	if (typeof val === 'number') return 'number';
	if (val instanceof Date) return 'date';
	return 'text';
}

/**
 * Copies cell presentation after the field has been resolved, so column getters
 * run in the same order for direct cells and generated cells.
 *
 * @param cell - Presentation properties from the cell or its column.
 * @param field - Resolved control, or undefined for static content.
 *
 * @return A cell with the field accessor replaced by its result.
 */
function cellWithField(cell: Omit<DataTableCell, 'field'>, field: MappedFormField | undefined): DataTableCell {
	return { ...cell, field };
}

/*//////////////////////////////////////////////////
COMPONENTS
//////////////////////////////////////////////////*/

// TABLE ROWS
// @terra-test-source styling.components.data-table.row
/**
 * Renders one row from cell definitions using the shared table primitives.
 *
 * @param cells - Cell definitions rendered from left to right.
 * @param rowClassName - Optional classes applied to the table row.
 * @param rowProps - Optional native table-row properties excluding content and styling.
 * @param emphasizeFirstCol - Whether the first cell receives the stronger text weight.
 * @param size - Cell padding preset.
 * @param controlVariant - Variant applied to mapped field controls.
 * @param textColor - Palette token applied to ordinary cell content.
 *
 * @return A shared table row containing the defined cells.
 */
export function DataTableRow({
	cells,
	rowClassName,
	rowProps,
	emphasizeFirstColumn: emphasizeFirstCol = false,
	size = 'default',
	controlVariant = 'primary-ghost',
	textColor = 'primary',
}: {
	cells: readonly DataTableCell[];
	rowClassName?: string;
	rowProps?: Omit<ComponentProps<typeof TableRow>, 'children' | 'className' | 'key'>;
	emphasizeFirstColumn?: boolean;
	size?: TableSize;
	controlVariant?: 'primary' | 'primary-ghost';
	textColor?: keyof typeof TEXT_COLOR_CLASS;
}): JSX.Element {
	// @terra-test-source styling.components.data-table.cell
	/**
	 * Renders one cell using its alignment, width, mapped field, and emphasis settings.
	 *
	 * @param t - Cell content and presentation settings for this row.
	 * @param i - Zero-based cell position, used to emphasize the first column.
	 *
	 * @return A row header or data cell containing the mapped control or content.
	 */
	function renderCell(t: DataTableCell, i: number): JSX.Element {
		const className = cn(
			TEXT_COLOR_CLASS[textColor],
			ALIGN_CLASS[t.align ?? 'left'],
			t.width && WIDTH_CLASS[t.width],
			dataTableValType(t.valueType, t.field, t.content) !== 'text' && 'font-mono',
			cellContentClass(t, emphasizeFirstCol && i === 0),
		);
		const content = t.field ? (
			<MappedFormFields data={[t.field]} layout='stacked' labelClassName='sr-only' fieldClassName='p-0' />
		) : typeof t.content === 'string' || typeof t.content === 'number' || t.content instanceof Date ? (
			<span className='block min-w-0 truncate' title={String(t.content)}>
				{String(t.content)}
			</span>
		) : (
			t.content
		);
		return t.rowHeader ? (
			<TableHead key={t.key} scope='row' style={size === 'xs' ? { padding: 0 } : undefined} className={className}>
				{content}
			</TableHead>
		) : (
			<TableCell key={t.key} style={size === 'xs' ? { padding: 0 } : undefined} className={className}>
				{content}
			</TableCell>
		);
	}
	return (
		<TableRow {...rowProps} className={rowClassName}>
			{cells.map((cell, i) => {
				const valType = dataTableValType(cell.valueType, cell.field, cell.content);
				const field =
					cell.field && (cell.field.type === 'input' || cell.field.type === 'select')
						? { ...cell.field, ...tableControlProps(controlVariant, cn(cell.field.controlClassName, valType !== 'text' && 'font-mono')) }
						: cell.field;
				return renderCell(cellWithField({ ...cell, valueType: valType }, field), i);
			})}
		</TableRow>
	);
}

// TABLE CONTENT
// @terra-test-source styling.components.data-table.content
/**
 * Renders rows and column definitions through the shared table primitives.
 *
 * @param rows - Ordered row records rendered beneath the column headers.
 * @param cols - Column labels, optional field accessors, and cell presentation settings.
 * @param rowKey - Stable row-key property or callback; defaults to the row index.
 * @param rowClassName - Optional callback that adds styling to each data row.
 * @param rowProps - Optional callback that supplies native table-row properties.
 * @param renderRow - Optional renderer that replaces the default cell-based row.
 * @param detail - Optional content rendered in a second row beneath each record.
 * @param variant - Selects standard table behavior or the editor empty-state layout.
 * @param tableLayout - Chooses automatic or fixed table column sizing.
 * @param tableWidth - Optional minimum width preset for horizontally scrollable tables.
 * @param size - Cell padding preset for the rendered table.
 * @param controlVariant - Visual variant applied to mapped input and select fields.
 * @param emptyState - Empty-state title and optional description shown when there are no rows.
 * @param emphasizeFirstCol - Gives the first table cell stronger text weight.
 * @param pendingRowKey - Row key whose presentation should indicate pending work.
 * @param onReorder - Enables shared drag previews and reports the final row insertion position.
 * @param onDelete - Optional delete action; called only after the user activates the row's destructive control.
 * @param canDelete - Optional per-row eligibility predicate; false hides that row's delete control.
 * @param rowActions - Optional contextual actions rendered in the row overflow menu.
 * @param textColor - Palette token applied to ordinary cell content.
 *
 * @return Table content or the configured editor empty state, with overflow framing in editor mode.
 */
export function DataTableContent<Row extends object>({
	rows,
	columns: cols,
	rowKey,
	rowClassName,
	rowProps,
	renderRow,
	detail,
	variant = 'default',
	tableLayout = 'auto',
	tableWidth,
	size = 'default',
	controlVariant,
	emptyState,
	emphasizeFirstColumn: emphasizeFirstCol = false,
	pendingRowKey,
	onReorder,
	onDelete,
	canDelete,
	rowActions,
	textColor = 'primary',
}: {
	rows: readonly Row[];
	columns: readonly DataTableColumn<Row>[];
	rowKey?: string | ((row: Row, index: number) => Key);
	rowClassName?: (row: Row, index: number) => string | undefined;
	rowProps?: (row: Row, index: number) => Omit<ComponentProps<typeof TableRow>, 'children' | 'className' | 'key'>;
	renderRow?: (row: Row, index: number) => ReactNode;
	detail?: (row: Row, index: number) => ReactNode;
	variant?: 'default' | 'editor';
	tableLayout?: 'auto' | 'fixed';
	tableWidth?: 'medium' | 'wide' | 'wider';
	size?: TableSize;
	controlVariant?: 'primary' | 'primary-ghost';
	emptyState?: { title: string; description?: string };
	emphasizeFirstColumn?: boolean;
	pendingRowKey?: Key | null;
	onReorder?: (draggedKey: Key, tgtKey: Key, position: 'before' | 'after') => void;
	onDelete?: (row: Row, index: number) => void;
	canDelete?: (row: Row, index: number) => boolean;
	rowActions?: (row: Row, index: number) => readonly DataTableRowAction[];
	textColor?: keyof typeof TEXT_COLOR_CLASS;
}): JSX.Element {
	const reorder = useDataTableReorder(onReorder);
	const deleteEligibility = onDelete ? rows.map((row, i) => canDelete?.(row, i) ?? true) : [];
	const hasRowActions = !renderRow && Boolean(onReorder || rowActions || deleteEligibility.some(Boolean));

	// @terra-test-source styling.components.data-table.column-header
	/**
	 * Renders one heading cell using its label, alignment, and width configuration.
	 *
	 * @param d - Column definition whose label and layout are displayed.
	 * @param i - Zero-based heading position, used when the column key is empty.
	 *
	 * @return A table heading cell for the column.
	 */
	function renderColHeader(d: DataTableColumn<Row>, i: number): JSX.Element {
		return (
			<TableHead
				key={d.key || i}
				style={size === 'xs' ? { height: 'auto', padding: 0 } : undefined}
				className={cn(TEXT_COLOR_CLASS[textColor], ALIGN_CLASS[d.align ?? 'left'], d.width && WIDTH_CLASS[d.width])}
			>
				{d.label}
			</TableHead>
		);
	}

	// @terra-test-source styling.components.data-table.table-row
	/**
	 * Builds the cells, optional detail row, and row presentation for one record.
	 *
	 * @param t - Data record rendered by this table row.
	 * @param i - Zero-based record position passed to row callbacks and fallback keys.
	 *
	 * @return A keyed fragment containing the record row and any detail row.
	 */
	function renderTableRow(t: Row, i: number): JSX.Element {
		const id = typeof rowKey === 'function' ? rowKey(t, i) : rowKey ? t[rowKey as keyof Row] : i;
		const key = typeof id === 'string' || typeof id === 'number' ? id : i;
		const rowDetail = detail?.(t, i);
		const actions = rowActions?.(t, i) ?? [];
		// Resolve every cell before the row callback, even when renderRow supplies the markup.
		const row = {
			cells: Array.from(cols, dataTableColDefinition => {
				const rowVal = t[dataTableColDefinition.key as keyof Row];
				const field = dataTableColDefinition.field?.(t, i);
				const valType = dataTableValType(dataTableColDefinition.valueType, field, rowVal);
				const cell = cellWithField(
					{ ...dataTableColDefinition, valueType: valType },
					field && controlVariant && (field.type === 'input' || field.type === 'select')
						? { ...field, ...tableControlProps(controlVariant, cn(field.controlClassName, valType !== 'text' && 'font-mono')) }
						: field,
				);
				cell.content = field ? undefined : dataTableColDefinition.render ? dataTableColDefinition.render(t, i) : rowVal === null || rowVal === undefined ? '—' : String(rowVal);
				return cell;
			}),
			props: rowProps?.(t, i),
		};

		return (
			<Fragment key={key}>
				{renderRow ? (
					renderRow(t, i)
				) : (
					<DataTableRow
						rowProps={{ ...row.props, ...reorder.rowProps(key) }}
						size={size}
						controlVariant={controlVariant}
						textColor={textColor}
						rowClassName={cn(pendingRowKey !== undefined && pendingRowKey === key && 'opacity-60', reorder.rowClassName(key), rowClassName?.(t, i))}
						emphasizeFirstColumn={emphasizeFirstCol}
						cells={[
							...row.cells,
							...(hasRowActions
								? [
										{
											key: '__row_actions',
											align: 'right' as const,
											width: 'actions' as const,
											content: (
												<div className='flex items-center justify-end gap-1'>
													{onReorder && (
														<DataTableReorderHandle
															rowKey={key}
															label={`row ${String(key)}`}
															canMoveUp={i > 0}
															canMoveDown={i < rows.length - 1}
															onMove={direction => {
																const tgt = rows[i + direction];
																if (tgt === undefined) return;
																const tgtId = typeof rowKey === 'function' ? rowKey(tgt, i + direction) : rowKey ? tgt[rowKey as keyof Row] : i + direction;
																onReorder(key, typeof tgtId === 'string' || typeof tgtId === 'number' ? tgtId : i + direction, direction < 0 ? 'before' : 'after');
															}}
														/>
													)}
													{onDelete && deleteEligibility[i] && (
														<Button type='button' size='icon-sm' variant='destructive-ghost' aria-label={`Delete row ${String(key)}`} onClick={() => onDelete(t, i)}>
															<TrashCan aria-hidden='true' />
														</Button>
													)}
													{actions.length > 0 && (
														<DropdownMenu>
															<DropdownMenuTrigger asChild>
																<Button type='button' size='icon-sm' variant='gray-ghost' aria-label={`More actions for row ${String(key)}`}>
																	<OverflowMenuVertical aria-hidden='true' />
																</Button>
															</DropdownMenuTrigger>
															<DropdownMenuContent align='end'>
																{actions.map(action => (
																	<DropdownMenuItem
																		key={action.label}
																		disabled={action.disabled}
																		className={action.destructive ? 'text-red-700 focus:text-red-700' : undefined}
																		onSelect={action.onSelect}
																	>
																		{action.label}
																	</DropdownMenuItem>
																))}
															</DropdownMenuContent>
														</DropdownMenu>
													)}
												</div>
											),
										},
									]
								: []),
						]}
					/>
				)}
				{rowDetail != null && (
					<TableRow>
						<TableCell colSpan={cols.length + (hasRowActions ? 1 : 0)}>{rowDetail}</TableCell>
					</TableRow>
				)}
			</Fragment>
		);
	}

	const tableContent =
		variant === 'editor' && rows.length === 0 && emptyState ? (
			<Empty title={emptyState.title} description={emptyState.description} variant='padded' />
		) : (
			<Table
				size={size}
				className={cn(tableLayout === 'fixed' && 'table-fixed', tableWidth === 'medium' && 'min-w-[680px]', tableWidth === 'wide' && 'min-w-[52rem]', tableWidth === 'wider' && 'min-w-[78rem]')}
			>
				<TableHeader>
					<TableRow>
						{cols.map(renderColHeader)}
						{hasRowActions && (
							<TableHead scope='col' className={cn(TEXT_COLOR_CLASS[textColor], 'text-right')}>
								Actions
							</TableHead>
						)}
					</TableRow>
				</TableHeader>
				<TableBody>
					{rows.map(renderTableRow)}
					{variant !== 'editor' && rows.length === 0 && emptyState && (
						<TableRow>
							<TableCell colSpan={cols.length + (hasRowActions ? 1 : 0)} className='p-0'>
								<Empty title={emptyState.title} description={emptyState.description} variant='padded' />
							</TableCell>
						</TableRow>
					)}
				</TableBody>
			</Table>
		);
	return variant === 'editor' ? <div className='border-gray-6 overflow-x-auto border-t'>{tableContent}</div> : tableContent;
}

/**
 * The public data table uses the same unwrapped table renderer.
 * @docsId data-table
 * @docsUseWhen Give columns meaningful labels and a stable row key.
 * @docsDont Avoid a table with bespoke sorting and selection state; use DataTable for its shared styling and behavior.
 */
export { DataTableContent as DataTable };

// @terra-test-source styling.components.data-table.card
/**
 * Renders a data table inside the shared directory card composition.
 *
 * @param title - Directory heading.
 * @param description - Directory description.
 * @param header - Optional supplemental heading content.
 * @param action - Optional heading action.
 * @param toolbar - Custom toolbar content.
 * @param toolbarData - Optional mapped toolbar controls.
 * @param controls - Optional standardized table controls.
 * @param pagination - Pagination controls.
 * @param add - Optional creation control.
 * @param save - Optional asynchronous persistence callback.
 * @param saving - Whether persistence is pending.
 * @param footer - Supplemental footer content.
 * @param rows - Row records rendered in the table.
 * @param cols - Column definitions.
 * @param rowKey - Stable identity property or accessor.
 * @param rowClassName - Optional row class accessor.
 * @param rowProps - Optional native row properties accessor.
 * @param renderRow - Optional custom row renderer.
 * @param detail - Supplemental row details.
 * @param variant - Table layout behavior.
 * @param surfaceVariant - Shared card visual variant; toolbar actions inherit its color with tonal treatment.
 * @param tableLayout - Automatic or fixed column sizing.
 * @param tableWidth - Optional minimum width preset.
 * @param size - Cell padding preset.
 * @param controlVariant - Mapped control variant.
 * @param emptyState - Optional empty-directory message.
 * @param emphasizeFirstCol - Highlights the first cell in a row.
 * @param pendingRowKey - Stable key of a pending record.
 * @param onReorder - Controlled shared row insertion callback.
 * @param onDelete - Optional consumer-owned delete operation; the table never removes rows itself.
 * @param canDelete - Optional per-row eligibility guard for the delete control.
 * @param rowActions - Optional consumer-owned contextual row actions.
 * @param children - Custom content when rows and columns are omitted.
 *
 * @return A card containing its directory header, toolbar, table, and actions.
 */
export function DataTableCard<Row extends object = Record<string, unknown>>({
	title,
	description,
	header,
	action,
	toolbar,
	toolbarData,
	controls,
	pagination,
	add,
	save,
	saving = false,
	footer,
	rows,
	columns: cols,
	rowKey,
	rowClassName,
	rowProps,
	renderRow,
	detail,
	variant,
	tableLayout,
	tableWidth,
	size,
	controlVariant,
	emptyState,
	emphasizeFirstColumn: emphasizeFirstCol,
	pendingRowKey,
	onReorder,
	onDelete,
	canDelete,
	rowActions,
	children,
	surfaceVariant,
}: {
	title: ReactNode;
	description: ReactNode;
	header?: ReactNode;
	action?: ReactNode;
	toolbar?: ReactNode;
	toolbarData?: readonly MappedFormField[];
	controls?: DataTableToolbarProps;
	pagination?: ReactNode;
	add?: DataTableToolbarProps['add'];
	save?: () => void | Promise<void>;
	saving?: boolean;
	footer?: ReactNode;
	rows?: readonly Row[];
	columns?: readonly DataTableColumn<Row>[];
	rowKey?: string | ((row: Row, index: number) => Key);
	rowClassName?: (row: Row, index: number) => string | undefined;
	rowProps?: (row: Row, index: number) => Omit<ComponentProps<typeof TableRow>, 'children' | 'className' | 'key'>;
	renderRow?: (row: Row, index: number) => ReactNode;
	detail?: (row: Row, index: number) => ReactNode;
	variant?: 'default' | 'editor' | CardVariant;
	surfaceVariant?: CardVariant;
	tableLayout?: 'auto' | 'fixed';
	tableWidth?: 'medium' | 'wide' | 'wider';
	size?: TableSize;
	controlVariant?: 'primary' | 'primary-ghost';
	emptyState?: { title: string; description?: string };
	emphasizeFirstColumn?: boolean;
	pendingRowKey?: Key | null;
	onReorder?: (draggedKey: Key, tgtKey: Key, position: 'before' | 'after') => void;
	onDelete?: (row: Row, index: number) => void;
	canDelete?: (row: Row, index: number) => boolean;
	rowActions?: (row: Row, index: number) => readonly DataTableRowAction[];
	children?: ReactNode;
}): JSX.Element {
	const tableControls = { ...controls, add: controls?.add ?? add };
	const tableVariant = surfaceVariant ?? (variant && variant !== 'default' && variant !== 'editor' ? variant : 'gray-tonal');
	const isGhostSurface = tableVariant.endsWith('-ghost');
	return (
		<Card variant={tableVariant} size='sm' className={isGhostSurface ? 'border-0 bg-transparent shadow-none' : undefined}>
			<CardHeader topRight={action} className={isGhostSurface ? 'p-0' : undefined}>
				<CardTitle>{title}</CardTitle>
				<CardDescription>{description}</CardDescription>
			</CardHeader>
			{header && <div className={isGhostSurface ? 'p-0' : 'px-3 pb-3'}>{header}</div>}
			{(toolbar || toolbarData?.length || hasDataTableToolbarControls(tableControls)) && (
				<div className={isGhostSurface ? 'p-0' : 'px-3 pb-3'}>
					<DataTableToolbar {...tableControls} toolbarVariant={getUiTonalVariantFromVariant(tableVariant)} />
					{toolbar}
					{toolbarData && <MappedFormFields data={toolbarData} layout='inline' variant={controlVariant ?? 'primary-ghost'} size='sm' className={toolbar ? 'mt-3' : undefined} />}
				</div>
			)}
			<CardContent className='p-0'>
				<div data-slot='data-table'>
					{rows && cols ? (
						<DataTableContent
							rows={rows}
							columns={cols}
							rowKey={rowKey}
							rowClassName={rowClassName}
							rowProps={rowProps}
							renderRow={renderRow}
							detail={detail}
							variant={variant === 'editor' ? 'editor' : 'default'}
							tableLayout={tableLayout}
							tableWidth={tableWidth}
							size={size ?? 'xs'}
							controlVariant={controlVariant ?? 'primary-ghost'}
							textColor={getUiColorFromVariant(tableVariant, 'primary')}
							emptyState={emptyState}
							emphasizeFirstColumn={emphasizeFirstCol}
							pendingRowKey={pendingRowKey}
							onReorder={onReorder}
							onDelete={onDelete}
							canDelete={canDelete}
							rowActions={rowActions}
						/>
					) : (
						children
					)}
				</div>
			</CardContent>
			{Boolean(pagination || save || footer) && (
				<CardFooter className={cn('flex-wrap justify-between gap-3', isGhostSurface && 'border-0 bg-transparent p-0 rounded-none')}>
					<div className='flex items-center gap-2'>{pagination}</div>
					<div className='flex flex-wrap items-center justify-end gap-3'>
						{footer}
						{save && (
							<Button variant='primary' size='sm' loading={saving} onClick={save}>
								Save
							</Button>
						)}
					</div>
				</CardFooter>
			)}
		</Card>
	);
}
