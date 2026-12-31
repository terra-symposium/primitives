/**
 * docs/0-styling/1-colouring/2-components/_demos/badge.tsx
 * Demonstrates the native component in an interactive local example.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// COMPONENTS
import * as React from 'react';
import { Badge, Button } from '../../../../../src/components/ui/index.js';

/*//////////////////////////////////////////////////
COMPONENTS
//////////////////////////////////////////////////*/

/**
 * Demonstrates status badges with local completion and reopening.
 *
 * @return The interactive example as a React element.
 */
export default function BadgeDemo(): React.JSX.Element {
	const [complete, setComplete] = React.useState(false);

	return (
		<div className='grid w-full max-w-sm gap-3'>
			<div className='flex flex-wrap items-center gap-2' role='status'>
				<Badge variant='gray-outline'>Task 04</Badge>
				<Badge variant={complete ? 'success-tonal' : 'primary-tonal'}>{complete ? 'Complete' : 'In progress'}</Badge>
				{!complete && <Badge variant='caution-tonal'>Review needed</Badge>}
			</div>
			<Button
				type='button'
				size='sm'
				onClick={function toggleComplete(): void {
					setComplete(!complete);
				}}
			>
				{complete ? 'Reopen task' : 'Mark complete'}
			</Button>
		</div>
	);
}

export const exampleCode =
	"import * as React from 'react';\nimport { Badge, Button } from '@terra-symposium/styling/ui';\n\n\n/**\n * Demonstrates status badges with local completion and reopening.\n *\n * @return The interactive example as a React element.\n */\nexport default function BadgeDemo(): React.JSX.Element {\n\tconst [complete, setComplete] = React.useState(false);\n\n\treturn (\n\t\t<div className='grid w-full max-w-sm gap-3'>\n\t\t\t<div className='flex flex-wrap items-center gap-2' role='status'>\n\t\t\t\t<Badge variant='gray-outline'>Task 04</Badge>\n\t\t\t\t<Badge variant={complete ? 'success-tonal' : 'primary-tonal'}>{complete ? 'Complete' : 'In progress'}</Badge>\n\t\t\t\t{!complete && <Badge variant='caution-tonal'>Review needed</Badge>}\n\t\t\t</div>\n\t\t\t<Button\n\t\t\t\ttype='button'\n\t\t\t\tsize='sm'\n\t\t\t\tonClick={function toggleComplete(): void {\n\t\t\t\t\tsetComplete(!complete);\n\t\t\t\t}}\n\t\t\t>\n\t\t\t\t{complete ? 'Reopen task' : 'Mark complete'}\n\t\t\t</Button>\n\t\t</div>\n\t);\n}\n";
