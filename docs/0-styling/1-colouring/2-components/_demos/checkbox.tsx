/**
 * docs/0-styling/1-colouring/2-components/_demos/checkbox.tsx
 * Shows the checkbox component in the shared Styling gallery.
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
 * Renders controlled independent and mixed collection checkboxes.
 *
 * @return An interactive checkbox group with current local selection.
 */
export default function Demo(): React.JSX.Element {
	const [notifications, setNotifications] = React.useState(true);
	const [selected, setSelected] = React.useState([true, false]);
	const all = selected.every(Boolean),
		some = selected.some(Boolean);
	return (
		<div className='space-y-3'>
			<div className='flex items-center gap-2'>
				<UI.Checkbox id='checkbox-demo' checked={notifications} onCheckedChange={v => setNotifications(v === true)} />
				<UI.Label htmlFor='checkbox-demo'>Enable notifications</UI.Label>
			</div>
			<div className='flex items-center gap-2'>
				<UI.Checkbox id='checkbox-all' checked={all ? true : some ? 'indeterminate' : false} onCheckedChange={v => setSelected([v === true, v === true])} />
				<UI.Label htmlFor='checkbox-all'>Select all projects</UI.Label>
			</div>
			{['Alpha', 'Beta'].map((label, i) => (
				<div key={label} className='flex items-center gap-2 pl-5'>
					<UI.Checkbox id={'checkbox-project-' + i} checked={selected[i]} onCheckedChange={v => setSelected(items => items.map((x, n) => (n === i ? v === true : x)))} />
					<UI.Label htmlFor={'checkbox-project-' + i}>{label}</UI.Label>
				</div>
			))}
			<p role='status'>{selected.filter(Boolean).length} projects selected</p>
		</div>
	);
}

export const exampleCode =
	"import * as React from 'react';\nimport { Checkbox, Label } from '@terra-symposium/styling/ui';\n\n/**\n * Renders controlled independent and mixed collection checkboxes.\n *\n * @return An interactive checkbox group with current local selection.\n */\nexport default function Demo(): React.JSX.Element {\n const [notifications,setNotifications]=React.useState(true);\n const [selected,setSelected]=React.useState([true,false]);\n const all=selected.every(Boolean), some=selected.some(Boolean);\n return <div className='space-y-3'>\n  <div className='flex items-center gap-2'><Checkbox id='checkbox-demo' checked={notifications} onCheckedChange={v=>setNotifications(v===true)}/><Label htmlFor='checkbox-demo'>Enable notifications</Label></div>\n  <div className='flex items-center gap-2'><Checkbox id='checkbox-all' checked={all?true:some?'indeterminate':false} onCheckedChange={v=>setSelected([v===true,v===true])}/><Label htmlFor='checkbox-all'>Select all projects</Label></div>\n  {['Alpha','Beta'].map((label,i)=><div key={label} className='flex items-center gap-2 pl-5'><Checkbox id={'checkbox-project-'+i} checked={selected[i]} onCheckedChange={v=>setSelected(items=>items.map((x,n)=>n===i?v===true:x))}/><Label htmlFor={'checkbox-project-'+i}>{label}</Label></div>)}\n  <p role='status'>{selected.filter(Boolean).length} projects selected</p>\n </div>;\n}";
