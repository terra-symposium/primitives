/** packages/auth/tests/fixture/main.jsx */
import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import AuthFlow, { AuthFooter } from '@terra-symposium/auth/astro-flow';
import { AuthDialog } from '@terra-symposium/auth/docs/dialog';
import { ErrorBoundary as TerraRootErrorBoundary } from '@terra-symposium/boundaries/react';
import '@terra-symposium/auth/docs/dialog.css';
import '@terra-symposium/styling/global.css';

const calls = { signUp: 0, verifyEmail: 0, signIn: 0 };
const query = new URLSearchParams(location.search);
const mode = query.get('mode') === 'signUp' ? 'signUp' : 'signIn';
const operations = {
	checkEmail: async () => ({ data: { exists: mode === 'signIn', hasPassword: true, isVerified: true } }),
	signIn: async () => (query.has('mfa') ? { data: { twoFactorRequired: true } } : ++calls.signIn === 1 ? { error: { status: 401 } } : { data: { redirectUrl: '/signed-in' } }),
	signUp: async () => (++calls.signUp === 1 ? { error: { status: 503 } } : { data: { isVerified: false } }),
	verifyEmail: async () => (++calls.verifyEmail === 1 ? { error: { status: 400 } } : { data: { redirectUrl: '/signed-in' } }),
	verifyMfa: async () => ({ data: { redirectUrl: '/signed-in' } }),
	resetPassword: async () => ({ data: { redirectUrl: '/signed-in' } }),
	forgotPassword: async () => ({ data: {} }),
	socialInit: async () => ({ error: { status: 503 } }),
};
function Fixture() {
	const [open, setOpen] = useState(true);
	const [changed, setChanged] = useState(0);
	if (query.has('flow'))
		return (
			<main className='mx-auto mt-20 max-w-md rounded-xl border p-8'>
				<AuthFlow mode={mode} operations={operations} />
				<AuthFooter mode={mode} />
			</main>
		);
	return (
		<>
			<button onClick={() => setOpen(true)}>Open sign in</button>
			<output aria-label='Auth changes'>{changed}</output>
			<AuthDialog
				open={open}
				user={null}
				providers={query.has('social') ? ['google'] : []}
				emailPasswordEnabled={!query.has('sso-only')}
				onClose={() => setOpen(false)}
				onChange={() => {
					setChanged(value => value + 1);
					setOpen(false);
				}}
			/>
		</>
	);
}
createRoot(document.getElementById('root')).render(
	<TerraRootErrorBoundary name='Application root'>
		<Fixture />
	</TerraRootErrorBoundary>,
);
