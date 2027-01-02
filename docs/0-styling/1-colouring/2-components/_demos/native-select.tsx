/**
 * docs/0-styling/1-colouring/2-components/_demos/native-select.tsx
 * Demonstrates the browser-native picker using shared control styling.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// COMPONENTS
import * as React from 'react';
import { Label, NativeSelect } from '../../../../../src/components/ui/index.js';

/**
 * Renders a controlled native team picker.
 *
 * @param variant Appearance selected in the workbench.
 *
 * @return Interactive native option example.
 */
export default function NativeSelectDemo({ variant }: { variant?: React.ComponentProps<typeof NativeSelect>['variant'] }): React.JSX.Element {
	const [team, setTeam] = React.useState('design');
	return (
		<div className='grid gap-2'>
			<Label htmlFor='native-team'>Team</Label>
			<NativeSelect id='native-team' value={team} variant={variant} onChange={event => setTeam(event.target.value)}>
				<option value='design'>Design</option>
				<option value='support'>Support</option>
				<option value='archived' disabled>
					Archived
				</option>
			</NativeSelect>
			<p role='status'>Selected: {team}</p>
		</div>
	);
}

export const exampleCode =
	"import { Label, NativeSelect } from '@terra-symposium/styling/ui';\n\nfunction Example() {\n  return <><Label htmlFor='team'>Team</Label><NativeSelect id='team' name='team' defaultValue='design'><option value='design'>Design</option><option value='support'>Support</option></NativeSelect></>;\n}";
