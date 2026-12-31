/**
 * docs/0-styling/1-colouring/2-components/_demos/form-select.tsx
 * Demonstrates the native component in an interactive local example.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// COMPONENTS
import * as React from 'react';
import { FormSelect, Field, FieldLabel, FieldDescription, Button } from '../../../../../src/components/ui/index.js';

/*//////////////////////////////////////////////////
COMPONENTS
//////////////////////////////////////////////////*/

/**
 * Demonstrates a controlled select with empty, disabled and submitted options.
 *
 * @return The interactive example as a React element.
 */
export default function FormSelectDemo(): React.JSX.Element {
	const id = React.useId();
	const [team, setTeam] = React.useState('design');
	const [submitted, setSubmitted] = React.useState<string | null>(null);

	return (
		<form
			className='grid w-full max-w-sm gap-3'
			onSubmit={function submit(event: React.FormEvent<HTMLFormElement>): void {
				event.preventDefault();
				setSubmitted(String(new FormData(event.currentTarget).get('team') ?? ''));
			}}
		>
			<Field>
				<FieldLabel htmlFor={id}>Team</FieldLabel>
				<FormSelect
					id={id}
					ariaLabel='Team'
					name='team'
					value={team}
					onValueChange={setTeam}
					options={[
						{ value: '', label: 'No team' },
						{ value: 'design', label: 'Design' },
						{ value: 'engineering', label: 'Engineering' },
						{ value: 'archived', label: 'Archived', disabled: true },
					]}
				/>
				<FieldDescription>Choose an available team or leave it empty.</FieldDescription>
			</Field>
			<Button type='submit' size='sm'>
				Inspect selection
			</Button>
			{submitted !== null && <p role='status'>Submitted: {submitted || '(empty string)'}</p>}
		</form>
	);
}

export const exampleCode =
	"import * as React from 'react';\nimport { FormSelect, Field, FieldLabel, FieldDescription, Button } from '@terra-symposium/styling/ui';\n\n\n/**\n * Demonstrates a controlled select with empty, disabled and submitted options.\n *\n * @return The interactive example as a React element.\n */\nexport default function FormSelectDemo(): React.JSX.Element {\n\tconst id = React.useId();\n\tconst [team, setTeam] = React.useState('design');\n\tconst [submitted, setSubmitted] = React.useState<string | null>(null);\n\n\treturn (\n\t\t<form\n\t\t\tclassName='grid w-full max-w-sm gap-3'\n\t\t\tonSubmit={function submit(event: React.FormEvent<HTMLFormElement>): void {\n\t\t\t\tevent.preventDefault();\n\t\t\t\tsetSubmitted(String(new FormData(event.currentTarget).get('team') ?? ''));\n\t\t\t}}\n\t\t>\n\t\t\t<Field>\n\t\t\t\t<FieldLabel htmlFor={id}>Team</FieldLabel>\n\t\t\t\t<FormSelect\n\t\t\t\t\tid={id}\n\t\t\t\t\tariaLabel='Team'\n\t\t\t\t\tname='team'\n\t\t\t\t\tvalue={team}\n\t\t\t\t\tonValueChange={setTeam}\n\t\t\t\t\toptions={[\n\t\t\t\t\t\t{ value: '', label: 'No team' },\n\t\t\t\t\t\t{ value: 'design', label: 'Design' },\n\t\t\t\t\t\t{ value: 'engineering', label: 'Engineering' },\n\t\t\t\t\t\t{ value: 'archived', label: 'Archived', disabled: true },\n\t\t\t\t\t]}\n\t\t\t\t/>\n\t\t\t\t<FieldDescription>Choose an available team or leave it empty.</FieldDescription>\n\t\t\t</Field>\n\t\t\t<Button type='submit' size='sm'>\n\t\t\t\tInspect selection\n\t\t\t</Button>\n\t\t\t{submitted !== null && <p role='status'>Submitted: {submitted || '(empty string)'}</p>}\n\t\t</form>\n\t);\n}\n";
