/**
 * packages/auth/src/astro-flow.d.ts
 * Public declarations for the shared authentication stages and configurable host forms.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// TYPES
import type { JSX } from 'react';
import type { AuthSocialProvider } from './ui.js';
import type { ReactNode } from 'react';

/*//////////////////////////////////////////////////
TYPES
//////////////////////////////////////////////////*/

/**
 * Response envelope used by host authentication operations.
 */
type Result = { data?: { exists?: boolean; hasPassword?: boolean; isVerified?: boolean; twoFactorRequired?: boolean; redirectUrl?: string | null } | null; error?: unknown };
/**
 * Operations the host supplies to the shared authentication stages.
 */
export type AuthOperations = {
	/**
	 * Checks whether the email belongs to an existing account.
	 *
	 * @param input - Host-defined operation payload.
	 *
	 * @returns Promise resolving to the supplied operation result.
	 */
	checkEmail(input: { email: string }): Promise<Result>;
	/**
	 * Authenticates an existing account with supplied credentials.
	 *
	 * @param input - Host-defined operation payload.
	 *
	 * @returns Promise resolving to the supplied operation result.
	 */
	signIn(input: Record<string, unknown>): Promise<Result>;
	/**
	 * Creates an account from submitted profile and credential values.
	 *
	 * @param input - Host-defined operation payload.
	 *
	 * @returns Promise resolving to the supplied operation result.
	 */
	signUp(input: Record<string, unknown>): Promise<Result>;
	/**
	 * Verifies an email challenge in the current flow.
	 *
	 * @param input - Host-defined operation payload.
	 *
	 * @returns Promise resolving to the supplied operation result.
	 */
	verifyEmail(input: Record<string, unknown>): Promise<Result>;
	/**
	 * Verifies a second-factor challenge or backup code.
	 *
	 * @param input - Host-defined operation payload.
	 *
	 * @returns Promise resolving to the supplied operation result.
	 */
	verifyMfa(input: Record<string, unknown>): Promise<Result>;
	/**
	 * Completes the password reset operation.
	 *
	 * @param input - Host-defined operation payload.
	 *
	 * @returns Promise resolving to the supplied operation result.
	 */
	resetPassword(input: Record<string, unknown>): Promise<Result>;
	/**
	 * Requests the password recovery operation.
	 *
	 * @param input - Host-defined operation payload.
	 *
	 * @returns Promise resolving to the supplied operation result.
	 */
	forgotPassword(input: Record<string, unknown>): Promise<Result>;
	/**
	 * Starts the selected external identity provider flow.
	 *
	 * @param input - Host-defined operation payload.
	 *
	 * @returns Promise resolving to the supplied operation result.
	 */
	socialInit(input: Record<string, unknown>): Promise<Result>;
};
/**
 * Configuration combining auth page copy, mode and host operations.
 */
export type AuthFlowProps = {
	mode: 'signIn' | 'signUp';
	initialEmail?: string | null;
	initialError?: string | null;
	initialInfo?: string | null;
	referer?: string | null;
	/**
	 * Example shown before the user enters an email address.
	 */
	emailPlaceholder?: string;
	/**
	 * Text for the first email submission button.
	 */
	emailContinueLabel?: string;
	/**
	 * Text for the account creation button.
	 */
	signUpSubmitLabel?: string;
	operations: AuthOperations;
	/**
	 * Social providers to render. Pass an empty array to omit social sign-in controls.
	 */
	providers?: readonly AuthSocialProvider[];
	/**
	 * Optional consent controls rendered with the sign-up password form.
	 */
	signUpExtra?: ReactNode;
};
/**
 * Result of shared profile or invitation operations, including redirects and errors.
 */
export type AuthUiResult = { data?: { ok?: boolean; redirectTo?: string; redirectUrl?: string; message?: string; needsLicence?: boolean } | null; error?: unknown };
/**
 * Metadata for one host-configured profile field.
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
 * Step, field, validation and completion settings for the profile wizard.
 */
export type AuthProfileWizardProps = {
	fields: readonly AuthProfileField[] | ((values: Record<string, string>) => readonly AuthProfileField[]);
	steps?: readonly { label: string; required?: readonly string[] }[];
	initialValues?: Record<string, string>;
	verifiedEmail?: string;
	initialError?: string | null;
	title?: string;
	completeLabel?: string;
	onComplete: (values: Record<string, string>) => Promise<AuthUiResult>;
	validateStep?: (step: number, values: Record<string, string>) => string | null;
	renderStepExtra?: (step: number, values: Record<string, string>) => ReactNode;
};

/*//////////////////////////////////////////////////
COMPONENTS
//////////////////////////////////////////////////*/

/**
 * Returns navigation copy for the current authentication stage.
 *
 * @param props - Host-provided workflow configuration and callbacks.
 *
 * @returns The corresponding shared React form or stage.
 */
export function AuthFooter(props: Omit<AuthFlowProps, 'operations' | 'initialInfo'>): JSX.Element;
/**
 * Shared stage subscription exposed to host navigation.
 */
export const $authStage: {
	/**
	 * Reads the currently published auth stage.
	 *
	 * @returns Stage name.
	 */
	get(): string;
	/**
	 * Publishes a stage for subscribed auth controls.
	 *
	 * @param value - Stage name to publish.
	 */
	set(value: string): void;
};
/**
 * Renders the shared multi-stage sign-in or sign-up flow.
 *
 * @param props - Host-provided workflow configuration and callbacks.
 *
 * @returns The corresponding shared React form or stage.
 */
declare function AuthFlow(props: AuthFlowProps): JSX.Element | null;
export default AuthFlow;

/**
 * Renders the host-customized multi-step profile wizard.
 *
 * @param props - Host-provided workflow configuration and callbacks.
 *
 * @returns The corresponding shared React form or stage.
 */
export function AuthProfileWizard(props: AuthProfileWizardProps): JSX.Element;
/**
 * Renders invitation or recovery-link confirmation.
 *
 * @param props - Host-provided workflow configuration and callbacks.
 *
 * @returns The corresponding shared React form or stage.
 */
export function AuthLinkConfirmationForm(props: {
	tokenHash: string;
	type: 'invite' | 'recovery';
	next: string;
	onConfirm: (values: { tokenHash: string; type: 'invite' | 'recovery'; next: string }) => Promise<AuthUiResult>;
	submitLabel?: string;
}): JSX.Element;
/**
 * Renders password creation and confirmation for a continuation token.
 *
 * @param props - Host-provided workflow configuration and callbacks.
 *
 * @returns The corresponding shared React form or stage.
 */
export function AuthPasswordSetupForm(props: {
	inviteToken?: string;
	onSetPassword: (values: { password: string; confirmPassword: string; inviteToken: string }) => Promise<AuthUiResult>;
	submitLabel?: string;
}): JSX.Element;
/**
 * Renders review or edit actions for a stored provisional profile.
 *
 * @param props - Host-provided workflow configuration and callbacks.
 *
 * @returns The corresponding shared React form or stage.
 */
export function AuthProvisionalProfile(props: {
	draft: { email: string; expiresAt?: string; values: Record<string, string> };
	fields: readonly AuthProfileField[];
	editing: boolean;
	notice?: string | null;
	editHref: string;
	cancelHref: string;
	onSave: (values: Record<string, string>) => Promise<AuthUiResult>;
	onResend: () => Promise<AuthUiResult>;
	onLeave: () => Promise<AuthUiResult>;
	copy?: { title?: string; editTitle?: string; verifyHeading?: string; verifyDescription?: string; saveLabel?: string; resendLabel?: string; leaveLabel?: string };
}): JSX.Element;
/**
 * Renders password-backed verification of a provisional account.
 *
 * @param props - Host-provided workflow configuration and callbacks.
 *
 * @returns The corresponding shared React form or stage.
 */
export function AuthProvisionalVerifyForm(props: {
	token: string;
	onVerify: (input: { token: string; password: string }) => Promise<AuthUiResult>;
	description?: string;
	initialError?: string | null;
}): JSX.Element;
/**
 * Renders invitation continuation and claim states.
 *
 * @param props - Host-provided workflow configuration and callbacks.
 *
 * @returns The corresponding shared React form or stage.
 */
export function AuthInvitationStage(props: {
	stage: 'invitation' | 'claim';
	token: string;
	available?: boolean;
	error?: string | null;
	needsLicence?: boolean;
	onContinue: (token: string) => Promise<AuthUiResult>;
	onClaim: (token: string) => Promise<AuthUiResult>;
	signInHref?: string;
	licenceHref?: string;
}): JSX.Element;
