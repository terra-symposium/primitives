/**
 * docs/0-styling/1-colouring/2-components/_demos/radio-group.tsx
 * Shows the radio group component in the shared Styling gallery.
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
 * Renders the radio group component example.
 *
 * @param variant - Appearance variant selected in the workbench.
 *
 * @return Renders the example and returns its React element.
 */
export default function Demo({ variant }: { variant?: string }): React.JSX.Element {
	const [clock, setClock] = React.useState('12');
	return (
		<div className='space-y-3'>
			<UI.RadioGroup value={clock} onValueChange={setClock} aria-label='Clock format'>
				<UI.Label htmlFor='radio-demo-one' className='flex gap-2'>
					<UI.RadioGroupItem variant={variant as React.ComponentProps<typeof UI.RadioGroupItem>['variant']} id='radio-demo-one' value='12' />
					12-hour
				</UI.Label>
				<UI.Label htmlFor='radio-demo-two' className='flex gap-2'>
					<UI.RadioGroupItem variant={variant as React.ComponentProps<typeof UI.RadioGroupItem>['variant']} id='radio-demo-two' value='24' />
					24-hour
				</UI.Label>
			</UI.RadioGroup>
			<UI.RadioGroup value={clock} onValueChange={setClock} aria-label='Clock format cards'>
				<UI.RadioGroupCard value='12'>
					<strong>12-hour</strong>
					<span className='block'>9:30 PM</span>
				</UI.RadioGroupCard>
				<UI.RadioGroupCard value='24'>
					<strong>24-hour</strong>
					<span className='block'>21:30</span>
				</UI.RadioGroupCard>
			</UI.RadioGroup>
			<p role='status'>Clock preview: {clock === '12' ? '9:30 PM' : '21:30'}</p>
		</div>
	);
}

export const exampleCode =
	"import * as React from 'react';\n\nimport { Label, RadioGroup, RadioGroupCard, RadioGroupItem } from '@terra-symposium/styling/ui';\n\n\n/**\n * Renders the radio group component example.\n *\n * @param variant - Appearance variant selected in the workbench.\n *\n * @return Renders the example and returns its React element.\n */\nexport default function Demo({ variant }: { variant?: string }): React.JSX.Element {\n\tconst [clock, setClock] = React.useState('12');\n\treturn (\n\t\t<div className='space-y-3'>\n\t\t\t<RadioGroup value={clock} onValueChange={setClock} aria-label='Clock format'>\n\t\t\t\t<Label htmlFor='radio-demo-one' className='flex gap-2'>\n\t\t\t\t\t<RadioGroupItem variant={variant as React.ComponentProps<typeof RadioGroupItem>['variant']} id='radio-demo-one' value='12' />\n\t\t\t\t\t12-hour\n\t\t\t\t</Label>\n\t\t\t\t<Label htmlFor='radio-demo-two' className='flex gap-2'>\n\t\t\t\t\t<RadioGroupItem variant={variant as React.ComponentProps<typeof RadioGroupItem>['variant']} id='radio-demo-two' value='24' />\n\t\t\t\t\t24-hour\n\t\t\t\t</Label>\n\t\t\t</RadioGroup>\n\t\t\t<RadioGroup value={clock} onValueChange={setClock} aria-label='Clock format cards'>\n\t\t\t\t<RadioGroupCard value='12'>\n\t\t\t\t\t<strong>12-hour</strong>\n\t\t\t\t\t<span className='block'>9:30 PM</span>\n\t\t\t\t</RadioGroupCard>\n\t\t\t\t<RadioGroupCard value='24'>\n\t\t\t\t\t<strong>24-hour</strong>\n\t\t\t\t\t<span className='block'>21:30</span>\n\t\t\t\t</RadioGroupCard>\n\t\t\t</RadioGroup>\n\t\t\t<p role='status'>Clock preview: {clock === '12' ? '9:30 PM' : '21:30'}</p>\n\t\t</div>\n\t);\n}";
