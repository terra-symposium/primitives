/**
 * docs/0-styling/1-colouring/2-components/_demos/context-menu.tsx
 * Demonstrates the context menu component through a real interactive flow.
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
 * Renders the context menu component example.
 *
 * @return The live interactive example.
 */
export default function ContextMenuDemo(): React.JSX.Element {
	const [status, setStatus] = React.useState('Sample report selected.');
	const [pinned, setPinned] = React.useState(false);
	return (
		<div className='space-y-3'>
			<UI.CtxMenu>
				<UI.CtxMenuTrigger asChild>
					<UI.Button variant='gray-outline' className='w-full justify-start' onClick={() => setStatus('Sample report selected.')}>
						Sample report (right-click)
					</UI.Button>
				</UI.CtxMenuTrigger>
				<UI.CtxMenuContent>
					<UI.CtxMenuLabel>Sample report</UI.CtxMenuLabel>
					<UI.CtxMenuItem onSelect={() => setStatus('Duplicated the sample report.')}>Duplicate</UI.CtxMenuItem>
					<UI.CtxMenuItem variant='destructive' onSelect={() => setStatus('Archived the sample report.')}>
						Archive
					</UI.CtxMenuItem>
					<UI.CtxMenuSeparator />
					<UI.CtxMenuCheckboxItem checked={pinned} onCheckedChange={setPinned}>
						Pin report
					</UI.CtxMenuCheckboxItem>
				</UI.CtxMenuContent>
			</UI.CtxMenu>
			<div className='flex flex-wrap gap-2'>
				<UI.Button size='sm' variant='gray-outline' onClick={() => setStatus('Duplicated the sample report.')}>
					Duplicate
				</UI.Button>
				<UI.Button size='sm' variant='gray-outline' onClick={() => setStatus('Archived the sample report.')}>
					Archive
				</UI.Button>
				<UI.Button size='sm' variant='gray-outline' aria-pressed={pinned} onClick={() => setPinned(val => !val)}>
					Pin report
				</UI.Button>
			</div>
			<p role='status'>
				{status} Pinned: {pinned ? 'Yes' : 'No'}.
			</p>
		</div>
	);
}

export const exampleCode =
	"import * as React from 'react';\nimport { Button, CtxMenu, CtxMenuCheckboxItem, CtxMenuContent, CtxMenuItem, CtxMenuLabel, CtxMenuSeparator, CtxMenuTrigger } from '@terra-symposium/styling/ui';\n\n/**\n * Renders the context menu component example.\n *\n * @return The live interactive example.\n */\nexport default function ContextMenuDemo(): React.JSX.Element {\n\tconst [status, setStatus] = React.useState('Sample report selected.');\n\tconst [pinned, setPinned] = React.useState(false);\n\treturn (\n\t\t<div className='space-y-3'>\n\t\t\t<CtxMenu>\n\t\t\t\t<CtxMenuTrigger asChild>\n\t\t\t\t\t<Button variant='gray-outline' className='w-full justify-start' onClick={() => setStatus('Sample report selected.')}>\n\t\t\t\t\t\tSample report (right-click)\n\t\t\t\t\t</Button>\n\t\t\t\t</CtxMenuTrigger>\n\t\t\t\t<CtxMenuContent>\n\t\t\t\t\t<CtxMenuLabel>Sample report</CtxMenuLabel>\n\t\t\t\t\t<CtxMenuItem onSelect={() => setStatus('Duplicated the sample report.')}>Duplicate</CtxMenuItem>\n\t\t\t\t\t<CtxMenuItem variant='destructive' onSelect={() => setStatus('Archived the sample report.')}>\n\t\t\t\t\t\tArchive\n\t\t\t\t\t</CtxMenuItem>\n\t\t\t\t\t<CtxMenuSeparator />\n\t\t\t\t\t<CtxMenuCheckboxItem checked={pinned} onCheckedChange={setPinned}>\n\t\t\t\t\t\tPin report\n\t\t\t\t\t</CtxMenuCheckboxItem>\n\t\t\t\t</CtxMenuContent>\n\t\t\t</CtxMenu>\n\t\t\t<div className='flex flex-wrap gap-2'>\n\t\t\t\t<Button size='sm' variant='gray-outline' onClick={() => setStatus('Duplicated the sample report.')}>\n\t\t\t\t\tDuplicate\n\t\t\t\t</Button>\n\t\t\t\t<Button size='sm' variant='gray-outline' onClick={() => setStatus('Archived the sample report.')}>\n\t\t\t\t\tArchive\n\t\t\t\t</Button>\n\t\t\t\t<Button size='sm' variant='gray-outline' aria-pressed={pinned} onClick={() => setPinned(val => !val)}>\n\t\t\t\t\tPin report\n\t\t\t\t</Button>\n\t\t\t</div>\n\t\t\t<p role='status'>\n\t\t\t\t{status} Pinned: {pinned ? 'Yes' : 'No'}.\n\t\t\t</p>\n\t\t</div>\n\t);\n}";
