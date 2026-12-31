/**
 * docs/0-styling/1-colouring/2-components/_demos/password-input.tsx
 * Demonstrates the native component in an interactive local example.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// COMPONENTS
import * as React from 'react';
import { PasswordInput, Field, FieldLabel, FieldDescription, Button } from '../../../../../src/components/ui/index.js';

/*//////////////////////////////////////////////////
COMPONENTS
//////////////////////////////////////////////////*/

/**
 * Demonstrates password visibility, length feedback and clearing.
 *
 * @return The interactive example as a React element.
 */
export default function PasswordInputDemo(): React.JSX.Element {
	const id = React.useId();
	const [password, setPassword] = React.useState('');

	return (
		<div className='grid w-full max-w-sm gap-3'>
			<Field>
				<FieldLabel htmlFor={id}>Sample password</FieldLabel>
				<PasswordInput
					id={id}
					autoComplete='off'
					value={password}
					onChange={function changePassword(event: React.ChangeEvent<HTMLInputElement>): void {
						setPassword(event.currentTarget.value);
					}}
					placeholder='Enter fictional text'
					aria-describedby={id + '-help'}
				/>
				<FieldDescription id={id + '-help'}>Use at least eight characters for this example.</FieldDescription>
			</Field>
			<p role='status'>{password.length >= 8 ? 'Example length met.' : 'Enter at least eight characters.'}</p>
			<Button
				type='button'
				size='sm'
				variant='gray-outline'
				onClick={function clearPassword(): void {
					setPassword('');
				}}
			>
				Clear sample
			</Button>
		</div>
	);
}

export const exampleCode =
	"import * as React from 'react';\nimport { PasswordInput, Field, FieldLabel, FieldDescription, Button } from '@terra-symposium/styling/ui';\n\n\n/**\n * Demonstrates password visibility, length feedback and clearing.\n *\n * @return The interactive example as a React element.\n */\nexport default function PasswordInputDemo(): React.JSX.Element {\n\tconst id = React.useId();\n\tconst [password, setPassword] = React.useState('');\n\n\treturn (\n\t\t<div className='grid w-full max-w-sm gap-3'>\n\t\t\t<Field>\n\t\t\t\t<FieldLabel htmlFor={id}>Sample password</FieldLabel>\n\t\t\t\t<PasswordInput\n\t\t\t\t\tid={id}\n\t\t\t\t\tautoComplete='off'\n\t\t\t\t\tvalue={password}\n\t\t\t\t\tonChange={function changePassword(event: React.ChangeEvent<HTMLInputElement>): void {\n\t\t\t\t\t\tsetPassword(event.currentTarget.value);\n\t\t\t\t\t}}\n\t\t\t\t\tplaceholder='Enter fictional text'\n\t\t\t\t\taria-describedby={id + '-help'}\n\t\t\t\t/>\n\t\t\t\t<FieldDescription id={id + '-help'}>Use at least eight characters for this example.</FieldDescription>\n\t\t\t</Field>\n\t\t\t<p role='status'>{password.length >= 8 ? 'Example length met.' : 'Enter at least eight characters.'}</p>\n\t\t\t<Button\n\t\t\t\ttype='button'\n\t\t\t\tsize='sm'\n\t\t\t\tvariant='gray-outline'\n\t\t\t\tonClick={function clearPassword(): void {\n\t\t\t\t\tsetPassword('');\n\t\t\t\t}}\n\t\t\t>\n\t\t\t\tClear sample\n\t\t\t</Button>\n\t\t</div>\n\t);\n}\n";
