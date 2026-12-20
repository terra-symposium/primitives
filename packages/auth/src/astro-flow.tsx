/**
 * astro/src/components/dashboard/Auth.tsx
 * Authentication flow component handling sign-in, sign-up, and verification.
 * @remarks
 * The diagram is the contract for every user-visible auth transition. Network
 * failures handled by `fail` return to the email stage; validation failures
 * stay on the current form so the user can correct it in place.
 * ```mermaid
 * flowchart TD
 * Open([Open auth route]) --> Mode{Auth mode}
 * Mode -->|signIn| SignInEmail[Email stage]
 * SignInEmail --> SignInEmailValid{Valid email?}
 * SignInEmailValid -->|no| SignInEmailError[Show email validation error\nRemain on email stage]
 * SignInEmailError --> SignInEmail
 * SignInEmail --> CheckEmail[checkEmail]
 * CheckEmail --> CheckEmailResult{Account result}
 * CheckEmailResult -->|request error| NetworkError[Show operation-specific error\nReturn to email stage]
 * CheckEmailResult -->|not found| SignUpHandoff[Sign-up route\nShow no-account info]
 * CheckEmailResult -->|social-only| SocialOnly[Explain social sign-in\nRemain on email stage]
 * CheckEmailResult -->|credential account| Password[Password stage]
 * Password --> PasswordValid{Password supplied?}
 * PasswordValid -->|no| PasswordRequired[Show password required\nRemain on password stage]
 * PasswordRequired --> Password
 * Password --> SignIn[signIn]
 * SignIn -->|wrong password| WrongPassword[Show incorrect password\nRemain on password stage]
 * WrongPassword --> Password
 * SignIn -->|account disappeared| NoAccount[Show no-account error\nReturn to email stage]
 * SignIn -->|social-only| SocialOnly
 * SignIn -->|unverified| VerifyEmail[Email verification OTP]
 * SignIn -->|MFA required| MFA[TOTP or backup-code stage]
 * SignIn -->|redirect URL| Redirect([Redirect to referer or dashboard])
 * SignIn -->|no redirect| NetworkError
 * VerifyEmail -->|invalid code or request error| NetworkError
 * VerifyEmail -->|success| Redirect
 * MFA -->|switch method| MFA
 * MFA -->|invalid code or request error| NetworkError
 * MFA -->|success| Redirect
 * SocialOnly -->|choose provider| SocialInit
 * Password --> Forgot{Forgot password?}
 * Forgot -->|no| Password
 * Forgot -->|yes| ResetRequest[Reset password stage]
 * ResetRequest --> ResetCode[forgotPassword]
 * ResetCode -->|request error| NetworkError
 * ResetCode --> ResetOTP[Reset-code stage]
 * ResetOTP -->|short or invalid client input| ResetOTP
 * ResetOTP -->|continue with 6 digits| NewPassword[Set password stage]
 * NewPassword -->|missing or mismatched password| NewPassword
 * NewPassword --> ResetPassword[resetPassword]
 * ResetPassword -->|request error or invalid code| NetworkError
 * ResetPassword -->|success with session| Redirect
 * ResetPassword -->|success without session| Password
 * Mode -->|signUp| SignUpEmail[Email stage]
 * SignUpEmail --> SignUpEmailValid{Valid email?}
 * SignUpEmailValid -->|no| SignUpEmailError[Show email validation error\nRemain on sign-up email stage]
 * SignUpEmailError --> SignUpEmail
 * SignUpEmail --> SignUpCheck[checkEmail]
 * SignUpCheck -->|request error| NetworkError
 * SignUpCheck -->|verified account| SignInHandoff[Sign-in route\nShow account-exists info]
 * SignUpCheck -->|new or unverified| SignUpDetails[Name and password stage]
 * SignUpDetails -->|missing required fields| SignUpValidation[Show validation error\nRemain on sign-up stage]
 * SignUpValidation --> SignUpDetails
 * SignUpDetails --> SignUp[signUp]
 * SignUp -->|request error| NetworkError
 * SignUp -->|success| SignUpVerify[Email verification OTP]
 * SignUpVerify -->|invalid code or request error| NetworkError
 * SignUpVerify -->|success| Redirect
 * Mode -->|Google or Microsoft button| SocialInit[socialInit]
 * SocialInit -->|request error or no redirect| NetworkError
 * SocialInit -->|redirect URL| Provider([External provider auth])
 * Provider -->|callback failure| NetworkError
 * Provider -->|success| Redirect
 * ```
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import { atom } from 'nanostores';
import { cn } from '@terra-symposium/styling/ui';
import { useEffect, useRef, useState } from 'react';
import { useStore } from '@nanostores/react';
import { z } from 'zod';

// COMPONENTS
import { AuthForm, AuthField as Field, AuthCodeField, AuthMessage, AuthSocialButtons, AuthSubmitButton } from '@terra-symposium/auth/ui';
import { Button, ButtonLink } from '@terra-symposium/styling/ui';

// DATA
import { AUTH_SUBMIT_CLASS } from '@terra-symposium/auth/ui';

// TYPES
import type { FormEvent } from 'react';

/*//////////////////////////////////////////////////
TYPES
//////////////////////////////////////////////////*/

/**
 * Screens available in the multi-step dashboard sign-in flow.
 */
type AuthStage = 'email' | 'enter' | 'verify' | 'forgot' | 'password' | 'mfa';

/**
 * Shared identity and display options passed to dashboard auth screens.
 */
type AuthSharedProps = {
	mode: 'signIn' | 'signUp';
	initialEmail?: string | null;
	initialError?: string | null;
	referer?: string | null;
};

/*//////////////////////////////////////////////////
CLASSES
//////////////////////////////////////////////////*/

// PROVIDERS
const authErrStatus = (error: unknown, fallback = 0): number => {
	if (error && typeof error === 'object' && 'status' in error && typeof error.status === 'number') return error.status;
	return fallback;
};
const authErrMsg = (_status: number, fallback = 'Authentication failed.'): string => fallback;
function useHydrated(): boolean {
	const [hydrated, setHydrated] = useState(false);
	useEffect(() => setHydrated(true), []);
	return hydrated;
}
export type AuthOperations = {
	checkEmail: (input: { email: string }) => Promise<{ data?: any; error?: unknown }>;
	signIn: (input: Record<string, unknown>) => Promise<{ data?: any; error?: unknown }>;
	signUp: (input: Record<string, unknown>) => Promise<{ data?: any; error?: unknown }>;
	verifyEmail: (input: Record<string, unknown>) => Promise<{ data?: any; error?: unknown }>;
	verifyMfa: (input: Record<string, unknown>) => Promise<{ data?: any; error?: unknown }>;
	resetPassword: (input: Record<string, unknown>) => Promise<{ data?: any; error?: unknown }>;
	forgotPassword: (input: Record<string, unknown>) => Promise<{ data?: any; error?: unknown }>;
	socialInit: (input: Record<string, unknown>) => Promise<{ data?: any; error?: unknown }>;
};
export type AuthFlowProps = AuthSharedProps & { operations: AuthOperations; initialInfo?: string | null };
const CLASS_TEXT_SM_TEXT_PRIMARY_11 = 'text-sm text-muted-foreground';
const CLASS_TEXT_LG_FONT_BOLD = 'text-lg font-bold';
const CLASS_FLEX_FLEX_COL = 'flex flex-col gap-4';
const authSchema = z.object({
	email: z.string().email('Please enter a valid email address.'),
	password: z.string().optional(),
	confirmPassword: z.string().optional(),
	firstName: z.string().optional(),
	lastName: z.string().optional(),
	otp: z.string().optional(),
});
const emailSchema = authSchema.pick({ email: true });
const PASSWORDLESS_ACCOUNT_MSG = 'This account does not have a password. Use Continue with Google or Microsoft below to sign in.';

/*//////////////////////////////////////////////////
STORES
//////////////////////////////////////////////////*/

/**
 * Global store for the current authentication stage within the dashboard auth modal.
 *
 * @remarks
 * This store is used to coordinate UI between the main auth form and the modal footer.
 * Components should subscribe to this store instead of maintaining their own, separate
 * `stage` state if they need to react to auth flow changes outside of `_Auth.tsx`.
 *
 * @defaultValue "email"
 */
export const $authStage = atom<AuthStage>('email');

/*//////////////////////////////////////////////////
COMPONENTS
//////////////////////////////////////////////////*/

// FORM FEEDBACK
/**
 * Renders a feedback message for the auth flow.
 *
 * @param err - Optional authentication error message.
 * @param info - Optional informational message shown when there is no error.
 *
 * @return Msg.
 *
 * @remarks
 * Error state takes priority over info state so failures remain visually dominant.
 */
function Msg({ error: err, info }: { error?: string; info?: string }): JSX.Element | null {
	return <AuthMessage error={err} info={info} />;
}

/**
 * Footer for the dashboard auth modal.
 *
 * @param mode - Whether the active authentication flow is sign-in or sign-up.
 * @param initialEmail - Email address supplied when the auth page was rendered.
 * @param initialErr - Initial authentication error, if one was supplied.
 * @param referer - Optional return path preserved in the auth navigation links.
 *
 * @return Auth Footer.
 *
 * @remarks
 * This component is hydrated on the client and subscribes to the {@link $authStage} NanoStore to mirror the current stage of the multi-step authentication flow.
 * Renders the auth footer component.
 * - When the stage is `"email"`:
 * - In `"signIn"` mode, shows: "Don't have an account?" → navigates to sign-up.
 * - In `"signUp"` mode, shows: "Already have an account?" → navigates to sign-in.
 * - When the stage is `"password"` or `"verification"`:
 * - Shows a generic "Back" link that routes to the opposite auth page while preserving any `referer` query parameter.
 * This keeps the footer text consistent with the multi-stage React form without requiring the page shell to know about the internal state machine.
 */
export function AuthFooter({ mode, initialEmail, initialError: initialErr, referer }: AuthSharedProps): JSX.Element {
	// STATES
	// hygiene-ignore single-use -- Keep the hydration hook unconditional at component scope so its subscription and hook order remain stable.
	const hydrated = useHydrated();
	useStore($authStage);
	const query = referer ? `?referer=${encodeURIComponent(referer)}` : '';

	// EMAIL STAGE: show primary call-to-action to switch modes.
	// prettier-ignore
	if ((hydrated ? $authStage.get() : initialErr ? 'email' : initialEmail && mode === 'signIn' ? 'enter' : 'email') === 'email') {
		if (mode === 'signIn') return <ButtonLink slot='footer' href={`/dashboard/sign-up${query}`} variant='underline'>Don't have an account?</ButtonLink>;
		return <ButtonLink slot='footer' href={`/dashboard/sign-in${query}`} variant='underline'>Already have an account?</ButtonLink>;
	}

	// LATER STAGES (password / verification): show Back.
	// prettier-ignore
	return <ButtonLink slot='footer' href={mode === 'signIn' ? `/dashboard/sign-in${query}` : `/dashboard/sign-up${query}`} variant='underline'><span aria-hidden="true">←</span> Back</ButtonLink>;
}

/*//////////////////////////////////////////////////
COMPONENT
//////////////////////////////////////////////////*/

/**
 * Renders the auth component.
 *
 * @param mode - Whether the page is handling sign-in or sign-up.
 * @param referer - Optional return path preserved after authentication.
 * @param initialErr - Initial authentication error, if one was supplied.
 * @param initialInfo - Initial informational message, if one was supplied.
 * @param initialEmail - Email address supplied when the auth page was rendered.
 *
 * @return The authentication flow for the selected sign-in or sign-up mode, or `null` while a redirect is pending.
 */
const traceAuth = (..._args: unknown[]): void => {};
export default function Auth({ mode, referer, initialError: initialErr, initialInfo, initialEmail, operations }: /* Props accepted by an auth props. */ AuthFlowProps): JSX.Element | null {
	traceAuth('render', {
		mode,
		referer,
		initialEmail: initialEmail ?? null,
		initialError: initialErr ?? null,
	});

	/**
	 * active stage
	 */
	const initialStage: AuthStage = initialErr ? 'email' : initialEmail && mode === 'signIn' ? 'enter' : 'email';
	const [stage, setStage] = useState<AuthStage>(initialStage);
	const [isReset, setIsReset] = useState(false);
	const [loading, setLoading] = useState(false);
	const [err, setErr] = useState(initialErr ?? '');
	const [info, setInfo] = useState(initialInfo ?? '');
	// hygiene-ignore single-use -- Keep the hydration hook unconditional at component scope so its subscription and hook order remain stable.
	const hydrated = useHydrated();
	const [form, setForm] = useState({
		email: initialEmail ?? '',
		password: '',
		confirmPassword: '',
		firstName: '',
		lastName: '',
		otp: '',
	});
	const [mfaMethod, setMfaMethod] = useState<'totp' | 'backup'>('totp');
	const reqInFlight = useRef(false);
	const [prevRoute, setPrevRoute] = useState({
		mode,
		initialErr,
		initialEmail,
		initialInfo,
	});
	if (prevRoute.mode !== mode || prevRoute.initialErr !== initialErr || prevRoute.initialEmail !== initialEmail || prevRoute.initialInfo !== initialInfo) {
		setPrevRoute({ mode, initialErr, initialEmail, initialInfo });
		setIsReset(false);
		setMfaMethod('totp');
		setStage(initialStage);
	}

	// params post-hydration
	useEffect(() => {
		const url = new URL(window.location.href);
		let changed = false;
		[
			{ k: 'info', init: initialInfo, fn: setInfo },
			{ k: 'error', init: initialErr, fn: setErr },
		].map(i => {
			if (url.searchParams.has(i.k)) {
				const val = url.searchParams.get(i.k) || '';
				if (!i.init && !(i.k === 'error' && val === 'local-data')) i.fn(val);
				url.searchParams.delete(i.k);
				changed = true;
			}
		});
		if (changed) window.history.replaceState({}, '', url.toString());
	}, [initialInfo, initialErr]);
	useEffect(() => {}, [initialErr]);
	// stage
	useEffect((): void => {
		$authStage.set(stage);
	}, [stage]);
	useEffect((): void => {
		const title = document.getElementById('auth-title');
		if (!title || mode !== 'signIn') return;
		title.textContent = stage === 'forgot' ? 'Reset password' : stage === 'verify' ? 'Verify email' : stage === 'password' && isReset ? 'Set password' : 'Sign In';
	}, [isReset, mode, stage]);

	// HANDLERS
	/**
	 * Reports an authentication failure and returns the form to the selected recovery stage.
	 *
	 * @param s - Logging scope label.
	 * @param e - Error value returned by the failed authentication or recovery request.
	 * @param f - User-facing fallback message used when the error has no known status message.
	 * @param r - Form stage to display so the user can retry or continue recovery.
	 */
	function fail(s: string, e: unknown, f: string, r: AuthStage = stage): void {
		const status = e ? authErrStatus(e, 0) : 0;
		// prettier-ignore
		const msg = status >= 500 ? f : status ? authErrMsg(status, f) : f;
		traceAuth('failure', {
			mode,
			scope: s,
			stage,
			isReset,
			email: form.email,
			error: msg,
		});
		setIsReset(false);
		setStage(r);
		setInfo('');
		setErr(msg);
	}

	/**
	 * Handles exec.
	 *
	 * @param f - Fn input supplied to exec's operation.
	 */
	async function exec(f: () => Promise<void>): Promise<void> {
		if (reqInFlight.current) return;
		reqInFlight.current = true;
		traceAuth('request.start', {
			mode,
			stage,
			email: form.email,
			referer: referer ?? null,
		});
		setLoading(true);
		setErr('');
		setInfo('');
		let timeout: ReturnType<typeof setTimeout> | undefined;
		try {
			await Promise.race([
				f(),
				new Promise<never>((_, reject) => {
					timeout = setTimeout(() => reject(new Error('Authentication request timed out.')), 15000);
				}),
			]);
		} catch (err: unknown) {
			fail('network', err, 'Network error.');
		} finally {
			if (timeout) clearTimeout(timeout);
			reqInFlight.current = false;
			setLoading(false);
			traceAuth('request.end', { mode, stage, email: form.email });
		}
	}

	/**
	 * Handles credentials.
	 *
	 * @param e - E input supplied to handle credentials's operation.
	 */
	function handleCredentials(e: FormEvent): void {
		e.preventDefault();
		const parsed = (
			mode === 'signIn'
				? emailSchema
				: authSchema.extend({
						password: z.string().min(1, 'Password is required.'),
					})
		).safeParse(mode === 'signIn' ? { email: form.email } : form);
		if (!parsed.success) {
			setErr(parsed.error.issues[0]?.message ?? 'Check your details.');
			return;
		}
		traceAuth('credentials.submit', {
			mode,
			email: form.email,
			referer: referer ?? null,
		});
		void exec(async () => {
			if (mode === 'signIn') {
				const { data: accountData, error: accountErr } = await operations.checkEmail({ email: form.email });
				if (accountErr) {
					fail('checkEmail', accountErr, 'Network error.');
					return;
				}
				if (accountData?.exists && !accountData.hasPassword) {
					setInfo(PASSWORDLESS_ACCOUNT_MSG);
					setStage('email');
					return;
				}
				if (!form.password) {
					setErr('Password is required.');
					return;
				}
				const { data, error } = await operations.signIn({
					email: form.email,
					password: form.password,
					referer: referer ?? undefined,
				});
				traceAuth('credentials.response', {
					mode,
					email: form.email,
					twoFactorRequired: data?.twoFactorRequired ?? false,
					redirectUrl: data?.redirectUrl ?? null,
					error: error ? authErrMsg(authErrStatus(error)) : null,
				});
				if (error) {
					const { data: emailData, error: emailErr } = await operations.checkEmail({ email: form.email });
					if (emailErr) {
						fail('checkEmail', emailErr, 'Network error.');
						return;
					}
					if (!emailData?.exists) {
						fail('signIn.noAccount', new Error('No account associated with this email.'), 'No account associated with this email.', 'email');
						return;
					}
					if (emailData?.exists && !emailData.hasPassword) {
						setInfo(PASSWORDLESS_ACCOUNT_MSG);
						setStage('email');
						return;
					}
					setErr('Incorrect password. Check your password and try again.');
					return;
				}
				if (data?.hasPassword === false) {
					setInfo(PASSWORDLESS_ACCOUNT_MSG);
					setStage('email');
					return;
				}
				if (data?.isVerified === false) {
					setIsReset(false);
					setForm(p => ({ ...p, otp: '' }));
					setInfo('We sent a verification code to your email.');
					setStage('verify');
					return;
				}
				if (data?.twoFactorRequired) {
					setForm(p => ({ ...p, otp: '' }));
					setMfaMethod('totp');
					traceAuth('credentials.mfa', { email: form.email });
					setStage('mfa');
					return;
				}
				if (data?.redirectUrl) {
					traceAuth('credentials.redirect', {
						email: form.email,
						to: data.redirectUrl,
					});
					return void (window.location.href = data.redirectUrl);
				}
				fail('signIn', new Error('Authentication failed.'), 'Authentication failed.');
				return;
			}
			const { data, error: err } = await operations.signUp({
				email: form.email,
				password: form.password,
				firstName: form.firstName,
				lastName: form.lastName,
				referer: referer ?? undefined,
			});
			if (err) {
				fail('signUp', err, 'Authentication failed.');
				return;
			}
			if (data && 'isVerified' in data && data.isVerified === false) {
				setIsReset(false);
				setStage('verify');
				return;
			}
			setIsReset(false);
			setStage('verify');
		});
	}

	// VERIFICATION
	/**
	 * Handles verification.
	 *
	 * @param c - Code input supplied to handle verification's operation.
	 */
	function handleVerification(c: string): void {
		if (c.length < 6 || reqInFlight.current) return;
		void exec(async () => {
			const { data, error: err } = await operations.verifyEmail({
				code: c,
				email: form.email,
				password: form.password,
				referer: referer ?? undefined,
			});
			if (err) {
				fail('verifyEmail', err, 'Verification failed.');
				return;
			}
			if (data?.redirectUrl) window.location.href = data.redirectUrl;
		});
	}

	/**
	 * Handles handle mfa.
	 *
	 * @param c - Code input supplied to handle mfa's operation.
	 */
	function handleMfa(c: string): void {
		const val = c.trim();
		if ((mfaMethod === 'totp' && val.length !== 6) || (mfaMethod === 'backup' && val.length < 1) || reqInFlight.current) return;
		void exec(async () => {
			const { data, error: err } = await operations.verifyMfa({
				code: val,
				method: mfaMethod,
				referer: referer ?? undefined,
			});
			if (err) {
				fail('verifyMfa', err, 'Invalid authentication code.');
				return;
			}
			if (data?.redirectUrl) window.location.href = data.redirectUrl;
		});
	}

	// COPMONENTS
	const VIEWS: Record<AuthStage, JSX.Element> = {
		enter: (
			<div className='space-y-8'>
				<Msg error={err} info={info} />
				<form
					onSubmit={(e: FormEvent) => {
						handleCredentials(e);
					}}
				>
					<Field id='email' label='Email' autoComplete='username' value={form.email} disabled />
					<Field
						id='password'
						label='Password'
						type='password'
						placeholder='Password'
						required
						value={form.password}
						onChange={e => {
							setForm({ ...form, password: e.target.value });
						}}
						autoFocus
						autoComplete='current-password'
						containerClassName='mt-4'
						rLabel={
							<Button
								variant='underline'
								onClick={() => {
									setStage('forgot');
								}}
							>
								Forgot password?
							</Button>
						}
					/>
					<AuthSubmitButton className={AUTH_SUBMIT_CLASS} loading={loading}>
						Sign In
					</AuthSubmitButton>
				</form>
			</div>
		),
		password: (
			<div className='space-y-8'>
				<Msg error={err} info={info} />
				<form
					onSubmit={(e: FormEvent) => {
						if (!isReset) {
							if (mode === 'signUp' && form.password !== form.confirmPassword) {
								e.preventDefault();
								setErr('Passwords do not match.');
								return;
							}
							handleCredentials(e);
							return;
						}
						e.preventDefault();
						if (form.otp.length < 6) {
							setErr('Please enter a valid 6-digit code.');
							return;
						}
						if (form.password !== form.confirmPassword) {
							setErr('Passwords do not match.');
							return;
						}
						void exec(async () => {
							const { data, error: err } = await operations.resetPassword({
								code: form.otp,
								email: form.email,
								password: form.password,
								referer: referer ?? undefined,
							});
							if (err) {
								fail('resetPassword', err, 'Failed to reset password.');
								return;
							}
							if (data?.redirectUrl) return void (window.location.href = data.redirectUrl);
							setIsReset(false);
							setStage('enter');
							setForm({ ...form, otp: '', password: '', confirmPassword: '' });
						});
					}}
				>
					<Field id='email' label='Email' autoComplete='username' value={form.email} disabled />
					{[
						{
							id: isReset ? 'new-password' : 'password',
							label: isReset ? 'New Password' : 'Password',
							key: 'password',
						},
						...(isReset || mode === 'signUp'
							? [
									{
										id: 'confirm-password',
										label: 'Confirm Password',
										key: 'confirmPassword',
									},
								]
							: []),
					].map((i, j) => (
						<Field
							key={i.key}
							id={i.id}
							label={i.label}
							type='password'
							placeholder={i.label}
							required
							value={form[i.key as keyof typeof form]}
							onChange={e => {
								setForm({ ...form, [i.key]: e.target.value });
							}}
							autoFocus={isReset && j === 0}
							autoComplete='new-password'
							containerClassName='mt-4'
						/>
					))}
					<AuthSubmitButton className={AUTH_SUBMIT_CLASS} loading={loading} disabled={(isReset || mode === 'signUp') && (!form.password || !form.confirmPassword)}>
						{isReset ? 'Reset Password' : 'Create Account'}
					</AuthSubmitButton>
				</form>
			</div>
		),
		// prettier-ignore
		verify: (
			<form
				className='grid w-full gap-6'
				onSubmit={(e: FormEvent) => {
					e.preventDefault();
					if (form.otp.length < 6) return;
					if (isReset) {
						setInfo('');
						setStage('password');
					}
					else handleVerification(form.otp);
				}}
			>
				<Msg error={err} info={info} />
				<AuthCodeField
					id='code'
					label={isReset ? 'Enter the 6-digit reset code sent to your email.' : 'Enter the verification code sent to your email.'}
					value={form.otp}
					onChange={(v: string) => { setForm({ ...form, otp: v }); }}
					onComplete={(v: string) => {
						if (v.length < 6) return;
						if (isReset) {
							setInfo('');
							setStage('password');
						}
						else handleVerification(v);
					}}
					autoFocus={isReset}
				/>
				<AuthSubmitButton loading={loading} disabled={form.otp.length < 6}>{isReset ? 'Continue' : 'Verify'}</AuthSubmitButton>
			</form>
		),
		forgot: (
			<div className='space-y-8'>
				<Msg error={err} info={info} />
				<p className={CLASS_TEXT_SM_TEXT_PRIMARY_11}>{'We will email you a one-time code to set or reset your password. Continue only if you want to use password sign-in.'}</p>
				{/* prettier-ignore */}
				<form
						onSubmit={(e: FormEvent) => {
							e.preventDefault();
							void exec(async () => {
								const { error: err } = await operations.forgotPassword({ email: form.email });
								if (err) {
									fail('passwordSetup', err, 'Failed to request a password setup code.');
									return;
								}
								setIsReset(true);
								setForm(p => ({ ...p, otp: '' }));
								setInfo('We sent a password reset code to your email.');
								setStage('verify');
							});
						}}
					>
					<Field id='email' label='Email' autoComplete='username' value={form.email} disabled />
					<AuthSubmitButton className={AUTH_SUBMIT_CLASS} loading={loading}>Send Reset Code</AuthSubmitButton>
				</form>
			</div>
		),
		mfa: (
			<div className='space-y-8'>
				<Msg error={err} info={info} />
				<div className='space-y-2 text-center'>
					<h1 id='mfa-title' className={CLASS_TEXT_LG_FONT_BOLD}>
						Authentication code
					</h1>
					<p id='mfa-desc' className={CLASS_TEXT_SM_TEXT_PRIMARY_11}>
						{mfaMethod === 'totp' ? 'Enter the code from your authenticator app.' : 'Enter one unused backup code.'}
					</p>
				</div>
				{mfaMethod === 'totp' ? (
					<AuthCodeField
						id='mfa-code'
						label='Authentication code'
						labelClassName='sr-only'
						value={form.otp}
						onChange={(o: string) => {
							setForm({ ...form, otp: o });
						}}
						onComplete={handleMfa}
						containerClassName='flex h-16 w-full justify-center'
						autoFocus
					/>
				) : (
					<form
						onSubmit={e => {
							e.preventDefault();
							handleMfa(form.otp);
						}}
						className='space-y-4'
					>
						<Field
							id='mfa-backup-code'
							label='Backup code'
							autoComplete='one-time-code'
							value={form.otp}
							onChange={e => {
								setForm({ ...form, otp: e.target.value });
							}}
							autoFocus
						/>
						<AuthSubmitButton className='w-full' loading={loading} disabled={!form.otp.trim()}>
							Use Backup Code
						</AuthSubmitButton>
					</form>
				)}
				<Button
					variant='underline'
					className='mx-auto block'
					onClick={() => {
						setMfaMethod(mfaMethod === 'totp' ? 'backup' : 'totp');
						setForm(p => ({ ...p, otp: '' }));
					}}
				>
					{mfaMethod === 'totp' ? 'Use a backup code instead' : 'Use an authenticator code instead'}
				</Button>
			</div>
		),
		email: (
			<AuthForm
				data-auth-hydrated={hydrated ? 'true' : 'false'}
				onSubmit={(e: FormEvent) => {
					e.preventDefault();
					const parsed = emailSchema.safeParse({ email: form.email });
					if (!parsed.success) {
						setErr(parsed.error.issues[0]?.message ?? 'Enter a valid email address.');
						return;
					}
					if (mode === 'signUp' && (!form.firstName.trim() || !form.lastName.trim())) {
						setErr('Enter your first and last name.');
						return;
					}
					traceAuth('email.submit', {
						mode,
						email: form.email,
						referer: referer ?? null,
					});
					void exec(async () => {
						const { data, error: err } = await operations.checkEmail({ email: form.email });
						traceAuth('email.response', {
							mode,
							email: form.email,
							exists: data?.exists ?? null,
							verified: data?.isVerified ?? null,
							error: err ? authErrMsg(authErrStatus(err)) : null,
						});
						if (err) {
							fail('checkEmail', err, 'Network error.');
							return;
						}
						if (mode === 'signIn') {
							if (!data?.exists)
								return void (window.location.href = `/dashboard/sign-up?${new URLSearchParams({ info: 'No account associated with this email.', email: form.email, ...(referer && { referer }) }).toString()}`);
							if (!data.hasPassword) {
								setInfo(PASSWORDLESS_ACCOUNT_MSG);
								setStage('email');
								return;
							}
							setStage('enter');
							return;
						}
						if (data?.exists && data?.isVerified)
							return void (window.location.href = `/dashboard/sign-in?${new URLSearchParams({ info: 'Account already exists. Please sign in.', email: form.email, ...(referer && { referer }) }).toString()}`);
						setStage('password');
					});
				}}
				className={CLASS_FLEX_FLEX_COL}
			>
				{/* messa*/}
				<Msg error={err} info={info} />
				{mode === 'signUp' && (
					<div className='grid grid-cols-2 gap-4'>
						<Field id='firstName' label='First Name' autoComplete='given-name' required value={form.firstName} onChange={e => setForm({ ...form, firstName: e.target.value })} />
						<Field id='lastName' label='Last Name' autoComplete='family-name' required value={form.lastName} onChange={e => setForm({ ...form, lastName: e.target.value })} />
					</div>
				)}
				{/* email */}
				<Field
					id='email'
					label='Email'
					type='email'
					placeholder='socrates@example.com'
					required
					value={form.email}
					onChange={e => {
						setForm({ ...form, email: e.target.value });
					}}
					autoFocus
					autoComplete='username'
					containerClassName={cn(err && 'animate-error')}
				/>
				{/* submit */}
				<AuthSubmitButton className={AUTH_SUBMIT_CLASS} loading={loading}>
					Continue
				</AuthSubmitButton>
				{/* alternate; sso */}
				<AuthSocialButtons
					loading={loading}
					onSelect={(provider, event) => {
						event.preventDefault();
						void exec(async () => {
							const { data, error: err } = await operations.socialInit({
								provider,
								referer: referer ?? undefined,
							});
							if (err) {
								fail('socialInit', err, 'Social sign-in is temporarily unavailable.');
								return;
							}
							if (data?.redirectUrl) window.location.href = data.redirectUrl;
							else fail('socialInit', new Error('No redirect'), 'Social sign-in is temporarily unavailable.');
						});
					}}
				/>
			</AuthForm>
		),
	};

	// RENDER
	return VIEWS[stage] ?? VIEWS.email;
}
