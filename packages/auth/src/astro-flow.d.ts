import type { JSX } from 'react';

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
	operations: AuthOperations;
};
export function AuthFooter(props: Omit<AuthFlowProps, 'operations' | 'initialInfo'>): JSX.Element;
export const $authStage: { get(): string; set(value: string): void };
declare function AuthFlow(props: AuthFlowProps): JSX.Element | null;
export default AuthFlow;
