/**
 * docs/0-styling/1-colouring/2-components/_demos/combobox.tsx
 * Shows the combobox component in the shared Styling gallery.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// COMPONENTS
import * as React from 'react';

// DATA
import * as UI from '../../../../../src/components/ui/index.js';

/*//////////////////////////////////////////////////
COMPONENTS
//////////////////////////////////////////////////*/

/**
 * Renders the combobox component example.
 *
 * @param variant - Appearance variant selected in the workbench.
 *
 * @return Renders the example and returns its React element.
 */
export default function Demo({ variant }: { variant?: string }): React.JSX.Element {
	const [val, setVal] = React.useState<string | null>(null);
	const [search, setSearch] = React.useState('');
	return (
		<div className='space-y-2'>
			<UI.Combobox
				variant={(variant ?? 'primary-outline') as React.ComponentProps<typeof UI.Combobox>['variant']}
				aria-label='Country'
				opts={[
					{ value: 'au', label: 'Australia' },
					{ value: 'nz', label: 'New Zealand' },
					{ value: 'ca', label: 'Canada' },
				]}
				label={{ value: 'country', plural: 'countries' }}
				value={val ?? ''}
				onValueChange={setVal}
				search={search}
				onSearchChange={setSearch}
				placeholder='Choose a country'
				emptyMessage='No matching countries'
			/>
			<UI.Button
				size='sm'
				variant='gray-ghost'
				onClick={() => {
					setVal(null);
					setSearch('');
				}}
			>
				Clear selection
			</UI.Button>
			<p role='status'>Selected: {val ?? 'None'}</p>
		</div>
	);
}

export const exampleCode =
	"import * as React from 'react';\nimport { Button, Combobox } from '@terra-symposium/styling/ui';\n\n/**\n * Renders the combobox component example.\n *\n * @param variant - Appearance variant selected in the workbench.\n *\n * @return Renders the example and returns its React element.\n */\nexport default function Demo({ variant }: { variant?: string }): React.JSX.Element {\n\tconst [val, setVal] = React.useState<string | null>(null);\n\tconst [search, setSearch] = React.useState('');\n\treturn (\n\t\t<div className='space-y-2'>\n\t\t\t<Combobox\n\t\t\t\tvariant={(variant ?? 'primary-outline') as React.ComponentProps<typeof Combobox>['variant']}\n\t\t\t\taria-label='Country'\n\t\t\t\topts={[\n\t\t\t\t\t{ value: 'au', label: 'Australia' },\n\t\t\t\t\t{ value: 'nz', label: 'New Zealand' },\n\t\t\t\t\t{ value: 'ca', label: 'Canada' },\n\t\t\t\t]}\n\t\t\t\tlabel={{ value: 'country', plural: 'countries' }}\n\t\t\t\tvalue={val ?? ''}\n\t\t\t\tonValueChange={setVal}\n\t\t\t\tsearch={search}\n\t\t\t\tonSearchChange={setSearch}\n\t\t\t\tplaceholder='Choose a country'\n\t\t\t\temptyMessage='No matching countries'\n\t\t\t/>\n\t\t\t<Button\n\t\t\t\tsize='sm'\n\t\t\t\tvariant='gray-ghost'\n\t\t\t\tonClick={() => {\n\t\t\t\t\tsetVal(null);\n\t\t\t\t\tsetSearch('');\n\t\t\t\t}}\n\t\t\t>\n\t\t\t\tClear selection\n\t\t\t</Button>\n\t\t\t<p role='status'>Selected: {val ?? 'None'}</p>\n\t\t</div>\n\t);\n}";
