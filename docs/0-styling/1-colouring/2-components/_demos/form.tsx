/**
 * docs/0-styling/1-colouring/2-components/_demos/form.tsx
 * Demonstrates the native component in an interactive local example.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import { useForm } from 'react-hook-form';

// COMPONENTS
import * as React from 'react';
import { Form, FormField, FormItem, FormLabel, FormControl, FormDescription, FormMessage, Input, Button } from '../../../../../src/components/ui/index.js';

/*//////////////////////////////////////////////////
COMPONENTS
//////////////////////////////////////////////////*/

/**
 * Demonstrates controlled form validation, submission and reset.
 *
 * @return The interactive example as a React element.
 */
export default function FormDemo(): React.JSX.Element {
	const form = useForm<{ name: string }>({ defaultValues: { name: '' } });
	const [savedName, setSavedName] = React.useState('');

	return (
		<Form {...form}>
			<form
				noValidate
				className='grid w-full max-w-sm gap-3'
				onSubmit={form.handleSubmit(function save(vals: { name: string }): void {
					setSavedName(vals.name);
				})}
			>
				<FormField
					control={form.control}
					name='name'
					rules={{ required: 'Enter a project name.', minLength: { value: 3, message: 'Use at least three characters.' } }}
					render={function renderName({ field }) {
						return (
							<FormItem>
								<FormLabel>Project name</FormLabel>
								<FormControl>
									<Input {...field} />
								</FormControl>
								<FormDescription>Use at least three characters.</FormDescription>
								<FormMessage />
							</FormItem>
						);
					}}
				/>
				<div className='flex flex-wrap gap-2'>
					<Button type='submit' size='sm'>
						Save
					</Button>
					<Button
						type='button'
						size='sm'
						variant='gray-outline'
						onClick={function reset(): void {
							form.reset();
							setSavedName('');
						}}
					>
						Reset
					</Button>
				</div>
				{savedName && <p role='status'>Saved locally: {savedName}</p>}
			</form>
		</Form>
	);
}

export const exampleCode =
	"import { useForm } from 'react-hook-form';\n\nimport * as React from 'react';\nimport { Form, FormField, FormItem, FormLabel, FormControl, FormDescription, FormMessage, Input, Button } from '@terra-symposium/styling/ui';\n\n\n/**\n * Demonstrates controlled form validation, submission and reset.\n *\n * @return The interactive example as a React element.\n */\nexport default function FormDemo(): React.JSX.Element {\n\tconst form = useForm<{ name: string }>({ defaultValues: { name: '' } });\n\tconst [savedName, setSavedName] = React.useState('');\n\n\treturn (\n\t\t<Form {...form}>\n\t\t\t<form\n\t\t\t\tnoValidate\n\t\t\t\tclassName='grid w-full max-w-sm gap-3'\n\t\t\t\tonSubmit={form.handleSubmit(function save(vals: { name: string }): void {\n\t\t\t\t\tsetSavedName(vals.name);\n\t\t\t\t})}\n\t\t\t>\n\t\t\t\t<FormField\n\t\t\t\t\tcontrol={form.control}\n\t\t\t\t\tname='name'\n\t\t\t\t\trules={{ required: 'Enter a project name.', minLength: { value: 3, message: 'Use at least three characters.' } }}\n\t\t\t\t\trender={function renderName({ field }) {\n\t\t\t\t\t\treturn (\n\t\t\t\t\t\t\t<FormItem>\n\t\t\t\t\t\t\t\t<FormLabel>Project name</FormLabel>\n\t\t\t\t\t\t\t\t<FormControl>\n\t\t\t\t\t\t\t\t\t<Input {...field} />\n\t\t\t\t\t\t\t\t</FormControl>\n\t\t\t\t\t\t\t\t<FormDescription>Use at least three characters.</FormDescription>\n\t\t\t\t\t\t\t\t<FormMessage />\n\t\t\t\t\t\t\t</FormItem>\n\t\t\t\t\t\t);\n\t\t\t\t\t}}\n\t\t\t\t/>\n\t\t\t\t<div className='flex flex-wrap gap-2'>\n\t\t\t\t\t<Button type='submit' size='sm'>\n\t\t\t\t\t\tSave\n\t\t\t\t\t</Button>\n\t\t\t\t\t<Button\n\t\t\t\t\t\ttype='button'\n\t\t\t\t\t\tsize='sm'\n\t\t\t\t\t\tvariant='gray-outline'\n\t\t\t\t\t\tonClick={function reset(): void {\n\t\t\t\t\t\t\tform.reset();\n\t\t\t\t\t\t\tsetSavedName('');\n\t\t\t\t\t\t}}\n\t\t\t\t\t>\n\t\t\t\t\t\tReset\n\t\t\t\t\t</Button>\n\t\t\t\t</div>\n\t\t\t\t{savedName && <p role='status'>Saved locally: {savedName}</p>}\n\t\t\t</form>\n\t\t</Form>\n\t);\n}\n";
