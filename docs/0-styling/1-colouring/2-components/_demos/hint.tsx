/**
 * docs/0-styling/1-colouring/2-components/_demos/hint.tsx
 * Demonstrates the hint component through a real interactive flow.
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
 * Renders the hint component example.
 *
 * @return The live interactive example.
 */
export default function HintDemo(): React.JSX.Element {
	const [selected, setSelected] = React.useState(false);
	const [status, setStatus] = React.useState('No export requested.');
	return (
		<div className='space-y-3'>
			<UI.Toggle size='sm' pressed={selected} onPressedChange={setSelected}>
				Select sample
			</UI.Toggle>
			<p>{selected ? 'Sample selected.' : 'Select a sample to enable export.'}</p>
			<UI.Hint content={selected ? 'Exports only the local preview.' : 'A sample must be selected first.'} disabledTrigger={!selected}>
				<UI.Button size='sm' disabled={!selected} onClick={() => setStatus('Local sample exported.')}>
					Export sample
				</UI.Button>
			</UI.Hint>
			<p role='status'>{status}</p>
		</div>
	);
}

export const exampleCode =
	"import * as React from 'react';\nimport { Button, Hint, Toggle } from '@terra-symposium/styling/ui';\n\n/**\n * Renders the hint component example.\n *\n * @return The live interactive example.\n */\nexport default function HintDemo(): React.JSX.Element {\n\tconst [selected, setSelected] = React.useState(false);\n\tconst [status, setStatus] = React.useState('No export requested.');\n\treturn (\n\t\t<div className='space-y-3'>\n\t\t\t<Toggle size='sm' pressed={selected} onPressedChange={setSelected}>\n\t\t\t\tSelect sample\n\t\t\t</Toggle>\n\t\t\t<p>{selected ? 'Sample selected.' : 'Select a sample to enable export.'}</p>\n\t\t\t<Hint content={selected ? 'Exports only the local preview.' : 'A sample must be selected first.'} disabledTrigger={!selected}>\n\t\t\t\t<Button size='sm' disabled={!selected} onClick={() => setStatus('Local sample exported.')}>\n\t\t\t\t\tExport sample\n\t\t\t\t</Button>\n\t\t\t</Hint>\n\t\t\t<p role='status'>{status}</p>\n\t\t</div>\n\t);\n}";
