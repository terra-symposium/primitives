/**
 * docs/0-styling/1-colouring/2-components/_demos/code-block.tsx
 * Demonstrates the native component in an interactive local example.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// COMPONENTS
import * as React from 'react';
import { CodeBlock, CodeBlockHeader, CodeBlockTitle, CodeBlockActions, CodeBlockCopyButton, CodeBlockContent, CodeBlockLine, CodeBlockFooter } from '../../../../../src/components/ui/index.js';

/*//////////////////////////////////////////////////
COMPONENTS
//////////////////////////////////////////////////*/

/**
 * Demonstrates code block composition, status styling and clipboard actions.
 *
 * @param showCopyButtons - Whether to display copy controls.
 * @param showHeaders - Whether to display each code header.
 * @param showFooters - Whether to display each code footer.
 * @param showLineNumbers - Whether to display line numbers.
 *
 * @return The interactive example as a React element.
 */
export default function CodeBlockDemo({
	showCopyButtons = true,
	showHeaders = true,
	showFooters = true,
	showLineNumbers = true,
}: {
	showCopyButtons?: boolean;
	showHeaders?: boolean;
	showFooters?: boolean;
	showLineNumbers?: boolean;
}): React.JSX.Element {
	const code = "const greeting = 'Hello, Terra';\nconsole.log(greeting);";
	return (
		<div className='grid gap-4'>
			<CodeBlock>
				{showHeaders && (
					<CodeBlockHeader>
						<CodeBlockTitle>greeting.ts</CodeBlockTitle>
						{showCopyButtons && (
							<CodeBlockActions>
								<CodeBlockCopyButton value={code} />
							</CodeBlockActions>
						)}
					</CodeBlockHeader>
				)}
				<CodeBlockContent lineNumbers={showLineNumbers}>{code}</CodeBlockContent>
				{showFooters && <CodeBlockFooter>TypeScript · 2 lines</CodeBlockFooter>}
			</CodeBlock>
			<CodeBlock size='sm' variant='destructive'>
				{showHeaders && (
					<CodeBlockHeader>
						<CodeBlockTitle>Failed command</CodeBlockTitle>
						{showCopyButtons && (
							<CodeBlockActions>
								<CodeBlockCopyButton value={'pnpm run build\nBuild failed'} />
							</CodeBlockActions>
						)}
					</CodeBlockHeader>
				)}
				<CodeBlockContent wrap>
					<CodeBlockLine>pnpm run build</CodeBlockLine>
					{'\n'}
					<CodeBlockLine variant='removed'>Build failed</CodeBlockLine>
				</CodeBlockContent>
				{showFooters && <CodeBlockFooter>Exit code 1</CodeBlockFooter>}
			</CodeBlock>
		</div>
	);
}

export const exampleCode =
	"import * as React from 'react';\nimport { CodeBlock, CodeBlockHeader, CodeBlockTitle, CodeBlockActions, CodeBlockCopyButton, CodeBlockContent, CodeBlockLine, CodeBlockFooter } from '@terra-symposium/styling/ui';\n\n\n/**\n * Demonstrates code block composition, status styling and clipboard actions.\n *\n * @param showCopyButtons - Whether to display copy controls.\n * @param showHeaders - Whether to display each code header.\n * @param showFooters - Whether to display each code footer.\n * @param showLineNumbers - Whether to display line numbers.\n *\n * @return The interactive example as a React element.\n */\nexport default function CodeBlockDemo({\n\tshowCopyButtons = true,\n\tshowHeaders = true,\n\tshowFooters = true,\n\tshowLineNumbers = true,\n}: {\n\tshowCopyButtons?: boolean;\n\tshowHeaders?: boolean;\n\tshowFooters?: boolean;\n\tshowLineNumbers?: boolean;\n}): React.JSX.Element {\n\tconst code = \"const greeting = 'Hello, Terra';\\nconsole.log(greeting);\";\n\treturn (\n\t\t<div className='grid gap-4'>\n\t\t\t<CodeBlock>\n\t\t\t\t{showHeaders && (\n\t\t\t\t\t<CodeBlockHeader>\n\t\t\t\t\t\t<CodeBlockTitle>greeting.ts</CodeBlockTitle>\n\t\t\t\t\t\t{showCopyButtons && (\n\t\t\t\t\t\t\t<CodeBlockActions>\n\t\t\t\t\t\t\t\t<CodeBlockCopyButton value={code} />\n\t\t\t\t\t\t\t</CodeBlockActions>\n\t\t\t\t\t\t)}\n\t\t\t\t\t</CodeBlockHeader>\n\t\t\t\t)}\n\t\t\t\t<CodeBlockContent lineNumbers={showLineNumbers}>{code}</CodeBlockContent>\n\t\t\t\t{showFooters && <CodeBlockFooter>TypeScript · 2 lines</CodeBlockFooter>}\n\t\t\t</CodeBlock>\n\t\t\t<CodeBlock size='sm' variant='destructive'>\n\t\t\t\t{showHeaders && (\n\t\t\t\t\t<CodeBlockHeader>\n\t\t\t\t\t\t<CodeBlockTitle>Failed command</CodeBlockTitle>\n\t\t\t\t\t\t{showCopyButtons && (\n\t\t\t\t\t\t\t<CodeBlockActions>\n\t\t\t\t\t\t\t\t<CodeBlockCopyButton value={'pnpm run build\\nBuild failed'} />\n\t\t\t\t\t\t\t</CodeBlockActions>\n\t\t\t\t\t\t)}\n\t\t\t\t\t</CodeBlockHeader>\n\t\t\t\t)}\n\t\t\t\t<CodeBlockContent wrap>\n\t\t\t\t\t<CodeBlockLine>pnpm run build</CodeBlockLine>\n\t\t\t\t\t{'\\n'}\n\t\t\t\t\t<CodeBlockLine variant='removed'>Build failed</CodeBlockLine>\n\t\t\t\t</CodeBlockContent>\n\t\t\t\t{showFooters && <CodeBlockFooter>Exit code 1</CodeBlockFooter>}\n\t\t\t</CodeBlock>\n\t\t</div>\n\t);\n}\n";
