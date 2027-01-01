/**
 * docs/0-styling/1-colouring/2-components/_demos/button.tsx
 * Shows the button component in the shared Styling gallery.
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
 * Renders the button component example.
 *
 * @return Renders the example and returns its React element.
 */
function ButtonDemo(): React.JSX.Element {
	const [status, setStatus] = React.useState('No action yet.');
	const [loading, setLoading] = React.useState(false);
	return (
		<div className='space-y-3'>
			<div className='flex flex-wrap items-center gap-2'>
				<UI.Button
					variant='primary-saturated'
					size='sm'
					loading={loading}
					onClick={async () => {
						setLoading(true);
						await new Promise(res => setTimeout(res, 700));
						setLoading(false);
						setStatus('Saved locally.');
					}}
				>
					Save
				</UI.Button>
				<UI.Button variant='secondary-outline' size='sm' onClick={() => setStatus('Cancelled.')}>
					Cancel
				</UI.Button>
				<UI.Button size='sm' disabled>
					Unavailable
				</UI.Button>
				<UI.ButtonLink size='sm' variant='underline' href={`${import.meta.env.BASE_URL}0-styling/1-colouring/2-components/`}>
					Browse components
				</UI.ButtonLink>
			</div>
			<p role='status'>{status}</p>
		</div>
	);
}
export default ButtonDemo;

export const exampleCode =
	"import * as React from 'react';\n\nimport { Button, ButtonLink } from '@terra-symposium/styling/ui';\n\n\n/**\n * Renders the button component example.\n *\n * @return Renders the example and returns its React element.\n */\nfunction ButtonDemo(): React.JSX.Element {\n\tconst [status,setStatus] = React.useState('No action yet.');\n\tconst [loading,setLoading] = React.useState(false);\n\treturn <div className='space-y-3'>\n\t\t<div className='flex flex-wrap items-center gap-2'>\n\t\t\t<Button variant='primary-saturated' size='sm' loading={loading} onClick={async()=>{setLoading(true);await new Promise(res=>setTimeout(res,700));setLoading(false);setStatus('Saved locally.');}}>Save</Button>\n\t\t\t<Button variant='secondary-outline' size='sm' onClick={()=>setStatus('Cancelled.')}>Cancel</Button>\n\t\t\t<Button size='sm' disabled>Unavailable</Button>\n\t\t\t<ButtonLink size='sm' variant='underline' href={`${import.meta.env.BASE_URL}0-styling/1-colouring/2-components/`}>Browse components</ButtonLink>\n\t\t</div><p role='status'>{status}</p>\n\t</div>;\n}\nexport default ButtonDemo;";
