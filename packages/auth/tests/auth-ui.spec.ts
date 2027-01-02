/**
 * packages/auth/tests/auth-ui.spec.ts
 * Exercises the actual shared authentication forms and failure states in the browser.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import { expect, test } from '@playwright/test';

/*//////////////////////////////////////////////////
TESTS
//////////////////////////////////////////////////*/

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

test('auth flow accepts email copy and gives email and password matching labels', async ({ page }) => {
	await page.goto('/?flow&mode=signIn&custom-copy');
	await expect(page.getByLabel('Email', { exact: true })).toHaveAttribute('placeholder', 'john.doe@example.com');
	const emailLabelStyle = await page
		.locator('label[for="email"]')
		.evaluate(label => ({ color: getComputedStyle(label).color, fontSize: getComputedStyle(label).fontSize, fontWeight: getComputedStyle(label).fontWeight }));
	await page.getByLabel('Email', { exact: true }).fill('auth-ui@example.com');
	await page.getByRole('button', { name: 'Continue with my email', exact: true }).click();
	await expect(page.getByLabel('Password', { exact: true })).toHaveCount(1);
	const passwordLabelStyle = await page
		.locator('label[for="password"]:visible')
		.evaluate(label => ({ color: getComputedStyle(label).color, fontSize: getComputedStyle(label).fontSize, fontWeight: getComputedStyle(label).fontWeight }));
	expect(passwordLabelStyle).toEqual(emailLabelStyle);
});

test('form-only auth can omit provider controls without page-level CSS', async ({ page }) => {
	await page.goto('/?flow&mode=signUp&no-social');
	await expect(page.getByLabel('Email')).toBeVisible();
	await expect(page.getByRole('button', { name: /Continue with (Google|Microsoft|GitHub)/ })).toHaveCount(0);
	await expect(page.getByText('OR', { exact: true })).toHaveCount(0);
});

test('profile wizard hides stages when none are configured and completes the full form', async ({ page }) => {
	await page.goto('/?profile-wizard');
	await expect(page.getByRole('heading', { name: 'Complete your profile' })).toBeVisible();
	await expect(page.getByLabel('First name')).toBeVisible();
	await expect(page.getByLabel('Last name')).toBeVisible();
	await expect(page.getByText(/Step \d+ of \d+/)).toHaveCount(0);
	await expect(page.getByRole('progressbar', { name: 'Profile setup progress' })).toHaveCount(0);
	await expect(page.getByRole('button', { name: 'Complete profile' })).toBeVisible();
	await page.getByLabel('First name').fill('Ada');
	await page.getByLabel('Last name').fill('Lovelace');
	await page.getByRole('button', { name: 'Complete profile' }).click();
	await expect(page).toHaveURL(/\/signed-in$/);
});

test('profile wizard requires a role and submits the keyboard-selected option', async ({ page }) => {
	await page.goto('/?profile-wizard&profile-radio');
	await page.getByLabel('First name').fill('Ada');
	await page.getByLabel('Last name').fill('Lovelace');
	const teacher = page.getByRole('radio', { name: 'Teacher' });
	const student = page.getByRole('radio', { name: 'Student' });
	await expect(page.getByRole('radiogroup', { name: 'Role' })).toBeVisible();
	await expect(teacher).not.toBeChecked();
	await expect(student).not.toBeChecked();
	await page.getByRole('button', { name: 'Complete profile' }).click();
	await expect(page).toHaveURL(/profile-radio/);
	await teacher.click();
	await expect(teacher).toBeChecked();
	await teacher.focus();
	// Radix defers roving focus; model a brief physical tap instead of an instantaneous keyup.
	await page.keyboard.press('ArrowRight', { delay: 35 });
	await expect(student).toBeFocused();
	await expect(student).toBeChecked();
	await page.getByRole('button', { name: 'Complete profile' }).click();
	await expect(page).toHaveURL(/signed-in\?role=student$/);
});

test('provisional profile review and cancellation use native shared links on mobile', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto('/?provisional');
	const edit = page.getByRole('link', { name: 'Edit profile' });
	await expect(edit).toHaveAttribute('data-slot', 'button');
	await expect(edit).toHaveAttribute('href', '/?provisional&editing');
	await edit.focus();
	await edit.press('Enter');
	await expect(page).toHaveURL(/provisional&editing$/);
	const cancel = page.getByRole('link', { name: 'Cancel' });
	await expect(cancel).toHaveAttribute('data-slot', 'button');
	await expect(cancel).toHaveAttribute('href', '/?provisional');
	await cancel.click();
	await expect(page).toHaveURL(/provisional$/);
});

test('profile wizard displays unsuccessful completion results instead of stopping silently', async ({ page }) => {
	await page.goto('/?profile-wizard&profile-wizard-failure');
	await page.getByLabel('First name').fill('Ada');
	await page.getByLabel('Last name').fill('Lovelace');
	await page.getByRole('button', { name: 'Complete profile' }).click();
	await expect(page.getByRole('alert')).toContainText('Profile completion failed.');
	await expect(page).toHaveURL(/profile-wizard-failure/);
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

test('profile wizard supports required select fields and submits the selected value', async ({ page }) => {
	await page.goto('/?profile-wizard&profile-select');
	await page.getByLabel('First name').fill('Ada');
	await page.getByLabel('Last name').fill('Lovelace');
	await page.getByRole('combobox', { name: 'Role' }).click();
	await page.getByRole('option', { name: 'Student' }).click();
	await page.getByRole('button', { name: 'Complete profile' }).click();
	await expect(page).toHaveURL(/signed-in\?role=student$/);
});

test('provider-specific pending state prevents concurrent provider requests', async ({ page }) => {
	await page.goto('/?provider-loading');
	const google = page.getByRole('button', { name: 'Continue with Google' });
	const microsoft = page.getByRole('button', { name: 'Continue with Microsoft' });
	await google.click();
	await expect(google).toBeDisabled();
	await expect(microsoft).toBeDisabled();
});

test('link confirmation forwards token, type and destination', async ({ page }) => {
	await page.goto('/?link-confirm');
	await page.getByRole('button', { name: 'Continue' }).click();
	await expect(page).toHaveURL(/signed-in$/);
});

test('password setup rejects mismatch and forwards matching passwords and invite token', async ({ page }) => {
	await page.goto('/?password-setup');
	await page.getByLabel('New password', { exact: true }).fill('synthetic-password-123');
	await page.getByLabel('Confirm new password').fill('mismatch-password-123');
	await page.getByRole('button', { name: 'Set password' }).click();
	await expect(page.getByRole('alert')).toContainText('The passwords do not match.');
	await page.getByLabel('Confirm new password').fill('synthetic-password-123');
	await page.getByRole('button', { name: 'Set password' }).click();
	await expect(page).toHaveURL(/signed-in$/);
});

test('provisional verification reports failure and forwards the token with valid password', async ({ page }) => {
	await page.goto('/?provisional-verify');
	await page.getByLabel('Password', { exact: true }).fill('incorrect-password-123');
	await page.getByRole('button', { name: 'Verify and continue' }).click();
	await expect(page.getByRole('alert')).toContainText('Incorrect password.');
	await page.getByLabel('Password', { exact: true }).fill('synthetic-password-123');
	await page.getByRole('button', { name: 'Verify and continue' }).click();
	await expect(page).toHaveURL(/signed-in$/);
});

test('invitation unavailable, continue and licence-required claim states stay explicit', async ({ page }) => {
	await page.goto('/?invitation&unavailable');
	await expect(page.getByRole('alert')).toContainText('This invitation is unavailable.');
	await expect(page.getByRole('link', { name: 'Sign in' })).toBeVisible();
	await page.goto('/?invitation');
	await page.getByRole('button', { name: 'Continue' }).click();
	await expect(page).toHaveURL(/signed-in$/);
	await page.goto('/?invitation&claim');
	await page.getByRole('button', { name: 'Accept invitation' }).click();
	await expect(page.getByRole('status')).toContainText('waiting for an active licence');
	await expect(page.getByRole('link', { name: 'Choose a licence' })).toBeVisible();
});

test('signup accepts host consent content and custom submit copy', async ({ page }) => {
	await page.goto('/?flow&mode=signUp&custom-copy');
	await page.getByLabel('First Name').fill('Ada');
	await page.getByLabel('Last Name').fill('Lovelace');
	await page.getByLabel('Email').fill('auth-ui@example.com');
	await page.getByRole('button', { name: 'Continue', exact: true }).click();
	await expect(page.getByRole('checkbox', { name: 'Confirm synthetic consent' })).toBeVisible();
	await expect(page.getByRole('button', { name: 'Register now' })).toBeVisible();
});

test('failed reset returns to the recovery code stage and supports retry', async ({ page }) => {
	await page.goto('/?flow&mode=signIn&reset-retry');
	await page.getByLabel('Email').fill('auth-ui@example.com');
	await page.getByRole('button', { name: 'Continue', exact: true }).click();
	await page.getByRole('button', { name: 'Forgot password?' }).click();
	await page.getByRole('button', { name: 'Send Reset Code' }).click();
	await page.locator('#code').fill('123456');
	await page.getByLabel('New Password').fill('new-password-123');
	await page.getByLabel('Confirm Password').fill('new-password-123');
	await page.getByRole('button', { name: 'Reset Password' }).click();
	await expect(page.getByLabel('Enter the 6-digit reset code sent to your email.')).toBeVisible();
	await expect(page.getByRole('alert')).toBeVisible();
	await page.locator('#code').fill('123456');
	await page.getByLabel('New Password').fill('new-password-123');
	await page.getByLabel('Confirm Password').fill('new-password-123');
	await page.getByRole('button', { name: 'Reset Password' }).click();
	await expect(page).toHaveURL(/signed-in$/);
});
