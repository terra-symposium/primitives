/**
 * tests/ui/docs-data-table.spec.ts
 * Exercises both authored native table references across six viewports and two themes.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolveDocsRenderer } from '../../scripts/docs-site-process.mjs';

// TYPES
import type { Page } from '@playwright/test';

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
RENDERER CONTRACT
//////////////////////////////////////////////////*/

const renderer = resolveDocsRenderer(fileURLToPath(new URL('../..', import.meta.url)));
const legacyPublishedDocs = renderer.published && (JSON.parse(readFileSync(join(renderer.root, 'package.json'), 'utf8')) as { version: string }).version === '0.6.10';

/**
 * Opens an authored view using the renderer version's actual native disclosure.
 *
 * @param page - Hydrated Docs reference page.
 * @param label - Accessible authored view title.
 *
 * @return Nothing once the expected native view is active.
 */
async function openAuthoredView(page: Page, label: string): Promise<void> {
	const trigger = legacyPublishedDocs ? page.locator('summary').filter({ hasText: label }) : page.getByRole('tab', { name: label, exact: true });
	await expect(trigger).toHaveCount(1);
	if (legacyPublishedDocs) {
		// Docs 0.6.10 renders this authored syntax as native details/summary.
		// Verify the documented older contract explicitly, not a permissive fallback.
		const details = trigger.locator('xpath=..');
		if ((await details.getAttribute('open')) !== null) {
			await trigger.click();
			await expect(details).not.toHaveAttribute('open', '');
		}
		await trigger.click();
		await expect(details).toHaveAttribute('open', '');
		return;
	}
	await trigger.click();
	await expect(trigger).toHaveAttribute('aria-selected', 'true');
}

/*//////////////////////////////////////////////////
TESTS
//////////////////////////////////////////////////*/

const VIEWPORTS = [
	{ width: 390, height: 844, name: 'XS' },
	{ width: 640, height: 900, name: 'SM' },
	{ width: 768, height: 900, name: 'MD' },
	{ width: 1024, height: 800, name: 'LG' },
	{ width: 1280, height: 800, name: 'XL' },
	{ width: 1536, height: 900, name: '2XL' },
] as const;
for (const { width, height, name } of VIEWPORTS)
	for (const colorScheme of ['light', 'dark'] as const) {
		test.describe(name + ' ' + colorScheme, () => {
			test.use({ viewport: { width, height }, colorScheme });
			test('directory: filter, select, paginate, group, detail and retry', async ({ page }, testInfo) => {
				const errs: string[] = [];
				page.on('pageerror', e => errs.push(e.message));
				await page.goto('/0-styling/1-colouring/2-components/data-table/');
				const dir = page.getByRole('button', { name: 'Group by stage' });
				await expect(dir).toBeVisible();
				await dir.scrollIntoViewIfNeeded();
				await expect.poll(() => dir.evaluate(el => Boolean(el.closest('astro-island[ssr]')))).toBe(false);

				await expect(page.getByRole('heading', { name: 'Explore a controlled directory' })).toBeVisible();
				await page.getByRole('button', { name: 'Search customers (0 applied)' }).click();
				const query = page.getByRole('searchbox', { name: 'Search customers' });
				await query.fill('impossible');
				await expect(page.getByText('No matching customers', { exact: true })).toBeVisible();
				await query.fill('');
				await page.keyboard.press('Escape');
				await expect(page.getByText('6 matching · 0 selected', { exact: true })).toBeVisible();
				await page.getByRole('checkbox', { name: 'Select Dahlia' }).click();
				await page.getByRole('button', { name: 'Next', exact: true }).click();
				await expect(page.getByText('6 matching · 1 selected', { exact: true })).toBeVisible();
				await page.getByRole('combobox', { name: 'Sort customers' }).click();
				await page.getByRole('option', { name: 'Value: high to low' }).click();
				await page
					.getByRole('row', { name: /Banksia/ })
					.getByRole('button', { name: 'Details' })
					.click();
				await expect(page.getByText('Confirm the delivery commitment.', { exact: true })).toBeVisible();
				await page.getByRole('button', { name: 'Group by stage' }).click();
				await expect(page.getByRole('heading', { name: 'New', exact: true })).toBeVisible();
				await page
					.getByRole('row', { name: /Acacia/ })
					.getByRole('button', { name: 'Details' })
					.click();
				await expect(page.getByText('First conversation scheduled.', { exact: true })).toBeVisible();
				await page.getByRole('button', { name: 'Table view' }).click();
				await page.getByRole('button', { name: 'Mark first row pending' }).click();
				await expect(page.getByRole('button', { name: 'Clear pending' })).toBeVisible();
				await page.getByRole('button', { name: 'Filter (0 applied)' }).click();
				await page.getByRole('radio', { name: 'Won', exact: true }).click();
				await expect(page.getByRole('button', { name: 'Filter (1 applied)' })).toBeVisible();
				await page.keyboard.press('Escape');
				await expect(page.getByText('2 matching · 1 selected', { exact: true })).toBeVisible();
				for (const label of ['Search and sort', 'Pagination', 'Grouped view']) {
					await openAuthoredView(page, label);
				}
				await page.getByRole('button', { name: 'Show load error' }).click();
				await expect(page.getByRole('alert').filter({ hasText: 'Could not load customers' })).toBeVisible();
				await page.getByRole('button', { name: 'Retry loading' }).click();
				await expect(page.getByRole('heading', { name: 'Loading customers' })).toBeVisible();
				await page.getByRole('button', { name: 'Complete loading' }).click();
				await expect(page.getByText('2 matching · 1 selected', { exact: true })).toBeVisible();

				expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
				expect(errs).toEqual([]);
				await testInfo.attach('actual-table', { body: await page.screenshot({ animations: 'disabled' }), contentType: 'image/png' });
			});
			test('editor: contained width, accessible reorder, retry, saving and pages', async ({ page }, testInfo) => {
				const errs: string[] = [];
				page.on('pageerror', e => errs.push(e.message));
				await page.goto('/0-styling/3-components/5-configured-data-table/');
				const editor = page.getByRole('button', { name: 'Move Prospect', exact: true });
				await expect(editor).toBeVisible();
				await editor.scrollIntoViewIfNeeded();
				await expect.poll(() => editor.evaluate(el => Boolean(el.closest('astro-island[ssr]')))).toBe(false);

				await expect(page.getByRole('heading', { name: 'Try the editor' })).toBeVisible();
				const geometry = await page
					.getByRole('table')
					.filter({ has: page.getByRole('columnheader', { name: 'Stage', exact: true }) })
					.evaluate(t => ({
						table: t.getBoundingClientRect().width,
						scroll: t.parentElement?.scrollWidth,
						client: t.parentElement?.clientWidth,
						stage: t.querySelectorAll('tbody tr:first-child td')[1]?.getBoundingClientRect().width,
					}));
				if (geometry.table < 800 || geometry.stage < 75 || geometry.scroll === undefined || geometry.client === undefined || geometry.scroll < geometry.client)
					throw Error('Invalid table geometry ' + JSON.stringify(geometry));
				await page.getByRole('button', { name: 'Move Prospect', exact: true }).click();
				await expect(page.getByRole('dialog', { name: 'Reorder Prospect' })).toBeVisible();

				await page.getByRole('dialog', { name: 'Reorder Prospect' }).getByRole('button', { name: 'Move down' }).click();
				await expect(page.getByRole('button', { name: /^Move / }).first()).toHaveAttribute('aria-label', 'Move Qualification');
				await page.getByRole('button', { name: 'Undo', exact: true }).click();
				await page.getByRole('textbox', { name: 'Stage', exact: true }).first().fill('Prospect revised');
				await page.getByRole('switch', { name: 'Reject next save' }).click();
				await page.getByRole('button', { name: 'Save', exact: true }).click();
				await expect(page.getByText('Example adapter rejected this save. Turn off Reject saves and retry.')).toBeVisible();
				await page.getByRole('switch', { name: 'Reject next save' }).click();
				await expect(page.getByRole('switch', { name: 'Reject next save' })).toHaveAttribute('aria-checked', 'false');
				await expect(page.getByRole('button', { name: 'Save', exact: true })).toBeEnabled();
				await page.getByRole('button', { name: 'Save', exact: true }).click();
				await expect(page.getByText(/Saved 5 rows; removed 0/)).toBeVisible();
				// Replacing the draft remounts the editor, but must not recycle a created row's key.
				const add = page.getByRole('button', { name: 'Add', exact: true });
				const firstCreated = page.getByRole('button', { name: 'More actions for new-1', exact: true });
				await add.click();
				await expect(firstCreated).toBeVisible();
				await page.getByRole('button', { name: 'Use twelve rows' }).click();
				await expect(firstCreated).toHaveCount(0);
				await add.click();
				await expect(page.getByRole('button', { name: 'More actions for new-2', exact: true })).toBeVisible();
				await page.getByRole('button', { name: 'Discard', exact: true }).click();
				await expect(page.getByRole('button', { name: /^More actions for new-/ })).toHaveCount(0);
				await expect(page.getByRole('button', { name: 'Move Prospect', exact: true })).toBeDisabled();
				await page.getByRole('button', { name: 'Next', exact: true }).click();
				await expect(page.getByRole('textbox', { name: 'Stage', exact: true })).toHaveCount(2);
				await page.getByRole('button', { name: 'Previous', exact: true }).click();
				for (const label of ['Local data', 'Server pages']) {
					await openAuthoredView(page, label);
				}
				expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
				expect(errs).toEqual([]);
				await testInfo.attach('actual-table', { body: await page.screenshot({ animations: 'disabled' }), contentType: 'image/png' });
			});
		});
	}
