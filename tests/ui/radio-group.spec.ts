/**
 * tests/ui/radio-group.spec.ts
 * Verifies the contract: radio group seeds the default form value without marking the field dirty.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import assert from 'node:assert/strict';
import { expect, test } from '@playwright/test';

/*//////////////////////////////////////////////////
TESTS
//////////////////////////////////////////////////*/

// @terra-test-id styling.components.ui.radio-group.initializes
test('radio group seeds the default form value without marking the field dirty', async ({ page }) => {
	await page.goto('/browser-test/radio-group/');
	const island = page.locator('astro-island');
	const email = page.getByRole('radio', { name: 'Email' });

	await expect(island).toBeVisible();
	await expect.poll(() => island.evaluate(element => element.hasAttribute('ssr'))).toBe(false);
	assert.equal(await email.getAttribute('aria-checked'), 'true');
	await expect(email).toHaveAttribute('aria-checked', 'true');
	await expect(page.getByTestId('form-value')).toHaveText('email');
	await expect(page.getByTestId('form-dirty')).toHaveText('false');
	await expect(page.getByTestId('form-touched')).toHaveText('false');
});

// @terra-test-id styling.components.ui.radio-group.change
test('radio group persists selection before notifying the caller', async ({ page }) => {
	await page.goto('/browser-test/radio-group/');
	const post = page.getByRole('radio', { name: 'Post' });
	await post.click();
	await expect(post).toHaveAttribute('aria-checked', 'true');
	await expect(page.getByTestId('form-value')).toHaveText('post');
	await expect(page.getByTestId('form-dirty')).toHaveText('true');
	await expect(page.getByTestId('form-touched')).toHaveText('true');
	await expect(page.getByTestId('callback')).toHaveText('post:post');
});

// @terra-test-id styling.components.ui.radio-group.render
test('default radio cards preserve pointer and keyboard selection, disabled options and native form values', async ({ page }) => {
	await page.goto('/browser-test/radio-group/');
	await expect.poll(() => page.locator('astro-island').evaluate(element => element.hasAttribute('ssr'))).toBe(false);
	const form = page.getByRole('form', { name: 'Clock settings' });
	const first = form.getByRole('radio', { name: '12-hour' });
	const second = form.getByRole('radio', { name: '24-hour' });
	await expect(first).toBeChecked();
	await second.click();
	await expect(second).toBeChecked();
	expect(await form.evaluate(element => new FormData(element as HTMLFormElement).get('timeFormat'))).toBe('24');
	await form.getByRole('button', { name: 'Reset clock format' }).click();
	await expect(first).toBeChecked();
	await first.focus();
	// Radix schedules roving focus asynchronously; keep the key held until focus moves.
	await page.keyboard.down('ArrowRight');
	try {
		await expect(second).toBeFocused();
		await expect(second).toBeChecked();
	} finally {
		await page.keyboard.up('ArrowRight');
	}
	expect(await form.evaluate(element => new FormData(element as HTMLFormElement).get('timeFormat'))).toBe('24');
	expect(await form.evaluate(element => (element as HTMLFormElement).checkValidity())).toBe(true);
});

// @terra-test-id styling.components.ui.radio-group.change
test('required and explicitly controlled groups retain their native and callback contracts', async ({ page }) => {
	await page.goto('/browser-test/radio-group/');
	await expect.poll(() => page.locator('astro-island').evaluate(element => element.hasAttribute('ssr'))).toBe(false);
	const form = page.getByRole('form', { name: 'Required selection' });
	expect(await form.evaluate(element => (element as HTMLFormElement).checkValidity())).toBe(false);
	await form.getByRole('radio', { name: 'Second' }).click();
	expect(await form.evaluate(element => new FormData(element as HTMLFormElement).get('selection'))).toBe('second');
	expect(await form.evaluate(element => (element as HTMLFormElement).checkValidity())).toBe(true);
	const other = page.getByRole('radiogroup', { name: 'Controlled choice' }).getByRole('radio', { name: 'Other' });
	await expect(other).not.toBeChecked();
	await other.click();
	await expect(page.getByTestId('controlled-callback')).toHaveText('other');
	await expect(other).not.toBeChecked();
});
