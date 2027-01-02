/**
 * tests/ui/solid-action-contrast.test.ts
 * Preserve caller-provided on-color tokens for solid action states.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import assert from 'node:assert/strict';
import test from 'node:test';

// DATA
import { ACTION_VARIANTS } from '../../src/components/ui/variants.ts';

test('saturated button palettes honor caller contrast tokens before and during hover', () => {
	for (const color of ['primary', 'secondary', 'gray'] as const) {
		const classes = ACTION_VARIANTS({ variant: `${color}-saturated` });
		assert.ok(classes.includes(`text-[color:var(--${color}-on-9,#fff)]`));
		assert.ok(classes.includes(`not-disabled:hover:text-[color:var(--${color}-on-10,#fff)]`));
	}
});
