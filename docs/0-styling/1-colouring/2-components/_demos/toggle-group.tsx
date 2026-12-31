/**
 * docs/0-styling/1-colouring/2-components/_demos/toggle-group.tsx
 * Shows the toggle group component in the shared Styling gallery.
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
 * Renders alignment and formatting choices with local state.
 *
 * @return Two controlled choice groups and the formatted paragraph.
 */
export default function Demo(): React.JSX.Element {
	const [align, setAlign] = React.useState('center');
	const [fmts, setFmts] = React.useState<string[]>([]);
	return (
		<div className='w-full space-y-3'>
			<UI.ToggleGroup type='single' value={align} onValueChange={v => v && setAlign(v)} aria-label='Alignment'>
				<UI.ToggleGroupItem value='left'>Left</UI.ToggleGroupItem>
				<UI.ToggleGroupItem value='center'>Center</UI.ToggleGroupItem>
				<UI.ToggleGroupItem value='right'>Right</UI.ToggleGroupItem>
			</UI.ToggleGroup>
			<UI.ToggleGroup type='multiple' value={fmts} onValueChange={setFmts} aria-label='Formatting'>
				<UI.ToggleGroupItem value='bold'>Bold</UI.ToggleGroupItem>
				<UI.ToggleGroupItem value='italic'>Italic</UI.ToggleGroupItem>
			</UI.ToggleGroup>
			<UI.Card variant='gray-tonal'>
				<UI.CardContent>
					<p style={{ textAlign: align as 'left' | 'center' | 'right', fontWeight: fmts.includes('bold') ? 'bold' : 'normal', fontStyle: fmts.includes('italic') ? 'italic' : 'normal' }}>
						Example paragraph
					</p>
				</UI.CardContent>
			</UI.Card>
		</div>
	);
}

export const exampleCode =
	"import * as React from 'react';\nimport { Card, CardContent, ToggleGroup, ToggleGroupItem } from '@terra-symposium/styling/ui';\n\nexport default function Demo(): React.JSX.Element {\n const [align,setAlign]=React.useState('center');\n const [fmts,setFmts]=React.useState<string[]>([]);\n return <div className='w-full space-y-3'>\n <ToggleGroup type='single' value={align} onValueChange={v=>v&&setAlign(v)} aria-label='Alignment'><ToggleGroupItem value='left'>Left</ToggleGroupItem><ToggleGroupItem value='center'>Center</ToggleGroupItem><ToggleGroupItem value='right'>Right</ToggleGroupItem></ToggleGroup>\n <ToggleGroup type='multiple' value={fmts} onValueChange={setFmts} aria-label='Formatting'><ToggleGroupItem value='bold'>Bold</ToggleGroupItem><ToggleGroupItem value='italic'>Italic</ToggleGroupItem></ToggleGroup>\n <Card variant='gray-tonal'><CardContent><p style={{textAlign:align as 'left'|'center'|'right',fontWeight:fmts.includes('bold')?'bold':'normal',fontStyle:fmts.includes('italic')?'italic':'normal'}}>Example paragraph</p></CardContent></Card>\n </div>;\n}";
