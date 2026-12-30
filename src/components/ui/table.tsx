/**
 * src/components/ui/table.tsx
 * https://ui.shadcn.com/docs/components/table
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import { cn } from '../../lib/cn.js';

// COMPONENTS
import * as React from 'react';

/*//////////////////////////////////////////////////
TYPES
//////////////////////////////////////////////////*/

/**
 * Supported density treatments for the shared table.
 */
export type TableSize = 'default' | 'xs';

/*//////////////////////////////////////////////////
COMPONENTS
//////////////////////////////////////////////////*/

// @terra-test-source styling.components.ui.table.root
// hygiene-ignore single-use -- Keep renderTable as a named declaration so its authored TSDoc stays attached. TSDoc: Renders the scrollable table wrapper and its native table element.
/**
 * Renders the scrollable table wrapper and its native table element.
 *
 * @param tableProps - Native table attributes and child content.
 * @param ref - Ref forwarded to the table element.
 *
 * @return A horizontally scrollable wrapper around the styled table.
 */
function renderTable(tableProps: React.HTMLAttributes<HTMLTableElement> & { size?: 'default' | 'xs' }, ref: React.ForwardedRef<HTMLTableElement>): React.JSX.Element {
	const { className, size = 'default', ...props } = tableProps;
	return (
		<div className='relative w-full overflow-auto'>
			<table
				ref={ref}
				style={{ borderCollapse: size === 'xs' ? 'separate' : 'collapse', borderSpacing: size === 'xs' ? '0.75rem 0' : '0' }}
				className={cn(
					'w-full caption-bottom rounded border-primary-6 text-sm',
					size === 'xs' && "[&_th]:h-auto [&_th]:!p-0 [&_td]:!p-0 [&_td]:!py-0 [&_td]:!px-0 [&_td]:print:!p-0 [&_td]:has([data-slot='input']):!p-0 [&_td]:has(select):!p-0",
					className,
				)}
				{...props}
			/>
		</div>
	);
}

/**
 * Table container primitive.
 *
 */
const Table = React.forwardRef<HTMLTableElement, React.HTMLAttributes<HTMLTableElement> & { size?: 'default' | 'xs' }>(renderTable);

/**
 * Renders the table header section and its row separators.
 */
const TableHeader = React.forwardRef<HTMLTableSectionElement, React.HTMLAttributes<HTMLTableSectionElement>>(
	// @terra-test-source styling.components.ui.table.header
	/**
	 * Renders the table header section and its row separators.
	 *
	 * @param headerProps - Native table-section attributes and children.
	 * @param ref - Ref forwarded to the table header element.
	 *
	 * @return A styled table header section.
	 */
	function renderTableHeader(headerProps: React.HTMLAttributes<HTMLTableSectionElement>, ref: React.ForwardedRef<HTMLTableSectionElement>): React.JSX.Element {
		const { className, ...props } = headerProps;
		return <thead ref={ref} className={cn('[&_tr]:border-b', className)} {...props} />;
	},
);

/**
 * Renders table body rows and removes the final row border.
 */
const TableBody = React.forwardRef<HTMLTableSectionElement, React.HTMLAttributes<HTMLTableSectionElement>>(
	// @terra-test-source styling.components.ui.table.body
	/**
	 * Renders table body rows and removes the final row border.
	 *
	 * @param bodyProps - Native table-section attributes and children.
	 * @param ref - Ref forwarded to the table body element.
	 *
	 * @return A styled table body section.
	 */
	function renderTableBody(bodyProps: React.HTMLAttributes<HTMLTableSectionElement>, ref: React.ForwardedRef<HTMLTableSectionElement>): React.JSX.Element {
		const { className, ...props } = bodyProps;
		return <tbody ref={ref} className={cn('[&_tr:last-child]:border-0', className)} {...props} />;
	},
);

/**
 * Renders the table footer with shared border and background styles.
 */
const TableFooter = Object.assign(
	React.forwardRef<HTMLTableSectionElement, React.HTMLAttributes<HTMLTableSectionElement>>(
		// @terra-test-source styling.components.ui.table.footer
		/**
		 * Renders the table footer with shared border and background styles.
		 *
		 * @param footerProps - Native table-section attributes and children.
		 * @param ref - Ref forwarded to the table footer element.
		 *
		 * @return A styled table footer section.
		 */
		function renderTableFooter(footerProps: React.HTMLAttributes<HTMLTableSectionElement>, ref: React.ForwardedRef<HTMLTableSectionElement>): React.JSX.Element {
			const { className, ...props } = footerProps;
			return <tfoot ref={ref} className={cn('border-t bg-gray-100/50 font-medium dark:bg-gray-800/50 [&>tr]:last:border-b-0', className)} {...props} />;
		},
	),
	{ displayName: 'TableFooter' },
);

/**
 * Renders a table row with shared border and hover treatment.
 */
const TableRow = React.forwardRef<HTMLTableRowElement, React.HTMLAttributes<HTMLTableRowElement>>(
	// @terra-test-source styling.components.ui.table.row
	/**
	 * Renders a table row with shared border and hover treatment.
	 *
	 * @param rowProps - Native table-row attributes and children.
	 * @param ref - Ref forwarded to the table row element.
	 *
	 * @return A styled table row.
	 */
	function renderTableRow(rowProps: React.HTMLAttributes<HTMLTableRowElement>, ref: React.ForwardedRef<HTMLTableRowElement>): React.JSX.Element {
		const { className, ...props } = rowProps;
		return <tr ref={ref} className={cn('border-b border-primary-6 transition-colors hover:bg-primary-2 data-[state=selected]:bg-primary-2', className)} {...props} />;
	},
);

/**
 * Renders a table header cell with shared alignment and spacing.
 */
const TableHead = React.forwardRef<HTMLTableCellElement, React.ThHTMLAttributes<HTMLTableCellElement>>(
	// @terra-test-source styling.components.ui.table.head-cell
	/**
	 * Renders a table header cell with shared alignment and spacing.
	 *
	 * @param headProps - Native table-cell header attributes and children.
	 * @param ref - Ref forwarded to the header cell element.
	 *
	 * @return A styled table header cell.
	 */
	function renderTableHead(headProps: React.ThHTMLAttributes<HTMLTableCellElement>, ref: React.ForwardedRef<HTMLTableCellElement>): React.JSX.Element {
		const { className, ...props } = headProps;
		return <th ref={ref} className={cn('h-12 px-4 text-left align-middle font-medium text-primary-11 [&:has([role=checkbox])]:pr-0', className)} {...props} />;
	},
);

/**
 * Renders a table data cell with shared spacing and print styles.
 */
const TableCell = React.forwardRef<HTMLTableCellElement, React.TdHTMLAttributes<HTMLTableCellElement>>(
	// @terra-test-source styling.components.ui.table.cell
	/**
	 * Renders a table data cell with shared spacing and print styles.
	 *
	 * @param cellProps - Native table-cell attributes and children.
	 * @param ref - Ref forwarded to the data cell element.
	 *
	 * @return A styled table data cell.
	 */
	function renderTableCell(cellProps: React.TdHTMLAttributes<HTMLTableCellElement>, ref: React.ForwardedRef<HTMLTableCellElement>): React.JSX.Element {
		const { className, ...props } = cellProps;
		return <td ref={ref} className={cn('p-4 align-middle print:p-2 [&:has([role=checkbox])]:pr-0', className)} {...props} />;
	},
);

/**
 * Renders a table caption with shared muted typography.
 */
const TableCaption = Object.assign(
	React.forwardRef<HTMLTableCaptionElement, React.HTMLAttributes<HTMLTableCaptionElement>>(
		// @terra-test-source styling.components.ui.table.caption
		/**
		 * Renders a table caption with shared muted typography.
		 *
		 * @param captionProps - Native caption attributes and text.
		 * @param ref - Ref forwarded to the caption element.
		 *
		 * @return A styled table caption.
		 */
		function renderTableCaption(captionProps: React.HTMLAttributes<HTMLTableCaptionElement>, ref: React.ForwardedRef<HTMLTableCaptionElement>): React.JSX.Element {
			const { className, ...props } = captionProps;
			return <caption ref={ref} className={cn('mt-4 text-sm text-gray-500 dark:text-gray-400', className)} {...props} />;
		},
	),
	{ displayName: 'TableCaption' },
);
Table.displayName = 'Table';
TableHeader.displayName = 'TableHeader';
TableBody.displayName = 'TableBody';
TableRow.displayName = 'TableRow';
TableHead.displayName = 'TableHead';
TableCell.displayName = 'TableCell';
/**
 * @docsId table
 * @docsUseWhen Use header cells for column names and keep row content readable at narrow widths.
 * @docsDont Avoid CSS grid used to align tabular data; use Table for its shared styling and behavior.
 */
export { Table, TableHeader, TableBody, TableHead, TableRow, TableCell, TableFooter, TableCaption };
