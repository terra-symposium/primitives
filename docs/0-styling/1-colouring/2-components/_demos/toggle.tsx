/**
 * docs/0-styling/1-colouring/2-components/_demos/toggle.tsx
 * Demonstrates the toggle component through a real interactive flow.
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
 * Renders the toggle component example.
 *
 * @param variant - Appearance variant selected in the workbench.
 *
 * @return The live interactive example.
 */
export default function ToggleDemo({ variant }: { variant?: string }): React.JSX.Element {
	const [bold, setBold] = React.useState(false);
	const [italic, setItalic] = React.useState(false);
	return (
		<div className='space-y-3'>
			<UI.ButtonGroup aria-label='Text formatting'>
				<UI.Toggle size='sm' aria-label='Bold' variant={variant as React.ComponentProps<typeof UI.Toggle>['variant']} pressed={bold} onPressedChange={setBold}>
					Bold
				</UI.Toggle>
				<UI.Toggle size='sm' aria-label='Italic' variant={variant as React.ComponentProps<typeof UI.Toggle>['variant']} pressed={italic} onPressedChange={setItalic}>
					Italic
				</UI.Toggle>
				<UI.Toggle size='sm' aria-label='Underline (unavailable)' disabled>
					Underline
				</UI.Toggle>
			</UI.ButtonGroup>
			<p className={`${bold ? 'font-bold' : 'font-normal'} ${italic ? 'italic' : 'not-italic'}`}>Sample formatted text</p>
			<p role='status'>
				Bold: {bold ? 'On' : 'Off'}. Italic: {italic ? 'On' : 'Off'}.
			</p>
		</div>
	);
}

export const exampleCode =
	"import * as React from 'react';\nimport { ButtonGroup, Toggle } from '@terra-symposium/styling/ui';\n\n/**\n * Renders the toggle component example.\n *\n * @param variant - Appearance variant selected in the workbench.\n *\n * @return The live interactive example.\n */\nexport default function ToggleDemo({ variant }: { variant?: string }): React.JSX.Element {\n\tconst [bold, setBold] = React.useState(false);\n\tconst [italic, setItalic] = React.useState(false);\n\treturn (\n\t\t<div className='space-y-3'>\n\t\t\t<ButtonGroup aria-label='Text formatting'>\n\t\t\t\t<Toggle size='sm' aria-label='Bold' variant={variant as React.ComponentProps<typeof Toggle>['variant']} pressed={bold} onPressedChange={setBold}>\n\t\t\t\t\tBold\n\t\t\t\t</Toggle>\n\t\t\t\t<Toggle size='sm' aria-label='Italic' variant={variant as React.ComponentProps<typeof Toggle>['variant']} pressed={italic} onPressedChange={setItalic}>\n\t\t\t\t\tItalic\n\t\t\t\t</Toggle>\n\t\t\t\t<Toggle size='sm' aria-label='Underline (unavailable)' disabled>\n\t\t\t\t\tUnderline\n\t\t\t\t</Toggle>\n\t\t\t</ButtonGroup>\n\t\t\t<p className={`${bold ? 'font-bold' : 'font-normal'} ${italic ? 'italic' : 'not-italic'}`}>Sample formatted text</p>\n\t\t\t<p role='status'>\n\t\t\t\tBold: {bold ? 'On' : 'Off'}. Italic: {italic ? 'On' : 'Off'}.\n\t\t\t</p>\n\t\t</div>\n\t);\n}";
