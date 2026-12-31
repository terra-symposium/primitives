/**
 * docs/0-styling/1-colouring/2-components/_demos/message-scroller.tsx
 * Shows the message scroller component in the shared Styling gallery.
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
 * Renders the message scroller component example.
 *
 * @return Renders the example and returns its React element.
 */
function MsgScrollerDemo(): React.JSX.Element {
	const [messages, setMessages] = React.useState(['Design review is ready.', 'Thanks, I’ll take a look.', 'The next step is to test the layout.', 'The customer sent feedback.']);
	return (
		<div className='space-y-2'>
			<UI.MessageScrollerProvider>
				<UI.MessageScroller className='h-40 w-full rounded border'>
					<UI.MessageScrollerViewport tabIndex={0} aria-label='Conversation history'>
						<UI.MessageScrollerContent>
							{messages.map((message, i) => (
								<UI.MessageScrollerItem key={message} scrollAnchor={i === messages.length - 1}>
									<UI.Message align={i % 2 === 0 ? 'start' : 'end'}>
										<UI.MessageContent>{message}</UI.MessageContent>
									</UI.Message>
								</UI.MessageScrollerItem>
							))}
						</UI.MessageScrollerContent>
					</UI.MessageScrollerViewport>
				</UI.MessageScroller>
			</UI.MessageScrollerProvider>
			<UI.Button size='sm' onClick={() => setMessages(items => [...items, `Update ${items.length + 1}: another message arrived.`])}>
				Append message
			</UI.Button>
			<p role='status'>{messages.length} messages</p>
		</div>
	);
}
export default MsgScrollerDemo;

export const exampleCode =
	"import * as React from 'react';\n\nimport { Button, Message, MessageContent, MessageScroller, MessageScrollerContent, MessageScrollerItem, MessageScrollerProvider, MessageScrollerViewport } from '@terra-symposium/styling/ui';\n\n\n/**\n * Renders the message scroller component example.\n *\n * @return Renders the example and returns its React element.\n */\nfunction MsgScrollerDemo(): React.JSX.Element {\n\tconst [messages,setMessages] = React.useState(['Design review is ready.','Thanks, I’ll take a look.','The next step is to test the layout.','The customer sent feedback.']);\n\treturn <div className='space-y-2'>\n\t\t<MessageScrollerProvider><MessageScroller className='h-40 w-full rounded border'><MessageScrollerViewport tabIndex={0} aria-label='Conversation history'><MessageScrollerContent>{messages.map((message,i)=><MessageScrollerItem key={message} scrollAnchor={i===messages.length-1}><Message align={i%2===0?'start':'end'}><MessageContent>{message}</MessageContent></Message></MessageScrollerItem>)}</MessageScrollerContent></MessageScrollerViewport></MessageScroller></MessageScrollerProvider>\n\t\t<Button size='sm' onClick={()=>setMessages(items=>[...items,`Update ${items.length+1}: another message arrived.`])}>Append message</Button>\n\t\t<p role='status'>{messages.length} messages</p>\n\t</div>;\n}\nexport default MsgScrollerDemo;";
