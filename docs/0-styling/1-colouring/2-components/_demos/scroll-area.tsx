/**
 * docs/0-styling/1-colouring/2-components/_demos/scroll-area.tsx
 * Shows the scroll area component in the shared Styling gallery.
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
 * Renders a constrained request list with one scroll viewport.
 *
 * @return A card whose list scrolls independently of the fixed heading.
 */
export default function Demo(): React.JSX.Element {
	return (
		<UI.Card variant='gray-tonal' className='w-full max-w-sm'>
			<UI.CardHeader>
				<UI.CardTitle>Requests</UI.CardTitle>
				<UI.CardDescription>12 local examples</UI.CardDescription>
			</UI.CardHeader>
			<UI.CardContent>
				<UI.ScrollArea className='h-44' viewportClassName='space-y-2'>
					{Array.from({ length: 12 }, (_, i) => (
						<UI.Button variant='gray-ghost' className='w-full justify-start' key={i}>
							Request {i + 1}
						</UI.Button>
					))}
				</UI.ScrollArea>
			</UI.CardContent>
			<UI.CardFooter>End of list</UI.CardFooter>
		</UI.Card>
	);
}

export const exampleCode =
	"import * as React from 'react';\nimport { Button, Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, ScrollArea } from '@terra-symposium/styling/ui';\n\nexport default function Demo(): React.JSX.Element {\n return <Card variant='gray-tonal' className='w-full max-w-sm'>\n  <CardHeader><CardTitle>Requests</CardTitle><CardDescription>12 local examples</CardDescription></CardHeader>\n  <CardContent><ScrollArea className='h-44' viewportClassName='space-y-2'>\n   {Array.from({length:12},(_,i)=><Button variant='gray-ghost' className='w-full justify-start' key={i}>Request {i+1}</Button>)}\n  </ScrollArea></CardContent>\n  <CardFooter>End of list</CardFooter>\n </Card>;\n}";
