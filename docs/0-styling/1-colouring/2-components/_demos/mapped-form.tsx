/**
 * docs/0-styling/1-colouring/2-components/_demos/mapped-form.tsx
 * Shows schema validation and action feedback with shared mapped fields.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// COMPONENTS
import * as React from 'react';
import { MappedForm } from '../../../../../src/components/mapped-form.js';

// TYPES
import type { MappedFormSchema } from '../../../../../src/components/mapped-form.js';

/*//////////////////////////////////////////////////
CONFIG
//////////////////////////////////////////////////*/

const schema: MappedFormSchema<{
	name: string;
}> = {
	safeParseAsync: async val => {
		const name = val && typeof val === 'object' && 'name' in val ? val.name : undefined;
		return typeof name === 'string' && name.trim()
			? { success: true, data: { name } }
			: {
					success: false,
					error: {
						issues: [{ path: ['name'], message: 'Enter a name.', code: 'custom' }],
					},
				};
	},
};

/*//////////////////////////////////////////////////
COMPONENTS
//////////////////////////////////////////////////*/

/**
 * Renders a small mapped action form example.
 *
 * @return A schema-validated form with a shared field and submit button.
 */
export default function Demo(): React.JSX.Element {
	return (
		<MappedForm
			schema={schema}
			action={async ({ name }) => ({ ok: true, message: `Saved ${name}.` })}
			data={[
				{
					type: 'input',
					name: 'name',
					label: 'Name',
					defaultValue: 'Styling',
					required: true,
				},
			]}
			submit={{ label: 'Save' }}
		/>
	);
}

export const exampleCode =
	"import { MappedForm } from '@terra-symposium/styling/ui';\n\n<MappedForm schema={schema} action={saveRecord} data={[{ type: 'input', name: 'name', label: 'Name' }]} submit={{ label: 'Save' }} />";
