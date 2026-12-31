/**
 * tests/ui/sonner.spec.ts
 * Verifies error feedback, status styling, de-duplication and dismissal in the authored Styling demo.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import { expect, test } from '@playwright/test';

/*//////////////////////////////////////////////////
TESTS
//////////////////////////////////////////////////*/

// @terra-test-id styling.components.ui.sonner.error-toast
test('shared error dispatch announces readable feedback and can be dismissed in both themes', async ({ page }) => {
	for (const colorScheme of ['light', 'dark'] as const) {
		await page.emulateMedia({ colorScheme });
		await page.goto('/0-styling/1-colouring/2-components/toaster/');
		const trigger = page.getByRole('button', { name: 'Show error toast' });
		await expect(trigger).toBeVisible();
		await expect.poll(() => trigger.evaluate(el => el.closest('astro-island')?.hasAttribute('ssr') ?? false)).toBe(false);
		await trigger.click();
		const notification = page.locator('[data-sonner-toast][data-type="error"]');
		await expect(notification).toHaveCount(1);
		await expect(notification.getByText('Unable to save')).toBeVisible();
		await expect(notification.getByText('Check your details and try again.')).toBeVisible();
		await expect(notification).toHaveCSS('background-color', 'rgb(220, 38, 38)');
		await expect(notification).toHaveCSS('color', 'rgb(255, 255, 255)');
		await expect(notification.locator('svg').first()).toBeVisible();
		await expect(notification.locator('xpath=ancestor::section[@aria-live][1]')).toHaveAttribute('aria-live', 'polite');
		await trigger.click();
		await expect(notification).toHaveCount(1);
		await notification.getByRole('button', { name: 'Close toast' }).click();
		await expect(notification).toHaveCount(0);
	}
});
