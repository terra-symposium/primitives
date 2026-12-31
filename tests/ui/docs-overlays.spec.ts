/**
 * tests/ui/docs-overlays.spec.ts
 * Exercises actual authored overlay and menu docs at all native viewport sizes.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import { expect, test } from '@playwright/test';

// TYPES
import type { Locator, Page } from '@playwright/test';

/*//////////////////////////////////////////////////
TEST SETUP
//////////////////////////////////////////////////*/

test.beforeEach(async ({ page, baseURL }) => {
	if (!baseURL) throw Error('Docs browser tests require a configured origin.');
	await page.route('**/*', route => {
		const url = route.request().url();
		return url.startsWith(new URL(baseURL).origin + '/') || url.startsWith('data:') || url.startsWith('blob:') ? route.continue() : route.abort();
	});
});

const ex = expect.configure({ timeout: 5000 });
/**
 * Exercises the selected native overlay and verifies its resulting local state.
 *
 * @param page - The hydrated browser page.
 * @param preview - The authored component workbench.
 * @param route - Component reference slug.
 * @param shot - Captures and checks the settled open popup.
 *
 * @return Nothing once the native interactions have completed.
 */
async function controls(page: Page, preview: Locator, route: string, shot: (popup: Locator) => Promise<void>) {
	const btn = (name: string, scope = preview) => scope.getByRole('button', { name, exact: true }),
		stat = preview.getByRole('status');
	const radio = (name: string, scope: Locator) => scope.getByRole('radio', { name, exact: true });
	const close = async (popup: Locator) => {
		await ex(popup).toHaveCount(0);
	};
	const active = async (trigger: Locator) => {
		await ex(trigger).toBeFocused();
	};
	switch (route) {
		case 'dialog': {
			const trigger = btn('Edit project'),
				popup = page.getByRole('dialog', { name: 'Edit project name', exact: true }),
				input = popup.getByRole('textbox', { name: 'Project name', exact: true });
			await trigger.focus();
			await trigger.press('Enter');
			await ex(popup).toBeVisible();
			await ex(input).toBeFocused();
			await shot(popup);
			await input.fill('');
			await ex(btn('Save', popup)).toBeDisabled();
			await input.fill('Discarded name');
			await btn('Cancel', popup).click();
			await close(popup);
			await ex(stat).toContainText('Saved name: Example project');
			await active(trigger);
			await trigger.click();
			await ex(input).toHaveValue('Example project');
			await input.fill('Reviewed project');
			await input.press('Enter');
			await close(popup);
			await ex(stat).toContainText('Saved name: Reviewed project');
			await active(trigger);
			await trigger.click();
			await page.keyboard.press('Escape');
			await close(popup);
			await active(trigger);
			break;
		}
		case 'alert-dialog': {
			const trigger = btn('Delete sample'),
				popup = page.getByRole('alertdialog', { name: 'Delete the sample draft?', exact: true });
			await trigger.focus();
			await trigger.press('Enter');
			await ex(popup).toBeVisible();
			await ex(btn('Cancel', popup)).toBeFocused();
			await shot(popup);
			await btn('Cancel', popup).click();
			await close(popup);
			await ex(stat).toContainText('Sample draft kept.');
			await active(trigger);
			await trigger.click();
			await btn('Delete', popup).click();
			await ex(btn('Cancel', popup)).toBeDisabled();
			await ex(popup.getByRole('button', { name: /Deleting/ })).toBeDisabled();
			await page.keyboard.press('Escape');
			await ex(popup).toBeVisible({ timeout: 250 });
			await close(popup);
			await ex(stat).toContainText('Sample draft deleted.');
			await active(trigger);
			await btn('Reset sample').click();
			await ex(stat).toContainText('Sample draft is available.');
			break;
		}
		case 'sheet': {
			const trigger = btn('Open settings'),
				popup = page.getByRole('dialog', { name: 'Notification settings', exact: true }),
				toggle = popup.getByRole('switch', { name: 'Send reminders', exact: true });
			await trigger.click();
			await ex(popup).toBeVisible();
			await ex(toggle).toHaveAttribute('aria-checked', 'true');
			await shot(popup);
			await toggle.click();
			await btn('Cancel', popup).click();
			await close(popup);
			await ex(stat).toContainText('Reminders: On');
			await active(trigger);
			await radio('bottom', preview).click();
			await trigger.click();
			await ex(toggle).toHaveAttribute('aria-checked', 'true');
			await toggle.click();
			await btn('Save', popup).click();
			await close(popup);
			await ex(stat).toContainText('Reminders: Off');
			await active(trigger);
			break;
		}
		case 'drawer': {
			const trigger = btn('Choose density'),
				popup = page.getByRole('dialog', { name: 'Display density', exact: true });
			await trigger.click();
			await ex(popup).toBeVisible();
			await ex(radio('Comfortable', popup)).toHaveAttribute('aria-checked', 'true');
			await shot(popup);
			await radio('Compact', popup).click();
			await btn('Cancel', popup).click();
			await close(popup);
			await ex(stat).toContainText('Current density: Comfortable');
			await active(trigger);
			await trigger.click();
			await ex(radio('Comfortable', popup)).toHaveAttribute('aria-checked', 'true');
			await radio('Compact', popup).click();
			await btn('Apply', popup).click();
			await close(popup);
			await ex(stat).toContainText('Current density: Compact');
			await active(trigger);
			break;
		}
		case 'dropdown-menu': {
			const trigger = btn('Report actions'),
				menu = page.getByRole('menu'),
				item = (n: string) => menu.getByRole('menuitem', { name: n, exact: true });
			await trigger.focus();
			await trigger.press('Enter');
			await ex(menu).toBeVisible();
			await ex(item('Share (unavailable)')).toBeDisabled();
			await shot(menu);
			await item('Duplicate').click();
			await close(menu);
			await ex(stat).toContainText('Duplicated the sample report.');
			await active(trigger);
			await trigger.click();
			await menu.getByRole('menuitemcheckbox', { name: 'Pin report', exact: true }).click();
			await close(menu);
			await ex(stat).toContainText('Pinned: Yes');
			await trigger.click();
			await menu.getByRole('menuitemradio', { name: 'Date', exact: true }).click();
			await close(menu);
			await ex(stat).toContainText('Sort: date');
			await trigger.click();
			await page.keyboard.press('Escape');
			await close(menu);
			await active(trigger);
			break;
		}
		case 'context-menu': {
			const trigger = btn('Sample report (right-click)'),
				menu = page.getByRole('menu');
			await trigger.click({ button: 'right' });
			await ex(menu).toBeVisible();
			await shot(menu);
			await menu.getByRole('menuitem', { name: 'Duplicate', exact: true }).click();
			await close(menu);
			await ex(stat).toContainText('Duplicated the sample report.');
			await btn('Archive').focus();
			await btn('Archive').press('Enter');
			await ex(stat).toContainText('Archived the sample report.');
			await btn('Pin report').press('Enter');
			await ex(btn('Pin report')).toHaveAttribute('aria-pressed', 'true');
			await ex(stat).toContainText('Pinned: Yes');
			await trigger.click({ button: 'right' });
			await ex(menu.getByRole('menuitemcheckbox', { name: 'Pin report', exact: true })).toHaveAttribute('aria-checked', 'true');
			await page.keyboard.press('Escape');
			await close(menu);
			break;
		}
		case 'command': {
			const input = preview.getByRole('combobox', { name: 'Project commands', exact: true });
			await ex(input).toBeVisible();
			await input.focus();
			await shot(preview);
			await input.fill('create task');
			await ex(preview.getByRole('option', { name: 'Create task', exact: true })).toBeVisible();
			await input.press('Enter');
			await ex(stat).toContainText('Created a sample task.');
			await input.fill('no-matching-qa-123');
			await ex(preview.getByText('No matching commands.', { exact: true })).toBeVisible();
			await input.fill('');
			await ex(preview.getByRole('option', { name: 'Export report (unavailable)', exact: true })).toBeDisabled();
			break;
		}
		case 'popover': {
			const trigger = btn('Reminder frequency'),
				popup = page.getByRole('dialog', { name: 'Reminder frequency', exact: true });
			await trigger.click();
			await ex(popup).toBeVisible();
			await ex(radio('Weekly', popup)).toHaveAttribute('aria-checked', 'true');
			await shot(popup);
			await radio('Daily', popup).click();
			await btn('Cancel', popup).click();
			await close(popup);
			await ex(stat).toContainText('Saved frequency: Weekly');
			await active(trigger);
			await trigger.click();
			await ex(radio('Weekly', popup)).toHaveAttribute('aria-checked', 'true');
			await radio('Daily', popup).click();
			await btn('Apply', popup).click();
			await close(popup);
			await ex(stat).toContainText('Saved frequency: Daily');
			await active(trigger);
			break;
		}
		case 'tooltip': {
			const trigger = btn('Preview sample'),
				tooltip = page.getByRole('tooltip');
			await trigger.hover();
			await ex(tooltip).toHaveText('No file is uploaded.');
			await shot(tooltip);
			await page.keyboard.press('Escape');
			await ex(tooltip).toHaveCount(0);
			await page.mouse.move(1, 1);
			await trigger.focus();
			await ex(trigger).toBeFocused();
			await ex(tooltip).toHaveText('No file is uploaded.');
			await trigger.press('Enter');
			await ex(stat).toContainText('Sample preview opened locally.');
			break;
		}
		case 'portal-container': {
			const trigger = btn('Open sample popover'),
				popup = page.getByRole('dialog', { name: 'Portal sample', exact: true });
			await trigger.click();
			await ex(popup).toBeVisible();
			await ex(stat).toContainText('Panel is inside the bordered target.');
			await shot(popup);
			await trigger.click();
			await close(popup);
			await radio('Default target', preview).click();
			await trigger.click();
			await ex(popup).toBeVisible();
			await ex(stat).toContainText('Panel is outside the bordered target.');
			await page.keyboard.press('Escape');
			await close(popup);
			await ex(stat).toContainText('Panel closed.');
			break;
		}
	}
}
const routes = ['dialog', 'alert-dialog', 'sheet', 'drawer', 'dropdown-menu', 'context-menu', 'command', 'popover', 'tooltip', 'portal-container'];
const views = [
	['XS', 390, 844],
	['SM', 640, 900],
	['MD', 768, 900],
	['LG', 1024, 800],
	['XL', 1280, 800],
	['2XL', 1536, 900],
] as const;
for (const [name, width, height] of views)
	for (const colorScheme of ['light', 'dark'] as const) {
		test.describe(name + ' ' + colorScheme, () => {
			test.use({ viewport: { width, height }, colorScheme });
			for (const route of routes)
				test(route + ' actual overlay workflow', async ({ page }, testInfo) => {
					const errs: string[] = [];
					const failures: string[] = [];
					page.on('pageerror', err => errs.push(err.message));
					page.on('requestfailed', request => {
						if (request.url().startsWith(new URL(page.url()).origin) && !request.failure()?.errorText.includes('ABORTED')) failures.push(request.url());
					});
					expect((await page.goto('/0-styling/1-colouring/2-components/' + route + '/'))?.status()).toBe(200);
					if (route === 'dialog' || route === 'alert-dialog') {
						// Reproduce simultaneous legacy transform and modern individual translate rules in a mixed host.
						await page.addStyleTag({
							content: '[class~="-translate-x-1/2"][class~="-translate-y-1/2"] { transform: translate(-50%, -50%); translate: -50% -50%; }',
						});
					}
					const preview = page.locator('aside[data-docs-aside="example"]');
					await ex(preview).toBeVisible();
					await preview.scrollIntoViewIfNeeded();
					await ex.poll(() => preview.evaluate(el => Number(Boolean(el.closest('astro-island[ssr]'))) + el.querySelectorAll('astro-island[ssr]').length)).toBe(0);
					await page.evaluate(() => document.fonts.ready);
					await controls(page, preview, route, async popup => {
						await page.screenshot({ path: testInfo.outputPath('open.png'), animations: 'disabled' });
						if (route === 'dialog' || route === 'alert-dialog') {
							await expect
								.poll(async () => {
									const b = await popup.boundingBox();
									return b !== null && Math.abs(b.x + b.width / 2 - width / 2) <= 3 && Math.abs(b.y + b.height / 2 - height / 2) <= 3;
								})
								.toBe(true);
						}
						if (route !== 'command' && route !== 'tooltip') {
							await expect
								.poll(async () => {
									const b = await popup.boundingBox();
									return b !== null && b.x >= -3 && b.y >= -3 && b.x + b.width <= width + 3 && b.y + b.height <= height + 3;
								})
								.toBe(true);
						}
					});
					expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
					expect(errs).toEqual([]);
					expect(failures).toEqual([]);
				});
		});
	}
