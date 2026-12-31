/**
 * docs/0-styling/1-colouring/2-components/_demos/message.tsx
 * Demonstrates the native component in an interactive local example.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// COMPONENTS
import * as React from 'react';
import { MessageGroup, Message, MessageHeader, MessageContent, Bubble, BubbleContent, UserAvatar, Button } from '../../../../../src/components/ui/index.js';

/*//////////////////////////////////////////////////
COMPONENTS
//////////////////////////////////////////////////*/

/**
 * Demonstrates message headers, sender avatars and a local reply.
 *
 * @return The interactive example as a React element.
 */
export default function MessageDemo(): React.JSX.Element {
	const [sent, setSent] = React.useState(false);

	return (
		<div className='grid w-full max-w-md gap-3'>
			<MessageGroup>
				<Message align='start'>
					<UserAvatar user={{ id: 'sample-alex', name: 'Alex' }} />
					<MessageContent>
						<MessageHeader>Alex</MessageHeader>
						<Bubble variant='secondary'>
							<BubbleContent>The meeting starts at 10.</BubbleContent>
						</Bubble>
					</MessageContent>
				</Message>
				{sent && (
					<Message align='end'>
						<UserAvatar user={{ id: 'sample-you', name: 'You' }} />
						<MessageContent className='items-end'>
							<MessageHeader>You</MessageHeader>
							<Bubble variant='primary-tonal' align='end'>
								<BubbleContent>Thanks, I will be there.</BubbleContent>
							</Bubble>
						</MessageContent>
					</Message>
				)}
			</MessageGroup>
			<Button
				type='button'
				size='sm'
				disabled={sent}
				onClick={function send(): void {
					setSent(true);
				}}
			>
				Reply
			</Button>
		</div>
	);
}

export const exampleCode =
	"import * as React from 'react';\nimport { MessageGroup, Message, MessageHeader, MessageContent, Bubble, BubbleContent, UserAvatar, Button } from '@terra-symposium/styling/ui';\n\n\n/**\n * Demonstrates message headers, sender avatars and a local reply.\n *\n * @return The interactive example as a React element.\n */\nexport default function MessageDemo(): React.JSX.Element {\n\tconst [sent, setSent] = React.useState(false);\n\n\treturn (\n\t\t<div className='grid w-full max-w-md gap-3'>\n\t\t\t<MessageGroup>\n\t\t\t\t<Message align='start'>\n\t\t\t\t\t<UserAvatar user={{ id: 'sample-alex', name: 'Alex' }} />\n\t\t\t\t\t<MessageContent>\n\t\t\t\t\t\t<MessageHeader>Alex</MessageHeader>\n\t\t\t\t\t\t<Bubble variant='secondary'>\n\t\t\t\t\t\t\t<BubbleContent>The meeting starts at 10.</BubbleContent>\n\t\t\t\t\t\t</Bubble>\n\t\t\t\t\t</MessageContent>\n\t\t\t\t</Message>\n\t\t\t\t{sent && (\n\t\t\t\t\t<Message align='end'>\n\t\t\t\t\t\t<UserAvatar user={{ id: 'sample-you', name: 'You' }} />\n\t\t\t\t\t\t<MessageContent className='items-end'>\n\t\t\t\t\t\t\t<MessageHeader>You</MessageHeader>\n\t\t\t\t\t\t\t<Bubble variant='primary-tonal' align='end'>\n\t\t\t\t\t\t\t\t<BubbleContent>Thanks, I will be there.</BubbleContent>\n\t\t\t\t\t\t\t</Bubble>\n\t\t\t\t\t\t</MessageContent>\n\t\t\t\t\t</Message>\n\t\t\t\t)}\n\t\t\t</MessageGroup>\n\t\t\t<Button\n\t\t\t\ttype='button'\n\t\t\t\tsize='sm'\n\t\t\t\tdisabled={sent}\n\t\t\t\tonClick={function send(): void {\n\t\t\t\t\tsetSent(true);\n\t\t\t\t}}\n\t\t\t>\n\t\t\t\tReply\n\t\t\t</Button>\n\t\t</div>\n\t);\n}\n";
