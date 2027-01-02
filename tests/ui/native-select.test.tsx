/**
 * tests/ui/native-select.test.tsx
 * Verify native select semantics remain available through public Styling.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import assert from 'node:assert/strict';
import test from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';

// COMPONENTS
import React from 'react';
import { NativeSelect } from '../../src/components/ui/index.ts';

test('native select renders a genuine label-associated picker and preserves selected options', () => {
	const markup = renderToStaticMarkup(
		<form>
			<label htmlFor='team'>Team</label>
			<NativeSelect id='team' name='team' required defaultValue='support' variant='gray-ghost'>
				<option value='design'>Design</option>
				<option value='support'>Support</option>
				<option value='archived' disabled>
					Archived
				</option>
			</NativeSelect>
		</form>,
	);
	assert.match(markup, /<label for="team">Team<\/label>/u);
	assert.match(markup, /<select[^>]+data-slot="native-select"[^>]+>/u);
	assert.match(markup, /name="team"/u);
	assert.match(markup, /appearance-auto/u);
	assert.match(markup, /<option value="support" selected="">Support<\/option>/u);
	assert.match(markup, /<option value="archived" disabled="">Archived<\/option>/u);
});
