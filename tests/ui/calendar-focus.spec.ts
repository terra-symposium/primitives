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

// @terra-test-id styling.components.ui.calendar.embedded-narrow
test('calendar preview fits the narrow Docs surface without clipping a weekday', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 900 });
	await page.goto('/0-styling/1-colouring/2-components/calendar/');
	const preview = page.locator('aside[data-docs-aside="example"]');
	await expect(preview).toBeVisible();
	const weekdays = preview.getByRole('columnheader', { includeHidden: true });
	await expect(weekdays).toHaveCount(7);
	await expect(weekdays.last()).toBeVisible();
	const tabs = preview.getByRole('tablist', { name: 'Example view' });
	await tabs.getByRole('tab', { name: 'Code' }).click();
	await tabs.getByRole('tab', { name: 'Rendered' }).click();
	await expect(tabs.getByRole('tab', { name: 'Rendered' })).toHaveAttribute('aria-selected', 'true');
	const dimensions = await preview.evaluate(el => ({ width: el.clientWidth, scroll: el.scrollWidth }));
	expect(dimensions.scroll).toBeLessThanOrEqual(dimensions.width + 2);
});
