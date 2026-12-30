import type { JSX } from 'react';
import type { AuthSocialProvider } from './ui.js';
import type { ReactNode } from 'react';

type Result = { data?: any; error?: unknown };
export type AuthOperations = {
	checkEmail(input: { email: string }): Promise<Result>;
	signIn(input: Record<string, unknown>): Promise<Result>;
	signUp(input: Record<string, unknown>): Promise<Result>;
	verifyEmail(input: Record<string, unknown>): Promise<Result>;
	verifyMfa(input: Record<string, unknown>): Promise<Result>;
	resetPassword(input: Record<string, unknown>): Promise<Result>;
	forgotPassword(input: Record<string, unknown>): Promise<Result>;
	socialInit(input: Record<string, unknown>): Promise<Result>;
};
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
export function AuthFooter(props: Omit<AuthFlowProps, 'operations' | 'initialInfo'>): JSX.Element;
export const $authStage: { get(): string; set(value: string): void };
declare function AuthFlow(props: AuthFlowProps): JSX.Element | null;
export default AuthFlow;

export type AuthUiResult = { data?: { ok?: boolean; redirectTo?: string; redirectUrl?: string; message?: string; needsLicence?: boolean } | null; error?: unknown };
export type AuthProfileField = {
	name: string;
	label: string;
	step: number;
	type?: 'text' | 'email' | 'tel' | 'password' | 'textarea' | 'radio';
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
export function AuthProfileWizard(props: AuthProfileWizardProps): JSX.Element;
export function AuthLinkConfirmationForm(props: {
	tokenHash: string;
	type: 'invite' | 'recovery';
	next: string;
	onConfirm: (values: { tokenHash: string; type: 'invite' | 'recovery'; next: string }) => Promise<AuthUiResult>;
	submitLabel?: string;
}): JSX.Element;
export function AuthPasswordSetupForm(props: {
	inviteToken?: string;
	onSetPassword: (values: { password: string; confirmPassword: string; inviteToken: string }) => Promise<AuthUiResult>;
	submitLabel?: string;
}): JSX.Element;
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
export function AuthProvisionalVerifyForm(props: {
	token: string;
	onVerify: (input: { token: string; password: string }) => Promise<AuthUiResult>;
	description?: string;
	initialError?: string | null;
}): JSX.Element;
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
