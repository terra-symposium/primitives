/**
 * src/components/data-table-reorder.tsx
 * Shared draggable row behavior for native and configured DataTables.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import { cn } from '../lib/cn.js';
import { useState } from 'react';

// COMPONENTS
import * as React from 'react';
import { ArrowDown, ArrowUp, Draggable } from '@carbon/icons-react';
import { Button } from './ui/button.js';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover.js';

// TYPES
import type { HTMLAttributes, JSX, Key } from 'react';

/*//////////////////////////////////////////////////
TYPES
//////////////////////////////////////////////////*/

/**
 * Reports a stable-key insertion relative to another row.
 */
export type DataTableReorder = (draggedKey: Key, tgtKey: Key, position: 'before' | 'after') => void;

/*//////////////////////////////////////////////////
HOOKS
//////////////////////////////////////////////////*/

/**
 * Provides the shared drag lifecycle and preview classes for table rows.
 * Pass a callback only while the complete reorderable list is available.
 *
 * @param onReorder - Controlled insertion callback, omitted to disable dragging.
 *
 * @return Row event props and insertion-preview classes, indexed by stable row key.
 */
export function useDataTableReorder(onReorder?: DataTableReorder) {
	const [activeKey, setActiveKey] = useState<Key | null>(null);
	const [dropTgt, setDropTgt] = useState<{ key: Key; position: 'before' | 'after' } | null>(null);

	/**
	 * Clears temporary drag state without changing the controlled row order.
	 */
	function clear(): void {
		setActiveKey(null);
		setDropTgt(null);
	}

	/**
	 * Resolves the insertion edge from native pointer coordinates.
	 *
	 * @param clientY - Pointer position.
	 * @param bounds - Target row bounds.
	 *
	 * @return The insertion edge.
	 */
	function dropPosition(clientY: number, bounds: DOMRect): 'before' | 'after' {
		return clientY < bounds.top + bounds.height / 2 ? 'before' : 'after';
	}

	return {
		rowProps: (key: Key): HTMLAttributes<HTMLTableRowElement> =>
			onReorder
				? {
						onDragStartCapture: event => {
							if (!(event.target instanceof Element) || !event.target.closest('[draggable="true"]')) return;
							setActiveKey(key);
							setDropTgt(null);
						},
						onDragOver: event => {
							if (activeKey === null) return;
							if (activeKey === key) {
								setDropTgt(null);
								return;
							}
							event.preventDefault();
							setDropTgt({ key, position: dropPosition(event.clientY, event.currentTarget.getBoundingClientRect()) });
						},
						onDrop: event => {
							if (activeKey === null || activeKey === key) return;
							event.preventDefault();
							onReorder(activeKey, key, dropPosition(event.clientY, event.currentTarget.getBoundingClientRect()));
							clear();
						},
						onDragEndCapture: clear,
					}
				: {},
		rowClassName: (key: Key): string | undefined =>
			onReorder
				? cn(
						activeKey === key && 'opacity-40',
						dropTgt?.key === key && dropTgt.position === 'before' && 'data-table-drop-before',
						dropTgt?.key === key && dropTgt.position === 'after' && 'data-table-drop-after',
					)
				: undefined,
	};
}

/*//////////////////////////////////////////////////
COMPONENTS
//////////////////////////////////////////////////*/

/**
 * Renders the shared native drag handle with equivalent click, touch and keyboard operations.
 *
 * @param rowKey - Stable row identity.
 * @param label - Optional human-readable row name for assistive technology.
 * @param disabled - Whether the current row list permits ordering.
 * @param canMoveUp - Whether a preceding row is available.
 * @param canMoveDown - Whether a following row is available.
 * @param onMove - Moves the row by one position in the controlled list.
 *
 * @return Accessible draggable button with click-triggered ordering controls.
 */
export function DataTableReorderHandle({
	rowKey,
	label,
	disabled = false,
	canMoveUp = true,
	canMoveDown = true,
	onMove,
}: {
	rowKey: Key;
	label?: string;
	disabled?: boolean;
	canMoveUp?: boolean;
	canMoveDown?: boolean;
	onMove: (direction: -1 | 1) => void;
}): JSX.Element {
	const [open, setOpen] = useState(false);
	const rowLabel = label ?? String(rowKey);
	const canMove = !disabled && (canMoveUp || canMoveDown);

	/**
	 * Performs a permitted one-position move and closes the alternative controls.
	 *
	 * @param direction - Previous or next position.
	 */
	function move(direction: -1 | 1): void {
		if (!canMove || (direction === -1 ? !canMoveUp : !canMoveDown)) return;
		setOpen(false);
		onMove(direction);
	}

	return (
		<Popover open={open && canMove} onOpenChange={setOpen}>
			<PopoverTrigger asChild>
				<Button
					type='button'
					variant='gray-ghost'
					size='icon-sm'
					disabled={!canMove}
					draggable={canMove}
					aria-label={`Move ${rowLabel}`}
					aria-keyshortcuts='Alt+ArrowUp Alt+ArrowDown'
					title={canMove ? 'Drag, click or press Alt+Up/Down to reorder' : 'Reordering unavailable for this row'}
					className='cursor-grab active:cursor-grabbing'
					onDragStart={e => {
						setOpen(false);
						e.dataTransfer.effectAllowed = 'move';
						e.dataTransfer.setData('text/plain', String(rowKey));
					}}
					onKeyDown={e => {
						if (!canMove || !e.altKey || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
						e.preventDefault();
						move(e.key === 'ArrowUp' ? -1 : 1);
					}}
				>
					<Draggable aria-hidden='true' />
				</Button>
			</PopoverTrigger>
			<PopoverContent align='start' aria-label={`Reorder ${rowLabel}`}>
				<div className='flex flex-col items-stretch'>
					<Button type='button' variant='gray-ghost' size='sm' disabled={!canMoveUp} onClick={() => move(-1)}>
						<ArrowUp aria-hidden='true' />
						Move up
					</Button>
					<Button type='button' variant='gray-ghost' size='sm' disabled={!canMoveDown} onClick={() => move(1)}>
						<ArrowDown aria-hidden='true' />
						Move down
					</Button>
				</div>
			</PopoverContent>
		</Popover>
	);
}
