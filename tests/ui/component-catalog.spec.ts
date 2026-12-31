/**
 * tests/ui/component-catalog.spec.ts
 * Verifies the authored Styling catalog filters component and Docs block links independently.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import { expect, test } from '@playwright/test';

/*//////////////////////////////////////////////////
TESTS
//////////////////////////////////////////////////*/

test('the actual catalog filters native components and all grouped Docs block links', async ({ page }) => {
	await page.goto('/0-styling/1-colouring/2-components/');
	const components = page.getByRole('searchbox', { name: 'Search components' });
	const blocks = page.getByRole('searchbox', { name: 'Search Docs blocks' });
	await expect(components).toBeVisible();
	await expect(blocks).toBeVisible();
	await expect.poll(() => blocks.evaluate(el => el.closest('astro-island')?.hasAttribute('ssr') ?? false)).toBe(false);
	const catalog = blocks.locator('xpath=ancestor::astro-island[1]');
	const blockLinks = catalog.locator('a[href*="/0-styling/1-colouring/2-components/block/"]');
	await expect(blockLinks).toHaveCount(14);
	await expect(catalog.getByRole('link', { name: 'Lists and links', exact: true })).toHaveAttribute('href', '/0-styling/1-colouring/2-components/block/lists-and-links/');
	await components.fill('button');
	await expect(catalog.getByRole('link', { name: 'Button', exact: true })).toBeVisible();
	await expect(blockLinks).toHaveCount(14);
	await blocks.fill('typescript-docs');
	await expect(blockLinks).toHaveCount(1);
	await expect(catalog.getByRole('link', { name: 'TypeScript docs', exact: true })).toHaveAttribute('href', '/0-styling/1-colouring/2-components/block/typescript-docs/');
	await blocks.fill('nonexistent-block-987654');
	await expect(blockLinks).toHaveCount(0);
	await expect(catalog.getByRole('link', { name: 'Button', exact: true })).toBeVisible();
});
