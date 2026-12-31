/**
 * tests/ui/docs-layout-controls.spec.ts
 * Exercises the actual authored controls and layout examples at all six viewports and both themes.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import { expect, test } from '@playwright/test';

// TYPES
import type { Page, Locator, TestInfo } from '@playwright/test';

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

/*//////////////////////////////////////////////////
CONFIG
//////////////////////////////////////////////////*/

const ROUTES = [
	'button-group',
	'input',
	'label',
	'hint',
	'separator',
	'spinner',
	'textarea',
	'toggle',
	'carousel',
	'tabs',
	'table',
	'scroll-area',
	'resizable',
	'sidebar',
	'marquee',
	'docs-toolbar-frame',
	'accordion',
	'collapsible',
	'slider',
	'toggle-group',
] as const;
const VIEWPORTS = [
	{ width: 390, height: 844, name: 'XS' },
	{ width: 640, height: 900, name: 'SM' },
	{ width: 768, height: 900, name: 'MD' },
	{ width: 1024, height: 800, name: 'LG' },
	{ width: 1280, height: 800, name: 'XL' },
	{ width: 1536, height: 900, name: '2XL' },
] as const;

/*//////////////////////////////////////////////////
FUNCTIONS
//////////////////////////////////////////////////*/

/**
 * Performs the reader-facing workflow in the rendered native example.
 *
 * @param page - Browser page containing the actual Docs leaf.
 * @param p - Authored example workbench.
 * @param route - Component documentation slug.
 * @param width - Actual viewport width used by the sidebar breakpoint.
 * @param testInfo - Native reporter evidence attachment context.
 */
async function interact(page: Page, p: Locator, route: (typeof ROUTES)[number], width: number, testInfo: TestInfo): Promise<void> {
	const button = (name: string) => p.getByRole('button', { name, exact: true }),
		status = p.getByRole('status');
	const click = async (name: string) => button(name).click(),
		stat = async (val: string) => expect(status).toContainText(val);
	switch (route) {
		case 'button-group':
			await expect(button('Previous')).toBeDisabled();
			await click('Next');
			await stat('Page 2 of 3');
			await click('Next');
			await expect(button('Next')).toBeDisabled();
			await click('Vertical layout');
			await expect(button('Vertical layout')).toHaveAttribute('aria-pressed', 'true');
			await click('Previous');
			await stat('Page 2 of 3');
			break;
		case 'input': {
			const i = p.getByRole('textbox', { name: 'Email address' });
			await i.fill('invalid');
			await click('Save locally');
			await stat('No address saved.');
			expect(await i.evaluate(x => (x as HTMLInputElement).validity.valid)).toBe(false);
			await i.fill('test@example.com');
			await click('Save locally');
			await stat('Saved: test@example.com');
			await click('Reset');
			await expect(i).toHaveValue('');
			await stat('No address saved.');
			break;
		}
		case 'label':
			await p.getByText('Project name', { exact: true }).click();
			await expect(p.getByRole('textbox', { name: 'Project name' })).toBeFocused();
			await stat('Name input: Focused');
			await p.getByText('Enable reminders', { exact: true }).click();
			await expect(p.getByRole('checkbox', { name: 'Enable reminders' })).toBeChecked();
			await stat('Reminders: On');
			break;
		case 'hint':
			await expect(button('Export sample')).toBeDisabled();
			await click('Select sample');
			await expect(button('Export sample')).toBeEnabled();
			await click('Export sample');
			await stat('Local sample exported.');
			break;
		case 'separator':
			await click('Expose separation');
			await expect(p.getByRole('separator')).toBeVisible();
			await click('Vertical divider');
			await expect(p.getByRole('separator')).toHaveAttribute('aria-orientation', 'vertical');
			await click('Preferences');
			await stat('Preferences selected.');
			break;
		case 'spinner':
			await click('Load sample');
			await expect(button('Load sample')).toBeDisabled();
			await expect(p.locator('[aria-busy="true"]')).toBeVisible();
			await stat('Sample loaded.');
			await expect(button('Load sample')).toBeEnabled();
			break;
		case 'textarea': {
			const i = p.getByRole('textbox', { name: 'Project note' });
			await expect(button('Save note')).toBeDisabled();
			await i.fill('First line\nSecond line');
			await expect(p.getByText('22 of 120 characters', { exact: true })).toBeVisible();
			await click('Save note');
			await stat('Saved note: First line');
			await click('Reset');
			await expect(i).toHaveValue('');
			await stat('No note saved.');
			break;
		}
		case 'toggle':
			await click('Bold');
			await click('Italic');
			await expect(button('Bold')).toHaveAttribute('aria-pressed', 'true');
			await expect(button('Italic')).toHaveAttribute('aria-pressed', 'true');
			await expect(button('Underline (unavailable)')).toBeDisabled();
			await stat('Bold: On. Italic: On.');
			break;
		case 'carousel': {
			const prev = p.getByRole('button', { name: /previous/i }),
				next = p.getByRole('button', { name: /next/i });
			await expect(prev).toBeDisabled();
			await next.click();
			await expect(prev).toBeEnabled();
			await next.click();
			await expect(next).toBeDisabled();
			await prev.click();
			await expect(next).toBeEnabled();
			break;
		}
		case 'tabs':
			await p.getByRole('tab', { name: 'Activity' }).click();
			await expect(p.getByRole('tabpanel', { name: 'Activity' })).toContainText('The team updated');
			await p.getByRole('tab', { name: 'Overview' }).click();
			await expect(p.getByRole('tabpanel', { name: 'Overview' })).toContainText('Review the project');
			break;
		case 'table':
			await expect(p.getByRole('table')).toContainText('Three fictional service requests');
			await expect(p.getByRole('row')).toHaveCount(4);
			await expect(p.getByRole('columnheader')).toHaveCount(3);
			break;
		case 'scroll-area': {
			const last = button('Request 12');
			await last.scrollIntoViewIfNeeded();
			await expect(last).toBeInViewport();
			await expect.poll(() => p.locator('[data-radix-scroll-area-viewport]').evaluate(e => e.scrollTop)).toBeGreaterThan(0);
			break;
		}
		case 'resizable':
			await expect(p.getByText('Left', { exact: true })).toBeVisible();
			await expect(p.getByText('Right', { exact: true })).toBeVisible();
			break;
		case 'sidebar': {
			const trigger = button('Toggle sidebar'),
				state = p.getByText(/^Sidebar (open|closed)$/),
				mobile = width < 768;
			if (mobile) {
				const dialog = page.getByRole('dialog', { name: 'Sidebar', exact: true });
				const overlay = page.locator('div[data-state=open][class*="bg-black/80"][class*="inset-0"]');
				await expect(state).toHaveText('Sidebar closed');
				await trigger.click();
				await expect(dialog).toBeVisible();
				await expect(dialog).toBeFocused();
				await expect(dialog.getByText('Navigation', { exact: true })).toBeVisible();
				await expect(dialog).toHaveCSS('animation-duration', '0.15s');
				await expect(dialog).toHaveCSS('transition-duration', '0.15s');
				/**
				 * Checks focus remains inside the actual modal navigation while it is open.
				 *
				 * @param panel - The rendered sidebar dialog.
				 *
				 * @return Whether the panel contains browser focus.
				 */
				function hasSidebarFocus(panel: Element): boolean {
					return panel.contains(document.activeElement);
				}
				expect(await dialog.evaluate(hasSidebarFocus)).toBe(true);
				await testInfo.attach('sidebar open', { body: await page.screenshot(), contentType: 'image/png' });
				await page.keyboard.press('Escape');
				await expect(dialog).not.toBeVisible();
				await expect(state).toHaveText('Sidebar closed');
				await expect(trigger).toBeFocused();
				await page.emulateMedia({ reducedMotion: 'reduce' });
				await page.keyboard.press('Enter');
				await expect(dialog).toBeVisible();
				await expect(dialog).toBeFocused();
				await expect(dialog).toHaveCSS('animation-name', 'none');
				await expect(dialog).toHaveCSS('transition-property', 'none');
				await expect(overlay).toHaveCount(1);
				await expect(overlay).toHaveCSS('animation-name', 'none');
				await expect(overlay).toHaveCSS('transition-property', 'none');
				expect(await dialog.evaluate(hasSidebarFocus)).toBe(true);
				await page.keyboard.press('Escape');
				await expect(dialog).not.toBeVisible();
				await expect(state).toHaveText('Sidebar closed');
				await expect(trigger).toBeFocused();
				await page.emulateMedia({ reducedMotion: 'no-preference' });
			} else {
				const nav = p.getByText('Navigation', { exact: true }),
					panel = nav.locator('xpath=ancestor::*[@data-sidebar="sidebar"]');
				await expect(state).toHaveText('Sidebar open');
				await trigger.scrollIntoViewIfNeeded();
				await testInfo.attach('sidebar open', { body: await page.screenshot(), contentType: 'image/png' });
				await trigger.click();
				await expect(state).toHaveText('Sidebar closed');
				await expect
					.poll(() =>
						panel.evaluate(e => {
							let x: Element | null = e;
							while (x && getComputedStyle(x).overflow !== 'hidden') x = x.parentElement;
							return !!x && e.getBoundingClientRect().right <= x.getBoundingClientRect().left + 2;
						}),
					)
					.toBe(true);
				await trigger.click();
				await expect(state).toHaveText('Sidebar open');
				await expect
					.poll(() =>
						panel.evaluate(e => {
							let x: Element | null = e;
							while (x && getComputedStyle(x).overflow !== 'hidden') x = x.parentElement;
							return !!x && e.getBoundingClientRect().left >= x.getBoundingClientRect().left - 2;
						}),
					)
					.toBe(true);
			}
			break;
		}
		case 'marquee': {
			const el = p.locator('[data-marquee-track]').first();
			const row = p.getByRole('button', { name: 'Hold to pause marquee row 1', exact: true });
			await expect(el).toBeVisible();
			await row.hover();
			await expect(el).toHaveCSS('animation-play-state', 'paused');
			await page.mouse.move(1, 1);
			await row.focus();
			await page.keyboard.down('Space');
			await expect(row).toHaveAttribute('aria-pressed', 'true');
			await expect(el).toHaveCSS('animation-play-state', 'paused');
			await page.keyboard.up('Space');
			await expect(row).toHaveAttribute('aria-pressed', 'false');
			await expect(el).toHaveCSS('animation-play-state', 'running');
			await page.emulateMedia({ reducedMotion: 'reduce' });
			await expect(el).toHaveCSS('animation-play-state', 'paused');
			break;
		}
		case 'docs-toolbar-frame':
			await click('Undo');
			await stat('Revision 0');
			await expect(button('Undo')).toBeDisabled();
			await click('Redo');
			await stat('Revision 1');
			break;
		case 'accordion':
			await click('Recent activity');
			await expect(button('Recent activity')).toHaveAttribute('aria-expanded', 'true');
			await expect(button('Project overview')).toHaveAttribute('aria-expanded', 'false');
			await click('Recent activity');
			await expect(button('Recent activity')).toHaveAttribute('aria-expanded', 'false');
			break;
		case 'collapsible':
			await click('Show details');
			await expect(p.getByText('Additional information', { exact: true })).toBeVisible();
			await click('Show details');
			await expect(p.getByText('Additional information', { exact: true })).not.toBeVisible();
			break;
		case 'slider': {
			const s = p.getByRole('slider');
			await s.focus();
			await s.press('ArrowRight');
			await stat('Volume 60%');
			await s.press('Home');
			await stat('Volume 0%');
			break;
		}
		case 'toggle-group':
			await p.getByRole('radio', { name: 'Left', exact: true }).click();
			await click('Bold');
			await click('Italic');
			await expect(button('Bold')).toHaveAttribute('aria-pressed', 'true');
			await expect(button('Italic')).toHaveAttribute('aria-pressed', 'true');
			await expect(p.getByText('Example paragraph', { exact: true })).toHaveCSS('text-align', 'left');
			break;
	}
}

/*//////////////////////////////////////////////////
TESTS
//////////////////////////////////////////////////*/

for (const { width, height, name } of VIEWPORTS)
	for (const colorScheme of ['light', 'dark'] as const) {
		test.describe(name + ' ' + colorScheme, () => {
			test.use({ viewport: { width, height }, colorScheme });
			for (const route of ROUTES)
				test(route + ': authored example uses the operational native component', async ({ page }, testInfo) => {
					const errs: string[] = [];
					page.on('pageerror', err => errs.push(err.message));
					expect((await page.goto('/0-styling/1-colouring/2-components/' + route + '/'))?.status()).toBe(200);
					const preview = page.locator('aside[data-docs-aside="example"]');
					await expect(preview).toBeVisible();
					await preview.scrollIntoViewIfNeeded();
					await expect.poll(() => preview.evaluate(el => Number(Boolean(el.closest('astro-island[ssr]'))) + el.querySelectorAll('astro-island[ssr]').length)).toBe(0);
					await page.evaluate(() => document.fonts.ready);
					await interact(page, preview, route, width, testInfo);
					expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
					expect(errs).toEqual([]);
					await preview.scrollIntoViewIfNeeded();
					await testInfo.attach('actual example', { body: await page.screenshot(), contentType: 'image/png' });
				});
		});
	}
