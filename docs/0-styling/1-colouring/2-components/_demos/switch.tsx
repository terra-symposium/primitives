/**
 * docs/0-styling/1-colouring/2-components/_demos/switch.tsx
 * Shows the switch component in the shared Styling gallery.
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
 * Renders an immediate controlled setting and an unknown state.
 *
 * @return A labelled binary control and a disabled mixed-state example.
 */
export default function Demo(): React.JSX.Element {
	const [enabled, setEnabled] = React.useState(true);
	return (
		<div className='space-y-2'>
			<div className='flex items-center gap-2'>
				<UI.Switch id='switch-demo' checked={enabled} onCheckedChange={setEnabled} />
				<UI.Label htmlFor='switch-demo'>Enable notifications</UI.Label>
			</div>
			<p role='status'>Notifications {enabled ? 'enabled' : 'disabled'} locally.</p>
			<div className='flex items-center gap-2'>
				<UI.Switch id='switch-mixed' checked={null} disabled />
				<UI.Label htmlFor='switch-mixed'>Setting not yet known</UI.Label>
			</div>
		</div>
	);
}

export const exampleCode =
	"import * as React from 'react';\nimport { Label, Switch } from '@terra-symposium/styling/ui';\n\n/**\n * Renders an immediate controlled setting and an unknown state.\n *\n * @return A labelled binary control and a disabled mixed-state example.\n */\nexport default function Demo(): React.JSX.Element {\n const [enabled,setEnabled]=React.useState(true);\n return <div className='space-y-2'>\n  <div className='flex items-center gap-2'><Switch id='switch-demo' checked={enabled} onCheckedChange={setEnabled}/><Label htmlFor='switch-demo'>Enable notifications</Label></div>\n  <p role='status'>Notifications {enabled?'enabled':'disabled'} locally.</p>\n  <div className='flex items-center gap-2'><Switch id='switch-mixed' checked={null} disabled/><Label htmlFor='switch-mixed'>Setting not yet known</Label></div>\n </div>;\n}";
