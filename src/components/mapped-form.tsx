/**
 * src/components/mapped-form.tsx
 * Shared typed object-action form using Styling's mapped fields and controls.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import { cn } from '../lib/cn.js';
import { formLayoutClassName } from './forms.js';
import { useForm, useFormContext } from 'react-hook-form';

// COMPONENTS
import { MappedFormFields } from './forms.js';
import * as React from 'react';
import { AlertError, AlertSuccess } from './ui/alert.js';
import { Button } from './ui/button.js';
import { CardFooter } from './ui/card.js';
import { Input } from './ui/input.js';
import { FormProvider } from 'react-hook-form';

// TYPES
import type { ButtonVariant } from '../lib/types.js';
import type { ChangeEvent } from 'react';
import type { DefaultValues, FieldErrors, FieldPath, FieldValues, Resolver, SubmitErrorHandler, UseFormReturn } from 'react-hook-form';
import type { FormLayout, MappedFormField, MappedFormFieldGroup, MappedFormFieldsData } from '../lib/types.js';
import type { ReactNode } from 'react';

/*//////////////////////////////////////////////////
TYPES
//////////////////////////////////////////////////*/

/**
 * Async schema contract returning parsed input or path-specific validation issues.
 */
export type MappedFormSchema<TInput> = {
	safeParseAsync: (val: unknown) => Promise<{ success: true; data: TInput } | { success: false; error: { issues: readonly { path: readonly PropertyKey[]; message: string; code: string }[] } }>;
};

/**
 * A mapped field whose optional name must resolve to a path in its form's input type.
 */
export type MappedFormFieldFor<TInput extends FieldValues> = MappedFormField & Partial<{ name: FieldPath<TInput> }>;

/**
 * Mapped field groups narrowed to paths in their parent form's input type.
 */
type MappedFormFieldsDataFor<TInput extends FieldValues> = Omit<MappedFormFieldsData, 'groups'> & {
	groups: readonly (Omit<MappedFormFieldGroup, 'fields'> & { fields: readonly MappedFormFieldFor<TInput>[] })[];
};

/**
 * Flat or grouped mapped fields constrained to the matching form's input paths.
 */
type MappedFormFieldsFor<TInput extends FieldValues> = readonly MappedFormFieldFor<TInput>[] | MappedFormFieldsDataFor<TInput>;

/*//////////////////////////////////////////////////
HELPERS
//////////////////////////////////////////////////*/

/**
 * Returns whether an action result explicitly represents a handled failure.
 *
 * @param result - Value returned by the async action.
 *
 * @returns Whether the result carries an explicit false ok value.
 */
export function actionResultFailed(result: unknown): result is { ok: false } {
	return Boolean(result && typeof result === 'object' && 'ok' in result && result.ok === false);
}

/**
 * Restores a hidden value's original primitive or structured type after input registration.
 *
 * @param val - Original typed value before registration.
 * @param raw - Browser or form library value to decode.
 *
 * @returns Value decoded according to the original type, preserving it when parsing fails.
 */
export function decodeMappedFormHiddenValue(val: unknown, raw: unknown): unknown {
	if (val === null) return null;
	if (typeof val === 'boolean') return typeof raw === 'boolean' ? raw : raw === 'true';
	if (typeof val === 'number') return typeof raw === 'number' ? raw : Number(raw);
	if (typeof val === 'string') return typeof raw === 'string' ? raw : String(raw ?? '');
	if (typeof raw !== 'string') return raw;
	if (raw === '') return val;
	try {
		return JSON.parse(raw) as unknown;
	} catch {
		return val;
	}
}

/**
 * Converts a recognized action failure status into a short safe message.
 *
 * @param err - Unknown error or failure result carrying a status or code.
 * @param fallback - Safe generic copy for unrecognized failures.
 *
 * @returns User-facing message without exposing raw exception details.
 */
function actionErrMsg(err: unknown, fallback = 'The change could not be saved. Please try again.'): string {
	const status =
		!err || typeof err !== 'object'
			? null
			: 'status' in err && typeof err.status === 'number'
				? err.status
				: 'code' in err && typeof err.code === 'string'
					? ({
							BAD_REQUEST: 400,
							UNAUTHORIZED: 401,
							FORBIDDEN: 403,
							NOT_FOUND: 404,
							CONFLICT: 409,
							UNPROCESSABLE_CONTENT: 422,
							TOO_MANY_REQUESTS: 429,
							INTERNAL_SERVER_ERROR: 500,
							BAD_GATEWAY: 502,
							SERVICE_UNAVAILABLE: 503,
							GATEWAY_TIMEOUT: 504,
						}[err.code] ?? null)
					: null;
	if (status === 400 || status === 422) return 'Please review the highlighted fields and try again.';
	if (status === 401) return 'Your session has expired. Please sign in again.';
	if (status === 403) return 'You do not have permission to make that change.';
	if (status === 404) return 'The requested record could not be found. Refresh and try again.';
	if (status === 409) return 'This change conflicts with a newer update. Refresh and try again.';
	if (status === 429) return 'Too many requests. Please wait a moment and try again.';
	if (status !== null && status >= 500) return 'The service could not complete that request. Please try again.';
	return fallback;
}

/**
 * Maps a validation issue to a brief message using the matching mapped field label.
 *
 * @param name - Name of the field receiving the issue.
 * @param issue - Validation issue returned by the schema.
 * @param fields - Mapped fields used to resolve its label and constraints.
 *
 * @returns Contextual field validation message.
 */
function fieldErrMsg(name: string, issue: unknown, fields: readonly MappedFormField[]): string {
	const field = fields.find(i => 'name' in i && i.name === name);
	const label = typeof field?.label === 'string' ? field.label : name.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase();
	const type = issue && typeof issue === 'object' && 'type' in issue && typeof issue.type === 'string' ? issue.type : '';
	const msg = issue && typeof issue === 'object' && 'message' in issue && typeof issue.message === 'string' ? issue.message : '';
	if (type === 'invalid_type' || /received undefined/i.test(msg)) return `${label} is required.`;
	const minLength = field && 'minLength' in field ? field.minLength : undefined;
	if (typeof minLength === 'number') return `Use at least ${minLength} characters for ${label.toLowerCase()}.`;
	if (name.toLowerCase().includes('email')) return 'Enter a valid email address.';
	if (field?.required) return `${label} is required.`;
	return `Check ${label.toLowerCase()} and try again.`;
}

/**
 * Returns mapped fields from either the flat or grouped field configuration.
 *
 * @param data - Flat field list or grouped field configuration.
 *
 * @returns Flat field list in declared group order.
 */
function flattenFields(data: readonly MappedFormField[] | MappedFormFieldsData): MappedFormField[] {
	if (isGroupedFields(data)) return data.groups.flatMap(g => g.fields);
	return [...data];
}

/**
 * Narrows mapped field data to the grouped configuration shape.
 *
 * @param data - Flat or grouped field configuration.
 *
 * @returns Whether the data is not a flat array.
 */
function isGroupedFields(data: readonly MappedFormField[] | MappedFormFieldsData): data is MappedFormFieldsData {
	return !Array.isArray(data);
}

/**
 * Connects controlled mapped values to form state and adds errors without changing field grouping.
 *
 * @param data - Mapped field config before form callbacks are attached.
 * @param form - Current React Hook Form instance.
 *
 * @returns Mapped fields retaining group structure and exposing current validation and change callbacks.
 */
function withFieldErrs<TInput extends FieldValues>(data: readonly MappedFormField[] | MappedFormFieldsData, form: UseFormReturn<TInput>): readonly MappedFormField[] | MappedFormFieldsData {
	const applyErrs = (fields: readonly MappedFormField[]) =>
		fields.map(f => {
			if (!('name' in f) || !f.name) return f;
			const err = form.getFieldState(f.name as FieldPath<TInput>).error;
			const withErr = err ? { ...f, error: err.message } : f;
			if ('control' in f) return withErr;
			const setVal = (val: unknown) => form.setValue(f.name as FieldPath<TInput>, val as never, { shouldDirty: true, shouldTouch: true, shouldValidate: true });
			if (f.type === 'input') {
				if (f.onInputChange) {
					return {
						...withErr,
						onInputChange: (e: ChangeEvent<HTMLInputElement>) => {
							const val = e.currentTarget.value;
							setVal(val);
							f.onValueChange?.(val);
							f.onInputChange?.(e);
						},
					} as MappedFormField;
				}
				if (f.onValueChange)
					return {
						...withErr,
						onValueChange: (val: string) => {
							setVal(val);
							f.onValueChange?.(val);
						},
					} as MappedFormField;
				return withErr;
			}
			if (f.type === 'textarea')
				return {
					...withErr,
					onValueChange: (val: string) => {
						setVal(val);
						f.onValueChange?.(val);
					},
				} as MappedFormField;
			if (f.type === 'slider')
				return {
					...withErr,
					onValueChange: (val: number) => {
						setVal(val);
						f.onValueChange?.(val);
					},
				} as MappedFormField;
			if (f.type === 'radio')
				return {
					...withErr,
					onValueChange: (val: string) => {
						setVal(val);
						f.onValueChange?.(val);
					},
				} as MappedFormField;
			return withErr;
		});
	return isGroupedFields(data) ? { ...data, groups: data.groups.map(g => ({ ...g, fields: applyErrs(g.fields) })) } : applyErrs(data);
}

/**
 * Adapts schema validation to the React Hook Form resolver contract.
 *
 * @param schema - Async schema parsing incoming field values.
 *
 * @returns Resolver returning typed values on success or nested form errors on failure.
 */
function createResolver<TInput extends FieldValues>(schema: MappedFormSchema<TInput>): Resolver<TInput> {
	return async vals => {
		const result = await schema.safeParseAsync(vals);
		if (result.success) return { values: result.data, errors: {} };
		const errs: Record<string, unknown> = {};
		for (const issue of result.error.issues) {
			const path = issue.path.map(String);
			const tgt = path.length ? path : ['root'];
			let branch = errs;
			for (const segment of tgt.slice(0, -1)) branch = (branch[segment] ??= {}) as Record<string, unknown>;
			branch[tgt.at(-1)!] = { type: issue.code, message: issue.message };
		}
		return { values: {}, errors: errs as FieldErrors<TInput> };
	};
}

/*//////////////////////////////////////////////////
COMPONENTS
//////////////////////////////////////////////////*/

/**
 * Registers an action-only value with the current form without exposing it as a visible field.
 *
 * @param name - Registered form field name.
 * @param val - Original typed value, omitted when undefined.
 *
 * @returns Hidden input or null for an absent value.
 */
function MappedFormHiddenInput({ name, value: val }: { name: string; value: unknown }): React.JSX.Element | null {
	const form = useFormContext<FieldValues>();
	React.useEffect(() => {
		if (!form || val === undefined) return;
		form.setValue(name as never, val as never, { shouldDirty: false });
	}, [form, name, val]);
	if (val === undefined) return null;
	return <Input type='hidden' name={name} value={val === null ? '' : typeof val === 'string' ? val : JSON.stringify(val)} setValueAs={raw => decodeMappedFormHiddenValue(val, raw)} />;
}

/**
 * Validates typed form values, renders mapped fields, and submits one async action.
 *
 * @param schema Async parser used to validate submitted form values.
 * @param action Async operation invoked with validated values.
 * @param children Controls or a render function receiving current form state.
 * @param dataCfg Styling field definitions rendered before custom children, or a callback that derives them from form state.
 * @param dataLayout Layout used for mapped fields; defaults to contents.
 * @param hiddenFields Typed values registered without visible controls.
 * @param submitCfg Submit-button label and Styling variants for its footer.
 * @param layout Named Styling layout applied to the form.
 * @param className Additional class applied to the form element.
 * @param onSuccess Callback invoked after a successful action.
 * @param onErr Callback invoked when the action throws or returns a failure.
 * @param onInvalid React Hook Form callback invoked when schema validation fails.
 * @param noValid Whether schema validation replaces native validation.
 * @param formRef Optional ref used by submit controls rendered outside the form.
 * @param defaultVals Initial field values passed to React Hook Form.
 *
 * @return A validated form with mapped controls and shared action feedback.
 */
export function MappedForm<TInput extends FieldValues, TResult = unknown>({
	schema,
	action,
	children,
	data: dataCfg,
	dataLayout = 'contents',
	hiddenFields,
	submit: submitCfg,
	layout,
	className,
	onSuccess,
	onError: onErr,
	onInvalid,
	noValidate: noValid = true,
	formRef,
	defaultValues: defaultVals,
}: {
	schema: MappedFormSchema<TInput>;
	action: (input: TInput) => Promise<TResult>;
	children?: ReactNode | ((form: UseFormReturn<TInput>) => ReactNode);
	hiddenFields?: readonly { name: FieldPath<TInput>; value: unknown }[];
	data?: MappedFormFieldsFor<TInput> | ((form: UseFormReturn<TInput>) => MappedFormFieldsFor<TInput>);
	dataLayout?: FormLayout;
	submit?: { label?: string; variant?: ButtonVariant; footerClassName?: string; buttonClassName?: string };
	layout?: FormLayout;
	className?: string;
	onSuccess?: (result: TResult) => void | Promise<void>;
	onError?: (err: unknown) => void;
	onInvalid?: SubmitErrorHandler<TInput>;
	noValidate?: boolean;
	defaultValues?: DefaultValues<TInput>;
	formRef?: React.Ref<HTMLFormElement>;
}): React.JSX.Element {
	const form = useForm<TInput, unknown, TInput>({ resolver: createResolver(schema), defaultValues: defaultVals, mode: 'onSubmit', reValidateMode: 'onChange' });
	const [err, setErr] = React.useState<string | null>(null);
	const [success, setSuccess] = React.useState<string | null>(null);
	const fields = typeof dataCfg === 'function' ? dataCfg(form) : (dataCfg ?? []);
	const flatFields = flattenFields(fields);
	const fieldsWithErrs = withFieldErrs(fields, form);
	const fieldErrs = Object.entries(form.formState.errors).map(([n, i]) => fieldErrMsg(n, i, flatFields));
	return (
		<FormProvider {...form}>
			<form
				ref={formRef}
				noValidate={noValid}
				aria-busy={form.formState.isSubmitting}
				className={cn(layout ? formLayoutClassName(layout) : undefined, className)}
				onSubmit={form.handleSubmit(async vals => {
					setErr(null);
					setSuccess(null);
					try {
						const result = await action(vals);
						if (result && typeof result === 'object' && 'redirectTo' in result && typeof result.redirectTo === 'string') return window.location.assign(result.redirectTo);
						if (actionResultFailed(result)) {
							if ('fieldErrors' in result && result.fieldErrors && typeof result.fieldErrors === 'object') {
								for (const [name, msg] of Object.entries(result.fieldErrors)) if (typeof msg === 'string') form.setError(name as FieldPath<TInput>, { message: msg });
							}
							setErr(actionErrMsg(result));
							return;
						}
						if (result && typeof result === 'object' && 'message' in result && typeof result.message === 'string') setSuccess(result.message);
						await onSuccess?.(result);
					} catch (submitErr) {
						setErr(actionErrMsg(submitErr));
						onErr?.(submitErr);
					}
				}, onInvalid)}
			>
				{err && <AlertError>{err}</AlertError>}
				{fieldErrs.length > 0 && (
					<AlertError>
						<ul>
							{fieldErrs.map((msg, i) => (
								<li key={`${i}-${msg}`}>{msg}</li>
							))}
						</ul>
					</AlertError>
				)}
				{success && <AlertSuccess>{success}</AlertSuccess>}
				<fieldset disabled={form.formState.isSubmitting} className='contents'>
					{(hiddenFields ?? []).map(({ name: n, value: val }, i) => (
						<MappedFormHiddenInput key={`${n}-${i}`} name={n} value={val} />
					))}
					<MappedFormFields data={fieldsWithErrs} layout={dataLayout} />
					{typeof children === 'function' ? children(form) : children}
					{submitCfg && (
						<CardFooter className={submitCfg.footerClassName ?? 'justify-end'}>
							<Button type='submit' variant={submitCfg.variant} className={submitCfg.buttonClassName}>
								{submitCfg.label ?? 'Submit'}
							</Button>
						</CardFooter>
					)}
				</fieldset>
			</form>
		</FormProvider>
	);
}
