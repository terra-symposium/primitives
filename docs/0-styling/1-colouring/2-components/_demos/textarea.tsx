/**
 * docs/0-styling/1-colouring/2-components/_demos/textarea.tsx
 * Demonstrates the textarea component through a real interactive flow.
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
 * Renders the textarea component example.
 *
 * @param variant - Appearance variant selected in the workbench.
 *
 * @return The live interactive example.
 */
export default function TextareaDemo({ variant }: { variant?: string }): React.JSX.Element {
	const [draft, setDraft] = React.useState('');
	const [saved, setSaved] = React.useState('');
	const id = React.useId();
	return (
		<form
			className='grid w-full max-w-md gap-3'
			onSubmit={event => {
				event.preventDefault();
				if (draft.trim()) setSaved(draft);
			}}
		>
			<UI.Label htmlFor={id}>Project note</UI.Label>
			<UI.Textarea
				id={id}
				name='note'
				rows={3}
				maxLength={120}
				required
				placeholder='Write a short note…'
				variant={variant as React.ComponentProps<typeof UI.Textarea>['variant']}
				aria-describedby={id + '-count'}
				value={draft}
				onChange={event => setDraft(event.target.value)}
			/>
			<p id={id + '-count'}>{draft.length} of 120 characters</p>
			<div className='flex flex-wrap gap-2'>
				<UI.Button type='submit' size='sm' disabled={!draft.trim()}>
					Save note
				</UI.Button>
				<UI.Button
					size='sm'
					variant='gray-outline'
					onClick={() => {
						setDraft('');
						setSaved('');
					}}
				>
					Reset
				</UI.Button>
			</div>
			<p role='status' className='whitespace-pre-wrap'>
				{saved ? 'Saved note: ' + saved : 'No note saved.'}
			</p>
		</form>
	);
}

export const exampleCode =
	"import * as React from 'react';\nimport { Button, Label, Textarea } from '@terra-symposium/styling/ui';\n\n/**\n * Renders the textarea component example.\n *\n * @param variant - Appearance variant selected in the workbench.\n *\n * @return The live interactive example.\n */\nexport default function TextareaDemo({ variant }: { variant?: string }): React.JSX.Element {\n\tconst [draft, setDraft] = React.useState('');\n\tconst [saved, setSaved] = React.useState('');\n\tconst id = React.useId();\n\treturn (\n\t\t<form\n\t\t\tclassName='grid w-full max-w-md gap-3'\n\t\t\tonSubmit={event => {\n\t\t\t\tevent.preventDefault();\n\t\t\t\tif (draft.trim()) setSaved(draft);\n\t\t\t}}\n\t\t>\n\t\t\t<Label htmlFor={id}>Project note</Label>\n\t\t\t<Textarea\n\t\t\t\tid={id}\n\t\t\t\tname='note'\n\t\t\t\trows={3}\n\t\t\t\tmaxLength={120}\n\t\t\t\trequired\n\t\t\t\tplaceholder='Write a short note…'\n\t\t\t\tvariant={variant as React.ComponentProps<typeof Textarea>['variant']}\n\t\t\t\taria-describedby={id + '-count'}\n\t\t\t\tvalue={draft}\n\t\t\t\tonChange={event => setDraft(event.target.value)}\n\t\t\t/>\n\t\t\t<p id={id + '-count'}>{draft.length} of 120 characters</p>\n\t\t\t<div className='flex flex-wrap gap-2'>\n\t\t\t\t<Button type='submit' size='sm' disabled={!draft.trim()}>\n\t\t\t\t\tSave note\n\t\t\t\t</Button>\n\t\t\t\t<Button\n\t\t\t\t\tsize='sm'\n\t\t\t\t\tvariant='gray-outline'\n\t\t\t\t\tonClick={() => {\n\t\t\t\t\t\tsetDraft('');\n\t\t\t\t\t\tsetSaved('');\n\t\t\t\t\t}}\n\t\t\t\t>\n\t\t\t\t\tReset\n\t\t\t\t</Button>\n\t\t\t</div>\n\t\t\t<p role='status' className='whitespace-pre-wrap'>\n\t\t\t\t{saved ? 'Saved note: ' + saved : 'No note saved.'}\n\t\t\t</p>\n\t\t</form>\n\t);\n}";
