/**
 * docs/0-styling/1-colouring/2-components/_demos/skeleton.tsx
 * Shows the skeleton component in the shared Styling gallery.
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
 * Renders the skeleton component example.
 *
 * @return Renders the example and returns its React element.
 */
function SkeletonDemo(): React.JSX.Element {
	const [loading, setLoading] = React.useState(true);
	return (
		<div className='space-y-3'>
			<UI.Button size='sm' variant='gray-ghost' onClick={() => setLoading(v => !v)}>
				{loading ? 'Complete loading' : 'Show loading'}
			</UI.Button>
			{loading ? (
				<div role='status' aria-label='Loading project' className='grid gap-2'>
					<UI.Skeleton className='h-3 w-32' />
					<UI.Skeleton className='h-3 w-20' />
				</div>
			) : (
				<UI.Card variant='gray-tonal'>
					<UI.CardHeader>
						<UI.CardTitle>Project ready</UI.CardTitle>
						<UI.CardDescription>Record data is now available.</UI.CardDescription>
					</UI.CardHeader>
				</UI.Card>
			)}
		</div>
	);
}
export default SkeletonDemo;

export const exampleCode =
	"import * as React from 'react';\n\nimport { Button, Card, CardDescription, CardHeader, CardTitle, Skeleton } from '@terra-symposium/styling/ui';\n\n\n/**\n * Renders the skeleton component example.\n *\n * @return Renders the example and returns its React element.\n */\nfunction SkeletonDemo(): React.JSX.Element {\n\tconst [loading,setLoading] = React.useState(true);\n\treturn <div className='space-y-3'><Button size='sm' variant='gray-ghost' onClick={()=>setLoading(v=>!v)}>{loading?'Complete loading':'Show loading'}</Button>{loading ? <div role='status' aria-label='Loading project' className='grid gap-2'><Skeleton className='h-3 w-32' /><Skeleton className='h-3 w-20' /></div> : <Card variant='gray-tonal'><CardHeader><CardTitle>Project ready</CardTitle><CardDescription>Record data is now available.</CardDescription></CardHeader></Card>}</div>;\n}\nexport default SkeletonDemo;";
