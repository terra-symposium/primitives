/**
 * packages/auth/src/docs-auth-client.jsx
 * Authentication package implementation and verification source.
 */
/*
 * packages/auth/src/docs-auth-client.jsx
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import { useState } from 'react';
import { createRoot } from 'react-dom/client';

// COMPONENTS
import { AuthCodeField } from '@terra-symposium/auth/ui';
import { ErrorBoundary as TerraRootErrorBoundary } from '@terra-symposium/boundaries/react';

/*//////////////////////////////////////////////////
COMPONENTS
//////////////////////////////////////////////////*/

/**
 * Mounts the shared six-digit verification code input in the hosted dialog.
 *
 * @returns The controlled six-digit verification input.
 */
function AuthCodeInput() {
	const [val, setVal] = useState('');
	window.getTerraAuthCode = () => val;
	return <AuthCodeField id='auth-code' label='Verification code' value={val} onChange={setVal} containerClassName='mt-2 flex h-12 w-full justify-center' />;
}

const mount = document.getElementById('auth-code-mount');
if (mount)
	createRoot(mount).render(
		<TerraRootErrorBoundary name='Application root'>
			<AuthCodeInput />
		</TerraRootErrorBoundary>,
	);
