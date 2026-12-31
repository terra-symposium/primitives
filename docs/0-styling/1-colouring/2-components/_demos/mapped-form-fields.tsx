/**
 * docs/0-styling/1-colouring/2-components/_demos/mapped-form-fields.tsx
 * Demonstrates the native component in an interactive local example.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// COMPONENTS
import * as React from 'react';
import { MappedFormFields, Button } from '../../../../../src/components/ui/index.js';

/*//////////////////////////////////////////////////
COMPONENTS
//////////////////////////////////////////////////*/

/**
 * Demonstrates declarative form fields and native form submission.
 *
 * @return The interactive example as a React element.
 */
export default function MappedFormFieldsDemo(): React.JSX.Element {
	const [submitted, setSubmitted] = React.useState('');

	return (
		<form
			className='grid w-full max-w-lg gap-3'
			onSubmit={function submit(event: React.FormEvent<HTMLFormElement>): void {
				event.preventDefault();
				const data = new FormData(event.currentTarget);
				setSubmitted(String(data.get('project') ?? '') + ' · ' + String(data.get('priority') ?? ''));
			}}
		>
			<MappedFormFields
				data={{
					groups: [
						{ title: 'Project', fields: [{ type: 'input', name: 'project', label: 'Project name', defaultValue: 'Component catalogue', required: true }] },
						{
							title: 'Workflow',
							fields: [
								{
									type: 'select',
									name: 'priority',
									label: 'Priority',
									defaultValue: 'normal',
									options: [
										{ value: 'normal', label: 'Normal' },
										{ value: 'urgent', label: 'Urgent' },
									],
								},
							],
						},
					],
				}}
			/>
			<Button type='submit' size='sm'>
				Inspect values
			</Button>
			{submitted && <p role='status'>Submitted: {submitted}</p>}
		</form>
	);
}

export const exampleCode =
	"import * as React from 'react';\nimport { MappedFormFields, Button } from '@terra-symposium/styling/ui';\n\n\n/**\n * Demonstrates declarative form fields and native form submission.\n *\n * @return The interactive example as a React element.\n */\nexport default function MappedFormFieldsDemo(): React.JSX.Element {\n\tconst [submitted, setSubmitted] = React.useState('');\n\n\treturn (\n\t\t<form\n\t\t\tclassName='grid w-full max-w-lg gap-3'\n\t\t\tonSubmit={function submit(event: React.FormEvent<HTMLFormElement>): void {\n\t\t\t\tevent.preventDefault();\n\t\t\t\tconst data = new FormData(event.currentTarget);\n\t\t\t\tsetSubmitted(String(data.get('project') ?? '') + ' · ' + String(data.get('priority') ?? ''));\n\t\t\t}}\n\t\t>\n\t\t\t<MappedFormFields\n\t\t\t\tdata={{\n\t\t\t\t\tgroups: [\n\t\t\t\t\t\t{ title: 'Project', fields: [{ type: 'input', name: 'project', label: 'Project name', defaultValue: 'Component catalogue', required: true }] },\n\t\t\t\t\t\t{\n\t\t\t\t\t\t\ttitle: 'Workflow',\n\t\t\t\t\t\t\tfields: [\n\t\t\t\t\t\t\t\t{\n\t\t\t\t\t\t\t\t\ttype: 'select',\n\t\t\t\t\t\t\t\t\tname: 'priority',\n\t\t\t\t\t\t\t\t\tlabel: 'Priority',\n\t\t\t\t\t\t\t\t\tdefaultValue: 'normal',\n\t\t\t\t\t\t\t\t\toptions: [\n\t\t\t\t\t\t\t\t\t\t{ value: 'normal', label: 'Normal' },\n\t\t\t\t\t\t\t\t\t\t{ value: 'urgent', label: 'Urgent' },\n\t\t\t\t\t\t\t\t\t],\n\t\t\t\t\t\t\t\t},\n\t\t\t\t\t\t\t],\n\t\t\t\t\t\t},\n\t\t\t\t\t],\n\t\t\t\t}}\n\t\t\t/>\n\t\t\t<Button type='submit' size='sm'>\n\t\t\t\tInspect values\n\t\t\t</Button>\n\t\t\t{submitted && <p role='status'>Submitted: {submitted}</p>}\n\t\t</form>\n\t);\n}\n";
