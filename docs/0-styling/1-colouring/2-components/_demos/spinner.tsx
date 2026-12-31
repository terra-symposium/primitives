/**
 * docs/0-styling/1-colouring/2-components/_demos/spinner.tsx
 * Demonstrates the spinner component through a real interactive flow.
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
 * Renders the spinner component example.
 *
 * @return The live interactive example.
 */
export default function SpinnerDemo(): React.JSX.Element {
	const [loading, setLoading] = React.useState(false);
	const [status, setStatus] = React.useState('Ready to load.');
	return (
		<div className='space-y-3'>
			<UI.Button
				size='sm'
				disabled={loading}
				onClick={async () => {
					if (loading) return;
					setLoading(true);
					setStatus('Loading sample…');
					await new Promise(res => setTimeout(res, 1000));
					setLoading(false);
					setStatus('Sample loaded.');
				}}
			>
				Load sample
			</UI.Button>
			<div className='flex items-center gap-2' aria-busy={loading}>
				{loading && <UI.Spinner aria-label='Loading sample' />}
				<p role='status'>{status}</p>
			</div>
		</div>
	);
}

export const exampleCode =
	"import * as React from 'react';\nimport { Button, Spinner } from '@terra-symposium/styling/ui';\n\n/**\n * Renders the spinner component example.\n *\n * @return The live interactive example.\n */\nexport default function SpinnerDemo(): React.JSX.Element {\n\tconst [loading, setLoading] = React.useState(false);\n\tconst [status, setStatus] = React.useState('Ready to load.');\n\treturn (\n\t\t<div className='space-y-3'>\n\t\t\t<Button\n\t\t\t\tsize='sm'\n\t\t\t\tdisabled={loading}\n\t\t\t\tonClick={async () => {\n\t\t\t\t\tif (loading) return;\n\t\t\t\t\tsetLoading(true);\n\t\t\t\t\tsetStatus('Loading sample…');\n\t\t\t\t\tawait new Promise(res => setTimeout(res, 1000));\n\t\t\t\t\tsetLoading(false);\n\t\t\t\t\tsetStatus('Sample loaded.');\n\t\t\t\t}}\n\t\t\t>\n\t\t\t\tLoad sample\n\t\t\t</Button>\n\t\t\t<div className='flex items-center gap-2' aria-busy={loading}>\n\t\t\t\t{loading && <Spinner aria-label='Loading sample' />}\n\t\t\t\t<p role='status'>{status}</p>\n\t\t\t</div>\n\t\t</div>\n\t);\n}";
