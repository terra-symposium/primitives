/**
 * docs/0-styling/1-colouring/2-components/_demos/portal-container.tsx
 * Demonstrates the portal container component through a real interactive flow.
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
 * Renders the portal container component example.
 *
 * @return The live interactive example.
 */
export default function PortalContainerDemo(): React.JSX.Element {
	const [tgt, setTgt] = React.useState<HTMLDivElement | null>(null);
	const [scoped, setScoped] = React.useState(true);
	const [open, setOpen] = React.useState(false);
	const [inside, setInside] = React.useState(false);
	return (
		<div className='space-y-3'>
			<UI.RadioGroup
				aria-label='Portal destination'
				className='flex flex-wrap gap-3'
				value={scoped ? 'scoped' : 'default'}
				onValueChange={val => {
					setOpen(false);
					setScoped(val === 'scoped');
				}}
			>
				<UI.Label className='flex items-center gap-2'>
					<UI.RadioGroupItem value='scoped' />
					Scoped target
				</UI.Label>
				<UI.Label className='flex items-center gap-2'>
					<UI.RadioGroupItem value='default' />
					Default target
				</UI.Label>
			</UI.RadioGroup>
			<div ref={setTgt} className='relative rounded border border-primary-6 p-4'>
				<UI.PortalContainerProvider container={scoped ? tgt : null}>
					<UI.Popover open={open} onOpenChange={setOpen}>
						<UI.PopoverTrigger asChild>
							<UI.Button size='sm' disabled={scoped && !tgt}>
								Open sample popover
							</UI.Button>
						</UI.PopoverTrigger>
						<UI.PopoverContent
							ref={panel => {
								if (panel) setInside(tgt?.contains(panel) ?? false);
							}}
							align='start'
							aria-label='Portal sample'
						>
							This panel inherits its target from the provider.
						</UI.PopoverContent>
					</UI.Popover>
				</UI.PortalContainerProvider>
			</div>
			<p role='status'>{open ? (inside ? 'Panel is inside the bordered target.' : 'Panel is outside the bordered target.') : 'Panel closed.'}</p>
		</div>
	);
}

export const exampleCode =
	"import * as React from 'react';\nimport { Button, Label, Popover, PopoverContent, PopoverTrigger, PortalContainerProvider, RadioGroup, RadioGroupItem } from '@terra-symposium/styling/ui';\n\n/**\n * Renders the portal container component example.\n *\n * @return The live interactive example.\n */\nexport default function PortalContainerDemo(): React.JSX.Element {\n\tconst [tgt, setTgt] = React.useState<HTMLDivElement | null>(null);\n\tconst [scoped, setScoped] = React.useState(true);\n\tconst [open, setOpen] = React.useState(false);\n\tconst [inside, setInside] = React.useState(false);\n\treturn (\n\t\t<div className='space-y-3'>\n\t\t\t<RadioGroup\n\t\t\t\taria-label='Portal destination'\n\t\t\t\tclassName='flex flex-wrap gap-3'\n\t\t\t\tvalue={scoped ? 'scoped' : 'default'}\n\t\t\t\tonValueChange={val => {\n\t\t\t\t\tsetOpen(false);\n\t\t\t\t\tsetScoped(val === 'scoped');\n\t\t\t\t}}\n\t\t\t>\n\t\t\t\t<Label className='flex items-center gap-2'>\n\t\t\t\t\t<RadioGroupItem value='scoped' />\n\t\t\t\t\tScoped target\n\t\t\t\t</Label>\n\t\t\t\t<Label className='flex items-center gap-2'>\n\t\t\t\t\t<RadioGroupItem value='default' />\n\t\t\t\t\tDefault target\n\t\t\t\t</Label>\n\t\t\t</RadioGroup>\n\t\t\t<div ref={setTgt} className='relative rounded border border-primary-6 p-4'>\n\t\t\t\t<PortalContainerProvider container={scoped ? tgt : null}>\n\t\t\t\t\t<Popover open={open} onOpenChange={setOpen}>\n\t\t\t\t\t\t<PopoverTrigger asChild>\n\t\t\t\t\t\t\t<Button size='sm' disabled={scoped && !tgt}>\n\t\t\t\t\t\t\t\tOpen sample popover\n\t\t\t\t\t\t\t</Button>\n\t\t\t\t\t\t</PopoverTrigger>\n\t\t\t\t\t\t<PopoverContent\n\t\t\t\t\t\t\tref={panel => {\n\t\t\t\t\t\t\t\tif (panel) setInside(tgt?.contains(panel) ?? false);\n\t\t\t\t\t\t\t}}\n\t\t\t\t\t\t\talign='start'\n\t\t\t\t\t\t\taria-label='Portal sample'\n\t\t\t\t\t\t>\n\t\t\t\t\t\t\tThis panel inherits its target from the provider.\n\t\t\t\t\t\t</PopoverContent>\n\t\t\t\t\t</Popover>\n\t\t\t\t</PortalContainerProvider>\n\t\t\t</div>\n\t\t\t<p role='status'>{open ? (inside ? 'Panel is inside the bordered target.' : 'Panel is outside the bordered target.') : 'Panel closed.'}</p>\n\t\t</div>\n\t);\n}";
