/**
 * docs/0-styling/1-colouring/2-components/_demos/dialog.tsx
 * Demonstrates the dialog component through a real interactive flow.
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
 * Renders the dialog component example.
 *
 * @param variant - Appearance variant selected in the workbench.
 *
 * @return The live interactive example.
 */
export default function DialogDemo({ variant }: { variant?: string }): React.JSX.Element {
	const [open, setOpen] = React.useState(false);
	const [saved, setSaved] = React.useState('Example project');
	const [draft, setDraft] = React.useState(saved);
	const nameId = React.useId();
	const input = React.useRef<HTMLInputElement>(null);
	return (
		<div className='space-y-3'>
			<UI.Dialog
				open={open}
				onOpenChange={next => {
					if (next) setDraft(saved);
					setOpen(next);
				}}
			>
				<UI.DialogTrigger asChild>
					<UI.Button size='sm'>Edit project</UI.Button>
				</UI.DialogTrigger>
				<UI.DialogContent
					size='sm'
					variant={variant as React.ComponentProps<typeof UI.DialogContent>['variant']}
					onOpenAutoFocus={event => {
						event.preventDefault();
						input.current?.focus();
					}}
				>
					<UI.DialogHeader>
						<UI.DialogTitle>Edit project name</UI.DialogTitle>
						<UI.DialogDescription>Changes are applied only when you save.</UI.DialogDescription>
					</UI.DialogHeader>
					<form
						className='space-y-3'
						onSubmit={event => {
							event.preventDefault();
							if (!draft.trim()) return;
							setSaved(draft.trim());
							setOpen(false);
						}}
					>
						<UI.Label htmlFor={nameId}>Project name</UI.Label>
						<UI.Input id={nameId} ref={input} value={draft} onChange={event => setDraft(event.target.value)} required />
						<UI.DialogFooter>
							<UI.DialogClose asChild>
								<UI.Button type='button' variant='gray-outline'>
									Cancel
								</UI.Button>
							</UI.DialogClose>
							<UI.Button type='submit' disabled={!draft.trim()}>
								Save
							</UI.Button>
						</UI.DialogFooter>
					</form>
				</UI.DialogContent>
			</UI.Dialog>
			<p role='status'>Saved name: {saved}</p>
		</div>
	);
}

export const exampleCode =
	"import * as React from 'react';\nimport { Button, Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, Input, Label } from '@terra-symposium/styling/ui';\n\n/**\n * Renders the dialog component example.\n *\n * @param variant - Appearance variant selected in the workbench.\n *\n * @return The live interactive example.\n */\nexport default function DialogDemo({ variant }: { variant?: string }): React.JSX.Element {\n\tconst [open, setOpen] = React.useState(false);\n\tconst [saved, setSaved] = React.useState('Example project');\n\tconst [draft, setDraft] = React.useState(saved);\n\tconst nameId = React.useId();\n\tconst input = React.useRef<HTMLInputElement>(null);\n\treturn (\n\t\t<div className='space-y-3'>\n\t\t\t<Dialog\n\t\t\t\topen={open}\n\t\t\t\tonOpenChange={next => {\n\t\t\t\t\tif (next) setDraft(saved);\n\t\t\t\t\tsetOpen(next);\n\t\t\t\t}}\n\t\t\t>\n\t\t\t\t<DialogTrigger asChild>\n\t\t\t\t\t<Button size='sm'>Edit project</Button>\n\t\t\t\t</DialogTrigger>\n\t\t\t\t<DialogContent\n\t\t\t\t\tsize='sm'\n\t\t\t\t\tvariant={variant as React.ComponentProps<typeof DialogContent>['variant']}\n\t\t\t\t\tonOpenAutoFocus={event => {\n\t\t\t\t\t\tevent.preventDefault();\n\t\t\t\t\t\tinput.current?.focus();\n\t\t\t\t\t}}\n\t\t\t\t>\n\t\t\t\t\t<DialogHeader>\n\t\t\t\t\t\t<DialogTitle>Edit project name</DialogTitle>\n\t\t\t\t\t\t<DialogDescription>Changes are applied only when you save.</DialogDescription>\n\t\t\t\t\t</DialogHeader>\n\t\t\t\t\t<form\n\t\t\t\t\t\tclassName='space-y-3'\n\t\t\t\t\t\tonSubmit={event => {\n\t\t\t\t\t\t\tevent.preventDefault();\n\t\t\t\t\t\t\tif (!draft.trim()) return;\n\t\t\t\t\t\t\tsetSaved(draft.trim());\n\t\t\t\t\t\t\tsetOpen(false);\n\t\t\t\t\t\t}}\n\t\t\t\t\t>\n\t\t\t\t\t\t<Label htmlFor={nameId}>Project name</Label>\n\t\t\t\t\t\t<Input id={nameId} ref={input} value={draft} onChange={event => setDraft(event.target.value)} required />\n\t\t\t\t\t\t<DialogFooter>\n\t\t\t\t\t\t\t<DialogClose asChild>\n\t\t\t\t\t\t\t\t<Button type='button' variant='gray-outline'>\n\t\t\t\t\t\t\t\t\tCancel\n\t\t\t\t\t\t\t\t</Button>\n\t\t\t\t\t\t\t</DialogClose>\n\t\t\t\t\t\t\t<Button type='submit' disabled={!draft.trim()}>\n\t\t\t\t\t\t\t\tSave\n\t\t\t\t\t\t\t</Button>\n\t\t\t\t\t\t</DialogFooter>\n\t\t\t\t\t</form>\n\t\t\t\t</DialogContent>\n\t\t\t</Dialog>\n\t\t\t<p role='status'>Saved name: {saved}</p>\n\t\t</div>\n\t);\n}";
