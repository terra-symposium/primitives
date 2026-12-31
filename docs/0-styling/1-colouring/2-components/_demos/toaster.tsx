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
		</div>
	);
}

export const exampleCode =
	"import { Toaster, Button, toast } from '@terra-symposium/styling/ui';\n\n<div className='flex flex-wrap gap-2'><Toaster closeButton /><Button size='sm' onClick={() => toast.success('Saved')}>Show toast</Button><Button size='sm' variant='secondary' onClick={() => toast.error('Unable to save', { description: 'Check your details and try again.', id: 'styling-example-error', duration: 10000 })}>Show error toast</Button></div>";
