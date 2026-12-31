/**
 * docs/0-styling/1-colouring/2-components/_demos/drawer.tsx
 * Demonstrates the drawer component through a real interactive flow.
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
 * Renders the drawer component example.
 *
 * @return The live interactive example.
 */
export default function DrawerDemo(): React.JSX.Element {
	const [open, setOpen] = React.useState(false);
	const [saved, setSaved] = React.useState('Comfortable');
	const [draft, setDraft] = React.useState(saved);
	return (
		<div className='space-y-3'>
			<UI.Drawer
				shouldScaleBackground={false}
				open={open}
				onOpenChange={next => {
					if (next) setDraft(saved);
					setOpen(next);
				}}
			>
				<UI.DrawerTrigger asChild>
					<UI.Button size='sm'>Choose density</UI.Button>
				</UI.DrawerTrigger>
				<UI.DrawerContent>
					<UI.DrawerHeader>
						<UI.DrawerTitle>Display density</UI.DrawerTitle>
						<UI.DrawerDescription>Choose how much space each row should use.</UI.DrawerDescription>
					</UI.DrawerHeader>
					<UI.RadioGroup aria-label='Display density' className='px-4' value={draft} onValueChange={setDraft}>
						{['Comfortable', 'Compact'].map(opt => (
							<UI.Label key={opt} className='flex items-center gap-2 py-2'>
								<UI.RadioGroupItem value={opt} />
								{opt}
							</UI.Label>
						))}
					</UI.RadioGroup>
					<UI.DrawerFooter>
						<UI.Button
							onClick={() => {
								setSaved(draft);
								setOpen(false);
							}}
						>
							Apply
						</UI.Button>
						<UI.DrawerClose asChild>
							<UI.Button variant='gray-outline'>Cancel</UI.Button>
						</UI.DrawerClose>
					</UI.DrawerFooter>
				</UI.DrawerContent>
			</UI.Drawer>
			<p role='status'>Current density: {saved}</p>
		</div>
	);
}

export const exampleCode =
	"import * as React from 'react';\nimport { Button, Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger, Label, RadioGroup, RadioGroupItem } from '@terra-symposium/styling/ui';\n\n/**\n * Renders the drawer component example.\n *\n * @return The live interactive example.\n */\nexport default function DrawerDemo(): React.JSX.Element {\n\tconst [open, setOpen] = React.useState(false);\n\tconst [saved, setSaved] = React.useState('Comfortable');\n\tconst [draft, setDraft] = React.useState(saved);\n\treturn (\n\t\t<div className='space-y-3'>\n\t\t\t<Drawer\n\t\t\t\tshouldScaleBackground={false}\n\t\t\t\topen={open}\n\t\t\t\tonOpenChange={next => {\n\t\t\t\t\tif (next) setDraft(saved);\n\t\t\t\t\tsetOpen(next);\n\t\t\t\t}}\n\t\t\t>\n\t\t\t\t<DrawerTrigger asChild>\n\t\t\t\t\t<Button size='sm'>Choose density</Button>\n\t\t\t\t</DrawerTrigger>\n\t\t\t\t<DrawerContent>\n\t\t\t\t\t<DrawerHeader>\n\t\t\t\t\t\t<DrawerTitle>Display density</DrawerTitle>\n\t\t\t\t\t\t<DrawerDescription>Choose how much space each row should use.</DrawerDescription>\n\t\t\t\t\t</DrawerHeader>\n\t\t\t\t\t<RadioGroup aria-label='Display density' className='px-4' value={draft} onValueChange={setDraft}>\n\t\t\t\t\t\t{['Comfortable', 'Compact'].map(opt => (\n\t\t\t\t\t\t\t<Label key={opt} className='flex items-center gap-2 py-2'>\n\t\t\t\t\t\t\t\t<RadioGroupItem value={opt} />\n\t\t\t\t\t\t\t\t{opt}\n\t\t\t\t\t\t\t</Label>\n\t\t\t\t\t\t))}\n\t\t\t\t\t</RadioGroup>\n\t\t\t\t\t<DrawerFooter>\n\t\t\t\t\t\t<Button\n\t\t\t\t\t\t\tonClick={() => {\n\t\t\t\t\t\t\t\tsetSaved(draft);\n\t\t\t\t\t\t\t\tsetOpen(false);\n\t\t\t\t\t\t\t}}\n\t\t\t\t\t\t>\n\t\t\t\t\t\t\tApply\n\t\t\t\t\t\t</Button>\n\t\t\t\t\t\t<DrawerClose asChild>\n\t\t\t\t\t\t\t<Button variant='gray-outline'>Cancel</Button>\n\t\t\t\t\t\t</DrawerClose>\n\t\t\t\t\t</DrawerFooter>\n\t\t\t\t</DrawerContent>\n\t\t\t</Drawer>\n\t\t\t<p role='status'>Current density: {saved}</p>\n\t\t</div>\n\t);\n}";
