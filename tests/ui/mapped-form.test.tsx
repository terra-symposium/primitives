/**
 * tests/ui/mapped-form.test.tsx
 * Contract tests for schema-driven shared form submission.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import assert from 'node:assert/strict';
import { renderToStaticMarkup } from 'react-dom/server';
import test from 'node:test';
import { actionResultFailed, decodeMappedFormHiddenValue } from '../../src/components/mapped-form.tsx';

// COMPONENTS
import React from 'react';
import { MappedForm } from '../../src/components/mapped-form.tsx';

// TYPES
import type { MappedFormSchema } from '../../src/components/mapped-form.tsx';

/*//////////////////////////////////////////////////
CONFIG
//////////////////////////////////////////////////*/

/**
 * All names exercised by the typed fixture, including optional grouped and hidden inputs.
 */
type FormInput = { name: string; recordId?: string; email?: string };
const schema: MappedFormSchema<FormInput> = {
	safeParseAsync: async val => ({
		success: true,
		data: val as FormInput,
	}),
};

/*//////////////////////////////////////////////////
TESTS
//////////////////////////////////////////////////*/

test('MappedForm renders mapped fields, typed hidden values, and submit controls', () => {
	const markup = renderToStaticMarkup(
		React.createElement(MappedForm<FormInput>, {
			schema,
			action: async input => ({ ok: true, message: `Saved ${input.name}.` }),
			data: [{ type: 'input', name: 'name', label: 'Name', required: true }],
			hiddenFields: [{ name: 'recordId', value: 'record-123' }],
			submit: { label: 'Save record' },
		}),
	);
	assert.match(markup, /<form[^>]*noValidate/);
	assert.match(markup, /<fieldset[^>]*data-slot="fieldset"[^>]*class="[^"]*contents[^"]*"/);
	const inputId = markup.match(/<input[^>]*id="([^"]+)"[^>]*name="name"/)?.[1];
	assert.ok(inputId);
	assert.ok(markup.includes(`for="${inputId}"`));
	assert.match(markup, /name="recordId"/);
	assert.match(markup, />Save record<\/button>/);
});

test('MappedForm accepts the same grouped field configuration as MappedFormFields', () => {
	const html = renderToStaticMarkup(
		React.createElement(MappedForm<FormInput>, {
			schema,
			action: async input => input,
			data: { groups: [{ title: 'Account', fields: [{ type: 'input', name: 'email', label: 'Email address', inputType: 'email', required: true }] }] },
		}),
	);
	assert.match(html, /Account/);
	assert.match(html, /Email address/);
	assert.match(html, /type="email"/);
});

test('MappedForm derives dynamic field definitions from typed form state', () => {
	const html = renderToStaticMarkup(
		React.createElement(MappedForm<FormInput>, {
			schema,
			action: async input => input,
			defaultValues: { name: 'Existing value' },
			data: form => [{ type: 'input', name: 'name', label: 'Name', value: form.watch('name'), onValueChange: val => form.setValue('name', val) }],
		}),
	);
	assert.match(html, /value="Existing value"/);
	assert.match(html, /name="name"/);
});

test('MappedForm result helpers preserve typed values and handled failures', () => {
	const val = { id: 'record-123', enabled: true };
	assert.deepEqual(decodeMappedFormHiddenValue(val, JSON.stringify(val)), val);
	assert.equal(decodeMappedFormHiddenValue('literal', 'literal'), 'literal');
	assert.equal(decodeMappedFormHiddenValue(false, 'false'), false);
	assert.equal(actionResultFailed({ ok: false }), true);
	assert.equal(actionResultFailed({ ok: true }), false);
	assert.equal(actionResultFailed(null), false);
});
