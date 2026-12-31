/**
 * docs/0-styling/1-colouring/2-components/_demos/docs-toolbar-frame.tsx
 * Shows the docs toolbar frame component in the shared Styling gallery.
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
 * Renders a shared document toolbar with local revision controls.
 *
 * @return A toolbar with undo/redo actions and their current revision.
 */
export default function Demo(): React.JSX.Element {
	const [count, setCount] = React.useState(1);
	return (
		<div className='w-full py-6'>
			<UI.DocsToolbarFrame>
				<UI.ButtonGroup>
					<UI.Button size='sm' disabled={count === 0} onClick={() => setCount(n => n - 1)}>
						Undo
					</UI.Button>
					<UI.Button size='sm' disabled={count === 3} onClick={() => setCount(n => n + 1)}>
						Redo
					</UI.Button>
				</UI.ButtonGroup>
				<span role='status'>Revision {count}</span>
			</UI.DocsToolbarFrame>
			<p>Local draft revision {count}; no document is written.</p>
		</div>
	);
}

export const exampleCode =
	"import * as React from 'react';\nimport { Button, ButtonGroup, DocsToolbarFrame } from '@terra-symposium/styling/ui';\n\nexport default function Demo(): React.JSX.Element {\n const [count,setCount]=React.useState(1);\n return <div className='w-full py-6'><DocsToolbarFrame>\n  <ButtonGroup><Button size='sm' disabled={count===0} onClick={()=>setCount(n=>n-1)}>Undo</Button><Button size='sm' disabled={count===3} onClick={()=>setCount(n=>n+1)}>Redo</Button></ButtonGroup>\n  <span role='status'>Revision {count}</span>\n </DocsToolbarFrame><p>Local draft revision {count}; no document is written.</p></div>;\n}";
