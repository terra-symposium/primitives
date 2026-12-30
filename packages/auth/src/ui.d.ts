/**
 * packages/auth/src/ui.d.ts
 * Public types for the shared Terra authentication form controls.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// TYPES
import type { ComponentProps, MouseEvent, ReactNode } from 'react';
import type { Button, Input } from '@terra-symposium/styling/ui';

/*//////////////////////////////////////////////////
TYPES
//////////////////////////////////////////////////*/

/**
 * Properties shared by labeled Terra authentication fields.
 */
export type AuthFieldProps = Omit<ComponentProps<typeof Input>, 'id' | 'type'> & {
	label: string;
	rLabel?: ReactNode;
	containerClassName?: string;
	id: string;
	type?: ComponentProps<typeof Input>['type'];
};

/**
 * Terra-supported social identity providers.
 */
export type AuthSocialProvider = 'google' | 'microsoft' | 'github';

/**
 * Properties for the shared vertical authentication form.
 */
export type AuthFormProps = ComponentProps<'form'>;

/**
 * Error and informational messages shown by Terra's auth forms.
 */
export type AuthMessageProps = { error?: string; info?: string };

/**
 * Properties for a button that moves between authentication stages.
 */
export type AuthLinkButtonProps = Omit<ComponentProps<typeof Button>, 'type' | 'variant'> & { children: ReactNode };

/**
 * Properties for Terra's standard email-first social sign-in options.
 */
export type AuthSocialButtonsProps = {
	providers?: readonly AuthSocialProvider[];
	loadingProvider?: AuthSocialProvider;
	loading?: boolean;
	disabled?: boolean;
	onSelect: (provider: AuthSocialProvider, event: MouseEvent<HTMLButtonElement>) => void;
};

/**
 * Properties for Terra's six-slot verification and MFA field.
 */
export type AuthCodeFieldProps = {
	id: string;
	label: string;
	labelClassName?: string;
	value: string;
	onChange: (value: string) => void;
	onComplete?: (value: string) => void;
	containerClassName?: string;
	autoFocus?: boolean;
};

/**
 * Properties for a submit button with the Terra loading spinner.
 */
export type AuthSubmitButtonProps = Omit<ComponentProps<typeof Button>, 'type' | 'loading'> & { loading?: boolean; children: ReactNode };

/*//////////////////////////////////////////////////
API
//////////////////////////////////////////////////*/

/**
 * Renders a labeled input using Terra's shared compact auth form layout.
 *
 * @param props - Terra authentication field options and input attributes.
 *
 * @return The shared Terra authentication field.
 */
export function AuthField(props: AuthFieldProps): JSX.Element;

/**
 * Renders a form using Terra's shared vertical auth layout.
 *
 * @param props - Native form properties and children.
 *
 * @return The shared Terra authentication form.
 */
export function AuthForm(props: AuthFormProps): JSX.Element;

/**
 * Renders Terra's standard authentication error or informational message.
 *
 * @param props - Authentication feedback state.
 *
 * @return The shared feedback or null when empty.
 */
export function AuthMessage(props: AuthMessageProps): JSX.Element | null;

/**
 * Renders an underlined Terra auth stage action.
 *
 * @param props - Button properties and action label.
 *
 * @return The shared stage action.
 */
export function AuthLinkButton(props: AuthLinkButtonProps): JSX.Element;

/**
 * Standard vertical spacing for Terra authentication submit buttons.
 */
export const AUTH_SUBMIT_CLASS: string;

/**
 * Renders Terra's standard email-first social sign-in options.
 *
 * @param props - Provider choices and the provider selection callback.
 *
 * @return The shared divider and provider buttons.
 */
export function AuthSocialButtons(props: AuthSocialButtonsProps): JSX.Element;

/**
 * Renders Terra's six-slot authentication code field.
 *
 * @param props - Code value and event options.
 *
 * @return The shared segmented code input.
 */
export function AuthCodeField(props: AuthCodeFieldProps): JSX.Element;

/**
 * Renders a submit button with Terra's shared loading indicator.
 *
 * @param props - Terra Button properties and loading state.
 *
 * @return The shared submit button.
 */
export function AuthSubmitButton(props: AuthSubmitButtonProps): JSX.Element;
