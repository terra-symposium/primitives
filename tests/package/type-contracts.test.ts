/**
 * tests/package/type-contracts.test.ts
 * Verifies the contract: public UI prop contracts accept supported shapes and reject invalid ones.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import test from 'node:test';

/*//////////////////////////////////////////////////
TESTS
//////////////////////////////////////////////////*/

// @terra-test-id styling.ui.types.compile-time-contracts
test('public UI prop contracts accept supported shapes and reject invalid ones', () => {
	assert.equal(
		execFileSync(
			'pnpm',
			[
				'exec',
				'tsc6',
				'--noEmit',
				'--strict',
				'--skipLibCheck',
				'--target',
				'ES2022',
				'--module',
				'NodeNext',
				'--moduleResolution',
				'NodeNext',
				'--jsx',
				'react-jsx',
				path.join(process.cwd(), 'tests/ui/types.contract.ts'),
			],
			{
				cwd: process.cwd(),
				encoding: 'utf8',
			},
		),
		'',
	);
});
