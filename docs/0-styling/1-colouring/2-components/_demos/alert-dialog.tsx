/**
 * docs/0-styling/1-colouring/2-components/_demos/alert-dialog.tsx
 * Demonstrates the alert dialog component through a real interactive flow.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// COMPONENTS
import * as React from 'react';
import { Trigger as AlertDialogTrigger } from '@radix-ui/react-alert-dialog';

// DATA
import * as UI from '../../../../../src/components/ui/index.js';

/*//////////////////////////////////////////////////
COMPONENTS
//////////////////////////////////////////////////*/

/**
 * Renders the alert dialog component example.
 *
 * @param variant - Appearance variant selected in the workbench.
 *
 * @return The live interactive example.
 */
export default function AlertDialogDemo({ variant }: { variant?: string }): React.JSX.Element {
	const [open, setOpen] = React.useState(false);
	const [pending, setPending] = React.useState(false);
	const [status, setStatus] = React.useState('Sample draft is available.');
	return (
		<div className='space-y-3'>
			<div className='flex flex-wrap gap-2'>
				<UI.AlertDialog
					open={open}
					onOpenChange={next => {
						if (!pending) setOpen(next);
					}}
				>
					<AlertDialogTrigger asChild>
						<UI.Button size='sm' variant='destructive-outline'>
							Delete sample
						</UI.Button>
					</AlertDialogTrigger>
					<UI.AlertDialogContent size='sm'>
						<UI.AlertDialogHeader>
							<UI.AlertDialogTitle>Delete the sample draft?</UI.AlertDialogTitle>
							<UI.AlertDialogDescription>This removes the draft from this preview. Nothing external is deleted.</UI.AlertDialogDescription>
						</UI.AlertDialogHeader>
						<UI.AlertDialogFooter>
							<UI.AlertDialogCancel disabled={pending} onClick={() => setStatus('Sample draft kept.')}>
								Cancel
							</UI.AlertDialogCancel>
							<UI.AlertDialogAction
								variant={(variant || 'destructive-saturated') as React.ComponentProps<typeof UI.AlertDialogAction>['variant']}
								loading={pending}
								loadingText='Deleting…'
								onClick={async event => {
									event.preventDefault();
									if (pending) return;
									setPending(true);
									await new Promise(res => setTimeout(res, 500));
									setStatus('Sample draft deleted.');
									setPending(false);
									setOpen(false);
								}}
							>
								Delete
							</UI.AlertDialogAction>
						</UI.AlertDialogFooter>
					</UI.AlertDialogContent>
				</UI.AlertDialog>
				<UI.Button size='sm' variant='gray-outline' onClick={() => setStatus('Sample draft is available.')}>
					Reset sample
				</UI.Button>
			</div>
			<p role='status'>{status}</p>
		</div>
	);
}

export const exampleCode =
	"import * as React from 'react';\nimport { Trigger as AlertDialogTrigger } from '@radix-ui/react-alert-dialog';\nimport { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, Button } from '@terra-symposium/styling/ui';\n\n/**\n * Renders the alert dialog component example.\n *\n * @param variant - Appearance variant selected in the workbench.\n *\n * @return The live interactive example.\n */\nexport default function AlertDialogDemo({ variant }: { variant?: string }): React.JSX.Element {\n\tconst [open, setOpen] = React.useState(false);\n\tconst [pending, setPending] = React.useState(false);\n\tconst [status, setStatus] = React.useState('Sample draft is available.');\n\treturn (\n\t\t<div className='space-y-3'>\n\t\t\t<div className='flex flex-wrap gap-2'>\n\t\t\t\t<AlertDialog\n\t\t\t\t\topen={open}\n\t\t\t\t\tonOpenChange={next => {\n\t\t\t\t\t\tif (!pending) setOpen(next);\n\t\t\t\t\t}}\n\t\t\t\t>\n\t\t\t\t\t<AlertDialogTrigger asChild>\n\t\t\t\t\t\t<Button size='sm' variant='destructive-outline'>\n\t\t\t\t\t\t\tDelete sample\n\t\t\t\t\t\t</Button>\n\t\t\t\t\t</AlertDialogTrigger>\n\t\t\t\t\t<AlertDialogContent size='sm'>\n\t\t\t\t\t\t<AlertDialogHeader>\n\t\t\t\t\t\t\t<AlertDialogTitle>Delete the sample draft?</AlertDialogTitle>\n\t\t\t\t\t\t\t<AlertDialogDescription>This removes the draft from this preview. Nothing external is deleted.</AlertDialogDescription>\n\t\t\t\t\t\t</AlertDialogHeader>\n\t\t\t\t\t\t<AlertDialogFooter>\n\t\t\t\t\t\t\t<AlertDialogCancel disabled={pending} onClick={() => setStatus('Sample draft kept.')}>\n\t\t\t\t\t\t\t\tCancel\n\t\t\t\t\t\t\t</AlertDialogCancel>\n\t\t\t\t\t\t\t<AlertDialogAction\n\t\t\t\t\t\t\t\tvariant={(variant || 'destructive-saturated') as React.ComponentProps<typeof AlertDialogAction>['variant']}\n\t\t\t\t\t\t\t\tloading={pending}\n\t\t\t\t\t\t\t\tloadingText='Deleting…'\n\t\t\t\t\t\t\t\tonClick={async event => {\n\t\t\t\t\t\t\t\t\tevent.preventDefault();\n\t\t\t\t\t\t\t\t\tif (pending) return;\n\t\t\t\t\t\t\t\t\tsetPending(true);\n\t\t\t\t\t\t\t\t\tawait new Promise(res => setTimeout(res, 500));\n\t\t\t\t\t\t\t\t\tsetStatus('Sample draft deleted.');\n\t\t\t\t\t\t\t\t\tsetPending(false);\n\t\t\t\t\t\t\t\t\tsetOpen(false);\n\t\t\t\t\t\t\t\t}}\n\t\t\t\t\t\t\t>\n\t\t\t\t\t\t\t\tDelete\n\t\t\t\t\t\t\t</AlertDialogAction>\n\t\t\t\t\t\t</AlertDialogFooter>\n\t\t\t\t\t</AlertDialogContent>\n\t\t\t\t</AlertDialog>\n\t\t\t\t<Button size='sm' variant='gray-outline' onClick={() => setStatus('Sample draft is available.')}>\n\t\t\t\t\tReset sample\n\t\t\t\t</Button>\n\t\t\t</div>\n\t\t\t<p role='status'>{status}</p>\n\t\t</div>\n\t);\n}";
