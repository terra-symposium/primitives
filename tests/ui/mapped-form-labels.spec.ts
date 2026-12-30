/**
 * tests/ui/mapped-form-labels.spec.ts
 * Verifies native label association when concurrent mapped forms reuse a field name.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import { expect, test } from '@playwright/test';
import { renderToStaticMarkup } from 'react-dom/server';

// COMPONENTS
import React from 'react';
import { MappedFormFields } from '../../src/components/forms.tsx';

/*//////////////////////////////////////////////////
TESTS
//////////////////////////////////////////////////*/

// @terra-test-id styling.components.forms.fields.distinct-labels
test('mapped forms preserve accessible labels for shared names when the background is hidden by a dialog', async ({ page }) => {
	// The background form remains mounted but is hidden from accessibility when a modal opens.
	const html = renderToStaticMarkup(
		React.createElement(
			'main',
			null,
			React.createElement('div', { 'aria-hidden': true }, React.createElement(MappedFormFields, { data: [{ type: 'input', name: 'companyName', label: 'Organisation name', required: true }] })),
			React.createElement(
				'div',
				{ role: 'dialog', 'aria-label': 'Create a client organisation' },
				React.createElement(MappedFormFields, {
					data: [{ type: 'input', name: 'companyName', label: 'Client company name', required: true, description: 'Enter the legal name.', error: 'A name is required.' }],
				}),
			),
		),
	);
	await page.setContent(html);
	const dialog = page.getByRole('dialog', { name: 'Create a client organisation' });
	const textbox = dialog.getByRole('textbox', { name: 'Client company name (required)', exact: true });
	await expect(textbox).toBeVisible();
	await expect(textbox).toHaveAttribute('name', 'companyName');
	await expect(textbox).toHaveAttribute('required', '');
	const ids = await page.locator('input[name="companyName"]').evaluateAll(inputs => inputs.map(input => input.id));
	expect(ids).toHaveLength(2);
	expect(new Set(ids).size).toBe(2);
	const id = await textbox.getAttribute('id');
	expect(id).toBeTruthy();
	await expect(textbox).toHaveAttribute('aria-describedby', `${id}-description ${id}-error`);
	await expect(textbox).toHaveAccessibleDescription('Enter the legal name. A name is required.');

	await dialog.locator('label').click();
	await expect(textbox).toBeFocused();
	await textbox.fill('Acme Australia');
	await expect(textbox).toHaveValue('Acme Australia');
});
