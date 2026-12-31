/**
 * packages/auth/src/docs-hosted-dialog.jsx
 * Authentication package implementation and verification source.
 */
/*
 * packages/auth/src/docs-hosted-dialog.jsx
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import { useEffect, useState } from 'react';

// COMPONENTS
import { AuthCodeField, AuthField, AuthForm, AuthLinkButton, AuthMessage, AuthSocialButtons, AuthSubmitButton } from './ui.jsx';
import { Button, ButtonLink } from '@terra-symposium/styling/ui';

// DATA
import { AUTH_SUBMIT_CLASS } from './ui.jsx';

/**
 * Sends a same-origin JSON request and converts error responses into useful messages.
 *
 * @param {string} url Same-origin auth endpoint.
 * @param {RequestInit} [opts] Fetch options.
 *
 * @returns {Promise<object>} Decoded JSON response.
 */
async function reqJson(url, opts = {}) {
	const res = await fetch(url, {
		credentials: 'same-origin',
		...opts,
		signal: opts.signal ?? AbortSignal.timeout(20000),
	});
	if (!(res.headers.get('content-type') ?? '').includes('application/json')) throw new Error(`The Docs server returned ${res.status} without JSON.`);
	const payload = await res.json();
	if (!res.ok) throw new Error(payload.error ?? `Request failed (${res.status}).`);
	return payload;
}

/**
 * Extracts a supported provider from the active social authentication action.
 *
 * @param action - Current in-flight action identifier.
 *
 * @returns Provider identifier, or undefined for other actions.
 */
function loadingProviderFor(action) {
	const provider = action?.startsWith('social:') ? action.slice(7) : undefined;
	return provider === 'google' || provider === 'microsoft' || provider === 'github' ? provider : undefined;
}

/*//////////////////////////////////////////////////
COMPONENTS
//////////////////////////////////////////////////*/

/**
 * Renders the reusable Docs sign-in dialog and account management controls.
 *
 * @param {object} open Whether the dialog is visible, current user, methods, and host callbacks.
 * @param {object|null} user Current authenticated user, when signed in.
 * @param {string[]} [providers] Enabled social sign-in providers.
 * @param {string} [socialMode] Social sign-in routing mode.
 * @param {boolean} [emailPasswordEnabled] Whether email and password are available.
 * @param {Function} onClose Host callback to close the dialog.
 * @param {Function} onChange Host callback after session changes.
 * @param presentation - Whether to render modal or embedded dialog presentation.
 *
 * @returns {import('react').ReactElement|null} Auth dialog or null when closed.
 */
export function AuthDialog({ open, user, providers = [], socialMode = 'handoff', emailPasswordEnabled = true, presentation = 'modal', onClose, onChange }) {
	const [flow, setFlow] = useState('email');
	const [mode, setMode] = useState('sign-in');
	const [email, setEmail] = useState('');
	const [firstName, setFirstName] = useState('');
	const [lastName, setLastName] = useState('');
	const [password, setPassword] = useState('');
	const [confirmPassword, setConfirmPassword] = useState('');
	const [otp, setOtp] = useState('');
	const [mfaMethod, setMfaMethod] = useState('totp');
	const [err, setErr] = useState('');
	const [info, setInfo] = useState('');
	const [busyAction, setBusyAction] = useState(null);
	const busy = busyAction !== null;

	useEffect(() => {
		if (!open) return;
		setErr('');
		setInfo('');
		setFlow(user ? 'account' : 'email');
		setMode('sign-in');
		setPassword('');
		setConfirmPassword('');
		setOtp('');
	}, [open, user]);

	async function checkEmail() {
		return reqJson('/api/docs/auth/check-email', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ email }),
		});
	}

	async function advanceEmail(event) {
		event.preventDefault();
		setBusyAction('email');
		setErr('');
		setInfo('');
		try {
			const account = await checkEmail();
			if (mode === 'sign-in') {
				if (!account.exists) {
					setMode('sign-up');
					setInfo('No account is associated with this email. Create an account to continue.');
					return;
				}
				if (!account.hasPassword) {
					setInfo('This account uses social sign-in. Choose your provider below.');
					return;
				}
				setFlow('enter');
				return;
			}
			if (account.exists && account.isVerified) {
				setMode('sign-in');
				setInfo('An account already exists. Sign in to continue.');
				return;
			}
			setFlow('sign-up');
		} catch (cause) {
			setErr(cause instanceof Error ? cause.message : 'Could not check this email.');
		} finally {
			setBusyAction(null);
		}
	}

	async function submit(e) {
		e.preventDefault();
		if (flow === 'email') {
			await advanceEmail(e);
			return;
		}
		setBusyAction(flow);
		setErr('');
		setInfo('');
		try {
			if (flow === 'verify') {
				await reqJson('/api/auth/email-otp/verify-email', {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({ email, otp }),
				});
				if (
					(
						await reqJson('/api/auth/sign-in/email', {
							method: 'POST',
							headers: { 'Content-Type': 'application/json' },
							body: JSON.stringify({ email, password, callbackURL: window.location.href }),
						})
					).twoFactorRedirect
				) {
					setFlow('mfa');
					return;
				}
				await onChange();
				onClose();
				return;
			}
			if (flow === 'mfa') {
				const endpoint = mfaMethod === 'backup' ? 'verify-backup-code' : 'verify-totp';
				await reqJson(`/api/auth/two-factor/${endpoint}`, {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({ code: otp }),
				});
				await onChange();
				onClose();
				return;
			}
			if (flow === 'sign-up') {
				if (password !== confirmPassword) throw new Error('Passwords do not match.');
				await reqJson('/api/auth/sign-up/email', {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({
						name: `${firstName} ${lastName}`.trim(),
						firstName,
						lastName,
						email,
						password,
						callbackURL: window.location.href,
					}),
				});
				await reqJson('/api/auth/email-otp/send-verification-otp', {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({ email, type: 'email-verification' }),
				});
				setFlow('verify');
				setInfo(`Enter the verification code sent to ${email}.`);
				return;
			}
			if (flow === 'forgot') {
				await reqJson('/api/auth/email-otp/send-verification-otp', {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({ email, type: 'forget-password' }),
				});
				setFlow('reset');
				setInfo(`Enter the password reset code sent to ${email}.`);
				return;
			}
			if (flow === 'reset') {
				if (password !== confirmPassword) throw new Error('Passwords do not match.');
				await reqJson('/api/auth/email-otp/reset-password', {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({ email, otp, password }),
				});
				if (
					(
						await reqJson('/api/auth/sign-in/email', {
							method: 'POST',
							headers: { 'Content-Type': 'application/json' },
							body: JSON.stringify({ email, password, callbackURL: window.location.href }),
						})
					).twoFactorRedirect
				) {
					setFlow('mfa');
					return;
				}
				await onChange();
				onClose();
				return;
			}
			if (
				(
					await reqJson('/api/auth/sign-in/email', {
						method: 'POST',
						headers: { 'Content-Type': 'application/json' },
						body: JSON.stringify({ email, password, callbackURL: window.location.href }),
					})
				).twoFactorRedirect
			) {
				setFlow('mfa');
				return;
			}
			await onChange();
			onClose();
		} catch (cause) {
			setErr(cause instanceof Error ? cause.message : 'Authentication failed.');
		} finally {
			setBusyAction(null);
		}
	}

	async function social(provider) {
		setBusyAction(`social:${provider}`);
		setErr('');
		setInfo('');
		try {
			const result = await reqJson(socialMode === 'local' ? '/api/auth/sign-in/social' : '/api/auth/handoff/start', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(
					socialMode === 'local' ? { provider, callbackURL: window.location.href } : { provider, returnTo: `${window.location.pathname}${window.location.search}${window.location.hash}` },
				),
			});
			if (result.url) window.location.assign(result.url);
			else throw new Error('The identity provider did not return a sign-in URL.');
		} catch (cause) {
			setErr(cause instanceof Error ? cause.message : 'Social sign-in failed.');
			setBusyAction(null);
		}
	}

	async function signOut() {
		setBusyAction('sign-out');
		try {
			await reqJson('/api/auth/sign-out', { method: 'POST' });
			await onChange();
			onClose();
		} catch (cause) {
			setErr(cause instanceof Error ? cause.message : 'Sign-out failed.');
		} finally {
			setBusyAction(null);
		}
	}

	if (!open) return null;
	const emailFlow = flow === 'email';
	return (
		<div
			className={presentation === 'page' ? 'auth-backdrop auth-page' : 'auth-backdrop'}
			role='presentation'
			onMouseDown={e => {
				if (e.target === e.currentTarget) onClose();
			}}
		>
			<section className='auth-card' role='dialog' aria-modal='true' aria-labelledby='auth-title'>
				{presentation !== 'page' && (
					<Button variant='gray-ghost' size='icon-sm' className='auth-close' type='button' onClick={onClose} aria-label='Close' disabled={busy}>
						×
					</Button>
				)}
				{flow === 'account' ? (
					<>
						<h2 id='auth-title'>Your account</h2>
						<p>{user?.email}</p>
						{window.location.pathname === '/admin' && (
							<ButtonLink href='/' variant='underline' size='sm'>
								Return to documentation
							</ButtonLink>
						)}
						{user?.canAdmin && (
							<ButtonLink href='/admin' variant='underline' size='sm'>
								Admin dashboard
							</ButtonLink>
						)}
						<Button variant='outline' disabled={busy} onClick={signOut} loading={busyAction === 'sign-out'}>
							Sign out
						</Button>
					</>
				) : (
					<>
						<h2 id='auth-title'>
							{flow === 'verify'
								? 'Verify your email'
								: flow === 'mfa'
									? 'Two-factor verification'
									: flow === 'forgot'
										? 'Reset password'
										: flow === 'reset'
											? 'Set password'
											: flow === 'sign-up'
												? 'Choose a password'
												: mode === 'sign-up' && emailFlow
													? 'Create your account'
													: 'Sign in'}
						</h2>
						{flow === 'verify' && <p>Enter the verification code sent to {email}.</p>}
						{flow === 'mfa' && <p>Enter a code from your authenticator app or use a backup code.</p>}
						{emailPasswordEnabled || flow === 'mfa' ? (
							<AuthForm onSubmit={submit}>
								<AuthMessage error={err} info={info} />
								{emailFlow && (
									<>
										{mode === 'sign-up' && (
											<div className='auth-name-fields'>
												<AuthField id='first-name' label='First Name' placeholder='First Name' autoComplete='given-name' value={firstName} onChange={e => setFirstName(e.target.value)} required />
												<AuthField id='last-name' label='Last Name' placeholder='Last Name' autoComplete='family-name' value={lastName} onChange={e => setLastName(e.target.value)} required />
											</div>
										)}
										<AuthField
											id='email'
											label='Email'
											type='email'
											placeholder='socrates@example.com'
											autoComplete='username'
											autoFocus
											value={email}
											onChange={e => setEmail(e.target.value)}
											required
										/>
									</>
								)}
								{flow === 'enter' && (
									<>
										<AuthField id='email' label='Email' autoComplete='username' value={email} disabled />
										<AuthField
											id='password'
											label='Password'
											type='password'
											placeholder='Password'
											autoComplete='current-password'
											value={password}
											onChange={e => setPassword(e.target.value)}
											autoFocus
											required
											containerClassName='mt-4'
											rLabel={
												<AuthLinkButton
													type='button'
													onClick={() => {
														setFlow('forgot');
														setErr('');
														setInfo('');
													}}
												>
													Forgot password?
												</AuthLinkButton>
											}
										/>
									</>
								)}
								{flow === 'sign-up' && (
									<>
										<AuthField id='email' label='Email' autoComplete='username' value={email} disabled />
										<AuthField
											id='password'
											label='Password'
											type='password'
											placeholder='Password'
											autoComplete='new-password'
											value={password}
											onChange={e => setPassword(e.target.value)}
											autoFocus
											required
											minLength={8}
											containerClassName='mt-4'
										/>
										<AuthField
											id='confirm-password'
											label='Confirm Password'
											type='password'
											autoComplete='new-password'
											value={confirmPassword}
											onChange={e => setConfirmPassword(e.target.value)}
											required
											minLength={8}
											containerClassName='mt-4'
										/>
									</>
								)}
								{(flow === 'verify' || flow === 'mfa') && (
									<AuthCodeField
										id={flow === 'verify' ? 'verification-code' : 'mfa-code'}
										label={flow === 'verify' ? 'Verification code' : mfaMethod === 'backup' ? 'Backup code' : 'Authentication code'}
										value={otp}
										onChange={setOtp}
										autoFocus
										onComplete={val => {
											if (val.length === 6 && !busy) {
												const form = document.querySelector('.auth-card form');
												if (form instanceof HTMLFormElement) form.requestSubmit();
											}
										}}
									/>
								)}
								{flow === 'forgot' && <AuthField id='email' label='Email' autoComplete='username' value={email} disabled />}
								{flow === 'reset' && (
									<>
										<AuthField id='email' label='Email' autoComplete='username' value={email} disabled />
										<AuthCodeField id='reset-code' label='Password reset code' value={otp} onChange={setOtp} autoFocus />
										<AuthField
											id='new-password'
											label='New Password'
											type='password'
											autoComplete='new-password'
											value={password}
											onChange={e => setPassword(e.target.value)}
											required
											minLength={8}
											containerClassName='mt-4'
										/>
										<AuthField
											id='confirm-password'
											label='Confirm Password'
											type='password'
											autoComplete='new-password'
											value={confirmPassword}
											onChange={e => setConfirmPassword(e.target.value)}
											required
											minLength={8}
											containerClassName='mt-4'
										/>
									</>
								)}
								<AuthSubmitButton
									className={AUTH_SUBMIT_CLASS}
									loading={busyAction === flow || (emailFlow && busyAction === 'email')}
									disabled={busy || (flow === 'verify' && otp.length < 6) || (flow === 'mfa' && (mfaMethod === 'totp' ? otp.length !== 6 : !otp.trim())) || (flow === 'reset' && otp.length < 6)}
								>
									{emailFlow
										? 'Continue'
										: flow === 'verify'
											? 'Verify'
											: flow === 'mfa'
												? 'Verify code'
												: flow === 'sign-up'
													? 'Create Account'
													: flow === 'forgot'
														? 'Send Reset Code'
														: flow === 'reset'
															? 'Reset Password'
															: 'Sign In'}
								</AuthSubmitButton>
								{emailFlow && <AuthSocialButtons providers={providers} loadingProvider={loadingProviderFor(busyAction)} disabled={busy} onSelect={provider => social(provider)} />}
							</AuthForm>
						) : (
							<AuthSocialButtons providers={providers} loadingProvider={loadingProviderFor(busyAction)} disabled={busy} onSelect={provider => social(provider)} />
						)}
						{flow === 'mfa' && (
							<AuthLinkButton
								type='button'
								disabled={busy}
								onClick={() => {
									setMfaMethod(mfaMethod === 'totp' ? 'backup' : 'totp');
									setOtp('');
									setErr('');
								}}
							>
								{mfaMethod === 'totp' ? 'Use a backup code' : 'Use an authenticator code'}
							</AuthLinkButton>
						)}
						{emailPasswordEnabled && flow !== 'verify' && flow !== 'mfa' && flow !== 'forgot' && flow !== 'reset' && (
							<AuthLinkButton
								type='button'
								disabled={busy}
								onClick={() => {
									if (flow !== 'email') {
										setFlow('email');
										setInfo('');
										setErr('');
										setPassword('');
										return;
									}
									setMode(mode === 'sign-in' ? 'sign-up' : 'sign-in');
									setInfo('');
									setErr('');
								}}
							>
								{flow === 'email' ? (mode === 'sign-in' ? 'Create an account' : 'Already registered? Sign in') : 'Back'}
							</AuthLinkButton>
						)}
						{emailPasswordEnabled && (flow === 'forgot' || flow === 'reset') && (
							<AuthLinkButton
								type='button'
								disabled={busy}
								onClick={() => {
									setFlow('enter');
									setOtp('');
									setPassword('');
									setConfirmPassword('');
									setErr('');
									setInfo('');
								}}
							>
								Back to sign in
							</AuthLinkButton>
						)}
					</>
				)}
			</section>
		</div>
	);
}
