/**
 * docs/0-styling/1-colouring/2-components/_demos/sheet.tsx
 * Demonstrates the sheet component through a real interactive flow.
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
 * Renders the sheet component example.
 *
 * @param variant - Appearance variant selected in the workbench.
 *
 * @return The live interactive example.
 */
export default function SheetDemo({ variant }: { variant?: string }): React.JSX.Element {
	const [side, setSide] = React.useState<'left' | 'right' | 'top' | 'bottom'>('right');
	const [open, setOpen] = React.useState(false);
	const [saved, setSaved] = React.useState(true);
	const [draft, setDraft] = React.useState(saved);
	const id = React.useId();
	return (
		<div className='space-y-3'>
			<UI.RadioGroup aria-label='Sheet placement' className='flex flex-wrap gap-3' value={side} onValueChange={val => setSide(val as typeof side)}>
				{(['left', 'right', 'top', 'bottom'] as const).map(edge => (
					<UI.Label key={edge} className='flex items-center gap-2 capitalize'>
						<UI.RadioGroupItem value={edge} />
						{edge}
					</UI.Label>
				))}
			</UI.RadioGroup>
			<UI.Sheet
				open={open}
				onOpenChange={next => {
					if (next) setDraft(saved);
					setOpen(next);
				}}
			>
				<UI.SheetTrigger asChild>
					<UI.Button size='sm'>Open settings</UI.Button>
				</UI.SheetTrigger>
				<UI.SheetContent side={side} variant={variant as React.ComponentProps<typeof UI.SheetContent>['variant']} className='overflow-y-auto'>
					<UI.SheetHeader>
						<UI.SheetTitle>Notification settings</UI.SheetTitle>
						<UI.SheetDescription>Adjust the preference and save it to this preview.</UI.SheetDescription>
					</UI.SheetHeader>
					<div className='my-4 flex items-center gap-2'>
						<UI.Switch id={id} checked={draft} onCheckedChange={setDraft} />
						<UI.Label htmlFor={id}>Send reminders</UI.Label>
					</div>
					<UI.SheetFooter>
						<UI.Button variant='gray-outline' onClick={() => setOpen(false)}>
							Cancel
						</UI.Button>
						<UI.Button
							onClick={() => {
								setSaved(draft);
								setOpen(false);
							}}
						>
							Save
						</UI.Button>
					</UI.SheetFooter>
				</UI.SheetContent>
			</UI.Sheet>
			<p role='status'>Reminders: {saved ? 'On' : 'Off'}</p>
		</div>
	);
}

export const exampleCode =
	"import * as React from 'react';\nimport { Button, Label, RadioGroup, RadioGroupItem, Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger, Switch } from '@terra-symposium/styling/ui';\n\n/**\n * Renders the sheet component example.\n *\n * @param variant - Appearance variant selected in the workbench.\n *\n * @return The live interactive example.\n */\nexport default function SheetDemo({ variant }: { variant?: string }): React.JSX.Element {\n\tconst [side, setSide] = React.useState<'left' | 'right' | 'top' | 'bottom'>('right');\n\tconst [open, setOpen] = React.useState(false);\n\tconst [saved, setSaved] = React.useState(true);\n\tconst [draft, setDraft] = React.useState(saved);\n\tconst id = React.useId();\n\treturn (\n\t\t<div className='space-y-3'>\n\t\t\t<RadioGroup aria-label='Sheet placement' className='flex flex-wrap gap-3' value={side} onValueChange={val => setSide(val as typeof side)}>\n\t\t\t\t{(['left', 'right', 'top', 'bottom'] as const).map(edge => (\n\t\t\t\t\t<Label key={edge} className='flex items-center gap-2 capitalize'>\n\t\t\t\t\t\t<RadioGroupItem value={edge} />\n\t\t\t\t\t\t{edge}\n\t\t\t\t\t</Label>\n\t\t\t\t))}\n\t\t\t</RadioGroup>\n\t\t\t<Sheet\n\t\t\t\topen={open}\n\t\t\t\tonOpenChange={next => {\n\t\t\t\t\tif (next) setDraft(saved);\n\t\t\t\t\tsetOpen(next);\n\t\t\t\t}}\n\t\t\t>\n\t\t\t\t<SheetTrigger asChild>\n\t\t\t\t\t<Button size='sm'>Open settings</Button>\n\t\t\t\t</SheetTrigger>\n\t\t\t\t<SheetContent side={side} variant={variant as React.ComponentProps<typeof SheetContent>['variant']} className='overflow-y-auto'>\n\t\t\t\t\t<SheetHeader>\n\t\t\t\t\t\t<SheetTitle>Notification settings</SheetTitle>\n\t\t\t\t\t\t<SheetDescription>Adjust the preference and save it to this preview.</SheetDescription>\n\t\t\t\t\t</SheetHeader>\n\t\t\t\t\t<div className='my-4 flex items-center gap-2'>\n\t\t\t\t\t\t<Switch id={id} checked={draft} onCheckedChange={setDraft} />\n\t\t\t\t\t\t<Label htmlFor={id}>Send reminders</Label>\n\t\t\t\t\t</div>\n\t\t\t\t\t<SheetFooter>\n\t\t\t\t\t\t<Button variant='gray-outline' onClick={() => setOpen(false)}>\n\t\t\t\t\t\t\tCancel\n\t\t\t\t\t\t</Button>\n\t\t\t\t\t\t<Button\n\t\t\t\t\t\t\tonClick={() => {\n\t\t\t\t\t\t\t\tsetSaved(draft);\n\t\t\t\t\t\t\t\tsetOpen(false);\n\t\t\t\t\t\t\t}}\n\t\t\t\t\t\t>\n\t\t\t\t\t\t\tSave\n\t\t\t\t\t\t</Button>\n\t\t\t\t\t</SheetFooter>\n\t\t\t\t</SheetContent>\n\t\t\t</Sheet>\n\t\t\t<p role='status'>Reminders: {saved ? 'On' : 'Off'}</p>\n\t\t</div>\n\t);\n}";
