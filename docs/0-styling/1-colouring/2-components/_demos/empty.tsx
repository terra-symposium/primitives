/**
 * docs/0-styling/1-colouring/2-components/_demos/empty.tsx
 * Shows the empty component in the shared Styling gallery.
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
 * Renders the empty component example.
 *
 * @return Renders the example and returns its React element.
 */
export default function Demo(): React.JSX.Element {
	const [created, setCreated] = React.useState(false);
	const [filename, setFilename] = React.useState('');
	return (
		<div className='space-y-3'>
			{created ? (
				<UI.Card variant='gray-tonal'>
					<UI.CardHeader>
						<UI.CardTitle>First item</UI.CardTitle>
					</UI.CardHeader>
					<UI.CardContent>
						<UI.Button size='sm' variant='gray-ghost' onClick={() => setCreated(false)}>
							Remove sample
						</UI.Button>
					</UI.CardContent>
				</UI.Card>
			) : (
				<UI.EmptyState
					title='No items yet'
					description='Create an item to get started.'
					action={
						<UI.Button size='sm' onClick={() => setCreated(true)}>
							Create sample
						</UI.Button>
					}
				/>
			)}
			<UI.Empty
				title='Choose a local sample file'
				description='The filename is shown; nothing is uploaded.'
				onUpload={file => setFilename(file.name)}
				uploadLabel='Choose sample file'
				variant='panel'
			/>
			<p role='status'>{filename || 'No file selected.'}</p>
		</div>
	);
}

export const exampleCode =
	"import * as React from 'react';\n\nimport { Button, Card, CardContent, CardHeader, CardTitle, Empty, EmptyState } from '@terra-symposium/styling/ui';\n\n\n/**\n * Renders the empty component example.\n *\n * @return Renders the example and returns its React element.\n */\nexport default function Demo(): React.JSX.Element {\n\tconst [created,setCreated] = React.useState(false);\n\tconst [filename,setFilename] = React.useState('');\n\treturn <div className='space-y-3'>\n\t\t{created ? <Card variant='gray-tonal'><CardHeader><CardTitle>First item</CardTitle></CardHeader><CardContent><Button size='sm' variant='gray-ghost' onClick={()=>setCreated(false)}>Remove sample</Button></CardContent></Card> : <EmptyState title='No items yet' description='Create an item to get started.' action={<Button size='sm' onClick={()=>setCreated(true)}>Create sample</Button>} />}\n\t\t<Empty title='Choose a local sample file' description='The filename is shown; nothing is uploaded.' onUpload={file=>setFilename(file.name)} uploadLabel='Choose sample file' variant='panel' />\n\t\t<p role='status'>{filename || 'No file selected.'}</p>\n\t</div>;\n}";
