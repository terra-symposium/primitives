/**
 * docs/0-styling/3-components/_data-list-demo.tsx
 * Demonstrates the native semantic list and metric-grid data compositions.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// COMPONENTS
import * as React from 'react';
import { Badge, Button, EmptyState, MappedList, MetricGrid } from '../../../src/ui/index.js';

/*//////////////////////////////////////////////////
COMPONENTS
//////////////////////////////////////////////////*/

/**
 * Renders a shared local data set as a metric grid and stable-key list.
 *
 * @return The interactive task summary and semantic list.
 */
export function DataListDemo(): React.JSX.Element {
	const [items, setItems] = React.useState([
		{ id: 'a', label: 'Review brief', done: false },
		{ id: 'b', label: 'Confirm scope', done: true },
		{ id: 'c', label: 'Send update', done: false },
	]);
	return (
		<section className='not-prose space-y-4' aria-label='Local task summary'>
			<MetricGrid
				data={[
					{ label: 'Tasks', value: items.length },
					{ label: 'Done', value: items.filter(i => i.done).length },
					{ label: 'Open', value: <Badge variant='primary-tonal'>{items.filter(i => !i.done).length}</Badge> },
				]}
			/>
			{items.length === 0 ? (
				<EmptyState title='No tasks remaining' description='Reset to try the example again.' />
			) : (
				<MappedList
					data={items}
					getKey={i => i.id}
					ordered
					renderItem={i => (
						<div className='flex flex-wrap items-center justify-between gap-2'>
							<span>{i.label}</span>
							<Button size='sm' variant='gray-ghost' onClick={() => setItems(prev => prev.map(item => (item.id === i.id ? { ...item, done: !item.done } : item)))}>
								{i.done ? 'Reopen' : 'Complete'}
							</Button>
						</div>
					)}
					className='space-y-2 pl-5'
				/>
			)}
			<div className='flex flex-wrap gap-2'>
				<Button variant='gray-outline' onClick={() => setItems([])}>
					Clear all
				</Button>
				<Button
					variant='primary-outline'
					onClick={() =>
						setItems([
							{ id: 'a', label: 'Review brief', done: false },
							{ id: 'b', label: 'Confirm scope', done: true },
							{ id: 'c', label: 'Send update', done: false },
						])
					}
				>
					Reset tasks
				</Button>
			</div>
		</section>
	);
}
