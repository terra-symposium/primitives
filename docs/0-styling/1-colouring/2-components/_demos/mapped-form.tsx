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
COMPONENTS
//////////////////////////////////////////////////*/

/**
 * Renders a small mapped action form example.
 *
 * @return A schema-validated form with a shared field and submit button.
 */
export default function Demo(): React.JSX.Element {
	const attempts = React.useRef(0);
	return (
		<MappedForm
			schema={
				{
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
				} satisfies MappedFormSchema<{ name: string }>
			}
			action={async ({ name }) => {
				await new Promise(res => setTimeout(res, 300));
				attempts.current += 1;
				return attempts.current === 1
					? { ok: false, message: 'The example rejected the first save. Retry.', fieldErrors: { name: 'Review this name before retrying.' } }
					: { ok: true, message: `Saved ${name}.` };
			}}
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
	"import * as React from 'react';\nimport { MappedForm } from '@terra-symposium/styling/ui';\n\nimport type { MappedFormSchema } from '@terra-symposium/styling/ui';\n\n/**\n * Renders a small mapped action form example.\n *\n * @return A schema-validated form with a shared field and submit button.\n */\nexport default function Demo(): React.JSX.Element {\n\tconst attempts = React.useRef(0);\n\treturn (\n\t\t<MappedForm\n\t\t\tschema={\n\t\t\t\t{\n\t\t\t\t\tsafeParseAsync: async val => {\n\t\t\t\t\t\tconst name = val && typeof val === 'object' && 'name' in val ? val.name : undefined;\n\t\t\t\t\t\treturn typeof name === 'string' && name.trim()\n\t\t\t\t\t\t\t? { success: true, data: { name } }\n\t\t\t\t\t\t\t: {\n\t\t\t\t\t\t\t\t\tsuccess: false,\n\t\t\t\t\t\t\t\t\terror: {\n\t\t\t\t\t\t\t\t\t\tissues: [{ path: ['name'], message: 'Enter a name.', code: 'custom' }],\n\t\t\t\t\t\t\t\t\t},\n\t\t\t\t\t\t\t\t};\n\t\t\t\t\t},\n\t\t\t\t} satisfies MappedFormSchema<{ name: string }>\n\t\t\t}\n\t\t\taction={async ({ name }) => {\n\t\t\t\tawait new Promise(res => setTimeout(res, 300));\n\t\t\t\tattempts.current += 1;\n\t\t\t\treturn attempts.current === 1\n\t\t\t\t\t? { ok: false, message: 'The example rejected the first save. Retry.', fieldErrors: { name: 'Review this name before retrying.' } }\n\t\t\t\t\t: { ok: true, message: `Saved ${name}.` };\n\t\t\t}}\n\t\t\tdata={[\n\t\t\t\t{\n\t\t\t\t\ttype: 'input',\n\t\t\t\t\tname: 'name',\n\t\t\t\t\tlabel: 'Name',\n\t\t\t\t\tdefaultValue: 'Styling',\n\t\t\t\t\trequired: true,\n\t\t\t\t},\n\t\t\t]}\n\t\t\tsubmit={{ label: 'Save' }}\n\t\t/>\n\t);\n}\n";
