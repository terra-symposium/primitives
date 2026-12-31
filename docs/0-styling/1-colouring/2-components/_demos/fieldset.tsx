/**
 * docs/0-styling/1-colouring/2-components/_demos/fieldset.tsx
 * Demonstrates the native component in an interactive local example.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// COMPONENTS
import * as React from 'react';
import { Fieldset, Legend, RadioGroup, RadioGroupItem, Label, Button } from '../../../../../src/components/ui/index.js';

/*//////////////////////////////////////////////////
COMPONENTS
//////////////////////////////////////////////////*/

/**
 * Demonstrates a labelled radio group and disabled fieldset.
 *
 * @return The interactive example as a React element.
 */
export default function FieldsetDemo(): React.JSX.Element {
	const id = React.useId();
	const [preference, setPreference] = React.useState('email');
	const [disabled, setDisabled] = React.useState(false);

	return (
		<div className='grid w-full max-w-sm gap-3'>
			<Fieldset disabled={disabled} className='grid gap-3'>
				<Legend>Contact preference</Legend>
				<RadioGroup value={preference} onValueChange={setPreference} disabled={disabled} className='grid gap-2'>
					<Label htmlFor={id + '-email'} className='flex items-center gap-2'>
						<RadioGroupItem id={id + '-email'} value='email' /> Email
					</Label>
					<Label htmlFor={id + '-phone'} className='flex items-center gap-2'>
						<RadioGroupItem id={id + '-phone'} value='phone' /> Phone
					</Label>
				</RadioGroup>
			</Fieldset>
			<p role='status'>
				Selected: {preference === 'email' ? 'Email' : 'Phone'}. {disabled ? 'Group disabled.' : 'Group enabled.'}
			</p>
			<Button
				type='button'
				size='sm'
				variant='gray-outline'
				onClick={function toggleGroup(): void {
					setDisabled(!disabled);
				}}
			>
				{disabled ? 'Enable options' : 'Disable options'}
			</Button>
		</div>
	);
}

export const exampleCode =
	"import * as React from 'react';\nimport { Fieldset, Legend, RadioGroup, RadioGroupItem, Label, Button } from '@terra-symposium/styling/ui';\n\n\n/**\n * Demonstrates a labelled radio group and disabled fieldset.\n *\n * @return The interactive example as a React element.\n */\nexport default function FieldsetDemo(): React.JSX.Element {\n\tconst id = React.useId();\n\tconst [preference, setPreference] = React.useState('email');\n\tconst [disabled, setDisabled] = React.useState(false);\n\n\treturn (\n\t\t<div className='grid w-full max-w-sm gap-3'>\n\t\t\t<Fieldset disabled={disabled} className='grid gap-3'>\n\t\t\t\t<Legend>Contact preference</Legend>\n\t\t\t\t<RadioGroup value={preference} onValueChange={setPreference} disabled={disabled} className='grid gap-2'>\n\t\t\t\t\t<Label htmlFor={id + '-email'} className='flex items-center gap-2'>\n\t\t\t\t\t\t<RadioGroupItem id={id + '-email'} value='email' /> Email\n\t\t\t\t\t</Label>\n\t\t\t\t\t<Label htmlFor={id + '-phone'} className='flex items-center gap-2'>\n\t\t\t\t\t\t<RadioGroupItem id={id + '-phone'} value='phone' /> Phone\n\t\t\t\t\t</Label>\n\t\t\t\t</RadioGroup>\n\t\t\t</Fieldset>\n\t\t\t<p role='status'>\n\t\t\t\tSelected: {preference === 'email' ? 'Email' : 'Phone'}. {disabled ? 'Group disabled.' : 'Group enabled.'}\n\t\t\t</p>\n\t\t\t<Button\n\t\t\t\ttype='button'\n\t\t\t\tsize='sm'\n\t\t\t\tvariant='gray-outline'\n\t\t\t\tonClick={function toggleGroup(): void {\n\t\t\t\t\tsetDisabled(!disabled);\n\t\t\t\t}}\n\t\t\t>\n\t\t\t\t{disabled ? 'Enable options' : 'Disable options'}\n\t\t\t</Button>\n\t\t</div>\n\t);\n}\n";
