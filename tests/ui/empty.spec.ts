/**
 * tests/ui/empty.spec.ts
 * Verifies the contract: file selection uploads the chosen file and clears the input for repeat selection.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import { expect, test } from '@playwright/test';

/*//////////////////////////////////////////////////
TESTS
//////////////////////////////////////////////////*/

// @terra-test-id styling.components.ui.empty.file-change
test('file selection uploads the chosen file and clears the input for repeat selection', async ({ page }) => {
	await page.goto('/browser-test/empty/');
	const input = page.getByLabel('Select files');
	await expect(page.getByText('Drop or select files')).toBeVisible();
	await input.setInputFiles({ name: 'first.png', mimeType: 'image/png', buffer: Buffer.from('first') });
	await expect(page.getByTestId('uploads')).toHaveText('first.png');
	await expect(input).toHaveValue('');
	await input.setInputFiles({ name: 'first.png', mimeType: 'image/png', buffer: Buffer.from('first') });
	await expect(page.getByTestId('uploads')).toHaveText('first.png,first.png');
});

// @terra-test-id styling.components.ui.empty.drag-over
// @terra-test-id styling.components.ui.empty.drag-leave
// @terra-test-id styling.components.ui.empty.drop
test('drop target tracks drag boundaries, uploads the first file, and ignores drops while disabled', async ({ page }) => {
	await page.goto('/browser-test/empty/');
	const tgt = page.getByLabel('Select files').locator('..');
	const dispatchDrag = (type: string, names: string[] = [], relatedToChild = false) =>
		tgt.evaluate(
			(label, detail) => {
				const transfer = new DataTransfer();
				for (const name of detail.names) transfer.items.add(new File(['payload'], name, { type: 'image/png' }));
				label.dispatchEvent(
					new DragEvent(detail.type, {
						bubbles: true,
						cancelable: true,
						dataTransfer: transfer,
						relatedTarget: detail.relatedToChild ? label.querySelector('[data-testid="drop-child"]') : document.body,
					}),
				);
			},
			{ type, names, relatedToChild },
		);

	await dispatchDrag('dragover');
	await expect(tgt).toHaveClass(/border-primary-9/u);
	await expect(tgt).toHaveClass(/bg-primary-3/u);
	await dispatchDrag('dragleave', [], true);
	await expect(tgt).toHaveClass(/border-primary-9/u);
	await dispatchDrag('dragleave');
	await expect(tgt).not.toHaveClass(/border-primary-9/u);
	await dispatchDrag('dragover');
	await dispatchDrag('drop', ['first.txt', 'second.txt']);
	await expect(page.getByTestId('uploads')).toHaveText('first.txt');
	await expect(tgt).not.toHaveClass(/border-primary-9/u);

	await page.getByRole('button', { name: 'Toggle upload disabled' }).click();
	await dispatchDrag('dragover');
	await expect(tgt).not.toHaveClass(/border-primary-9/u);
	await dispatchDrag('drop', ['blocked.txt']);
	await expect(page.getByTestId('uploads')).toHaveText('first.txt');
});
