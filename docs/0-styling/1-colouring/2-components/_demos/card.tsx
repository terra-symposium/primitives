/**
 * docs/0-styling/1-colouring/2-components/_demos/card.tsx
 * Demonstrates the native component in an interactive local example.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// COMPONENTS
import * as React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter, CardSummary, Button, Badge } from '../../../../../src/components/ui/index.js';

/*//////////////////////////////////////////////////
COMPONENTS
//////////////////////////////////////////////////*/

/**
 * Demonstrates card composition, review state and controlled disclosure.
 *
 * @return The interactive example as a React element.
 */
export default function CardDemo(): React.JSX.Element {
	const [reviewed, setReviewed] = React.useState(false);
	const [open, setOpen] = React.useState(false);

	return (
		<div className='grid w-full max-w-md gap-3'>
			<Card variant='gray-tonal'>
				<CardHeader>
					<CardTitle>Project update</CardTitle>
					<CardDescription>Review the handover before sharing it.</CardDescription>
				</CardHeader>
				<CardContent>
					<Badge variant={reviewed ? 'success-tonal' : 'caution-tonal'}>{reviewed ? 'Reviewed' : 'Awaiting review'}</Badge>
				</CardContent>
				<CardFooter>
					<Button
						type='button'
						size='sm'
						disabled={reviewed}
						onClick={function review(): void {
							setReviewed(true);
						}}
					>
						Mark reviewed
					</Button>
				</CardFooter>
			</Card>
			<Card variant='gray-outline' collapsible open={open} onOpenChange={setOpen}>
				<CardSummary>Handover details</CardSummary>
				<CardContent>Owner: Design team. Next step: confirm delivery date.</CardContent>
			</Card>
		</div>
	);
}

export const exampleCode =
	"import * as React from 'react';\nimport { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter, CardSummary, Button, Badge } from '@terra-symposium/styling/ui';\n\n\n/**\n * Demonstrates card composition, review state and controlled disclosure.\n *\n * @return The interactive example as a React element.\n */\nexport default function CardDemo(): React.JSX.Element {\n\tconst [reviewed, setReviewed] = React.useState(false);\n\tconst [open, setOpen] = React.useState(false);\n\n\treturn (\n\t\t<div className='grid w-full max-w-md gap-3'>\n\t\t\t<Card variant='gray-tonal'>\n\t\t\t\t<CardHeader>\n\t\t\t\t\t<CardTitle>Project update</CardTitle>\n\t\t\t\t\t<CardDescription>Review the handover before sharing it.</CardDescription>\n\t\t\t\t</CardHeader>\n\t\t\t\t<CardContent>\n\t\t\t\t\t<Badge variant={reviewed ? 'success-tonal' : 'caution-tonal'}>{reviewed ? 'Reviewed' : 'Awaiting review'}</Badge>\n\t\t\t\t</CardContent>\n\t\t\t\t<CardFooter>\n\t\t\t\t\t<Button\n\t\t\t\t\t\ttype='button'\n\t\t\t\t\t\tsize='sm'\n\t\t\t\t\t\tdisabled={reviewed}\n\t\t\t\t\t\tonClick={function review(): void {\n\t\t\t\t\t\t\tsetReviewed(true);\n\t\t\t\t\t\t}}\n\t\t\t\t\t>\n\t\t\t\t\t\tMark reviewed\n\t\t\t\t\t</Button>\n\t\t\t\t</CardFooter>\n\t\t\t</Card>\n\t\t\t<Card variant='gray-outline' collapsible open={open} onOpenChange={setOpen}>\n\t\t\t\t<CardSummary>Handover details</CardSummary>\n\t\t\t\t<CardContent>Owner: Design team. Next step: confirm delivery date.</CardContent>\n\t\t\t</Card>\n\t\t</div>\n\t);\n}\n";
