/**
 * docs/0-styling/1-colouring/2-components/_demos/input.tsx
 * Demonstrates the input component through a real interactive flow.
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
 * Renders the input component example.
 *
 * @param variant - Appearance variant selected in the workbench.
 *
 * @return The live interactive example.
 */
export default function InputDemo({ variant }: { variant?: string }): React.JSX.Element {
	const [email, setEmail] = React.useState('');
	const [saved, setSaved] = React.useState('');
	const id = React.useId();
	return (
		<form
			className='grid w-full max-w-sm gap-3'
			onSubmit={event => {
				event.preventDefault();
				setSaved(email.trim());
			}}
		>
			<UI.Label htmlFor={id}>Email address</UI.Label>
			<UI.Input
				id={id}
				name='email'
				type='email'
				autoComplete='email'
				placeholder='you@example.com'
				variant={variant as React.ComponentProps<typeof UI.Input>['variant']}
				value={email}
				onChange={event => setEmail(event.target.value)}
				onClear={() => setEmail('')}
				required
			/>
			<div className='flex flex-wrap gap-2'>
				<UI.Button type='submit' size='sm'>
					Save locally
				</UI.Button>
				<UI.Button
					variant='gray-outline'
					size='sm'
					onClick={() => {
						setEmail('');
						setSaved('');
					}}
				>
					Reset
				</UI.Button>
			</div>
			<p role='status'>{saved ? 'Saved: ' + saved : 'No address saved.'}</p>
		</form>
	);
}

export const exampleCode =
	"import * as React from 'react';\nimport { Button, Input, Label } from '@terra-symposium/styling/ui';\n\n/**\n * Renders the input component example.\n *\n * @param variant - Appearance variant selected in the workbench.\n *\n * @return The live interactive example.\n */\nexport default function InputDemo({ variant }: { variant?: string }): React.JSX.Element {\n\tconst [email, setEmail] = React.useState('');\n\tconst [saved, setSaved] = React.useState('');\n\tconst id = React.useId();\n\treturn (\n\t\t<form\n\t\t\tclassName='grid w-full max-w-sm gap-3'\n\t\t\tonSubmit={event => {\n\t\t\t\tevent.preventDefault();\n\t\t\t\tsetSaved(email.trim());\n\t\t\t}}\n\t\t>\n\t\t\t<Label htmlFor={id}>Email address</Label>\n\t\t\t<Input\n\t\t\t\tid={id}\n\t\t\t\tname='email'\n\t\t\t\ttype='email'\n\t\t\t\tautoComplete='email'\n\t\t\t\tplaceholder='you@example.com'\n\t\t\t\tvariant={variant as React.ComponentProps<typeof Input>['variant']}\n\t\t\t\tvalue={email}\n\t\t\t\tonChange={event => setEmail(event.target.value)}\n\t\t\t\tonClear={() => setEmail('')}\n\t\t\t\trequired\n\t\t\t/>\n\t\t\t<div className='flex flex-wrap gap-2'>\n\t\t\t\t<Button type='submit' size='sm'>\n\t\t\t\t\tSave locally\n\t\t\t\t</Button>\n\t\t\t\t<Button\n\t\t\t\t\tvariant='gray-outline'\n\t\t\t\t\tsize='sm'\n\t\t\t\t\tonClick={() => {\n\t\t\t\t\t\tsetEmail('');\n\t\t\t\t\t\tsetSaved('');\n\t\t\t\t\t}}\n\t\t\t\t>\n\t\t\t\t\tReset\n\t\t\t\t</Button>\n\t\t\t</div>\n\t\t\t<p role='status'>{saved ? 'Saved: ' + saved : 'No address saved.'}</p>\n\t\t</form>\n\t);\n}";
