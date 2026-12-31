/**
 * packages/auth/tests/fixture/main.jsx
 * Synthetic auth fixture application for browser verification of the shared flows.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import { useState } from 'react';
import { createRoot } from 'react-dom/client';

// COMPONENTS
import React from 'react';
import AuthFlow, { AuthFooter, AuthProfileWizard, AuthProvisionalProfile } from '@terra-symposium/auth/astro-flow';
import { AuthDialog } from '@terra-symposium/auth/docs/dialog';
import { Button } from '@terra-symposium/styling/ui';
import { ErrorBoundary as TerraRootErrorBoundary } from '@terra-symposium/boundaries/react';

// STYLES
import '@terra-symposium/auth/docs/dialog.css';
import '@terra-symposium/styling/global.css';

const calls = { signUp: 0, verifyEmail: 0, signIn: 0 };
const query = new URLSearchParams(location.search);
const mode = query.get('mode') === 'signUp' ? 'signUp' : 'signIn';
const ops = {
	checkEmail: async () => ({ data: { exists: mode === 'signIn', hasPassword: true, isVerified: true } }),
	signIn: async () => (query.has('mfa') ? { data: { twoFactorRequired: true } } : ++calls.signIn === 1 ? { error: { status: 401 } } : { data: { redirectUrl: '/signed-in' } }),
	signUp: async () => (++calls.signUp === 1 ? { error: { status: 503 } } : { data: { isVerified: false } }),
	verifyEmail: async () => (++calls.verifyEmail === 1 ? { error: { status: 400 } } : { data: { redirectUrl: '/signed-in' } }),
	verifyMfa: async () => ({ data: { redirectUrl: '/signed-in' } }),
	resetPassword: async () => ({ data: { redirectUrl: '/signed-in' } }),
	forgotPassword: async () => ({ data: {} }),
	socialInit: async () => ({ error: { status: 503 } }),
};

/*//////////////////////////////////////////////////
COMPONENTS
//////////////////////////////////////////////////*/

/**
 * Renders the selected synthetic auth fixture for browser verification.
 *
 * @returns The auth flow, wizard, or hosted dialog chosen by the test URL.
 */
function Fixture() {
	const [open, setOpen] = useState(true);
	const [changed, setChanged] = useState(0);
	if (query.has('profile-wizard'))
		return (
			<main>
				<AuthProfileWizard
					fields={[
						{ name: 'firstName', label: 'First name', step: 1, required: true },
						{ name: 'lastName', label: 'Last name', step: 1, required: true },
						...(query.has('profile-radio')
							? [
									{
										name: 'role',
										label: 'Role',
										step: 1,
										required: true,
										type: 'radio',
										options: [
											{ value: 'teacher', label: 'Teacher' },
											{ value: 'student', label: 'Student' },
										],
									},
								]
							: []),
					]}
					onComplete={async vals =>
						query.has('profile-wizard-failure')
							? { data: { ok: false, message: 'Profile completion failed.' } }
							: { data: { redirectTo: query.has('profile-radio') ? '/signed-in?' + new URLSearchParams({ role: vals.role ?? '' }) : '/signed-in' } }
					}
				/>
			</main>
		);
	if (query.has('provisional'))
		return (
			<AuthProvisionalProfile
				draft={{ email: 'provisional@example.test', values: { firstName: 'Ada' } }}
				fields={[{ name: 'firstName', label: 'First name', step: 1, required: true }]}
				editing={query.has('editing')}
				editHref='/?provisional&editing'
				cancelHref='/?provisional'
				onSave={async () => ({ data: { redirectTo: '/?provisional' } })}
				onResend={async () => ({ data: { ok: true } })}
				onLeave={async () => ({ data: { ok: true } })}
			/>
		);
	if (query.has('flow'))
		return (
			<main className='mx-auto mt-20 max-w-md rounded-xl border p-8'>
				<AuthFlow
					mode={mode}
					operations={ops}
					providers={query.has('no-social') ? [] : undefined}
					emailPlaceholder={query.has('custom-copy') ? 'john.doe@example.com' : undefined}
					emailContinueLabel={query.has('custom-copy') ? 'Continue with my email' : undefined}
				/>
				<AuthFooter mode={mode} />
			</main>
		);
	return (
		<>
			<Button type='button' onClick={() => setOpen(true)}>
				Open sign in
			</Button>
			<output aria-label='Auth changes'>{changed}</output>
			<AuthDialog
				open={open}
				user={query.has('account') ? { email: 'test@example.test', canAdmin: true } : null}
				providers={query.has('social') ? ['google'] : []}
				emailPasswordEnabled={!query.has('sso-only')}
				onClose={() => setOpen(false)}
				onChange={() => {
					setChanged(val => val + 1);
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
