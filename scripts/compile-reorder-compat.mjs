/**
 * scripts/compile-reorder-compat.mjs
 * Preserve the earlier reorder stylesheet subpath from the one shared stylesheet.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import { readFile, writeFile } from 'node:fs/promises';
import postcss from 'postcss';

const selectors = new Set(['.opacity-40', '.cursor-grab', '.active\\:cursor-grabbing:active', '.data-table-drop-before>td', '.data-table-drop-after>td']);
const root = postcss.parse(await readFile('dist/global.css', 'utf8'));
const compatibility = postcss.root();
root.walkRules(rule => {
	if (!selectors.has(rule.selector)) return;
	compatibility.append(rule.clone());
	selectors.delete(rule.selector);
});
if (selectors.size) throw new Error(`Missing reorder utilities in global stylesheet: ${Array.from(selectors).join(', ')}`);
await writeFile('dist/data-table-reorder.css', compatibility.toString());
