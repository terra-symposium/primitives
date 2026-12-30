/**
 * tests/ui/calendar-focus.spec.ts
 * Verifies the contract: moves browser focus to DayPicker’s automatically focused day after hydration.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import { expect, test } from '@playwright/test';

/*//////////////////////////////////////////////////
TESTS
//////////////////////////////////////////////////*/

// @terra-test-id styling.components.ui.calendar.focus-effect
test('moves browser focus to DayPicker’s automatically focused day after hydration', async ({ page }) => {
	await page.goto('/browser-test/calendar/');
	const island = page.locator('astro-island');
	const focusedDay = page.locator('[data-slot="calendar"] button:focus');

	await expect(island).toBeVisible();
	await expect.poll(() => island.evaluate(element => element.hasAttribute('ssr'))).toBe(false);
	await expect(focusedDay).toBeVisible();
	await expect(focusedDay).toHaveAttribute('data-day', /.+/);
});
