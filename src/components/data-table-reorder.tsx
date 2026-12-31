/**
 * src/components/data-table-reorder.tsx
 * Shared draggable row behavior for native and configured DataTables.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import { useState } from 'react';
import { cn } from '../lib/cn.js';

// COMPONENTS
import { Draggable } from '@carbon/icons-react';
import { Button } from './ui/button.js';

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
 * Renders the shared native drag handle with an equivalent keyboard operation.
 *
 * @param rowKey - Stable row identity.
 * @param label - Optional human-readable row name for assistive technology.
 * @param disabled - Whether the current row list permits ordering.
 * @param onMove - Moves the row by one position in the controlled list.
 *
 * @return Accessible draggable button.
 */
export function DataTableReorderHandle({ rowKey, label, disabled = false, onMove }: { rowKey: Key; label?: string; disabled?: boolean; onMove: (direction: -1 | 1) => void }): JSX.Element {
	return (
		<Button
			type='button'
			variant='gray-ghost'
			size='icon-sm'
			disabled={disabled}
			draggable={!disabled}
			aria-label={`Move ${label ?? String(rowKey)}`}
			aria-keyshortcuts='Alt+ArrowUp Alt+ArrowDown'
			title={disabled ? 'Show the complete list to reorder rows' : 'Drag to reorder, or press Alt+Up/Down'}
			className='cursor-grab active:cursor-grabbing'
			onDragStart={e => {
				e.dataTransfer.effectAllowed = 'move';
				e.dataTransfer.setData('text/plain', String(rowKey));
			}}
			onKeyDown={e => {
				if (disabled || !e.altKey || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
				e.preventDefault();
				onMove(e.key === 'ArrowUp' ? -1 : 1);
			}}
		>
			<Draggable aria-hidden='true' />
		</Button>
	);
}
