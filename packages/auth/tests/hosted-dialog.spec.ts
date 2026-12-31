/**
 * packages/auth/tests/hosted-dialog.spec.ts
 * Authentication package implementation and verification source.
 */
/*
 * packages/auth/tests/hosted-dialog.spec.ts
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import { expect, test } from '@playwright/test';

/*//////////////////////////////////////////////////
TESTS
//////////////////////////////////////////////////*/

test('hosted Docs auth stages name, password confirmation, and six-digit verification', async ({ page }) => {
	const calls: string[] = [];
	await page.route('**/api/**', async route => {
		const path = new URL(route.request().url()).pathname;
		calls.push(path);
		await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(path.endsWith('/check-email') ? { exists: false, hasPassword: false } : {}) });
	});
	await page.goto('http://127.0.0.1:39773');
	await expect(page.getByRole('dialog')).toBeVisible();
	await page.getByRole('button', { name: 'Create an account' }).click();
	await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();
	await expect(page.getByLabel('First Name')).toBeVisible();
	await expect(page.getByLabel('Last Name')).toBeVisible();
	await expect(page.getByLabel('Password', { exact: true })).toHaveCount(0);
	await page.getByLabel('First Name').fill('Auth');
	await page.getByLabel('Last Name').fill('Tester');
	await page.getByLabel('Email').fill('hosted-test@example.com');
	await page.getByRole('button', { name: 'Continue' }).click();
	await expect(page.getByRole('heading', { name: 'Choose a password' })).toBeVisible();
	await expect(page.getByLabel('First Name')).toHaveCount(0);
	await page.getByLabel('Password', { exact: true }).fill('correct-password-123');
	await page.getByLabel('Confirm Password').fill('wrong-password-123');
	await page.getByRole('button', { name: 'Create Account' }).click();
	await expect(page.getByRole('alert')).toContainText('Passwords do not match');
	expect(calls).not.toContain('/api/auth/sign-up/email');
	await page.getByLabel('Confirm Password').fill('correct-password-123');
	await page.getByRole('button', { name: 'Create Account' }).click();
	await expect(page.getByRole('heading', { name: 'Verify your email' })).toBeVisible();
	await expect(page.locator('[data-input-otp-container] .group > div')).toHaveCount(6);
	expect(calls).toContain('/api/auth/sign-up/email');
	expect(calls).toContain('/api/auth/email-otp/send-verification-otp');
	await page.getByLabel('Verification code').fill('123456');
	await expect(page.getByRole('dialog')).toHaveCount(0);
	await expect(page.getByLabel('Auth changes')).toHaveText('1');
	expect(calls).toContain('/api/auth/email-otp/verify-email');
	expect(calls).toContain('/api/auth/sign-in/email');
});

test('hosted Docs can present only configured social sign-in', async ({ page }) => {
	await page.goto('http://127.0.0.1:39773/?sso-only&social');
	await expect(page.getByRole('button', { name: 'Continue with Google' })).toBeVisible();
	await expect(page.getByLabel('Email')).toHaveCount(0);
	await expect(page.getByRole('button', { name: 'Create an account' })).toHaveCount(0);
});

test('hosted account actions expose shared accessible navigation links on mobile', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto('/admin?account');
	await expect(page.getByRole('heading', { name: 'Your account' })).toBeVisible();
	const back = page.getByRole('link', { name: 'Return to documentation' });
	const admin = page.getByRole('link', { name: 'Admin dashboard' });
	await expect(back).toHaveAttribute('href', '/');
	await expect(back).toHaveAttribute('data-slot', 'button');
	await expect(admin).toHaveAttribute('href', '/admin');
	await expect(admin).toHaveAttribute('data-slot', 'button');
	await back.focus();
	await back.press('Enter');
	await expect(page).toHaveURL(/127\.0\.0\.1:39773\/$/);
});
