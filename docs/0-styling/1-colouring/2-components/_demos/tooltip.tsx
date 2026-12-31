/**
 * docs/0-styling/1-colouring/2-components/_demos/tooltip.tsx
 * Demonstrates the tooltip component through a real interactive flow.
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
 * Renders the tooltip component example.
 *
 * @return The live interactive example.
 */
export default function TooltipDemo(): React.JSX.Element {
	const [status, setStatus] = React.useState('Preview closed.');
	return (
		<div className='space-y-3'>
			<UI.TooltipProvider delayDuration={250}>
				<UI.Tooltip>
					<UI.TooltipTrigger asChild>
						<UI.Button size='sm' onClick={() => setStatus('Sample preview opened locally.')}>
							Preview sample
						</UI.Button>
					</UI.TooltipTrigger>
					<UI.TooltipContent side='top' size='sm'>
						No file is uploaded.
					</UI.TooltipContent>
				</UI.Tooltip>
			</UI.TooltipProvider>
			<p role='status'>{status}</p>
		</div>
	);
}

export const exampleCode =
	"import * as React from 'react';\nimport { Button, Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@terra-symposium/styling/ui';\n\n/**\n * Renders the tooltip component example.\n *\n * @return The live interactive example.\n */\nexport default function TooltipDemo(): React.JSX.Element {\n\tconst [status, setStatus] = React.useState('Preview closed.');\n\treturn (\n\t\t<div className='space-y-3'>\n\t\t\t<TooltipProvider delayDuration={250}>\n\t\t\t\t<Tooltip>\n\t\t\t\t\t<TooltipTrigger asChild>\n\t\t\t\t\t\t<Button size='sm' onClick={() => setStatus('Sample preview opened locally.')}>\n\t\t\t\t\t\t\tPreview sample\n\t\t\t\t\t\t</Button>\n\t\t\t\t\t</TooltipTrigger>\n\t\t\t\t\t<TooltipContent side='top' size='sm'>\n\t\t\t\t\t\tNo file is uploaded.\n\t\t\t\t\t</TooltipContent>\n\t\t\t\t</Tooltip>\n\t\t\t</TooltipProvider>\n\t\t\t<p role='status'>{status}</p>\n\t\t</div>\n\t);\n}";
