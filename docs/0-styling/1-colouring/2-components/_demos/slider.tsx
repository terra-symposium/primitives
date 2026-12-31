/**
 * docs/0-styling/1-colouring/2-components/_demos/slider.tsx
 * Shows the slider component in the shared Styling gallery.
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
 * Renders a controlled, bounded volume slider.
 *
 * @return A labelled slider and live numeric volume readout.
 */
export default function Demo(): React.JSX.Element {
	const [val, setVal] = React.useState([55]);
	return (
		<div className='w-full max-w-sm space-y-3'>
			<UI.Label>Volume: {val[0]}%</UI.Label>
			<UI.Slider value={val} onValueChange={setVal} min={0} max={100} step={5} aria-label='Volume' />
			<p role='status'>Volume {val[0]}%</p>
		</div>
	);
}

export const exampleCode =
	"import * as React from 'react';\nimport { Label, Slider } from '@terra-symposium/styling/ui';\n\nexport default function Demo(): React.JSX.Element {\n const [val,setVal]=React.useState([55]);\n return <div className='w-full max-w-sm space-y-3'><Label>Volume: {val[0]}%</Label><Slider value={val} onValueChange={setVal} min={0} max={100} step={5} aria-label='Volume' /><p role='status'>Volume {val[0]}%</p></div>;\n}";
