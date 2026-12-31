/**
 * docs/0-styling/1-colouring/2-components/_demos/progress.tsx
 * Shows the progress component in the shared Styling gallery.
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

// hygiene-ignore single-use -- Keep this named React component boundary in the eager demo registry; stable component identity preserves hook ownership and reconciliation state.
/**
 * Renders the progress component example.
 *
 * @return Renders the example and returns its React element.
 */
function ProgressDemo(): React.JSX.Element {
	const [val, setVal] = React.useState(40);
	return (
		<div className='space-y-2'>
			<UI.Progress value={val} aria-label='Example progress' />
			<p role='status'>{val}% complete</p>
			<div className='flex gap-2'>
				<UI.Button size='sm' disabled={val === 100} onClick={() => setVal(v => Math.min(100, v + 20))}>
					Advance
				</UI.Button>
				<UI.Button size='sm' variant='gray-ghost' onClick={() => setVal(0)}>
					Reset
				</UI.Button>
			</div>
		</div>
	);
}
export default ProgressDemo;

export const exampleCode =
	"import * as React from 'react';\n\nimport { Button, Progress } from '@terra-symposium/styling/ui';\n\n\n/**\n * Renders the progress component example.\n *\n * @return Renders the example and returns its React element.\n */\nfunction ProgressDemo(): React.JSX.Element {\n\tconst [val,setVal] = React.useState(40);\n\treturn <div className='space-y-2'><Progress value={val} aria-label='Example progress' /><p role='status'>{val}% complete</p><div className='flex gap-2'><Button size='sm' disabled={val===100} onClick={()=>setVal(v=>Math.min(100,v+20))}>Advance</Button><Button size='sm' variant='gray-ghost' onClick={()=>setVal(0)}>Reset</Button></div></div>;\n}\nexport default ProgressDemo;";
