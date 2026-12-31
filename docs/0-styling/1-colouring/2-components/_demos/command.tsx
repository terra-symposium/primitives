/**
 * docs/0-styling/1-colouring/2-components/_demos/command.tsx
 * Demonstrates the command component through a real interactive flow.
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
 * Renders the command component example.
 *
 * @return The live interactive example.
 */
export default function CommandDemo(): React.JSX.Element {
	const [query, setQuery] = React.useState('');
	const [status, setStatus] = React.useState('No command selected.');
	return (
		<div className='space-y-3'>
			<UI.Cmd className='max-w-md rounded border' label='Project commands'>
				<UI.CmdInput aria-label='Search project commands' placeholder='Search commands' value={query} onValueChange={setQuery} onClear={() => setQuery('')} />
				<UI.CmdList>
					<UI.CmdEmpty>No matching commands.</UI.CmdEmpty>
					<UI.CmdGroup heading='Project'>
						<UI.CmdItem value='open-project' keywords={['open', 'project']} onSelect={() => setStatus('Opened the sample project.')}>
							Open project
						</UI.CmdItem>
						<UI.CmdItem value='create-task' keywords={['new', 'task']} onSelect={() => setStatus('Created a sample task.')}>
							Create task
						</UI.CmdItem>
					</UI.CmdGroup>
					<UI.CmdSeparator />
					<UI.CmdGroup heading='Reports'>
						<UI.CmdItem value='view-report' keywords={['view', 'report']} onSelect={() => setStatus('Opened the sample report.')}>
							View report
						</UI.CmdItem>
						<UI.CmdItem value='export-report' disabled>
							Export report (unavailable)
						</UI.CmdItem>
					</UI.CmdGroup>
				</UI.CmdList>
			</UI.Cmd>
			<p role='status'>{status}</p>
		</div>
	);
}

export const exampleCode =
	"import * as React from 'react';\nimport { Cmd, CmdEmpty, CmdGroup, CmdInput, CmdItem, CmdList, CmdSeparator } from '@terra-symposium/styling/ui';\n\n/**\n * Renders the command component example.\n *\n * @return The live interactive example.\n */\nexport default function CommandDemo(): React.JSX.Element {\n\tconst [query, setQuery] = React.useState('');\n\tconst [status, setStatus] = React.useState('No command selected.');\n\treturn (\n\t\t<div className='space-y-3'>\n\t\t\t<Cmd className='max-w-md rounded border' label='Project commands'>\n\t\t\t\t<CmdInput aria-label='Search project commands' placeholder='Search commands' value={query} onValueChange={setQuery} onClear={() => setQuery('')} />\n\t\t\t\t<CmdList>\n\t\t\t\t\t<CmdEmpty>No matching commands.</CmdEmpty>\n\t\t\t\t\t<CmdGroup heading='Project'>\n\t\t\t\t\t\t<CmdItem value='open-project' keywords={['open', 'project']} onSelect={() => setStatus('Opened the sample project.')}>\n\t\t\t\t\t\t\tOpen project\n\t\t\t\t\t\t</CmdItem>\n\t\t\t\t\t\t<CmdItem value='create-task' keywords={['new', 'task']} onSelect={() => setStatus('Created a sample task.')}>\n\t\t\t\t\t\t\tCreate task\n\t\t\t\t\t\t</CmdItem>\n\t\t\t\t\t</CmdGroup>\n\t\t\t\t\t<CmdSeparator />\n\t\t\t\t\t<CmdGroup heading='Reports'>\n\t\t\t\t\t\t<CmdItem value='view-report' keywords={['view', 'report']} onSelect={() => setStatus('Opened the sample report.')}>\n\t\t\t\t\t\t\tView report\n\t\t\t\t\t\t</CmdItem>\n\t\t\t\t\t\t<CmdItem value='export-report' disabled>\n\t\t\t\t\t\t\tExport report (unavailable)\n\t\t\t\t\t\t</CmdItem>\n\t\t\t\t\t</CmdGroup>\n\t\t\t\t</CmdList>\n\t\t\t</Cmd>\n\t\t\t<p role='status'>{status}</p>\n\t\t</div>\n\t);\n}";
