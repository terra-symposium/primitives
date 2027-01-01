/**
 * tests/ui/form.test.tsx
 * Tests the public React Hook Form adapters and their generated accessibility links.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import assert from 'node:assert/strict';
import { renderToStaticMarkup } from 'react-dom/server';
import test from 'node:test';
import { useForm } from 'react-hook-form';
import { useOptionalFormCtx as useOptionalFormContext } from '@terra-symposium/styling/ui/terra-original';

// COMPONENTS
import React from 'react';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage, Input } from '@terra-symposium/styling/ui/terra-original';

/*//////////////////////////////////////////////////
COMPONENTS
//////////////////////////////////////////////////*/

/**
 * Displays whether a form provider is present.
 *
 * @returns The observable form-context indicator.
 */
function CtxProbe(): React.JSX.Element {
	return <output>{useOptionalFormContext() ? 'connected' : 'standalone'}</output>;
}

/**
 * Supplies the same form provider for the context probe and the controlled email fixture.
 *
 * @param children - Optional probe to render instead of the email field.
 *
 * @returns Provider-backed markup for the selected fixture.
 */
function FormHarness({ children }: { children?: React.ReactNode }): React.JSX.Element {
	const form = useForm<{ email: string }>(children ? undefined : { defaultValues: { email: 'person@example.com' } });
	return (
		<Form {...form}>
			{children ?? (
				<form>
					<FormField
						control={form.control}
						name='email'
						render={({ field }) => (
							<FormItem>
								<FormLabel>Email</FormLabel>
								<FormControl>
									<Input {...field} />
								</FormControl>
								<FormDescription>Used for account updates.</FormDescription>
								<FormMessage>Fallback error</FormMessage>
							</FormItem>
						)}
					/>
				</form>
			)}
		</Form>
	);
}

/*//////////////////////////////////////////////////
TESTS
//////////////////////////////////////////////////*/

// @terra-test-id styling.components.ui.form.optional-context
test('optional form context reports standalone and provider states', () => {
	assert.equal(renderToStaticMarkup(<CtxProbe />), '<output>standalone</output>');
	assert.equal(
		renderToStaticMarkup(
			<FormHarness>
				<CtxProbe />
			</FormHarness>,
		),
		'<output>connected</output>',
	);
});

// @terra-test-id styling.components.ui.form.field-context
// @terra-test-id styling.components.ui.form.field-controller
// @terra-test-id styling.components.ui.form.item
// @terra-test-id styling.components.ui.form.label
// @terra-test-id styling.components.ui.form.control
// @terra-test-id styling.components.ui.form.description
// @terra-test-id styling.components.ui.form.message
test('form field wrappers connect labels, controls, descriptions, and fallback feedback', () => {
	const markup = renderToStaticMarkup(<FormHarness />);
	const inputId = markup.match(/<input[^>]* id="([^"]+)"/u)?.[1];
	assert.ok(inputId);
	assert.equal((markup.match(/<form(?:\s|>)/gu) ?? []).length, 1);
	assert.match(markup, new RegExp(`<label[^>]* for="${inputId}"[^>]*>Email<\\/label>`, 'u'));
	assert.match(markup, new RegExp(`<input[^>]*id="${inputId}"[^>]*aria-describedby="${inputId.replace(/-form-item$/u, '')}-form-item-description"[^>]*aria-invalid="false"`, 'u'));
	assert.match(markup, /<p id="[^"]+-form-item-description"[^>]*class="[^"]*text-primary-11[^"]*"[^>]*>Used for account updates\.<\/p>/u);
	assert.match(markup, /<p id="[^"]+-form-item-message" role="alert" aria-live="polite"[^>]*>Fallback error<\/p>/u);
});
