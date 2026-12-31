/**
 * docs/0-styling/1-colouring/2-components/_demos/bubble.tsx
 * Demonstrates the native component in an interactive local example.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// COMPONENTS
import * as React from 'react';
import { Bubble, BubbleContent, MessageGroup, Message, MessageContent, Button } from '../../../../../src/components/ui/index.js';

/*//////////////////////////////////////////////////
COMPONENTS
//////////////////////////////////////////////////*/

/**
 * Demonstrates incoming and outgoing conversation bubbles.
 *
 * @return The interactive example as a React element.
 */
export default function BubbleDemo(): React.JSX.Element {
	const [sent, setSent] = React.useState(false);

	return (
		<div className='grid w-full max-w-md gap-3'>
			<MessageGroup>
				<Message align='start'>
					<MessageContent>
						<Bubble variant='secondary'>
							<BubbleContent>Can you review the draft?</BubbleContent>
						</Bubble>
					</MessageContent>
				</Message>
				{sent && (
					<Message align='end'>
						<MessageContent>
							<Bubble variant='primary-tonal' align='end'>
								<BubbleContent>Yes, I will review it today.</BubbleContent>
							</Bubble>
						</MessageContent>
					</Message>
				)}
			</MessageGroup>
			<Button
				type='button'
				size='sm'
				onClick={function sendReply(): void {
					setSent(true);
				}}
				disabled={sent}
			>
				Send sample reply
			</Button>
		</div>
	);
}

export const exampleCode =
	"import * as React from 'react';\nimport { Bubble, BubbleContent, MessageGroup, Message, MessageContent, Button } from '@terra-symposium/styling/ui';\n\n\n/**\n * Demonstrates incoming and outgoing conversation bubbles.\n *\n * @return The interactive example as a React element.\n */\nexport default function BubbleDemo(): React.JSX.Element {\n\tconst [sent, setSent] = React.useState(false);\n\n\treturn (\n\t\t<div className='grid w-full max-w-md gap-3'>\n\t\t\t<MessageGroup>\n\t\t\t\t<Message align='start'>\n\t\t\t\t\t<MessageContent>\n\t\t\t\t\t\t<Bubble variant='secondary'>\n\t\t\t\t\t\t\t<BubbleContent>Can you review the draft?</BubbleContent>\n\t\t\t\t\t\t</Bubble>\n\t\t\t\t\t</MessageContent>\n\t\t\t\t</Message>\n\t\t\t\t{sent && (\n\t\t\t\t\t<Message align='end'>\n\t\t\t\t\t\t<MessageContent>\n\t\t\t\t\t\t\t<Bubble variant='primary-tonal' align='end'>\n\t\t\t\t\t\t\t\t<BubbleContent>Yes, I will review it today.</BubbleContent>\n\t\t\t\t\t\t\t</Bubble>\n\t\t\t\t\t\t</MessageContent>\n\t\t\t\t\t</Message>\n\t\t\t\t)}\n\t\t\t</MessageGroup>\n\t\t\t<Button\n\t\t\t\ttype='button'\n\t\t\t\tsize='sm'\n\t\t\t\tonClick={function sendReply(): void {\n\t\t\t\t\tsetSent(true);\n\t\t\t\t}}\n\t\t\t\tdisabled={sent}\n\t\t\t>\n\t\t\t\tSend sample reply\n\t\t\t</Button>\n\t\t</div>\n\t);\n}\n";
