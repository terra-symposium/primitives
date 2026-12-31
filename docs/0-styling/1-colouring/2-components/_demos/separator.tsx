/**
 * docs/0-styling/1-colouring/2-components/_demos/separator.tsx
 * Demonstrates the separator component through a real interactive flow.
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
 * Renders the separator component example.
 *
 * @return The live interactive example.
 */
export default function SeparatorDemo(): React.JSX.Element {
	const [vertical, setVertical] = React.useState(false);
	const [semantic, setSemantic] = React.useState(false);
	const [status, setStatus] = React.useState('No action selected.');
	return (
		<div className='space-y-3'>
			<div className='flex flex-wrap gap-2'>
				<UI.Toggle size='sm' pressed={vertical} onPressedChange={setVertical}>
					Vertical divider
				</UI.Toggle>
				<UI.Toggle size='sm' pressed={semantic} onPressedChange={setSemantic}>
					Expose separation
				</UI.Toggle>
			</div>
			<div className={vertical ? 'flex w-fit items-stretch gap-3' : 'grid w-full max-w-xs gap-3'}>
				<UI.Button size='sm' variant='gray-outline' onClick={() => setStatus('Account selected.')}>
					Account
				</UI.Button>
				<UI.Separator orientation={vertical ? 'vertical' : 'horizontal'} decorative={!semantic} className={vertical ? 'h-auto self-stretch' : undefined} />
				<UI.Button size='sm' variant='gray-outline' onClick={() => setStatus('Preferences selected.')}>
					Preferences
				</UI.Button>
			</div>
			<p role='status'>{status}</p>
		</div>
	);
}

export const exampleCode =
	"import * as React from 'react';\nimport { Button, Separator, Toggle } from '@terra-symposium/styling/ui';\n\n/**\n * Renders the separator component example.\n *\n * @return The live interactive example.\n */\nexport default function SeparatorDemo(): React.JSX.Element {\n\tconst [vertical, setVertical] = React.useState(false);\n\tconst [semantic, setSemantic] = React.useState(false);\n\tconst [status, setStatus] = React.useState('No action selected.');\n\treturn (\n\t\t<div className='space-y-3'>\n\t\t\t<div className='flex flex-wrap gap-2'>\n\t\t\t\t<Toggle size='sm' pressed={vertical} onPressedChange={setVertical}>\n\t\t\t\t\tVertical divider\n\t\t\t\t</Toggle>\n\t\t\t\t<Toggle size='sm' pressed={semantic} onPressedChange={setSemantic}>\n\t\t\t\t\tExpose separation\n\t\t\t\t</Toggle>\n\t\t\t</div>\n\t\t\t<div className={vertical ? 'flex w-fit items-stretch gap-3' : 'grid w-full max-w-xs gap-3'}>\n\t\t\t\t<Button size='sm' variant='gray-outline' onClick={() => setStatus('Account selected.')}>\n\t\t\t\t\tAccount\n\t\t\t\t</Button>\n\t\t\t\t<Separator orientation={vertical ? 'vertical' : 'horizontal'} decorative={!semantic} className={vertical ? 'h-auto self-stretch' : undefined} />\n\t\t\t\t<Button size='sm' variant='gray-outline' onClick={() => setStatus('Preferences selected.')}>\n\t\t\t\t\tPreferences\n\t\t\t\t</Button>\n\t\t\t</div>\n\t\t\t<p role='status'>{status}</p>\n\t\t</div>\n\t);\n}";
