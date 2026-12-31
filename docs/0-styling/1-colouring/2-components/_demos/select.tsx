/**
 * docs/0-styling/1-colouring/2-components/_demos/select.tsx
 * Shows the select component in the shared Styling gallery.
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
 * Renders the select component example.
 *
 * @param variant - Appearance variant selected in the workbench.
 *
 * @return Renders the example and returns its React element.
 */
function SelectDemo({ variant }: { variant?: string }): React.JSX.Element {
	const [val, setVal] = React.useState('design');
	return (
		<div className='space-y-2'>
			<UI.Select value={val} onValueChange={setVal}>
				<UI.SelectTrigger variant={variant as React.ComponentProps<typeof UI.SelectTrigger>['variant']} aria-label='Team'>
					<UI.SelectVal placeholder='Choose a team' />
				</UI.SelectTrigger>
				<UI.SelectContent>
					<UI.SelectGroup>
						<UI.SelectLabel>Product</UI.SelectLabel>
						<UI.SelectItem value='design'>Design team</UI.SelectItem>
						<UI.SelectItem value='engineering'>Engineering</UI.SelectItem>
					</UI.SelectGroup>
					<UI.SelectSeparator />
					<UI.SelectGroup>
						<UI.SelectLabel>Operations</UI.SelectLabel>
						<UI.SelectItem value='support'>Support</UI.SelectItem>
						<UI.SelectItem value='archive' disabled>
							Archived team
						</UI.SelectItem>
					</UI.SelectGroup>
				</UI.SelectContent>
			</UI.Select>
			<p role='status'>Selected: {val}</p>
		</div>
	);
}
export default SelectDemo;

export const exampleCode =
	"import * as React from 'react';\n\nimport { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectSeparator, SelectTrigger, SelectVal } from '@terra-symposium/styling/ui';\n\n\n/**\n * Renders the select component example.\n *\n * @param variant - Appearance variant selected in the workbench.\n *\n * @return Renders the example and returns its React element.\n */\nfunction SelectDemo({ variant }: { variant?: string }): React.JSX.Element {\n\tconst [val, setVal] = React.useState('design');\n\treturn (\n\t\t<div className='space-y-2'>\n\t\t\t<Select value={val} onValueChange={setVal}>\n\t\t\t\t<SelectTrigger variant={variant as React.ComponentProps<typeof SelectTrigger>['variant']} aria-label='Team'>\n\t\t\t\t\t<SelectVal placeholder='Choose a team' />\n\t\t\t\t</SelectTrigger>\n\t\t\t\t<SelectContent>\n\t\t\t\t\t<SelectGroup>\n\t\t\t\t\t\t<SelectLabel>Product</SelectLabel>\n\t\t\t\t\t\t<SelectItem value='design'>Design team</SelectItem>\n\t\t\t\t\t\t<SelectItem value='engineering'>Engineering</SelectItem>\n\t\t\t\t\t</SelectGroup>\n\t\t\t\t\t<SelectSeparator />\n\t\t\t\t\t<SelectGroup>\n\t\t\t\t\t\t<SelectLabel>Operations</SelectLabel>\n\t\t\t\t\t\t<SelectItem value='support'>Support</SelectItem>\n\t\t\t\t\t\t<SelectItem value='archive' disabled>\n\t\t\t\t\t\t\tArchived team\n\t\t\t\t\t\t</SelectItem>\n\t\t\t\t\t</SelectGroup>\n\t\t\t\t</SelectContent>\n\t\t\t</Select>\n\t\t\t<p role='status'>Selected: {val}</p>\n\t\t</div>\n\t);\n}\nexport default SelectDemo;";
