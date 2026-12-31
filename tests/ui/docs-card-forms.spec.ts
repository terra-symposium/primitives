/**
 * tests/ui/docs-card-forms.spec.ts
 * Verifies the actual authored content, fields and form examples.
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

/**
 * Matches accessible role names exactly.
 *
 * @param s - Expected accessible name.
 *
 * @return Exact role-name options for the Playwright query.
 */
const exact = (s: string) => ({ name: s, exact: true });

const cases: Record<string, (demo: Locator, page: Page) => Promise<unknown>> = {
	card: async d => {
		await d.getByRole('button', exact('Mark reviewed')).click();
		await expect(d.getByText('Reviewed', { exact: true })).toBeVisible();
		await expect(d.getByRole('button', exact('Mark reviewed'))).toBeDisabled();
		await d.getByText('Handover details', { exact: true }).click();
		await expect(d.getByText(/Owner: Design team/)).toBeVisible();
	},
	avatar: async d => {
		await d.getByRole('button', exact('Hide sample image')).click();
		await expect(d.getByRole('button', exact('Show sample image'))).toBeVisible();
		await expect(d.getByText('A', { exact: true })).toBeVisible();
		await d.getByRole('button', exact('Show sample image')).click();
		await expect(d.getByRole('button', exact('Hide sample image'))).toBeVisible();
	},
	badge: async d => {
		await d.getByRole('button', exact('Mark complete')).click();
		await expect(d.getByText('Complete', { exact: true })).toBeVisible();
		await expect(d.getByText('Review needed', { exact: true })).toHaveCount(0);
		await d.getByRole('button', exact('Reopen task')).click();
		await expect(d.getByText('Review needed', { exact: true })).toBeVisible();
	},
	bubble: async d => {
		await d.getByRole('button', exact('Send sample reply')).click();
		await expect(d.getByText('Yes, I will review it today.', { exact: true })).toBeVisible();
		await expect(d.getByRole('button', exact('Send sample reply'))).toBeDisabled();
	},
	message: async d => {
		await d.getByRole('button', exact('Reply')).click();
		await expect(d.getByText('Thanks, I will be there.', { exact: true })).toBeVisible();
		await expect(d.getByRole('button', exact('Reply'))).toBeDisabled();
	},
	'code-block': async (d, p) => {
		const b = d.getByRole('button', { name: /copy/i }).first();
		await expect(b).toBeVisible();
		await b.click();
		await expect.poll(() => p.evaluate(() => navigator.clipboard.readText())).toContain("const greeting = 'Hello, Terra';");
	},
	field: async d => {
		await d.getByRole('button', exact('Check name')).click();
		await expect(d.getByText('Enter a project name with at least three characters.', { exact: true })).toBeVisible();
		const i = d.getByRole('textbox', exact('Project name'));
		await expect(i).toHaveAttribute('aria-invalid', 'true');
		await i.fill('Aster');
		await expect(d.getByText('Project name is valid.', { exact: true })).toBeVisible();
	},
	fieldset: async d => {
		await d.getByRole('radio', exact('Phone')).click();
		await expect(d.getByText(/Selected: Phone/)).toBeVisible();
		await d.getByRole('button', exact('Disable options')).click();
		await expect(d.getByRole('radio', exact('Phone'))).toBeDisabled();
		await d.getByRole('button', exact('Enable options')).click();
		await expect(d.getByRole('radio', exact('Phone'))).toBeEnabled();
	},
	form: async d => {
		await d.getByRole('button', exact('Save')).click();
		await expect(d.getByText('Enter a project name.', { exact: true })).toBeVisible();
		await d.getByRole('textbox', { name: /Project name/ }).fill('Aster');
		await d.getByRole('button', exact('Save')).click();
		await expect(d.getByText('Saved locally: Aster', { exact: true })).toBeVisible();
		await d.getByRole('button', exact('Reset')).click();
		await expect(d.getByRole('textbox', { name: /Project name/ })).toHaveValue('');
		await expect(d.getByText('Saved locally: Aster', { exact: true })).toHaveCount(0);
		// Measure the actual composited FormDescription contrast after the form interaction.
		const label = d.getByText('Use at least three characters.', { exact: true });
		await expect(label).toBeVisible();
		const result = await label.evaluate(e => {
			const can = document.createElement('canvas');
			can.width = can.height = 1;
			const ctx = can.getContext('2d')!;
			const color = (x: string) => {
				ctx.clearRect(0, 0, 1, 1);
				ctx.fillStyle = x;
				ctx.fillRect(0, 0, 1, 1);
				return Array.from(ctx.getImageData(0, 0, 1, 1).data);
			};
			const composite = (bottom: number[], top: number[]) => {
				const a = top[3] / 255;
				return [0, 1, 2].map(i => top[i] * a + bottom[i] * (1 - a)).concat(255);
			};
			const ancestors = [];
			let n: Element | null = e;
			while (n) {
				ancestors.push(n);
				n = n.parentElement;
			}
			let bg = [255, 255, 255, 255];
			for (const node of ancestors.reverse()) bg = composite(bg, color(getComputedStyle(node).backgroundColor));
			const fg = composite(bg, color(getComputedStyle(e).color));
			const luminance = (c: number[]) =>
				c
					.slice(0, 3)
					.map(x => x / 255)
					.map(x => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4))
					.reduce((s, x, i) => s + x * [0.2126, 0.7152, 0.0722][i], 0);
			return { fg, bg, ratio: (Math.max(luminance(bg), luminance(fg)) + 0.05) / (Math.min(luminance(bg), luminance(fg)) + 0.05), theme: document.documentElement.className };
		});
		if (result.ratio < 4.5) throw Error('FormDescription contrast ' + result.ratio + ' ' + JSON.stringify(result));
		return result;
	},
	'mapped-form-fields': async (d, p) => {
		await d.getByRole('textbox', { name: /Project name/ }).fill('Aster');
		await d.getByRole('combobox', { name: /Priority/ }).click();
		await p.getByRole('option', exact('Urgent')).click();
		await d.getByRole('button', exact('Inspect values')).click();
		await expect(d.getByText('Submitted: Aster · urgent', { exact: true })).toBeVisible();
	},
	'form-select': async (d, p) => {
		await d.getByRole('combobox', { name: /Team/ }).click();
		await expect(p.getByRole('option', exact('Archived'))).toBeDisabled();
		await p.getByRole('option', exact('Engineering')).click();
		await d.getByRole('button', exact('Inspect selection')).click();
		await expect(d.getByText('Submitted: engineering', { exact: true })).toBeVisible();
		await d.getByRole('combobox', { name: /Team/ }).click();
		await p.getByRole('option', exact('No team')).click();
		await d.getByRole('button', exact('Inspect selection')).click();
		await expect(d.getByText('Submitted: (empty string)', { exact: true })).toBeVisible();
	},
	'input-otp': async d => {
		const i = d.getByRole('textbox', exact('Sample verification code'));
		await i.fill('2a48');
		await expect(i).not.toHaveValue(/a/);
		await i.fill('2048');
		await expect(d.getByText('Sample code matched.', { exact: true })).toBeVisible();
		await d.getByRole('button', exact('Clear sample')).click();
		await expect(d.getByText('Enter four digits.', { exact: true })).toBeVisible();
	},
	'password-input': async d => {
		const i = d.getByLabel('Sample password', { exact: true });
		await i.fill('fake-sample-123');
		await expect(i).toHaveAttribute('type', 'password');
		await expect(d.getByText('Example length met.', { exact: true })).toBeVisible();
		await d.getByRole('button', { name: /show password/i }).click();
		await expect(i).toHaveAttribute('type', 'text');
		await d.getByRole('button', { name: /hide password/i }).click();
		await expect(i).toHaveAttribute('type', 'password');
		await d.getByRole('button', exact('Clear sample')).click();
		await expect(i).toHaveValue('');
	},
};
const widths = [
	['XS', 390, 844],
	['SM', 640, 900],
	['MD', 768, 900],
	['LG', 1024, 800],
	['XL', 1280, 800],
	['2XL', 1536, 900],
] as const;
for (const [name, width, height] of widths)
	for (const colorScheme of ['light', 'dark'] as const) {
		test.describe(name + ' ' + colorScheme, () => {
			test.use({ viewport: { width, height }, colorScheme, permissions: ['clipboard-read', 'clipboard-write'] });
			for (const [slug, run] of Object.entries(cases))
				test(slug + ' authored component interaction', async ({ page }, testInfo) => {
					const errs: string[] = [];
					page.on('pageerror', err => errs.push(err.message));
					expect((await page.goto('/0-styling/1-colouring/2-components/' + slug + '/'))?.status()).toBe(200);
					const demo = page.locator('[data-docs-aside="example"]').first();
					await expect(demo).toBeVisible();
					await demo.scrollIntoViewIfNeeded();
					await expect.poll(() => demo.evaluate(el => Number(Boolean(el.closest('astro-island[ssr]'))) + el.querySelectorAll('astro-island[ssr]').length)).toBe(0);
					await run(demo, page);
					expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
					expect(errs).toEqual([]);
					await demo.screenshot({ path: testInfo.outputPath('workbench.png'), animations: 'disabled' });
				});
		});
	}
