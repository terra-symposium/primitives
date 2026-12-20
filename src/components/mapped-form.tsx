/** Shared typed object-action form using Styling's mapped fields and controls. */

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
HELPERS
//////////////////////////////////////////////////*/

/** Returns whether an action result explicitly represents a handled failure. */
export function actionResultFailed(result: unknown): result is { ok: false } {
	return Boolean(result && typeof result === 'object' && 'ok' in result && result.ok === false);
}

/** Restores a hidden value's original primitive or structured type after input registration. */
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

/** Registers an action-only value with the current form without exposing it as a visible field. */
function MappedFormHiddenInput({ name, value: val }: { name: string; value: unknown }): React.JSX.Element | null {
	const form = useFormContext<FieldValues>();
	React.useEffect(() => {
		if (!form || val === undefined) return;
		form.setValue(name as never, val as never, { shouldDirty: false });
	}, [form, name, val]);
	if (val === undefined) return null;
	return <Input type='hidden' name={name} value={val === null ? '' : typeof val === 'string' ? val : JSON.stringify(val)} setValueAs={raw => decodeMappedFormHiddenValue(val, raw)} />;
}

/** Converts an action failure into a short safe message while logging only its status. */
function actionErrMessage(err: unknown, fallback = 'The change could not be saved. Please try again.'): string {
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

/** Maps a validation issue to a brief message using the matching mapped field label. */
function fieldErrMessage(name: string, issue: unknown, fields: readonly MappedFormField[]): string {
	const field = fields.find(item => 'name' in item && item.name === name);
	const label = typeof field?.label === 'string' ? field.label : name.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase();
	const type = issue && typeof issue === 'object' && 'type' in issue && typeof issue.type === 'string' ? issue.type : '';
	const message = issue && typeof issue === 'object' && 'message' in issue && typeof issue.message === 'string' ? issue.message : '';
	if (type === 'invalid_type' || /received undefined/i.test(message)) return `${label} is required.`;
	const minLength = field && 'minLength' in field ? field.minLength : undefined;
	if (typeof minLength === 'number') return `Use at least ${minLength} characters for ${label.toLowerCase()}.`;
	if (name.toLowerCase().includes('email')) return 'Enter a valid email address.';
	if (field?.required) return `${label} is required.`;
	return `Check ${label.toLowerCase()} and try again.`;
}

/** Returns mapped fields from either the flat or grouped field configuration. */
function flattenFields(data: readonly MappedFormField[] | MappedFormFieldsData): MappedFormField[] {
	if (isGroupedFields(data)) return data.groups.flatMap(group => group.fields);
	return [...data];
}

/** Narrows mapped field data to the grouped configuration shape. */
function isGroupedFields(data: readonly MappedFormField[] | MappedFormFieldsData): data is MappedFormFieldsData {
	return !Array.isArray(data);
}

/** Connects controlled mapped values to form state and adds errors without changing field grouping. */
function withFieldErrs<TInput extends FieldValues>(data: readonly MappedFormField[] | MappedFormFieldsData, form: UseFormReturn<TInput>): readonly MappedFormField[] | MappedFormFieldsData {
	const applyErrs = (fields: readonly MappedFormField[]) =>
		fields.map(field => {
			if (!('name' in field) || !field.name) return field;
			const err = form.getFieldState(field.name as FieldPath<TInput>).error;
			const withErr = err ? { ...field, error: err.message } : field;
			if ('control' in field) return withErr;
			const setVal = (val: unknown) => form.setValue(field.name as FieldPath<TInput>, val as never, { shouldDirty: true, shouldTouch: true, shouldValidate: true });
			if (field.type === 'input') {
				if (field.onInputChange) {
					return {
						...withErr,
						onInputChange: (event: ChangeEvent<HTMLInputElement>) => {
							const val = event.currentTarget.value;
							setVal(val);
							field.onValueChange?.(val);
							field.onInputChange?.(event);
						},
					} as MappedFormField;
				}
				if (field.onValueChange)
					return {
						...withErr,
						onValueChange: (val: string) => {
							setVal(val);
							field.onValueChange?.(val);
						},
					} as MappedFormField;
				return withErr;
			}
			if (field.type === 'textarea')
				return {
					...withErr,
					onValueChange: (val: string) => {
						setVal(val);
						field.onValueChange?.(val);
					},
				} as MappedFormField;
			if (field.type === 'slider')
				return {
					...withErr,
					onValueChange: (val: number) => {
						setVal(val);
						field.onValueChange?.(val);
					},
				} as MappedFormField;
			if (field.type === 'radio')
				return {
					...withErr,
					onValueChange: (val: string) => {
						setVal(val);
						field.onValueChange?.(val);
					},
				} as MappedFormField;
			return withErr;
		});
	return isGroupedFields(data) ? { ...data, groups: data.groups.map(group => ({ ...group, fields: applyErrs(group.fields) })) } : applyErrs(data);
}

/*//////////////////////////////////////////////////
COMPONENTS
//////////////////////////////////////////////////*/

export type MappedFormSchema<TInput> = {
	safeParseAsync: (val: unknown) => Promise<{ success: true; data: TInput } | { success: false; error: { issues: readonly { path: readonly PropertyKey[]; message: string; code: string }[] } }>;
};

/** A mapped field whose optional name must resolve to a path in its form's input type. */
export type MappedFormFieldFor<TInput extends FieldValues> = MappedFormField & Partial<{ name: FieldPath<TInput> }>;

/** Mapped field groups narrowed to paths in their parent form's input type. */
type MappedFormFieldsDataFor<TInput extends FieldValues> = Omit<MappedFormFieldsData, 'groups'> & {
	groups: readonly (Omit<MappedFormFieldGroup, 'fields'> & { fields: readonly MappedFormFieldFor<TInput>[] })[];
};

/** Flat or grouped mapped fields constrained to the matching form's input paths. */
type MappedFormFieldsFor<TInput extends FieldValues> = readonly MappedFormFieldFor<TInput>[] | MappedFormFieldsDataFor<TInput>;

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

/**
 * Validates typed form values, renders mapped fields, and submits one async action.
 *
 * @param schema Async parser used to validate submitted form values.
 * @param action Async operation invoked with validated values.
 * @param children Controls or a render function receiving current form state.
 * @param data Styling field definitions rendered before custom children, or a callback that derives them from form state.
 * @param dataLayout Layout used for mapped fields; defaults to contents.
 * @param hiddenFields Typed values registered without visible controls.
 * @param submit Submit-button label and Styling variants for its footer.
 * @param layout Named Styling layout applied to the form.
 * @param className Additional class applied to the form element.
 * @param onSuccess Callback invoked after a successful action.
 * @param onError Callback invoked when the action throws or returns a failure.
 * @param onInvalid React Hook Form callback invoked when schema validation fails.
 * @param noValidate Whether schema validation replaces native validation.
 * @param formRef Optional ref used by submit controls rendered outside the form.
 * @param defaultValues Initial field values passed to React Hook Form.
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
	const fieldErrs = Object.entries(form.formState.errors).map(([name, issue]) => fieldErrMessage(name, issue, flatFields));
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
								for (const [name, message] of Object.entries(result.fieldErrors)) if (typeof message === 'string') form.setError(name as FieldPath<TInput>, { message });
							}
							setErr(actionErrMessage(result));
							return;
						}
						if (result && typeof result === 'object' && 'message' in result && typeof result.message === 'string') setSuccess(result.message);
						await onSuccess?.(result);
					} catch (submitErr) {
						setErr(actionErrMessage(submitErr));
						onErr?.(submitErr);
					}
				}, onInvalid)}
			>
				{err && <AlertError>{err}</AlertError>}
				{fieldErrs.length > 0 && (
					<AlertError>
						<ul>
							{fieldErrs.map((message, i) => (
								<li key={`${i}-${message}`}>{message}</li>
							))}
						</ul>
					</AlertError>
				)}
				{success && <AlertSuccess>{success}</AlertSuccess>}
				<fieldset disabled={form.formState.isSubmitting} className='contents'>
					{(hiddenFields ?? []).map(({ name, value: val }, i) => (
						<MappedFormHiddenInput key={`${name}-${i}`} name={name} value={val} />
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
