/** packages/auth/tests/auth-ui.spec.ts */
import { expect, test } from '@playwright/test';

test('shared signup validates profile and passwords, displays failures, and verifies six digits', async ({ page }) => {
	await page.goto('/?flow&mode=signUp');
	await expect(page.getByLabel('First Name')).toBeVisible();
	await page.getByLabel('Email').fill('auth-ui@example.com');
	await expect(page.getByLabel('First Name')).toHaveAttribute('required', '');
	await expect(page.getByLabel('Last Name')).toHaveAttribute('required', '');
	await page.getByLabel('First Name').fill('Ada');
	await page.getByLabel('Last Name').fill('Lovelace');
	await page.getByRole('button', { name: 'Continue', exact: true }).click();
	const password = page.getByLabel('Password', { exact: true });
	await password.fill('correct-password-123');
	await expect(password).toHaveAttribute('type', 'password');
	await page.getByRole('button', { name: 'Show password' }).first().click();
	await expect(password).toHaveAttribute('type', 'text');
	await page.getByRole('button', { name: 'Hide password' }).click();
	await expect(password).toHaveAttribute('type', 'password');
	await page.getByLabel('Confirm Password').fill('mismatch-password');
	await page.getByRole('button', { name: 'Create Account' }).click();
	await expect(page.getByText('Passwords do not match.')).toBeVisible();
	await page.getByLabel('Confirm Password').fill('correct-password-123');
	await page.getByRole('button', { name: 'Create Account' }).click();
	await expect(page.getByRole('alert')).toContainText('Authentication failed');
	await page.getByRole('button', { name: 'Create Account' }).click();
	await expect(page.getByLabel('Enter the verification code sent to your email.')).toBeVisible();
	const slots = page.locator('[data-input-otp-container] .group > div');
	await expect(slots).toHaveCount(6);
	await page.locator('#code').fill('123456');
	await expect(page.getByRole('alert')).toContainText('Verification failed');
	await page.getByRole('button', { name: 'Verify' }).click();
	await expect(page).toHaveURL(/\/signed-in$/);
});

test('shared sign in keeps invalid-password feedback in the auth alert', async ({ page }) => {
	await page.goto('/?flow&mode=signIn');
	await page.getByLabel('Email').fill('auth-ui@example.com');
	await page.getByRole('button', { name: 'Continue', exact: true }).click();
	await page.getByLabel('Password', { exact: true }).fill('wrong-password');
	await page.getByRole('button', { name: 'Sign In' }).click();
	await expect(page.getByText('Incorrect password. Check your password and try again.')).toBeVisible();
});

test('shared password recovery requests a code and resets the password', async ({ page }) => {
	await page.goto('/?flow&mode=signIn');
	await page.getByLabel('Email').fill('auth-ui@example.com');
	await page.getByRole('button', { name: 'Continue', exact: true }).click();
	await page.getByRole('button', { name: 'Forgot password?' }).click();
	await page.getByRole('button', { name: 'Send Reset Code' }).click();
	await expect(page.getByLabel('Enter the 6-digit reset code sent to your email.')).toBeVisible();
	await page.locator('#code').fill('123456');
	await page.getByLabel('New Password').fill('new-password-123');
	await page.getByLabel('Confirm Password').fill('new-password-123');
	await page.getByRole('button', { name: 'Reset Password' }).click();
	await expect(page).toHaveURL(/\/signed-in$/);
});

test('shared MFA can switch to a backup code and complete sign in', async ({ page }) => {
	await page.goto('/?flow&mode=signIn&mfa');
	await page.getByLabel('Email').fill('auth-ui@example.com');
	await page.getByRole('button', { name: 'Continue', exact: true }).click();
	await page.getByLabel('Password', { exact: true }).fill('correct-password-123');
	await page.getByRole('button', { name: 'Sign In' }).click();
	await expect(page.getByRole('heading', { name: 'Authentication code' })).toBeVisible();
	await page.getByRole('button', { name: 'Use a backup code instead' }).click();
	await page.getByLabel('Backup code').fill('unused-backup-code');
	await page.getByRole('button', { name: 'Use Backup Code' }).click();
	await expect(page).toHaveURL(/\/signed-in$/);
});

test('shared social sign in reports provider errors as an alert', async ({ page }) => {
	await page.goto('/?flow&mode=signIn');
	await page.getByRole('button', { name: 'Continue with Google' }).click();
	await expect(page.getByRole('alert')).toContainText('Social sign-in is temporarily unavailable.');
});
