/**
 * docs/0-styling/1-colouring/2-components/_demos/button-group.tsx
 * Demonstrates the button group component through a real interactive flow.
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
 * Renders the button group component example.
 *
 * @return The live interactive example.
 */
export default function ButtonGroupDemo(): React.JSX.Element {
	const [page, setPage] = React.useState(1);
	const [vertical, setVertical] = React.useState(false);
	return (
		<div className='space-y-3'>
			<UI.Toggle size='sm' pressed={vertical} onPressedChange={setVertical}>
				Vertical layout
			</UI.Toggle>
			<UI.ButtonGroup orientation={vertical ? 'vertical' : 'horizontal'} aria-label='Sample pages'>
				<UI.Button size='sm' variant='gray-outline' disabled={page === 1} onClick={() => setPage(val => val - 1)}>
					Previous
				</UI.Button>
				<UI.Button size='sm' variant='gray-outline' disabled={page === 3} onClick={() => setPage(val => val + 1)}>
					Next
				</UI.Button>
			</UI.ButtonGroup>
			<p role='status'>Page {page} of 3</p>
		</div>
	);
}

export const exampleCode =
	"import * as React from 'react';\nimport { Button, ButtonGroup, Toggle } from '@terra-symposium/styling/ui';\n\n/**\n * Renders the button group component example.\n *\n * @return The live interactive example.\n */\nexport default function ButtonGroupDemo(): React.JSX.Element {\n\tconst [page, setPage] = React.useState(1);\n\tconst [vertical, setVertical] = React.useState(false);\n\treturn (\n\t\t<div className='space-y-3'>\n\t\t\t<Toggle size='sm' pressed={vertical} onPressedChange={setVertical}>\n\t\t\t\tVertical layout\n\t\t\t</Toggle>\n\t\t\t<ButtonGroup orientation={vertical ? 'vertical' : 'horizontal'} aria-label='Sample pages'>\n\t\t\t\t<Button size='sm' variant='gray-outline' disabled={page === 1} onClick={() => setPage(val => val - 1)}>\n\t\t\t\t\tPrevious\n\t\t\t\t</Button>\n\t\t\t\t<Button size='sm' variant='gray-outline' disabled={page === 3} onClick={() => setPage(val => val + 1)}>\n\t\t\t\t\tNext\n\t\t\t\t</Button>\n\t\t\t</ButtonGroup>\n\t\t\t<p role='status'>Page {page} of 3</p>\n\t\t</div>\n\t);\n}";
