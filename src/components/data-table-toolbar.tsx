/**
 * src/components/data-table-toolbar.tsx
 * Optional controlled controls for a data directory.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import { cn, transformChildrenToString } from '../lib/cn.js';
import { useId } from 'react';

// COMPONENTS
import * as React from 'react';
import { Add, Filter, SortAscending, View } from '@carbon/icons-react';
import { Button } from './ui/button.js';
import { Input } from './ui/input.js';
import { Label } from './ui/label.js';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover.js';
import { RadioGroup, RadioGroupItem } from './ui/radio-group.js';

// TYPES
import type { ButtonVariant } from './ui/types.js';
import type { JSX, ReactNode } from 'react';

/**
 * One option in a controlled table sort or filter.
 */
export type DataTableToolbarOption = { value: string; label: string };

/**
 * Controlled ordering options; the owning directory applies the chosen order.
 */
export type DataTableToolbarSort = {
	value: string;
	options: readonly DataTableToolbarOption[];
	onChange: (val: string) => void;
	label?: string;
};

/**
 * A single-choice filter criterion with an explicit reset value.
 */
export type DataTableToolbarFilter = {
	id: string;
	label: string;
	value: string;
	defaultValue: string;
	options: readonly DataTableToolbarOption[];
	onChange: (val: string) => void;
};

/**
 * Controlled search; the owning directory applies the query.
 */
export type DataTableToolbarSearch = {
	value: string;
	onChange: (query: string) => void;
	label?: string;
	placeholder?: string;
};

/**
 * Optional controlled presentation choices shown in one view popover.
 */
export type DataTableToolbarView = {
	value: string;
	options: readonly DataTableToolbarOption[];
	onChange: (val: string) => void;
	label?: string;
};

/**
 * Optional creation, search and right-side sort/filter/view controls.
 */
export type DataTableToolbarProps = {
	leading?: ReactNode;
	sort?: DataTableToolbarSort;
	filters?: readonly DataTableToolbarFilter[];
	onClearFilters?: () => void;
	search?: DataTableToolbarSearch;
	add?: ReactNode | ((variant: ButtonVariant) => ReactNode);
	view?: DataTableToolbarView;
	toolbarVariant?: ButtonVariant;
	className?: string;
};

const POPOVER_CLASS = 'w-72 max-w-[calc(100vw-1rem)] max-h-[var(--radix-popover-content-available-height)] overflow-auto p-3';

/**
 * Counts applied criteria against their configured defaults.
 *
 * @param filters Controlled filter criteria.
 *
 * @return Number of non-default selections.
 */
export function countDataTableFilters(filters: readonly DataTableToolbarFilter[]): number {
	return filters.reduce((count, filter) => count + Number(filter.value !== filter.defaultValue), 0);
}

/**
 * Determines whether a toolbar has any explicitly configured controls.
 *
 * @param controls Optional toolbar configuration.
 *
 * @return True when a visible control exists.
 */
export function hasDataTableToolbarControls(controls: DataTableToolbarProps): boolean {
	return Boolean(controls.leading || controls.sort || controls.filters?.length || controls.search || controls.add || controls.view);
}

/**
 * Renders one controlled criterion with native radio keyboard navigation.
 *
 * @param filter Controlled filter criterion.
 *
 * @return Labelled radio options for the criterion.
 */
function FilterCriterion({ filter }: { filter: DataTableToolbarFilter }): JSX.Element {
	const id = useId();
	return (
		<div className='grid min-w-0 gap-2'>
			<div id={id} className='font-medium'>
				{filter.label}
			</div>
			<RadioGroup aria-labelledby={id} value={filter.value} onValueChange={filter.onChange} className='grid gap-2'>
				{filter.options.map((opt, i) => {
					const optId = `${id}-${i}`;
					return (
						<div key={opt.value} className='flex min-w-0 items-center gap-2'>
							<RadioGroupItem id={optId} value={opt.value} />
							<Label htmlFor={optId} className='min-w-0 whitespace-normal'>
								{opt.label}
							</Label>
						</div>
					);
				})}
			</RadioGroup>
		</div>
	);
}

/**
 * Normalizes explicit Add buttons without replacing opaque domain-owned dialog
 * components. Transparent fragments preserve the caller's grouped controls.
 *
 * @param control Caller-supplied creation control or fragment.
 * @param variant Inherited tonal action appearance.
 *
 * @return Icon-only Terra buttons with their original accessible names and handlers.
 */
function renderAddControl(control: ReactNode, variant: ButtonVariant): ReactNode {
	if (!React.isValidElement<React.ComponentProps<typeof Button>>(control)) return control;
	if (control.type === React.Fragment) {
		return React.cloneElement(
			control,
			undefined,
			React.Children.map(control.props.children, child => renderAddControl(child, variant)),
		);
	}
	if (control.type !== Button) return control;
	const child = control.props.asChild && React.isValidElement<{ children?: ReactNode; 'aria-label'?: string; title?: string }>(control.props.children) ? control.props.children : null;
	const label =
		control.props['aria-label']?.trim() ||
		child?.props['aria-label']?.trim() ||
		transformChildrenToString(control.props.children).trim() ||
		control.props.title?.trim() ||
		child?.props.title?.trim() ||
		'Add';
	return React.cloneElement(control, {
		variant,
		size: 'icon-sm',
		'aria-label': label,
		title: control.props.title ?? label,
		children: child ? React.cloneElement(child, undefined, <Add aria-hidden='true' />) : <Add aria-hidden='true' />,
	});
}

/**
 * Presents configured Add and inline search first, with optional sort,
 * filter and view popovers grouped on the right.
 *
 * @param leading Optional existing directory view control.
 * @param sort Controlled sort choices.
 * @param filters Controlled filter criteria and their defaults.
 * @param onClearFilters Optional atomic reset for a shared controlled filter model.
 * @param search Controlled query and change callback.
 * @param add Optional domain-owned creation control.
 * @param view Optional presentation choices in one popover.
 * @param toolbarVariant Inherited tonal action appearance.
 * @param className Additional layout classes.
 *
 * @return The compact table control group, or null when no control is configured.
 */
export function DataTableToolbar({ leading, sort, filters, onClearFilters, search, add, view, toolbarVariant = 'gray-tonal', className }: DataTableToolbarProps): JSX.Element | null {
	const searchId = useId();
	const applied = countDataTableFilters(filters ?? []);
	const addControl = typeof add === 'function' ? add(toolbarVariant) : add;

	if (!hasDataTableToolbarControls({ leading, sort, filters, search, add, view })) return null;

	return (
		<div
			data-slot='data-table-toolbar'
			role='group'
			aria-label='Table controls'
			className={cn('flex min-w-0 flex-wrap items-center gap-2 max-[768px]:[&>button]:min-h-11 max-[768px]:[&>button]:min-w-11', className)}
		>
			{renderAddControl(addControl, toolbarVariant)}
			{search && (
				<div className='min-w-0 flex-1 basis-48 max-w-lg'>
					<Label htmlFor={searchId} className='sr-only'>
						{search.label ?? 'Search table'}
					</Label>
					<Input
						id={searchId}
						type='search'
						aria-label={search.label ?? 'Search table'}
						className='w-full focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:outline-solid focus-visible:[outline-style:solid] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary-9 max-[768px]:min-h-11'
						placeholder={search.placeholder ?? 'Search'}
						value={search.value}
						onChange={event => search.onChange(event.target.value)}
					/>
				</div>
			)}
			<div className='ml-auto flex min-w-0 flex-wrap items-center justify-end gap-2'>
				{leading}
				{sort && (
					<Popover>
						<PopoverTrigger asChild>
							<Button type='button' variant={toolbarVariant} size='sm' className='max-[768px]:min-h-11 max-[768px]:min-w-11' aria-label='Sort'>
								<SortAscending aria-hidden='true' /> Sort
							</Button>
						</PopoverTrigger>
						<PopoverContent align='end' aria-label={sort.label ?? 'Sort table'} className={POPOVER_CLASS}>
							<RadioGroup aria-label={sort.label ?? 'Sort'} value={sort.value} onValueChange={sort.onChange} className='grid gap-2'>
								{sort.options.map((opt, i) => {
									const optId = `${searchId}-sort-${i}`;
									return (
										<div key={opt.value} className='flex items-center gap-2'>
											<RadioGroupItem id={optId} value={opt.value} />
											<Label htmlFor={optId}>{opt.label}</Label>
											{sort.value === opt.value && <span className='text-primary-11 text-xs font-medium'>Selected</span>}
										</div>
									);
								})}
							</RadioGroup>
						</PopoverContent>
					</Popover>
				)}
				{Boolean(filters?.length) && (
					<Popover>
						<PopoverTrigger asChild>
							<Button type='button' variant={toolbarVariant} size='sm' className='max-[768px]:min-h-11 max-[768px]:min-w-11' aria-label={`Filter (${applied} applied)`}>
								<Filter aria-hidden='true' /> Filter <span aria-hidden='true'>{applied || ''}</span>
							</Button>
						</PopoverTrigger>
						<PopoverContent align='end' aria-label='Filter table' className={POPOVER_CLASS}>
							<div className='grid gap-4'>
								{filters?.map(filter => (
									<FilterCriterion key={filter.id} filter={filter} />
								))}
								<Button
									type='button'
									variant={toolbarVariant}
									size='sm'
									disabled={applied === 0}
									onClick={() => {
										if (onClearFilters) onClearFilters();
										else for (const filter of filters ?? []) if (filter.value !== filter.defaultValue) filter.onChange(filter.defaultValue);
									}}
								>
									Clear filters
								</Button>
							</div>
						</PopoverContent>
					</Popover>
				)}
				{view && (
					<Popover>
						<PopoverTrigger asChild>
							<Button
								type='button'
								variant={toolbarVariant}
								size='sm'
								className='max-[768px]:min-h-11 max-[768px]:min-w-11'
								aria-label={`View: ${view.options.find(opt => opt.value === view.value)?.label ?? view.value}`}
							>
								<View aria-hidden='true' /> View
							</Button>
						</PopoverTrigger>
						<PopoverContent align='end' aria-label={view.label ?? 'View'} className={POPOVER_CLASS}>
							<RadioGroup aria-label={view.label ?? 'View'} value={view.value} onValueChange={view.onChange} className='grid gap-2'>
								{view.options.map((opt, i) => {
									const optId = `${searchId}-view-${i}`;
									return (
										<div key={opt.value} className='flex items-center gap-2'>
											<RadioGroupItem id={optId} value={opt.value} />
											<Label htmlFor={optId}>{opt.label}</Label>
										</div>
									);
								})}
							</RadioGroup>
						</PopoverContent>
					</Popover>
				)}
			</div>
		</div>
	);
}
