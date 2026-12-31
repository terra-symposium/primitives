/**
 * docs/0-styling/1-colouring/2-components/_demos/marquee.tsx
 * Shows the marquee component in the shared Styling gallery.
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
 * Renders a moving row of repeated terms.
 *
 * @return A native marquee with hover, pointer, and keyboard pause.
 */
export default function Demo(): React.JSX.Element {
	return (
		<div className='w-full overflow-hidden'>
			<UI.Marquee terms={['Discover', 'Build', 'Review']} duration={2500} pauseOnHover pauseOnClick rows={1} />
		</div>
	);
}

export const exampleCode =
	"import * as React from 'react';\nimport { Marquee } from '@terra-symposium/styling/ui';\n\nexport default function Demo(): React.JSX.Element {\n return <div className='w-full overflow-hidden'><Marquee terms={['Discover','Build','Review']} duration={2500} pauseOnHover pauseOnClick rows={1} /></div>;\n}";
