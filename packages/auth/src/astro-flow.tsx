/**
 * packages/auth/src/astro-flow.tsx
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
import { Button, ButtonLink, Fieldset, FormSelect, Input, Label, Legend, RadioGroup, RadioGroupItem, Textarea } from '@terra-symposium/styling/ui';

// DATA
import { AUTH_SUBMIT_CLASS } from '@terra-symposium/auth/ui';

// TYPES
import type { AuthSocialProvider } from '@terra-symposium/auth/ui';
import type { FormEvent, JSX, ReactNode } from 'react';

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
	emailPlaceholder?: string;
	emailContinueLabel?: string;
	signUpSubmitLabel?: string;
};

/**
 * Identity, verification and destination fields returned by host authentication operations.
 */
type Result = { data?: { exists?: boolean; hasPassword?: boolean; isVerified?: boolean; twoFactorRequired?: boolean; redirectUrl?: string | null } | null; error?: unknown };
/**
 * Host-supplied asynchronous operations for the shared authentication workflow.
 */
export type AuthOperations = {
	checkEmail: (input: { email: string }) => Promise<Result>;
	signIn: (input: Record<string, unknown>) => Promise<Result>;
	signUp: (input: Record<string, unknown>) => Promise<Result>;
	verifyEmail: (input: Record<string, unknown>) => Promise<Result>;
	verifyMfa: (input: Record<string, unknown>) => Promise<Result>;
	resetPassword: (input: Record<string, unknown>) => Promise<Result>;
	forgotPassword: (input: Record<string, unknown>) => Promise<Result>;
	socialInit: (input: Record<string, unknown>) => Promise<Result>;
};
/**
 * Props combining shared auth page copy with host operations and provider configuration.
 */
export type AuthFlowProps = AuthSharedProps & {
	operations: AuthOperations;
	initialInfo?: string | null;
	providers?: readonly AuthSocialProvider[];
	signUpSubmitLabel?: string;
	signUpExtra?: ReactNode;
};

/**
 * Field definition for host-customised profile and account setup stages.
 */
export type AuthProfileField = {
	name: string;
	label: string;
	step: number;
	type?: 'text' | 'email' | 'tel' | 'password' | 'textarea' | 'radio' | 'select';
	required?: boolean;
	readOnly?: boolean;
	value?: string;
	defaultValue?: string;
	placeholder?: string;
	autoComplete?: string;
	minLength?: number;
	maxLength?: number;
	rows?: number;
	pattern?: string;
	options?: readonly { value: string; label: string }[];
};

/**
 * Response envelope used by shared profile, invitation and verification operations.
 */
export type AuthUiResult = { data?: { ok?: boolean; redirectTo?: string; redirectUrl?: string; message?: string; needsLicence?: boolean } | null; error?: unknown };
/**
 * Editable profile input values indexed by their configured field names.
 */
type AuthVals = Record<string, string>;

/*//////////////////////////////////////////////////
CLASSES
//////////////////////////////////////////////////*/

// PROVIDERS
/**
 * Reads the numeric HTTP status carried by an authentication failure.
 *
 * @param err - Failure received from the host authentication operation.
 * @param fallback - Status to use if the failure has no numeric status.
 *
 * @returns The reported status or fallback.
 */
const authErrStatus = (err: unknown, fallback = 0): number => {
	if (err && typeof err === 'object' && 'status' in err && typeof err.status === 'number') return err.status;
	return fallback;
};
/**
 * Returns the authored user-visible fallback for an auth operation without leaking its raw error.
 *
 * @param _status - Status retained by the operation contract.
 * @param fallback - Safe message shown to the user.
 *
 * @returns The supplied fallback message.
 */
const authErrMsg = (_status: number, fallback = 'Authentication failed.'): string => fallback;
/**
 * Tracks the first browser commit so server output stays consistent before hydration.
 *
 * @returns Whether the component has mounted on the client.
 */
function useHydrated(): boolean {
	const [hydrated, setHydrated] = useState(false);
	useEffect(() => setHydrated(true), []);
	return hydrated;
}

/*//////////////////////////////////////////////////
CONFIG
//////////////////////////////////////////////////*/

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
	// Keep the hydration hook unconditional at component scope so its subscription and hook order remain stable.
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
 * Accepts trace calls without emitting auth form values or browser diagnostics.
 *
 * @param _args - Trace values deliberately discarded by this no-op adapter.
 */
const traceAuth = (..._args: unknown[]): void => {};

/**
 * Renders the multi-stage authentication flow.
 *
 * @param mode - Whether the page handles sign-in or sign-up.
 * @param referer - Optional return path after authentication.
 * @param initialErr - Initial authentication error.
 * @param initialInfo - Initial informational message.
 * @param initialEmail - Email supplied when the auth page was rendered.
 * @param emailPlaceholder - Placeholder for the initial email input.
 * @param emailContinueLabel - Label on the email-step submit action.
 * @param ops - Host authentication operations.
 * @param providers - External identity providers offered in the flow.
 * @param signUpSubmitLabel - Text for the registration submit action.
 * @param signUpExtra - Host-supplied content appended to account registration.
 *
 * @returns The selected authentication stage, or null while navigation is pending.
 */
export default function Auth({
	mode,
	referer,
	initialError: initialErr,
	initialInfo,
	initialEmail,
	emailPlaceholder = 'name@example.com',
	emailContinueLabel = 'Continue',
	operations: ops,
	providers = ['google', 'microsoft'],
	signUpSubmitLabel = 'Create Account',
	signUpExtra,
}: /* Props accepted by an auth props. */ AuthFlowProps): JSX.Element | null {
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
	const [loadingAction, setLoadingAction] = useState<string | null>(null);
	const loading = loadingAction !== null;
	const [err, setErr] = useState(initialErr ?? '');
	const [info, setInfo] = useState(initialInfo ?? '');
	// Keep the hydration hook unconditional at component scope so its subscription and hook order remain stable.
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
		// A failed reset submission must retain recovery mode so the code can be retried.
		if (!(isReset && (r === 'verify' || r === 'password'))) setIsReset(false);
		setStage(r);
		setInfo('');
		setErr(msg);
	}

	/**
	 * Handles exec.
	 *
	 * @param f - Fn input supplied to exec's operation.
	 */
	async function exec(f: () => Promise<void>, action: string = stage): Promise<void> {
		if (reqInFlight.current) return;
		reqInFlight.current = true;
		traceAuth('request.start', {
			mode,
			stage,
			email: form.email,
			referer: referer ?? null,
		});
		setLoadingAction(action);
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
			setLoadingAction(null);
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
				const { data: accountData, error: accountErr } = await ops.checkEmail({ email: form.email });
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
				const { data, error } = await ops.signIn({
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
					const { data: emailData, error: emailErr } = await ops.checkEmail({ email: form.email });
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
			const { data, error: err } = await ops.signUp({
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
			const { data, error: err } = await ops.verifyEmail({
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
			const { data, error: err } = await ops.verifyMfa({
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
								disabled={loading}
								onClick={() => {
									setStage('forgot');
								}}
							>
								Forgot password?
							</Button>
						}
					/>
					<AuthSubmitButton className={AUTH_SUBMIT_CLASS} loading={loadingAction === stage} disabled={loading}>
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
							const { data, error: err } = await ops.resetPassword({
								code: form.otp,
								email: form.email,
								password: form.password,
								referer: referer ?? undefined,
							});
							if (err) {
								setForm(prev => ({ ...prev, otp: '' }));
								fail('resetPassword', err, 'Failed to reset password.', 'verify');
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
					].map(({ key: k, ...f }, j) => (
						<Field
							key={k}
							{...f}
							type='password'
							placeholder={f.label}
							required
							value={form[k as keyof typeof form]}
							onChange={e => {
								setForm({ ...form, [k]: e.target.value });
							}}
							autoFocus={isReset && j === 0}
							autoComplete='new-password'
							containerClassName='mt-4'
						/>
					))}
					{mode === 'signUp' && signUpExtra}
					<AuthSubmitButton
						className={AUTH_SUBMIT_CLASS}
						style={mode === 'signUp' ? { marginBlock: '1rem' } : undefined}
						loading={loadingAction === stage}
						disabled={loading || ((isReset || mode === 'signUp') && (!form.password || !form.confirmPassword))}
					>
						{isReset ? 'Reset Password' : signUpSubmitLabel}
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
				<AuthSubmitButton loading={loadingAction === stage} disabled={loading || form.otp.length < 6}>{isReset ? 'Continue' : 'Verify'}</AuthSubmitButton>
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
								const { error: err } = await ops.forgotPassword({ email: form.email });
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
					<AuthSubmitButton className={AUTH_SUBMIT_CLASS} loading={loadingAction === stage} disabled={loading}>Send Reset Code</AuthSubmitButton>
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
						<AuthSubmitButton className='w-full' loading={loadingAction === stage} disabled={loading || !form.otp.trim()}>
							Use Backup Code
						</AuthSubmitButton>
					</form>
				)}
				<Button
					variant='underline'
					disabled={loading}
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
						const { data, error: err } = await ops.checkEmail({ email: form.email });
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
					placeholder={emailPlaceholder}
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
				{mode === 'signIn' ? (
					<AuthSubmitButton className={cn(AUTH_SUBMIT_CLASS, 'tracking-normal')} loading={loadingAction === stage} disabled={loading}>
						{emailContinueLabel}
					</AuthSubmitButton>
				) : (
					<AuthSubmitButton className={cn(AUTH_SUBMIT_CLASS, 'tracking-wide')} loading={loadingAction === stage} disabled={loading}>
						Continue
					</AuthSubmitButton>
				)}
				{/* alternate; sso */}
				<AuthSocialButtons
					providers={providers}
					loadingProvider={loadingAction?.startsWith('social:') ? (loadingAction.slice(7) as 'google' | 'microsoft' | 'github') : undefined}
					disabled={loading}
					onSelect={(provider, e) => {
						e.preventDefault();
						void exec(async () => {
							const { data, error: err } = await ops.socialInit({
								provider,
								referer: referer ?? undefined,
							});
							if (err) {
								fail('socialInit', err, 'Social sign-in is temporarily unavailable.');
								return;
							}
							if (data?.redirectUrl) window.location.href = data.redirectUrl;
							else fail('socialInit', new Error('No redirect'), 'Social sign-in is temporarily unavailable.');
						}, `social:${provider}`);
					}}
				/>
			</AuthForm>
		),
	};

	// RENDER
	return VIEWS[stage] ?? VIEWS.email;
}

/**
 * Extracts a user-facing Error message or falls back to authored copy.
 *
 * @param err - Caught operation failure.
 * @param fallback - Message when the value is not an Error with text.
 *
 * @returns Displayable error message.
 */
function authUiErr(err: unknown, fallback: string): string {
	return err instanceof Error && err.message ? err.message : fallback;
}

/**
 * Handles failed operation results and navigates on a successful result with a destination.
 *
 * @param result - Result returned by the host operation.
 * @param setErr - Callback updating the shared form error.
 * @param fallback - Default copy when the host did not provide a message.
 *
 * @returns Whether the host operation succeeded.
 */
function followAuthResult(result: AuthUiResult, setErr: (msg: string) => void, fallback: string): boolean {
	if (result.error) {
		setErr(authUiErr(result.error, fallback));
		return false;
	}
	if (result.data?.ok === false) {
		setErr(result.data.message ?? fallback);
		return false;
	}
	const dest = result.data?.redirectTo ?? result.data?.redirectUrl;
	if (dest) window.location.assign(dest);
	return true;
}

/**
 * Renders host-defined profile field controls and routes edits to one handler.
 *
 * @param fields - Ordered field metadata for the current step.
 * @param vals - Current editable values indexed by field name.
 * @param onChange - Callback receiving the changed field and value.
 *
 * @returns The shared field controls.
 */
function AuthProfileFields({ fields, values: vals, onChange }: { fields: readonly AuthProfileField[]; values: AuthVals; onChange: (name: string, val: string) => void }): JSX.Element {
	return (
		<>
			{fields.map(f => {
				const id = `terra-auth-${f.name}`;
				const val = f.readOnly ? (f.value ?? '') : (vals[f.name] ?? f.defaultValue ?? '');
				if (f.type === 'textarea')
					return (
						<Label key={f.name} htmlFor={id} className='grid gap-1 text-sm font-medium'>
							{f.label}
							<Textarea
								id={id}
								name={f.name}
								required={f.required}
								readOnly={f.readOnly}
								placeholder={f.placeholder}
								rows={f.rows ?? 3}
								maxLength={f.maxLength}
								value={val}
								onChange={e => onChange(f.name, e.currentTarget.value)}
							/>
						</Label>
					);
				if (f.type === 'select')
					return (
						<Label key={f.name} htmlFor={id} className='grid gap-1 text-sm font-medium'>
							{f.label}
							<FormSelect
								id={id}
								name={f.name}
								ariaLabel={f.label}
								required={f.required}
								disabled={f.readOnly}
								placeholder={f.placeholder}
								value={val}
								options={f.options ?? []}
								onValueChange={next => onChange(f.name, next)}
							/>
						</Label>
					);
				if (f.type === 'radio')
					return (
						<Fieldset key={f.name} className='grid gap-2'>
							<Legend id={id} className='text-sm font-medium'>
								{f.label}
							</Legend>
							<RadioGroup aria-labelledby={id} name={f.name} value={val} required={f.required} onValueChange={next => onChange(f.name, next)}>
								{(f.options ?? []).map((opt, i) => (
									<Label key={opt.value} htmlFor={id + '-' + i} className='flex items-center gap-2 text-sm'>
										<RadioGroupItem id={id + '-' + i} value={opt.value} />
										{opt.label}
									</Label>
								))}
							</RadioGroup>
						</Fieldset>
					);
				return (
					<Field
						key={f.name}
						id={id}
						label={f.label}
						type={f.type ?? 'text'}
						name={f.name}
						required={f.required}
						readOnly={f.readOnly}
						placeholder={f.placeholder}
						autoComplete={f.autoComplete}
						minLength={f.minLength}
						maxLength={f.maxLength}
						pattern={f.pattern}
						value={val}
						onChange={e => onChange(f.name, e.currentTarget.value)}
					/>
				);
			})}
		</>
	);
}

/**
 * Terra-owned multi-step profile workflow with host-defined fields and persistence.
 *
 * @param fields - Static or value-dependent field definitions.
 * @param configuredSteps - Optional ordered stages and required field names.
 * @param initialVals - Prepopulated profile values.
 * @param verifiedEmail - Email already verified by the host.
 * @param initialErr - Initial error displayed in the wizard.
 * @param title - Heading displayed above the profile form.
 * @param completeLabel - Final submit action label.
 * @param onComplete - Host operation saving all submitted values.
 * @param validStep - Optional additional validation for each step.
 * @param renderStepExtra - Optional host content for the active step.
 *
 * @returns Interactive profile wizard.
 */
export function AuthProfileWizard({
	fields,
	steps: configuredSteps = [],
	initialValues: initialVals = {},
	verifiedEmail,
	initialError: initialErr,
	title = 'Complete your profile',
	completeLabel = 'Complete profile',
	onComplete,
	validateStep: validStep,
	renderStepExtra,
}: {
	fields: readonly AuthProfileField[] | ((vals: AuthVals) => readonly AuthProfileField[]);
	steps?: readonly { label: string; required?: readonly string[] }[];
	initialValues?: AuthVals;
	verifiedEmail?: string;
	initialError?: string | null;
	title?: string;
	completeLabel?: string;
	onComplete: (vals: AuthVals) => Promise<AuthUiResult>;
	validateStep?: (step: number, vals: AuthVals) => string | null;
	renderStepExtra?: (step: number, vals: AuthVals) => ReactNode;
}): JSX.Element {
	const hasStages = configuredSteps.length > 0;
	const stepCount = hasStages ? configuredSteps.length : 1;
	const [step, setStep] = useState(1);
	const [vals, setVals] = useState<AuthVals>(() => {
		const initialFields = typeof fields === 'function' ? fields(initialVals) : fields;
		return Object.fromEntries(initialFields.map(f => [f.name, initialVals[f.name] ?? f.value ?? f.defaultValue ?? '']));
	});
	const [err, setErr] = useState(initialErr ?? '');
	const [pending, setPending] = useState(false);
	const configuredFields = typeof fields === 'function' ? fields(vals) : fields;
	const visibleFields = configuredFields.filter(f => !hasStages || f.step === step);
	const update = (name: string, val: string) => setVals(curr => ({ ...curr, [name]: val }));
	function nextStep(): void {
		const missing = visibleFields.find(f => f.required && !String(vals[f.name] ?? '').trim());
		if (missing) return setErr(`${missing.label} is required.`);
		if (vals.password && vals.confirmPassword && vals.password !== vals.confirmPassword) return setErr('The passwords do not match.');
		const issue = validStep?.(step, vals);
		if (issue) return setErr(issue);
		setErr('');
		setStep(curr => Math.min(stepCount, curr + 1));
	}
	async function submit(e: FormEvent<HTMLFormElement>): Promise<void> {
		e.preventDefault();
		setPending(true);
		setErr('');
		try {
			const submitted = { ...vals, ...Object.fromEntries(configuredFields.filter(f => f.readOnly).map(f => [f.name, f.value ?? ''])) };
			followAuthResult(await onComplete(submitted), setErr, 'Your profile could not be saved. Please try again.');
		} catch (cause) {
			setErr(authUiErr(cause, 'Your profile could not be saved. Please try again.'));
		} finally {
			setPending(false);
		}
	}
	return (
		<AuthForm onSubmit={e => void submit(e)} className='grid gap-4'>
			{title && <h2 className='text-lg font-bold'>{title}</h2>}
			{verifiedEmail && (
				<p className='text-sm text-muted-foreground'>
					Verified email: <strong>{verifiedEmail}</strong>
				</p>
			)}
			{hasStages && (
				<>
					<p className='text-sm text-muted-foreground' aria-live='polite'>
						Step {step} of {stepCount} · {configuredSteps[step - 1]?.label}
					</p>
					<div role='progressbar' aria-label='Profile setup progress' aria-valuemin={1} aria-valuemax={stepCount} aria-valuenow={step} className='h-2 overflow-hidden rounded bg-muted'>
						<span className='bg-primary block h-full transition-all' style={{ width: `${(step / stepCount) * 100}%` }} />
					</div>
				</>
			)}
			<AuthMessage error={err || undefined} />
			<AuthProfileFields fields={visibleFields} values={vals} onChange={update} />
			{renderStepExtra?.(step, vals)}
			<div className='flex justify-between gap-2'>
				{step > 1 && (
					<Button
						type='button'
						variant='secondary'
						onClick={() => {
							setErr('');
							setStep(curr => Math.max(1, curr - 1));
						}}
					>
						Back
					</Button>
				)}
				{step < stepCount ? (
					<Button type='button' className='ml-auto' onClick={nextStep}>
						Continue
					</Button>
				) : (
					<AuthSubmitButton loading={pending} className='ml-auto'>
						{completeLabel}
					</AuthSubmitButton>
				)}
			</div>
		</AuthForm>
	);
}

/**
 * Terra-owned invitation and recovery link confirmation form.
 *
 * @param tokenHash - Verification token included in the received link.
 * @param type - Whether this link is for invitation or password recovery.
 * @param next - Return destination after confirmation.
 * @param onConfirm - Host operation validating the token and continuation.
 * @param submitLabel - Label displayed on the confirmation action.
 *
 * @returns Shared link confirmation form.
 */
export function AuthLinkConfirmationForm({
	tokenHash,
	type,
	next,
	onConfirm,
	submitLabel = 'Continue',
}: {
	tokenHash: string;
	type: 'invite' | 'recovery';
	next: string;
	onConfirm: (vals: { tokenHash: string; type: 'invite' | 'recovery'; next: string }) => Promise<AuthUiResult>;
	submitLabel?: string;
}): JSX.Element {
	const [err, setErr] = useState('');
	const [pending, setPending] = useState(false);
	async function submit(e: FormEvent<HTMLFormElement>) {
		e.preventDefault();
		setPending(true);
		setErr('');
		try {
			followAuthResult(await onConfirm({ tokenHash, type, next }), setErr, 'This link could not be confirmed. Please request a new one.');
		} catch (cause) {
			setErr(authUiErr(cause, 'This link could not be confirmed. Please request a new one.'));
		} finally {
			setPending(false);
		}
	}
	return (
		<AuthForm onSubmit={e => void submit(e)} className='grid gap-4'>
			<AuthMessage error={err || undefined} />
			<AuthSubmitButton loading={pending}>{submitLabel}</AuthSubmitButton>
		</AuthForm>
	);
}

/**
 * Terra-owned password creation form for invitation and recovery continuation.
 *
 * @param inviteToken - Optional invitation token forwarded to password setup.
 * @param onSetPassword - Host operation persisting the password and confirmation.
 * @param submitLabel - Label displayed on the password submit action.
 *
 * @returns Controlled password setup and confirmation form.
 */
export function AuthPasswordSetupForm({
	inviteToken = '',
	onSetPassword,
	submitLabel = 'Set password',
}: {
	inviteToken?: string;
	onSetPassword: (vals: { password: string; confirmPassword: string; inviteToken: string }) => Promise<AuthUiResult>;
	submitLabel?: string;
}): JSX.Element {
	const [password, setPassword] = useState('');
	const [confirmPassword, setConfirmPassword] = useState('');
	const [err, setErr] = useState('');
	const [pending, setPending] = useState(false);
	async function submit(e: FormEvent<HTMLFormElement>) {
		e.preventDefault();
		if (password !== confirmPassword) return setErr('The passwords do not match.');
		setPending(true);
		setErr('');
		try {
			followAuthResult(await onSetPassword({ password, confirmPassword, inviteToken }), setErr, 'Your password could not be saved. Please try again.');
		} catch (cause) {
			setErr(authUiErr(cause, 'Your password could not be saved. Please try again.'));
		} finally {
			setPending(false);
		}
	}
	return (
		<AuthForm onSubmit={e => void submit(e)} className='grid gap-4'>
			<AuthMessage error={err || undefined} />
			<Field id='terra-auth-new-password' label='New password' type='password' autoComplete='new-password' minLength={8} required value={password} onChange={e => setPassword(e.currentTarget.value)} />
			<Field
				id='terra-auth-confirm-password'
				label='Confirm new password'
				type='password'
				autoComplete='new-password'
				minLength={8}
				required
				value={confirmPassword}
				onChange={e => setConfirmPassword(e.currentTarget.value)}
			/>
			<AuthSubmitButton loading={pending}>{submitLabel}</AuthSubmitButton>
		</AuthForm>
	);
}

/**
 * Terra-owned provisional profile review/edit flow connected to host operations.
 *
 * @param draft - Stored provisional email, expiration and editable values.
 * @param fields - Field definitions used when editing the profile.
 * @param editing - Whether to show editing controls or review actions.
 * @param notice - Initial status message shown to the user.
 * @param editHref - Navigation destination for editing the draft.
 * @param cancelHref - Navigation destination when editing is cancelled.
 * @param onSave - Host operation persisting updated draft values.
 * @param onResend - Host operation resending verification instructions.
 * @param onLeave - Host operation ending the provisional session.
 * @param copy - Optional labels and headings customized by the host.
 *
 * @returns Profile review or edit surface with verification actions.
 */
export function AuthProvisionalProfile({
	draft,
	fields,
	editing,
	notice,
	editHref,
	cancelHref,
	onSave,
	onResend,
	onLeave,
	copy = {},
}: {
	draft: { email: string; expiresAt?: string; values: AuthVals };
	fields: readonly AuthProfileField[];
	editing: boolean;
	notice?: string | null;
	editHref: string;
	cancelHref: string;
	onSave: (vals: AuthVals) => Promise<AuthUiResult>;
	onResend: () => Promise<AuthUiResult>;
	onLeave: () => Promise<AuthUiResult>;
	copy?: { title?: string; editTitle?: string; verifyHeading?: string; verifyDescription?: string; saveLabel?: string; resendLabel?: string; leaveLabel?: string };
}): JSX.Element {
	const [vals, setVals] = useState<AuthVals>(draft.values);
	const [msg, setMsg] = useState(notice ?? '');
	const [err, setErr] = useState('');
	const [pending, setPending] = useState(false);
	async function run(op: () => Promise<AuthUiResult>, fallback: string) {
		setPending(true);
		setErr('');
		setMsg('');
		try {
			const result = await op();
			if (followAuthResult(result, setErr, fallback) && result.data?.message) setMsg(result.data.message);
		} catch (cause) {
			setErr(authUiErr(cause, fallback));
		} finally {
			setPending(false);
		}
	}
	return (
		<section className='mx-auto grid w-full max-w-2xl gap-5 rounded-xl border bg-background p-6'>
			<h2 className='text-2xl font-semibold'>{editing ? (copy.editTitle ?? 'Edit your profile') : (copy.title ?? 'My profile')}</h2>
			{editing ? (
				<AuthForm
					onSubmit={e => {
						e.preventDefault();
						void run(() => onSave(vals), 'Your profile could not be saved. Please try again.');
					}}
					className='grid gap-4'
				>
					<AuthProfileFields fields={fields} values={vals} onChange={(name, val) => setVals(curr => ({ ...curr, [name]: val }))} />
					<div className='flex gap-3'>
						<AuthSubmitButton loading={pending}>{copy.saveLabel ?? 'Save profile'}</AuthSubmitButton>
						<ButtonLink href={cancelHref} variant='secondary'>
							Cancel
						</ButtonLink>
					</div>
					{err && <AuthMessage error={err} />}
				</AuthForm>
			) : (
				<>
					<p>{copy.verifyDescription ?? 'Check your inbox for a verification link.'}</p>
					<div className='rounded-lg bg-muted p-4'>
						<h3 className='font-semibold'>{copy.verifyHeading ?? 'Verify your email'}</h3>
						<p className='mt-2'>{draft.email}</p>
						{draft.expiresAt && <p className='mt-2 text-sm'>This draft expires {draft.expiresAt}.</p>}
					</div>
					<div className='flex flex-wrap gap-3'>
						<ButtonLink href={editHref} variant='primary'>
							Edit profile
						</ButtonLink>
						<Button type='button' variant='secondary' disabled={pending} onClick={() => void run(onResend, 'A verification email could not be sent.')}>
							{copy.resendLabel ?? 'Resend verification email'}
						</Button>
						<Button type='button' variant='secondary' disabled={pending} onClick={() => void run(onLeave, 'You could not be signed out.')}>
							{copy.leaveLabel ?? 'Sign out'}
						</Button>
					</div>
					{err && <AuthMessage error={err} />}
					{msg && <AuthMessage info={msg} />}
				</>
			)}
		</section>
	);
}

/**
 * Terra-owned email verification form for host-managed provisional accounts.
 *
 * @param token - Email verification token supplied by the host.
 * @param onVerify - Host operation validating the token and password.
 * @param desc - Instructions shown above the password control.
 * @param initialErr - Initial verification error displayed by the form.
 *
 * @returns Password-backed email verification form.
 */
export function AuthProvisionalVerifyForm({
	token,
	onVerify,
	description: desc = 'Enter the password you chose when you started your profile.',
	initialError: initialErr,
}: {
	token: string;
	initialError?: string | null;
	onVerify: (input: { token: string; password: string }) => Promise<AuthUiResult>;
	description?: string;
}): JSX.Element {
	const [password, setPassword] = useState('');
	const [err, setErr] = useState(initialErr ?? '');
	const [pending, setPending] = useState(false);
	async function submit(e: FormEvent<HTMLFormElement>) {
		e.preventDefault();
		setPending(true);
		setErr('');
		try {
			followAuthResult(await onVerify({ token, password }), setErr, 'Verification could not be completed.');
		} catch (cause) {
			setErr(authUiErr(cause, 'Verification could not be completed.'));
		} finally {
			setPending(false);
		}
	}
	return (
		<AuthForm onSubmit={e => void submit(e)} className='mx-auto grid w-full max-w-md gap-4 rounded-xl border bg-background p-6'>
			<h2 className='text-2xl font-semibold'>Verify your email</h2>
			<p>{desc}</p>
			<AuthMessage error={err || undefined} />
			<Field
				id='terra-auth-verification-password'
				label='Password'
				type='password'
				autoComplete='new-password'
				minLength={8}
				maxLength={256}
				pattern='.*[0-9].*'
				required
				value={password}
				onChange={e => setPassword(e.currentTarget.value)}
			/>
			<AuthSubmitButton loading={pending}>Verify and continue</AuthSubmitButton>
		</AuthForm>
	);
}

/**
 * Terra-owned invitation acceptance stage connected to host invitation operations.
 *
 * @param stage - Whether the user is continuing or claiming the invitation.
 * @param token - Invitation token passed to the host.
 * @param available - Whether the invitation can currently be used.
 * @param initialErr - Initial invitation error shown by the stage.
 * @param needsLicence - Whether claiming is waiting for an active licence.
 * @param onContinue - Host operation preparing invitation continuation.
 * @param onClaim - Host operation claiming the invitation.
 * @param signInHref - Sign-in destination if the invitation is unavailable.
 * @param licenceHref - Destination to choose the required active licence.
 *
 * @returns Invitation continuation or claim form, including unavailable-link and licence states.
 */
export function AuthInvitationStage({
	stage,
	token,
	available = true,
	error: initialErr,
	needsLicence = false,
	onContinue,
	onClaim,
	signInHref = '/auth?stage=login',
	licenceHref = '/billing?personal=1',
}: {
	stage: 'invitation' | 'claim';
	token: string;
	available?: boolean;
	error?: string | null;
	needsLicence?: boolean;
	onContinue: (token: string) => Promise<AuthUiResult>;
	onClaim: (token: string) => Promise<AuthUiResult>;
	signInHref?: string;
	licenceHref?: string;
}): JSX.Element {
	const [err, setErr] = useState(initialErr ?? '');
	const [pending, setPending] = useState(false);
	const [waitingForLicence, setWaitingForLicence] = useState(needsLicence);
	async function submit(e: FormEvent<HTMLFormElement>) {
		e.preventDefault();
		setPending(true);
		setErr('');
		try {
			const result = await (stage === 'claim' ? onClaim(token) : onContinue(token));
			if (result.data?.needsLicence) setWaitingForLicence(true);
			followAuthResult(result, setErr, 'The invitation could not be processed. Please try again.');
		} catch (cause) {
			setErr(authUiErr(cause, 'The invitation could not be processed. Please try again.'));
		} finally {
			setPending(false);
		}
	}
	if (stage === 'invitation' && !available)
		return (
			<div className='grid gap-4 text-center'>
				<AuthMessage error='This invitation is unavailable. Ask the organisation administrator for a current link.' />
				<ButtonLink href={signInHref}>Sign in</ButtonLink>
			</div>
		);
	return (
		<AuthForm onSubmit={e => void submit(e)} className='grid gap-4'>
			{stage === 'invitation' ? <p>Continue with the email address that received the invitation.</p> : <p>Accept the invitation to connect your profile.</p>}
			{stage === 'claim' && waitingForLicence && (
				<p role='status'>
					Your invitation is waiting for an active licence.{' '}
					<ButtonLink href={licenceHref} variant='underline'>
						Choose a licence
					</ButtonLink>
					, then reopen the invitation.
				</p>
			)}
			<AuthMessage error={err || undefined} />
			<Input type='hidden' name='token' value={token} />
			<AuthSubmitButton loading={pending}>{stage === 'claim' ? 'Accept invitation' : 'Continue'}</AuthSubmitButton>
		</AuthForm>
	);
}
