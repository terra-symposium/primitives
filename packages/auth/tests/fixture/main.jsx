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
import AuthFlow, {
	AuthFooter,
	AuthInvitationStage,
	AuthLinkConfirmationForm,
	AuthPasswordSetupForm,
	AuthProfileWizard,
	AuthProvisionalProfile,
	AuthProvisionalVerifyForm,
} from '@terra-symposium/auth/astro-flow';
import { AuthSocialButtons } from '@terra-symposium/auth/ui';
import { AuthDialog } from '@terra-symposium/auth/docs/dialog';
import { Button, Checkbox, Label } from '@terra-symposium/styling/ui';
import { ErrorBoundary as TerraRootErrorBoundary } from '@terra-symposium/boundaries/react';

// STYLES
import '@terra-symposium/auth/docs/dialog.css';
import '@terra-symposium/styling/global.css';

const calls = { signUp: 0, verifyEmail: 0, signIn: 0, resetPassword: 0 };
const query = new URLSearchParams(location.search);
const mode = query.get('mode') === 'signUp' ? 'signUp' : 'signIn';
const ops = {
	checkEmail: async () => ({ data: { exists: mode === 'signIn', hasPassword: true, isVerified: true } }),
	signIn: async () => (query.has('mfa') ? { data: { twoFactorRequired: true } } : ++calls.signIn === 1 ? { error: { status: 401 } } : { data: { redirectUrl: '/signed-in' } }),
	signUp: async () => (++calls.signUp === 1 ? { error: { status: 503 } } : { data: { isVerified: false } }),
	verifyEmail: async () => (++calls.verifyEmail === 1 ? { error: { status: 400 } } : { data: { redirectUrl: '/signed-in' } }),
	verifyMfa: async () => ({ data: { redirectUrl: '/signed-in' } }),
	resetPassword: async () => (query.has('reset-retry') && ++calls.resetPassword === 1 ? { error: { status: 400 } } : { data: { redirectUrl: '/signed-in' } }),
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
	const [provider, setProvider] = useState();
	if (query.has('provider-loading')) return <AuthSocialButtons loadingProvider={provider} onSelect={setProvider} />;
	if (query.has('link-confirm'))
		return (
			<AuthLinkConfirmationForm
				tokenHash='synthetic-link'
				type='recovery'
				next='/signed-in'
				onConfirm={async vals => ({ data: vals.tokenHash === 'synthetic-link' && vals.type === 'recovery' ? { redirectTo: vals.next } : { ok: false } })}
			/>
		);
	if (query.has('password-setup'))
		return (
			<AuthPasswordSetupForm
				inviteToken='synthetic-invite'
				onSetPassword={async vals => ({ data: vals.password === vals.confirmPassword && vals.inviteToken === 'synthetic-invite' ? { redirectTo: '/signed-in' } : { ok: false } })}
			/>
		);
	if (query.has('provisional-verify'))
		return (
			<AuthProvisionalVerifyForm
				token='synthetic-verify'
				onVerify={async vals => ({
					data: vals.token === 'synthetic-verify' && vals.password === 'synthetic-password-123' ? { redirectTo: '/signed-in' } : { ok: false, message: 'Incorrect password.' },
				})}
			/>
		);
	if (query.has('invitation'))
		return (
			<AuthInvitationStage
				stage={query.has('claim') ? 'claim' : 'invitation'}
				token='synthetic-invite'
				available={!query.has('unavailable')}
				onContinue={async token => ({ data: token === 'synthetic-invite' ? { redirectTo: '/signed-in' } : { ok: false } })}
				onClaim={async () => ({ data: { needsLicence: true, ok: false } })}
			/>
		);

	if (query.has('profile-wizard'))
		return (
			<main>
				<AuthProfileWizard
					fields={[
						{ name: 'firstName', label: 'First name', step: 1, required: true },
						{ name: 'lastName', label: 'Last name', step: 1, required: true },
						...(query.has('profile-radio') || query.has('profile-select')
							? [
									{
										name: 'role',
										label: 'Role',
										step: 1,
										required: true,
										type: query.has('profile-select') ? 'select' : 'radio',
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
							: { data: { redirectTo: query.has('profile-radio') || query.has('profile-select') ? '/signed-in?' + new URLSearchParams({ role: vals.role ?? '' }) : '/signed-in' } }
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
					signUpSubmitLabel={query.has('custom-copy') ? 'Register now' : undefined}
					signUpExtra={
						query.has('custom-copy') ? (
							<Label htmlFor='synthetic-consent'>
								<Checkbox id='synthetic-consent' required /> Confirm synthetic consent
							</Label>
						) : undefined
					}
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
