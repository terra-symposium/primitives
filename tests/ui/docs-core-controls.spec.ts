/**
 * tests/ui/docs-core-controls.spec.ts
 * Verifies interactive native component docs and the data summary composition.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import { expect, test } from '@playwright/test';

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

const workflows: Record<string, (page: Page) => Promise<void>> = {
	select: async p => {
		await p.getByRole('combobox', { name: 'Team', exact: true }).click();
		await expect(p.getByRole('option', { name: 'Archived team' })).toHaveAttribute('aria-disabled', 'true');
		await p.getByRole('option', { name: 'Engineering', exact: true }).click();
		await expect(p.getByText('Selected: engineering', { exact: true })).toBeVisible();
	},
	combobox: async p => {
		const t = p.getByRole('combobox', { name: 'Country', exact: true });
		await expect(t).toBeVisible();
		const box = await t.boundingBox();
		if (!box || box.width < 100) throw Error('Combobox trigger visually clipped ' + JSON.stringify(box));
		await t.click();
		const q = p.getByPlaceholder('Search countries...');
		await q.fill('New');
		await p.getByText('New Zealand', { exact: true }).click();
		await expect(p.getByText('Selected: nz', { exact: true })).toBeVisible();
		await p.getByRole('button', { name: 'Clear selection' }).click();
		await expect(t).toContainText('Choose a country');
		await expect(p.getByText('Selected: None', { exact: true })).toBeVisible();
		await t.click();
		await q.fill('no-such-country');
		await expect(p.getByText('No matching countries', { exact: true })).toBeVisible();
	},
	'radio-group': async p => {
		await p
			.getByRole('radiogroup', { name: 'Clock format cards' })
			.getByRole('radio', { name: /24-hour/ })
			.click();
		await expect(p.getByText('Clock preview: 21:30', { exact: true })).toBeVisible();
		await expect(p.getByRole('radiogroup', { name: 'Clock format', exact: true }).getByRole('radio', { name: '24-hour' })).toBeChecked();
	},
	'mapped-form': async p => {
		const t = p.getByRole('textbox', { name: /Name/ });
		const save = p.getByRole('button', { name: 'Save', exact: true });
		await t.fill('');
		await save.click();
		await expect(p.getByText(/Name is required|Enter a name/).first()).toBeVisible();
		await t.fill('Example');
		await save.click();
		await expect(save).toBeEnabled();
		await expect(t).toHaveValue('Example');
		await expect(p.getByText('Review this name before retrying.', { exact: true })).toBeVisible();
		await t.fill('Example revised');
		await save.click();
		await expect(p.getByText('Saved Example revised.', { exact: true })).toBeVisible();
	},
	button: async p => {
		const save = p.getByRole('button', { name: 'Save', exact: true });
		await expect(p.getByRole('button', { name: 'Unavailable' })).toBeDisabled();
		await save.evaluate(e => {
			(window as Window & { busySeen?: boolean }).busySeen = false;
			new MutationObserver(() => {
				if (e.getAttribute('aria-busy') === 'true' && (e as HTMLButtonElement).disabled) (window as Window & { busySeen?: boolean }).busySeen = true;
			}).observe(e, { attributes: true });
		});
		await save.click();
		await expect(p.getByText('Saved locally.', { exact: true })).toBeVisible();
		expect(await p.evaluate(() => (window as Window & { busySeen?: boolean }).busySeen)).toBe(true);
		await p.getByRole('button', { name: 'Cancel', exact: true }).click();
		await expect(p.getByText('Cancelled.', { exact: true })).toBeVisible();
	},
	alert: async p => {
		for (const text of ['Information', 'Saved', 'Review required', 'Unable to save']) await expect(p.getByText(text, { exact: true }).first()).toBeVisible();
	},
	empty: async p => {
		await p.getByRole('button', { name: 'Create sample' }).click();
		await expect(p.getByText('First item', { exact: true })).toBeVisible();
		await p.getByRole('button', { name: 'Remove sample' }).click();
		await expect(p.getByText('No items yet', { exact: true })).toBeVisible();
	},
	checkbox: async p => {
		const c = p.getByRole('checkbox', { name: 'Enable notifications' });
		await expect(c).toBeChecked();
		await c.click();
		await expect(c).not.toBeChecked();
	},
	switch: async p => {
		const c = p.getByRole('switch', { name: 'Enable notifications' });
		await expect(c).toBeChecked();
		await c.click();
		await expect(c).not.toBeChecked();
	},
	toaster: async p => {
		await p.getByRole('button', { name: 'Show error toast' }).click();
		await expect(p.getByText('Check your details and try again.', { exact: true })).toBeVisible();
		await p.getByRole('button', { name: 'Show error toast' }).click();
		await expect(p.getByText('Check your details and try again.', { exact: true })).toHaveCount(1);
		await p.getByRole('button', { name: 'Dismiss error' }).click();
		await expect(p.getByText('Check your details and try again.', { exact: true })).not.toBeVisible();
		// Observe both real transient Sonner states before clicking; a busy browser can otherwise miss a short-lived success toast.
		await p.evaluate(() => {
			const evidence = { saving: false, saved: false };
			(window as Window & { toastEvidence?: typeof evidence }).toastEvidence = evidence;
			const observer = new MutationObserver(() => {
				for (const toast of document.querySelectorAll('[data-sonner-toast]')) {
					if (!toast.getClientRects().length || getComputedStyle(toast).visibility === 'hidden') continue;
					const title = toast.querySelector('[data-title]')?.textContent?.trim();
					if (toast.getAttribute('data-type') === 'loading' && title === 'Saving…') evidence.saving = true;
					if (evidence.saving && toast.getAttribute('data-type') === 'success' && title === 'Saved') evidence.saved = true;
				}
				if (evidence.saved) observer.disconnect();
			});
			observer.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['data-type', 'data-visible', 'data-mounted'] });
		});
		await p.getByRole('button', { name: 'Async toast' }).click();
		await expect.poll(() => p.evaluate(() => (window as Window & { toastEvidence?: { saving: boolean; saved: boolean } }).toastEvidence)).toEqual({ saving: true, saved: true });
	},
	calendar: async p => {
		await p.getByRole('button', { name: 'Choose date range' }).click();
		await expect(p.getByText('Range: Start – End', { exact: true })).toBeVisible();
		await p.getByRole('button', { name: 'Choose single date' }).click();
		await expect(p.getByText('Selected: 05/01/2027', { exact: true })).toBeVisible();
	},
	pagination: async p => {
		const nav = p.getByRole('navigation', { name: 'Example pages' });
		await nav.getByText('2', { exact: true }).click();
		await expect(nav.getByText('2', { exact: true })).toHaveAttribute('aria-current', 'page');
	},
	'message-scroller': async p => {
		await p.getByRole('button', { name: 'Append message' }).click();
		await expect(p.getByText('5 messages', { exact: true })).toBeVisible();
	},
	progress: async p => {
		await p.getByRole('button', { name: 'Advance' }).click();
		await expect(p.getByText('60% complete', { exact: true })).toBeVisible();
		await p.getByRole('button', { name: 'Reset' }).click();
		await expect(p.getByText('0% complete', { exact: true })).toBeVisible();
	},
	skeleton: async p => {
		await p.getByRole('button', { name: 'Complete loading' }).click();
		await expect(p.getByText('Project ready', { exact: true })).toBeVisible();
		await p.getByRole('button', { name: 'Show loading' }).click();
		await expect(p.getByRole('status', { name: 'Loading project' })).toBeVisible();
	},
	'data-list': async p => {
		const section = p.getByRole('region', { name: 'Local task summary' });
		await section.getByRole('button', { name: 'Complete', exact: true }).first().click();
		await expect(section.getByText('Done', { exact: true })).toBeVisible();
		await section.getByRole('button', { name: 'Clear all' }).click();
		await expect(section.getByText('No tasks remaining', { exact: true })).toBeVisible();
		await section.getByRole('button', { name: 'Reset tasks' }).click();
		await expect(section.getByText('Review brief', { exact: true })).toBeVisible();
	},
};

const viewports = [
	['XS', 390, 844],
	['SM', 640, 900],
	['MD', 768, 900],
	['LG', 1024, 800],
	['XL', 1280, 800],
	['2XL', 1536, 900],
] as const;

for (const [name, width, height] of viewports)
	for (const colorScheme of ['light', 'dark'] as const) {
		test.describe(name + ' ' + colorScheme, () => {
			test.use({ viewport: { width, height }, colorScheme });
			for (const [slug, run] of Object.entries(workflows)) {
				test(slug + ' actual authored interaction', async ({ page }, testInfo) => {
					const errs: string[] = [];
					page.on('pageerror', e => errs.push(e.message));
					expect((await page.goto(slug === 'data-list' ? '/0-styling/3-components/4-data-list/' : '/0-styling/1-colouring/2-components/' + slug + '/'))?.status()).toBe(200);
					const workbench = slug === 'data-list' ? page.getByRole('region', { name: 'Local task summary' }) : page.locator('aside[data-docs-aside="example"]');
					await expect(workbench).toBeVisible();
					await workbench.scrollIntoViewIfNeeded();
					await expect.poll(() => workbench.evaluate(el => Number(Boolean(el.closest('astro-island[ssr]'))) + el.querySelectorAll('astro-island[ssr]').length)).toBe(0);
					await run(page);
					expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
					expect(errs).toEqual([]);
					await page.screenshot({ path: testInfo.outputPath('native-docs.png') });
				});
			}
		});
	}
