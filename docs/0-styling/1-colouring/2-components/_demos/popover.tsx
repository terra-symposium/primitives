/**
 * docs/0-styling/1-colouring/2-components/_demos/popover.tsx
 * Demonstrates the popover component through a real interactive flow.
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
 * Renders the popover component example.
 *
 * @return The live interactive example.
 */
export default function PopoverDemo(): React.JSX.Element {
	const [open, setOpen] = React.useState(false);
	const [saved, setSaved] = React.useState('Weekly');
	const [draft, setDraft] = React.useState(saved);
	return (
		<div className='space-y-3'>
			<UI.Popover
				open={open}
				onOpenChange={next => {
					if (next) setDraft(saved);
					setOpen(next);
				}}
			>
				<UI.PopoverTrigger asChild>
					<UI.Button size='sm'>Reminder frequency</UI.Button>
				</UI.PopoverTrigger>
				<UI.PopoverContent aria-label='Reminder frequency' align='start' sideOffset={8} className='space-y-3 p-3'>
					<UI.RadioGroup aria-label='Choose frequency' value={draft} onValueChange={setDraft}>
						{['Daily', 'Weekly', 'Never'].map(opt => (
							<UI.Label key={opt} className='flex items-center gap-2'>
								<UI.RadioGroupItem value={opt} />
								{opt}
							</UI.Label>
						))}
					</UI.RadioGroup>
					<div className='flex flex-wrap gap-2'>
						<UI.Button size='sm' variant='gray-outline' onClick={() => setOpen(false)}>
							Cancel
						</UI.Button>
						<UI.Button
							size='sm'
							onClick={() => {
								setSaved(draft);
								setOpen(false);
							}}
						>
							Apply
						</UI.Button>
					</div>
				</UI.PopoverContent>
			</UI.Popover>
			<p role='status'>Saved frequency: {saved}</p>
		</div>
	);
}

export const exampleCode =
	"import * as React from 'react';\nimport { Button, Label, Popover, PopoverContent, PopoverTrigger, RadioGroup, RadioGroupItem } from '@terra-symposium/styling/ui';\n\n/**\n * Renders the popover component example.\n *\n * @return The live interactive example.\n */\nexport default function PopoverDemo(): React.JSX.Element {\n\tconst [open, setOpen] = React.useState(false);\n\tconst [saved, setSaved] = React.useState('Weekly');\n\tconst [draft, setDraft] = React.useState(saved);\n\treturn (\n\t\t<div className='space-y-3'>\n\t\t\t<Popover\n\t\t\t\topen={open}\n\t\t\t\tonOpenChange={next => {\n\t\t\t\t\tif (next) setDraft(saved);\n\t\t\t\t\tsetOpen(next);\n\t\t\t\t}}\n\t\t\t>\n\t\t\t\t<PopoverTrigger asChild>\n\t\t\t\t\t<Button size='sm'>Reminder frequency</Button>\n\t\t\t\t</PopoverTrigger>\n\t\t\t\t<PopoverContent aria-label='Reminder frequency' align='start' sideOffset={8} className='space-y-3 p-3'>\n\t\t\t\t\t<RadioGroup aria-label='Choose frequency' value={draft} onValueChange={setDraft}>\n\t\t\t\t\t\t{['Daily', 'Weekly', 'Never'].map(opt => (\n\t\t\t\t\t\t\t<Label key={opt} className='flex items-center gap-2'>\n\t\t\t\t\t\t\t\t<RadioGroupItem value={opt} />\n\t\t\t\t\t\t\t\t{opt}\n\t\t\t\t\t\t\t</Label>\n\t\t\t\t\t\t))}\n\t\t\t\t\t</RadioGroup>\n\t\t\t\t\t<div className='flex flex-wrap gap-2'>\n\t\t\t\t\t\t<Button size='sm' variant='gray-outline' onClick={() => setOpen(false)}>\n\t\t\t\t\t\t\tCancel\n\t\t\t\t\t\t</Button>\n\t\t\t\t\t\t<Button\n\t\t\t\t\t\t\tsize='sm'\n\t\t\t\t\t\t\tonClick={() => {\n\t\t\t\t\t\t\t\tsetSaved(draft);\n\t\t\t\t\t\t\t\tsetOpen(false);\n\t\t\t\t\t\t\t}}\n\t\t\t\t\t\t>\n\t\t\t\t\t\t\tApply\n\t\t\t\t\t\t</Button>\n\t\t\t\t\t</div>\n\t\t\t\t</PopoverContent>\n\t\t\t</Popover>\n\t\t\t<p role='status'>Saved frequency: {saved}</p>\n\t\t</div>\n\t);\n}";
