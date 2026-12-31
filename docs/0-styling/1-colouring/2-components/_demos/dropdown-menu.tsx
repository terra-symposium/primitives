/**
 * docs/0-styling/1-colouring/2-components/_demos/dropdown-menu.tsx
 * Demonstrates the dropdown menu component through a real interactive flow.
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
 * Renders the dropdown menu component example.
 *
 * @param variant - Appearance variant selected in the workbench.
 *
 * @return The live interactive example.
 */
export default function DropdownMenuDemo({ variant }: { variant?: string }): React.JSX.Element {
	const [status, setStatus] = React.useState('No action selected.');
	const [pinned, setPinned] = React.useState(false);
	const [sort, setSort] = React.useState('name');
	return (
		<div className='space-y-3'>
			<UI.DropdownMenu>
				<UI.DropdownMenuTrigger asChild>
					<UI.Button size='sm'>Report actions</UI.Button>
				</UI.DropdownMenuTrigger>
				<UI.DropdownMenuContent align='start'>
					<UI.DropdownMenuLabel>Report</UI.DropdownMenuLabel>
					<UI.DropdownMenuItem onSelect={() => setStatus('Duplicated the sample report.')}>Duplicate</UI.DropdownMenuItem>
					<UI.DropdownMenuItem disabled>Share (unavailable)</UI.DropdownMenuItem>
					<UI.DropdownMenuItem variant={(variant || 'destructive') as React.ComponentProps<typeof UI.DropdownMenuItem>['variant']} onSelect={() => setStatus('Removed the sample report.')}>
						Remove sample
					</UI.DropdownMenuItem>
					<UI.DropdownMenuSeparator />
					<UI.DropdownMenuCheckboxItem checked={pinned} onCheckedChange={setPinned}>
						Pin report
					</UI.DropdownMenuCheckboxItem>
					<UI.DropdownMenuLabel>Sort by</UI.DropdownMenuLabel>
					<UI.DropdownMenuRadioGroup value={sort} onValueChange={setSort}>
						<UI.DropdownMenuRadioItem value='name'>Name</UI.DropdownMenuRadioItem>
						<UI.DropdownMenuRadioItem value='date'>Date</UI.DropdownMenuRadioItem>
					</UI.DropdownMenuRadioGroup>
				</UI.DropdownMenuContent>
			</UI.DropdownMenu>
			<p role='status'>
				{status} Pinned: {pinned ? 'Yes' : 'No'}. Sort: {sort}.
			</p>
		</div>
	);
}

export const exampleCode =
	"import * as React from 'react';\nimport { Button, DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@terra-symposium/styling/ui';\n\n/**\n * Renders the dropdown menu component example.\n *\n * @param variant - Appearance variant selected in the workbench.\n *\n * @return The live interactive example.\n */\nexport default function DropdownMenuDemo({ variant }: { variant?: string }): React.JSX.Element {\n\tconst [status, setStatus] = React.useState('No action selected.');\n\tconst [pinned, setPinned] = React.useState(false);\n\tconst [sort, setSort] = React.useState('name');\n\treturn (\n\t\t<div className='space-y-3'>\n\t\t\t<DropdownMenu>\n\t\t\t\t<DropdownMenuTrigger asChild>\n\t\t\t\t\t<Button size='sm'>Report actions</Button>\n\t\t\t\t</DropdownMenuTrigger>\n\t\t\t\t<DropdownMenuContent align='start'>\n\t\t\t\t\t<DropdownMenuLabel>Report</DropdownMenuLabel>\n\t\t\t\t\t<DropdownMenuItem onSelect={() => setStatus('Duplicated the sample report.')}>Duplicate</DropdownMenuItem>\n\t\t\t\t\t<DropdownMenuItem disabled>Share (unavailable)</DropdownMenuItem>\n\t\t\t\t\t<DropdownMenuItem variant={(variant || 'destructive') as React.ComponentProps<typeof DropdownMenuItem>['variant']} onSelect={() => setStatus('Removed the sample report.')}>\n\t\t\t\t\t\tRemove sample\n\t\t\t\t\t</DropdownMenuItem>\n\t\t\t\t\t<DropdownMenuSeparator />\n\t\t\t\t\t<DropdownMenuCheckboxItem checked={pinned} onCheckedChange={setPinned}>\n\t\t\t\t\t\tPin report\n\t\t\t\t\t</DropdownMenuCheckboxItem>\n\t\t\t\t\t<DropdownMenuLabel>Sort by</DropdownMenuLabel>\n\t\t\t\t\t<DropdownMenuRadioGroup value={sort} onValueChange={setSort}>\n\t\t\t\t\t\t<DropdownMenuRadioItem value='name'>Name</DropdownMenuRadioItem>\n\t\t\t\t\t\t<DropdownMenuRadioItem value='date'>Date</DropdownMenuRadioItem>\n\t\t\t\t\t</DropdownMenuRadioGroup>\n\t\t\t\t</DropdownMenuContent>\n\t\t\t</DropdownMenu>\n\t\t\t<p role='status'>\n\t\t\t\t{status} Pinned: {pinned ? 'Yes' : 'No'}. Sort: {sort}.\n\t\t\t</p>\n\t\t</div>\n\t);\n}";
