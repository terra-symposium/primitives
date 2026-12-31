/**
 * docs/0-styling/1-colouring/2-components/_demos/calendar.tsx
 * Shows the calendar component in the shared Styling gallery.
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
 * Renders the calendar component example.
 *
 * @return Renders the example and returns its React element.
 */
export default function Demo(): React.JSX.Element {
	const [date, setDate] = React.useState<Date | undefined>(new Date(2027, 0, 5));
	const [range, setRange] = React.useState<{ from: Date | undefined; to?: Date } | undefined>();
	const [rangeMode, setRangeMode] = React.useState(false);
	return (
		<div className='space-y-2'>
			<UI.Button size='sm' variant='gray-outline' onClick={() => setRangeMode(v => !v)}>
				{rangeMode ? 'Choose single date' : 'Choose date range'}
			</UI.Button>
			{rangeMode ? (
				<UI.Calendar mode='range' defaultMonth={new Date(2027, 0, 1)} selected={range} onSelect={setRange} disabled={{ before: new Date(2027, 0, 1) }} />
			) : (
				<UI.Calendar mode='single' defaultMonth={new Date(2027, 0, 1)} selected={date} onSelect={setDate} disabled={{ before: new Date(2027, 0, 1) }} />
			)}
			<p role='status'>
				{rangeMode ? `Range: ${range?.from?.toLocaleDateString('en-AU') ?? 'Start'} – ${range?.to?.toLocaleDateString('en-AU') ?? 'End'}` : `Selected: ${date?.toLocaleDateString('en-AU') ?? 'None'}`}
			</p>
		</div>
	);
}

export const exampleCode =
	"import * as React from 'react';\n\nimport { Button, Calendar } from '@terra-symposium/styling/ui';\n\n\n/**\n * Renders the calendar component example.\n *\n * @return Renders the example and returns its React element.\n */\nexport default function Demo(): React.JSX.Element {\n\tconst [date,setDate] = React.useState<Date | undefined>(new Date(2027,0,5));\n\tconst [range,setRange] = React.useState<{from:Date|undefined;to?:Date}|undefined>();\n\tconst [rangeMode,setRangeMode] = React.useState(false);\n\treturn <div className='space-y-2'>\n\t\t<Button size='sm' variant='gray-outline' onClick={()=>setRangeMode(v=>!v)}>{rangeMode?'Choose single date':'Choose date range'}</Button>\n\t\t{rangeMode ? <Calendar mode='range' defaultMonth={new Date(2027,0,1)} selected={range} onSelect={setRange} disabled={{before:new Date(2027,0,1)}} /> : <Calendar mode='single' defaultMonth={new Date(2027,0,1)} selected={date} onSelect={setDate} disabled={{before:new Date(2027,0,1)}} />}\n\t\t<p role='status'>{rangeMode ? `Range: ${range?.from?.toLocaleDateString('en-AU') ?? 'Start'} – ${range?.to?.toLocaleDateString('en-AU') ?? 'End'}` : `Selected: ${date?.toLocaleDateString('en-AU') ?? 'None'}`}</p>\n\t</div>;\n}";
