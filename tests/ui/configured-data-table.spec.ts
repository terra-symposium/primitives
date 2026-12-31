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

test('icon Add sits beside default search and focuses an inline row', async ({ page }) => {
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
	await expect(search).not.toHaveAttribute('data-variant', 'ghost');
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
