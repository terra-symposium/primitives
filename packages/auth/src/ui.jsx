/**
 * packages/auth/src/ui.jsx
 * Shared Terra authentication form controls.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import { cn } from '@terra-symposium/styling/ui';

// COMPONENTS
import { Button, Alert, AlertError, Input, InputOTP, InputOTPGroup, InputOTPSlot, Label, MappedFormFields, PasswordInput } from '@terra-symposium/styling/ui';

/*//////////////////////////////////////////////////
COMPONENTS
//////////////////////////////////////////////////*/

/**
 * Renders a labeled authentication input using Terra's shared compact form layout.
 *
 * @param {string} label - Visible field label.
 * @param {import('react').ReactNode} [rLabel] - Optional right-side field label content.
 * @param {string} [containerClassName] - Classes applied to the field wrapper.
 * @param {string} id - Unique input identifier.
 * @param {string} [type] - Input type; password selects Terra's password control.
 * @param {import('react').ComponentProps<typeof Input>} inputAttrs - Remaining input attributes.
 *
 * @returns {import('react').ReactElement} The shared Terra auth field.
 */
export function AuthField({ label, rLabel, containerClassName, id, type, ...inputAttrs }) {
	return (
		<div className={cn('grid w-full gap-1.5', containerClassName)}>
			{rLabel && (
				<div className='flex items-center justify-between'>
					<Label htmlFor={id} className='text-primary-11 text-sm font-medium leading-none'>
						{label}
					</Label>
					{rLabel}
				</div>
			)}
			<MappedFormFields
				layout='compact'
				fields={[
					{
						id,
						label,
						labelClassName: rLabel ? 'hidden' : 'text-primary-11',
						control: type === 'password' ? <PasswordInput id={id} {...inputAttrs} /> : <Input id={id} type={type} {...inputAttrs} />,
					},
				]}
			/>
		</div>
	);
}

/**
 * Renders the shared vertical form layout used by Terra's sign-in routes.
 *
 * @param {string} [className] - Additional form classes.
 * @param {import('react').ComponentProps<'form'>} props - Remaining native form props and children.
 *
 * @returns {import('react').ReactElement} The shared Terra authentication form.
 */
export function AuthForm({ className, ...props }) {
	return <form className={cn('flex flex-col', className)} {...props} />;
}

/**
 * Renders Terra's standard authentication feedback treatment.
 *
 * @param {string} [err] - Error message with the shared error treatment.
 * @param {string} [info] - Informational message with the shared notice treatment.
 *
 * @returns {import('react').ReactElement|null} The shared authentication feedback.
 */
export function AuthMessage({ error: err, info }) {
	if (!err && !info) return null;
	return err ? <AlertError title='Authentication failed' description={err} className='!text-primary-12 [&_h5]:!text-primary-12 [&_div]:!text-primary-12' /> : <Alert className='mb-6'>{info}</Alert>;
}

/**
 * Renders a Terra underlined action used to move between authentication stages.
 *
 * @param {import('react').ReactNode} children - The action label.
 * @param {import('react').ComponentProps<typeof Button>} props - Additional Terra Button properties.
 *
 * @returns {import('react').ReactElement} The shared authentication action.
 */
export function AuthLinkButton({ children, ...props }) {
	return (
		<Button type='button' variant='underline' {...props}>
			{children}
		</Button>
	);
}

/**
 * The standard vertical spacing for Terra authentication submit buttons.
 */
export const AUTH_SUBMIT_CLASS = 'mt-4 w-full';

/**
 * Renders Terra's standard email-first social sign-in options.
 *
 * @param {readonly ('google'|'microsoft'|'github')[]} [providers] - Providers to display.
 * @param {'google'|'microsoft'|'github'} [loadingProvider] - Provider whose request is pending.
 * @param {boolean} [disabled] - Whether all provider buttons are disabled by another request.
 * @param {(provider: 'google'|'microsoft'|'github', event: import('react').MouseEvent<HTMLButtonElement>) => void} onSelect - Provider callback.
 * @param loading - Whether an authentication request is in flight.
 *
 * @returns {import('react').ReactElement} The divider and provider buttons.
 */
export function AuthSocialButtons({ providers = ['google', 'microsoft'], loadingProvider, loading = false, disabled = false, onSelect }) {
	if (!providers.length) return null;

	return (
		<>
			<p className='text-primary-11 mx-auto my-6 text-sm'>OR</p>
			<div className='flex flex-col space-y-2'>
				{providers.map(p => (
					<Button
						key={p}
						type='button'
						variant='tonal'
						className='w-full'
						loading={loadingProvider === p || loading}
						disabled={disabled || Boolean(loadingProvider) || loading}
						onClick={e => onSelect(p, e)}
					>
						Continue with {{ google: 'Google', microsoft: 'Microsoft', github: 'GitHub' }[p]}
					</Button>
				))}
			</div>
		</>
	);
}

/**
 * Renders Terra's six-slot authentication code field.
 *
 * @param {string} id - Unique input identifier.
 * @param {string} label - Accessible field label.
 * @param {string} [labelClassName] - Optional label visibility class.
 * @param {string} val - Current code value.
 * @param {(value: string) => void} onChange - Code change callback.
 * @param {(value: string) => void} [onComplete] - Called when all digits are entered.
 * @param {string} [containerClassName] - Classes applied to the slot group.
 * @param {boolean} [autoFocus] - Whether the first slot receives focus.
 *
 * @returns {import('react').ReactElement} Terra's segmented code input.
 */
export function AuthCodeField({ id, label, labelClassName, value: val, onChange, onComplete, containerClassName = 'mt-2 flex h-16 w-full justify-center', autoFocus }) {
	return (
		<MappedFormFields
			fields={[
				{
					id,
					label,
					labelClassName,
					control: (
						<InputOTP id={id} value={val} onChange={onChange} onComplete={onComplete} maxLength={6} containerClassName={containerClassName} autoFocus={autoFocus}>
							<InputOTPGroup>
								{Array.from({ length: 6 }, (_, i) => (
									<InputOTPSlot key={i} index={i} />
								))}
							</InputOTPGroup>
						</InputOTP>
					),
				},
			]}
		/>
	);
}

/**
 * Renders a Terra auth submit button and preserves the shared loading spinner.
 *
 * @param {boolean} [loading] - Whether the form request is in progress.
 * @param {import('react').ReactNode} children - Button label.
 * @param {import('react').ComponentProps<typeof Button>} buttonProps - Additional Terra Button properties.
 *
 * @returns {import('react').ReactElement} The shared submit button.
 */
export function AuthSubmitButton({ loading, children, ...buttonProps }) {
	return (
		<Button type='submit' loading={loading} {...buttonProps}>
			{children}
		</Button>
	);
}
