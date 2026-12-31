/**
 * docs/0-styling/1-colouring/2-components/_demos/alert.tsx
 * Shows the alert component in the shared Styling gallery.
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
 * Renders the alert component example.
 *
 * @return Renders the example and returns its React element.
 */
export default function Demo(): React.JSX.Element {
	return (
		<div className='space-y-2'>
			<UI.AlertInfo title='Information'>Your changes are still a draft.</UI.AlertInfo>
			<UI.AlertSuccess title='Saved'>The action completed successfully.</UI.AlertSuccess>
			<UI.AlertWarning title='Review required'>A required commitment is approaching.</UI.AlertWarning>
			<UI.AlertError title='Unable to save'>Correct the highlighted fields and retry.</UI.AlertError>
		</div>
	);
}

export const exampleCode =
	"import * as React from 'react';\n\nimport { AlertError, AlertInfo, AlertSuccess, AlertWarning } from '@terra-symposium/styling/ui';\n\n\n/**\n * Renders the alert component example.\n *\n * @return Renders the example and returns its React element.\n */\nexport default function Demo(): React.JSX.Element {\n\treturn <div className='space-y-2'>\n\t\t<AlertInfo title='Information'>Your changes are still a draft.</AlertInfo>\n\t\t<AlertSuccess title='Saved'>The action completed successfully.</AlertSuccess>\n\t\t<AlertWarning title='Review required'>A required commitment is approaching.</AlertWarning>\n\t\t<AlertError title='Unable to save'>Correct the highlighted fields and retry.</AlertError>\n\t</div>;\n}";
