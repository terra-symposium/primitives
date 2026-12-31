/**
 * docs/0-styling/1-colouring/2-components/_demos/label.tsx
 * Demonstrates the label component through a real interactive flow.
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
 * Renders the label component example.
 *
 * @return The live interactive example.
 */
export default function LabelDemo(): React.JSX.Element {
	const nameId = React.useId();
	const checkId = React.useId();
	const [name, setName] = React.useState('Styling docs');
	const [enabled, setEnabled] = React.useState(false);
	const [focused, setFocused] = React.useState(false);
	return (
		<div className='grid w-full max-w-sm gap-3'>
			<UI.Label htmlFor={nameId}>Project name</UI.Label>
			<UI.Input id={nameId} value={name} onChange={event => setName(event.target.value)} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} />
			<div className='flex items-center gap-2'>
				<UI.Checkbox id={checkId} checked={enabled} onCheckedChange={next => setEnabled(next === true)} />
				<UI.Label htmlFor={checkId}>Enable reminders</UI.Label>
			</div>
			<p role='status'>
				Name input: {focused ? 'Focused' : 'Not focused'}. Reminders: {enabled ? 'On' : 'Off'}.
			</p>
		</div>
	);
}

export const exampleCode =
	"import * as React from 'react';\nimport { Checkbox, Input, Label } from '@terra-symposium/styling/ui';\n\n/**\n * Renders the label component example.\n *\n * @return The live interactive example.\n */\nexport default function LabelDemo(): React.JSX.Element {\n\tconst nameId = React.useId();\n\tconst checkId = React.useId();\n\tconst [name, setName] = React.useState('Styling docs');\n\tconst [enabled, setEnabled] = React.useState(false);\n\tconst [focused, setFocused] = React.useState(false);\n\treturn (\n\t\t<div className='grid w-full max-w-sm gap-3'>\n\t\t\t<Label htmlFor={nameId}>Project name</Label>\n\t\t\t<Input id={nameId} value={name} onChange={event => setName(event.target.value)} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} />\n\t\t\t<div className='flex items-center gap-2'>\n\t\t\t\t<Checkbox id={checkId} checked={enabled} onCheckedChange={next => setEnabled(next === true)} />\n\t\t\t\t<Label htmlFor={checkId}>Enable reminders</Label>\n\t\t\t</div>\n\t\t\t<p role='status'>\n\t\t\t\tName input: {focused ? 'Focused' : 'Not focused'}. Reminders: {enabled ? 'On' : 'Off'}.\n\t\t\t</p>\n\t\t</div>\n\t);\n}";
