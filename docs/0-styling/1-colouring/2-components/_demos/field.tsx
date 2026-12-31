/**
 * docs/0-styling/1-colouring/2-components/_demos/field.tsx
 * Demonstrates the native component in an interactive local example.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// COMPONENTS
import * as React from 'react';
import { Field, FieldLabel, FieldDescription, FieldError, Input, Button } from '../../../../../src/components/ui/index.js';

/*//////////////////////////////////////////////////
COMPONENTS
//////////////////////////////////////////////////*/

/**
 * Demonstrates an accessible labelled field with client-side validation.
 *
 * @return The interactive example as a React element.
 */
export default function FieldDemo(): React.JSX.Element {
	const id = React.useId();
	const [name, setName] = React.useState('');
	const [attempted, setAttempted] = React.useState(false);
	const invalid = attempted && name.trim().length < 3;

	return (
		<form
			noValidate
			className='grid w-full max-w-sm gap-3'
			onSubmit={function submit(event: React.FormEvent<HTMLFormElement>): void {
				event.preventDefault();
				setAttempted(true);
			}}
		>
			<Field data-invalid={invalid || undefined}>
				<FieldLabel htmlFor={id}>Project name</FieldLabel>
				<Input
					id={id}
					name='project'
					required
					value={name}
					onChange={function changeName(event: React.ChangeEvent<HTMLInputElement>): void {
						setName(event.currentTarget.value);
					}}
					aria-invalid={invalid}
					aria-describedby={invalid ? id + '-help ' + id + '-error' : id + '-help'}
				/>
				<FieldDescription id={id + '-help'}>Use at least three characters.</FieldDescription>
				{invalid && <FieldError id={id + '-error'}>Enter a project name with at least three characters.</FieldError>}
			</Field>
			<Button type='submit' size='sm'>
				Check name
			</Button>
			{attempted && !invalid && <p role='status'>Project name is valid.</p>}
		</form>
	);
}

export const exampleCode =
	"import * as React from 'react';\nimport { Field, FieldLabel, FieldDescription, FieldError, Input, Button } from '@terra-symposium/styling/ui';\n\n\n/**\n * Demonstrates an accessible labelled field with client-side validation.\n *\n * @return The interactive example as a React element.\n */\nexport default function FieldDemo(): React.JSX.Element {\n\tconst id = React.useId();\n\tconst [name, setName] = React.useState('');\n\tconst [attempted, setAttempted] = React.useState(false);\n\tconst invalid = attempted && name.trim().length < 3;\n\n\treturn (\n\t\t<form\n\t\t\tnoValidate\n\t\t\tclassName='grid w-full max-w-sm gap-3'\n\t\t\tonSubmit={function submit(event: React.FormEvent<HTMLFormElement>): void {\n\t\t\t\tevent.preventDefault();\n\t\t\t\tsetAttempted(true);\n\t\t\t}}\n\t\t>\n\t\t\t<Field data-invalid={invalid || undefined}>\n\t\t\t\t<FieldLabel htmlFor={id}>Project name</FieldLabel>\n\t\t\t\t<Input\n\t\t\t\t\tid={id}\n\t\t\t\t\tname='project'\n\t\t\t\t\trequired\n\t\t\t\t\tvalue={name}\n\t\t\t\t\tonChange={function changeName(event: React.ChangeEvent<HTMLInputElement>): void {\n\t\t\t\t\t\tsetName(event.currentTarget.value);\n\t\t\t\t\t}}\n\t\t\t\t\taria-invalid={invalid}\n\t\t\t\t\taria-describedby={invalid ? id + '-help ' + id + '-error' : id + '-help'}\n\t\t\t\t/>\n\t\t\t\t<FieldDescription id={id + '-help'}>Use at least three characters.</FieldDescription>\n\t\t\t\t{invalid && <FieldError id={id + '-error'}>Enter a project name with at least three characters.</FieldError>}\n\t\t\t</Field>\n\t\t\t<Button type='submit' size='sm'>\n\t\t\t\tCheck name\n\t\t\t</Button>\n\t\t\t{attempted && !invalid && <p role='status'>Project name is valid.</p>}\n\t\t</form>\n\t);\n}\n";
