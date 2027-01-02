/**
 * tests/ui/configured-data-table.spec.ts
 * Verifies the contract: drafts persist across pages and search, undo removal, and failed save.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import { expect, test } from '@playwright/test';

/*//////////////////////////////////////////////////
TESTS
//////////////////////////////////////////////////*/

test('drafts persist across pages and search, undo removal, and failed save', async ({ page }) => {
	await page.goto('/browser-test/configured-data-table/');
	const save = page.getByRole('button', { name: 'Save' });
	await expect(save).toBeDisabled();
	await page.getByRole('button', { name: 'Next' }).click();
	await page.getByRole('textbox', { name: 'Name' }).first().fill('Changed 11');
	await page.getByRole('searchbox', { name: 'Search Test records' }).fill('Record 1');
	await page.getByRole('searchbox', { name: 'Search Test records' }).fill('');
	await page.getByRole('button', { name: 'Next' }).click();
	await expect(page.getByRole('textbox', { name: 'Name' }).first()).toHaveValue('Changed 11');
	await page.getByRole('button', { name: 'Remove' }).first().click();
	await page.getByRole('button', { name: 'Undo' }).click();
	await expect(page.getByRole('textbox', { name: 'Name' }).first()).toHaveValue('Changed 11');
	const redo = page.getByRole('button', { name: 'Redo' });
	await expect(redo).toBeEnabled();
	await redo.click();
	await expect(page.getByRole('textbox', { name: 'Name' }).first()).toHaveValue('Record 12');
	await page.getByRole('button', { name: 'Undo' }).click();
	await expect(page.getByRole('textbox', { name: 'Name' }).first()).toHaveValue('Changed 11');
	await page.getByRole('button', { name: 'Toggle failure' }).click();
	await save.click();
	await expect(page.getByRole('alert')).toHaveText('Save failed');
	await expect(save).toBeEnabled();
	await page.getByRole('button', { name: 'Toggle failure' }).click();
	await save.click();
	await expect(page.getByTestId('saved')).toHaveText('12::Changed 11');
	await expect(save).toBeDisabled();
});

test('icon Add shares the optional search toolbar and focuses an inline row', async ({ page }) => {
	await page.goto('/browser-test/configured-data-table/');
	const add = page.getByRole('button', { name: 'Add' });
	const save = page.getByRole('button', { name: 'Save' });
	const search = page.getByRole('searchbox', { name: 'Search Test records' });
	const addBox = await add.boundingBox();
	const searchBox = await search.boundingBox();
	expect(addBox && searchBox && addBox.x < searchBox.x && Math.abs(addBox.y - searchBox.y) < 8).toBeTruthy();
	expect(
		await add.evaluate(element =>
			[...element.childNodes]
				.filter(n => n.nodeType === Node.TEXT_NODE)
				.map(n => n.textContent)
				.join('')
				.trim(),
		),
	).toBe('');
	expect(await add.locator('svg').count()).toBe(1);
	await expect(add).toHaveAttribute('data-variant', 'gray-tonal');
	await add.click();
	await expect(page.getByRole('textbox', { name: 'Name' }).first()).toBeFocused();
	await expect(save).toBeEnabled();
	await save.click();
	await expect(page.getByText('Correct the marked fields.')).toBeVisible();
	await expect(page.getByText('Name required')).toBeVisible();
});

test('conflict field errors keep the draft and allow retry', async ({ page }) => {
	await page.goto('/browser-test/configured-data-table/');
	await page.getByRole('button', { name: 'Next' }).click();
	const name = page.getByRole('textbox', { name: 'Name' }).first();
	await name.fill('Pending conflict edit');
	await page.getByRole('button', { name: 'Toggle conflict' }).click();
	const save = page.getByRole('button', { name: 'Save' });
	await save.click();
	await expect(page.getByText('This change conflicts with a newer update.')).toBeVisible();
	await expect(page.getByText('This record changed elsewhere.')).toBeVisible();
	await expect(name).toHaveValue('Pending conflict edit');
	await expect(save).toBeEnabled();
	await page.getByRole('button', { name: 'Toggle conflict' }).click();
	await save.click();
	await expect(page.getByTestId('saved')).toHaveText('12::Pending conflict edit');
});

test('row actions use overflow with staged delete outside it', async ({ page }) => {
	await page.goto('/browser-test/configured-data-table/');
	const buttons = page.getByRole('button', { name: 'Remove r1', exact: true }).locator('xpath=ancestor::tr').getByRole('cell').last().getByRole('button');
	await expect(buttons).toHaveCount(2);
	await expect(buttons.nth(0)).toHaveAttribute('aria-label', 'Remove r1');
	await expect(buttons.nth(0)).toHaveClass(/text-red-600/u);
	await expect(buttons.nth(1)).toHaveAttribute('aria-label', 'More actions for r1');
	await buttons.nth(1).click();
	await expect(page.getByRole('button', { name: 'Inspect' })).toBeVisible();
});

test('server pages retain edits and respect row permissions', async ({ page }) => {
	await page.goto('/browser-test/server-data-table/');
	await expect(page.getByText('Server 1')).toBeVisible();
	await expect(page.getByRole('textbox', { name: 'Name' })).toHaveCount(9);
	await expect(page.getByRole('button', { name: 'Remove s1', exact: true })).toHaveCount(0);
	await expect(page.getByRole('button', { name: 'Remove s2', exact: true })).toBeVisible();
	await page.getByRole('button', { name: 'Next' }).click();
	await page.getByRole('textbox', { name: 'Name' }).first().fill('Changed server row');
	await page.getByRole('button', { name: 'Previous' }).click();
	await page.getByRole('button', { name: 'Next' }).click();
	await expect(page.getByRole('textbox', { name: 'Name' }).first()).toHaveValue('Changed server row');
	await page.getByRole('button', { name: 'Save' }).click();
	await expect(page.getByTestId('server-saved')).toHaveText('Changed server row');
});

test('narrow layout keeps Add and Save usable by keyboard', async ({ page }) => {
	await page.setViewportSize({ width: 375, height: 700 });
	await page.goto('/browser-test/configured-data-table/');
	const add = page.getByRole('button', { name: 'Add' });
	const save = page.getByRole('button', { name: 'Save' });
	await expect(add).toBeInViewport();
	await expect(save).toBeInViewport();
	await add.focus();
	await page.keyboard.press('Enter');
	await expect(page.getByRole('textbox', { name: 'Name' }).first()).toBeFocused();
	await page.keyboard.type('Keyboard entry');
	await save.focus();
	await page.keyboard.press('Enter');
	await expect(page.getByTestId('saved')).toContainText('13:');
});

// @terra-test-id styling.components.configured-data-table.reorder.pointer
// @terra-test-id styling.components.configured-data-table.reorder.keyboard
// @terra-test-id styling.components.configured-data-table.reorder.persistence
for (const mode of ['reorder-table', 'reorder-table-bare']) {
	test(`native row ordering preserves focus, stages, undoes and saves (${mode})`, async ({ page }) => {
		await page.goto(`/browser-test/${mode}/`);
		const prefix = mode === 'reorder-table-bare' ? 'Move Record ' : 'Move r';
		const rowOrder = page.getByRole('button', { name: new RegExp(`^${prefix}[1-5]$`, 'u') });
		const moveFirst = page.getByRole('button', { name: `${prefix}1`, exact: true });
		const save = page.getByRole('button', { name: 'Save' });
		const search = page.getByRole('searchbox', { name: 'Search Test records' });
		await expect(rowOrder).toHaveCount(5);
		await expect(save).toBeDisabled();
		await expect(moveFirst).toHaveAttribute('aria-keyshortcuts', 'Alt+ArrowUp Alt+ArrowDown');
		await moveFirst.focus();
		await page.keyboard.press('Alt+ArrowDown');
		await expect(rowOrder.first()).toHaveAttribute('aria-label', `${prefix}2`);
		await expect(moveFirst).toBeFocused();
		await page.getByRole('button', { name: 'Undo' }).click();
		await expect(rowOrder.first()).toHaveAttribute('aria-label', `${prefix}1`);
		const tgtRow = page.getByRole('button', { name: `${prefix}2`, exact: true }).locator('xpath=ancestor::tr');
		const bounds = await tgtRow.boundingBox();
		expect(bounds).not.toBeNull();
		await moveFirst.dragTo(tgtRow, { targetPosition: { x: 5, y: bounds!.height - 5 } });
		await expect(rowOrder.first()).toHaveAttribute('aria-label', `${prefix}2`);
		await expect(page.getByRole('button', { name: 'Redo' })).toBeDisabled();
		await expect(page.getByTestId('saved-order')).toHaveText('none');
		await search.fill('Record 1');
		await expect(moveFirst).toBeDisabled();
		await expect(moveFirst).toHaveAttribute('draggable', 'false');
		await search.clear();
		await expect(rowOrder.first()).toHaveAttribute('aria-label', `${prefix}2`);
		await page.getByRole('button', { name: 'Toggle failure' }).click();
		await save.click();
		await expect(page.getByRole('alert')).toHaveText('Save failed');
		await expect(rowOrder.first()).toHaveAttribute('aria-label', `${prefix}2`);
		await page.getByRole('button', { name: 'Toggle failure' }).click();
		await save.click();
		await expect(page.getByTestId('saved-order')).toHaveText('r2,r1,r3,r4,r5');
		await expect(save).toBeDisabled();
		await moveFirst.focus();
		await page.keyboard.press('Alt+ArrowUp');
		await expect(rowOrder.first()).toHaveAttribute('aria-label', `${prefix}1`);
		await page.getByRole('button', { name: 'Discard' }).click();
		await expect(rowOrder.first()).toHaveAttribute('aria-label', `${prefix}2`);
		await expect(save).toBeDisabled();
	});
}

// @terra-test-id styling.components.configured-data-table.reorder.incomplete-list
test('reordering is disabled for paginated or server supplied subsets', async ({ page }) => {
	await page.goto('/browser-test/reorder-table-paged/');
	await expect(page.getByRole('button', { name: 'Move r1', exact: true })).toBeDisabled();
	await page.getByRole('button', { name: 'Next' }).click();
	await expect(page.getByRole('button', { name: 'Move r11', exact: true })).toBeDisabled();
	await page.goto('/browser-test/server-data-table/');
	await expect(page.getByRole('button', { name: 'Move s1', exact: true })).toBeDisabled();
});

// @terra-test-id styling.components.configured-data-table.reorder.touch-and-click
test.describe('single-pointer ordering without dragging', () => {
	test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

	test('native grip tap opens accessible directional controls and saves stable keys', async ({ page }) => {
		await page.goto('/browser-test/reorder-table-bare/');
		const grip = page.getByRole('button', { name: 'Move Record 1', exact: true });
		const moves = page.getByRole('button', { name: /^Move Record [1-5]$/u });
		await grip.tap();
		const choices = page.getByRole('dialog', { name: 'Reorder Record 1' });
		await expect(choices).toBeVisible();
		await expect(grip).toHaveAttribute('aria-expanded', 'true');
		await expect(choices.getByRole('button', { name: 'Move up' })).toBeDisabled();
		await choices.getByRole('button', { name: 'Move down' }).tap();
		await expect(choices).toBeHidden();
		await expect(moves.first()).toHaveAttribute('aria-label', 'Move Record 2');
		await grip.tap();
		await expect(choices.getByRole('button', { name: 'Move up' })).toBeEnabled();
		await choices.getByRole('button', { name: 'Move up' }).tap();
		await expect(moves.first()).toHaveAttribute('aria-label', 'Move Record 1');
		await page.getByRole('button', { name: 'Move Record 5', exact: true }).tap();
		const lastChoices = page.getByRole('dialog', { name: 'Reorder Record 5' });
		await expect(lastChoices.getByRole('button', { name: 'Move down' })).toBeDisabled();
		await lastChoices.getByRole('button', { name: 'Move up' }).tap();
		await page.getByRole('button', { name: 'Save' }).tap();
		await expect(page.getByTestId('saved-order')).toHaveText('r1,r2,r3,r5,r4');
	});
});

// @terra-test-id styling.components.configured-data-table.reorder.keyboard-menu
test('keyboard opens, dismisses and selects non-drag ordering controls', async ({ page }) => {
	await page.goto('/browser-test/reorder-table/');
	const grip = page.getByRole('button', { name: 'Move r1', exact: true });
	const choices = page.getByRole('dialog', { name: 'Reorder r1' });
	await grip.focus();
	await page.keyboard.press('Enter');
	await expect(choices).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(choices).toBeHidden();
	await expect(grip).toBeFocused();
	await page.keyboard.press('Space');
	await expect(choices.getByRole('button', { name: 'Move down' })).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(choices).toBeHidden();
	await expect(page.getByRole('button', { name: /^Move r[1-5]$/u }).first()).toHaveAttribute('aria-label', 'Move r2');
});

for (const width of [390, 640, 768, 1024, 1280, 1536]) {
	test(`standard toolbar applies optional controls, counts and keyboard focus at ${width}px`, async ({ page }) => {
		await page.setViewportSize({ width, height: 900 });
		await page.goto('/browser-test/data-table-toolbar/');
		const toolbar = page.getByRole('group', { name: 'Table controls', exact: true });
		await expect(toolbar).toHaveCount(1);
		await expect(page.getByText('Structural records', { exact: true })).toBeVisible();
		const sort = toolbar.getByRole('button', { name: 'Sort', exact: true });
		const filter = toolbar.getByRole('button', { name: 'Filter (0 applied)' });
		const search = toolbar.getByRole('searchbox', { name: 'Search Toolbar records' });
		const add = toolbar.getByRole('button', { name: 'Add' });
		const view = toolbar.getByRole('button', { name: 'View: Table' });
		for (const control of [add, search, sort, filter, view]) await expect(control).toBeInViewport();
		const controls = await Promise.all([add, search, sort, filter, view].map(control => control.boundingBox()));
		expect(controls.every(Boolean)).toBe(true);
		if (width < 768) expect(controls.filter((_, i) => i !== 1).every(control => control!.height >= 44 && control!.width >= 44)).toBe(true);
		expect(controls[1]!.width).toBeLessThanOrEqual(512);
		expect(controls[1]!.x).toBeGreaterThan(controls[0]!.x);
		expect(controls[4]!.x).toBeGreaterThan(controls[3]!.x);
		for (const control of [sort, filter, view, add]) await expect(control).toHaveAttribute('data-variant', 'gray-tonal');
		await expect(add).toHaveAttribute('data-size', 'icon-sm');
		await expect(add.locator('span:not(.sr-only)')).toHaveCount(0);
		for (let i = 1; i < controls.length; i++) {
			const prev = controls[i - 1]!,
				next = controls[i]!;
			expect(next.y > prev.y + 4 || next.x > prev.x).toBe(true);
		}
		expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
		await filter.focus();
		await page.keyboard.press('Enter');
		const filters = page.getByRole('dialog', { name: 'Filter table' });
		await expect(filters).toBeVisible();
		await filters.getByRole('radio', { name: 'Open', exact: true }).click();
		await filters.getByRole('radio', { name: 'Local', exact: true }).click();
		await expect(toolbar.getByRole('button', { name: 'Filter (2 applied)' })).toBeVisible();
		const table = page.getByRole('table').first();
		await expect(table.getByRole('textbox', { name: 'Name' })).toHaveCount(2);
		await page.keyboard.press('Escape');
		await expect(filters).toBeHidden();
		await expect(toolbar.getByRole('button', { name: 'Filter (2 applied)' })).toBeFocused();
		const query = page.getByRole('searchbox', { name: 'Search Toolbar records' });
		await query.fill('Delta');
		await expect(table.getByRole('textbox', { name: 'Name' })).toHaveCount(1);
		await expect(table.getByRole('textbox', { name: 'Name' })).toHaveValue('Delta');
		await query.fill('');
		await expect(query).toHaveValue('');
		await toolbar.getByRole('button', { name: 'Filter (2 applied)' }).click();
		await filters.getByRole('button', { name: 'Clear filters' }).click();
		await expect(filter).toBeVisible();
		await expect(table.getByRole('textbox', { name: 'Name' })).toHaveCount(4);
		await page.keyboard.press('Escape');
		await sort.click();
		await expect(page.getByRole('radio', { name: 'Original order' })).toBeChecked();
		await page.getByRole('radio', { name: 'Amount descending' }).click();
		await expect(sort).toHaveText('Sort');
		await expect(table.getByRole('textbox', { name: 'Name' }).first()).toHaveValue('Beta');
		await view.click();
		const viewOpts = page.getByRole('dialog', { name: 'View' });
		await viewOpts.getByRole('radio', { name: 'Kanban' }).click();
		await expect(page.getByTestId('toolbar-view')).toHaveText('kanban');
		await add.click();
		await expect(table.getByRole('textbox', { name: 'Name' }).last()).toBeFocused();
	});
}
