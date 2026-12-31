/**
 * docs/0-styling/1-colouring/2-components/_demos/toaster.tsx
 * Shows the toaster component in the shared Styling gallery.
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
 * Renders the toaster component example.
 *
 * @return Renders the example and returns its React element.
 */
export default function Demo(): React.JSX.Element {
	return (
		<div className='flex flex-wrap gap-2'>
			<UI.Toaster closeButton />
			<UI.Button size='sm' onClick={() => UI.toast.success('Saved')}>
				Show toast
			</UI.Button>
			<UI.Button size='sm' variant='secondary' onClick={() => UI.toast.error('Unable to save', { description: 'Check your details and try again.', id: 'styling-example-error', duration: 10000 })}>
				Show error toast
			</UI.Button>
			<UI.Button
				size='sm'
				variant='gray-ghost'
				onClick={() => UI.toast.promise(new Promise<string>(res => setTimeout(() => res('Saved'), 800)), { loading: 'Saving…', success: 'Saved', error: 'Unable to save' })}
			>
				Async toast
			</UI.Button>
			<UI.Button size='sm' variant='gray-ghost' onClick={() => UI.toast.dismiss('styling-example-error')}>
				Dismiss error
			</UI.Button>
		</div>
	);
}

export const exampleCode =
	"import * as React from 'react';\n\nimport { Button, Toaster, toast } from '@terra-symposium/styling/ui';\n\n\n/**\n * Renders the toaster component example.\n *\n * @return Renders the example and returns its React element.\n */\nexport default function Demo(): React.JSX.Element {\n\treturn (\n\t\t<div className='flex flex-wrap gap-2'>\n\t\t\t<Toaster closeButton />\n\t\t\t<Button size='sm' onClick={() => toast.success('Saved')}>\n\t\t\t\tShow toast\n\t\t\t</Button>\n\t\t\t<Button size='sm' variant='secondary' onClick={() => toast.error('Unable to save', { description: 'Check your details and try again.', id: 'styling-example-error', duration: 10000 })}>\n\t\t\t\tShow error toast\n\t\t\t</Button>\n\t\t<Button size='sm' variant='gray-ghost' onClick={()=>toast.promise(new Promise<string>(res=>setTimeout(()=>res('Saved'),800)),{loading:'Saving…',success:'Saved',error:'Unable to save'})}>Async toast</Button>\n\t\t\t<Button size='sm' variant='gray-ghost' onClick={()=>toast.dismiss('styling-example-error')}>Dismiss error</Button>\n\t\t</div>\n\t);\n}";
