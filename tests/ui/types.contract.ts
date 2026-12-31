/**
 * tests/ui/types.contract.ts
 * Verifies compile-time public component props, variants, and exported type contracts.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// TYPES
import type { ButtonVariant, CardProps, FormControlVariant, InputProps, UiComboboxOption, UiSize } from '../../src/components/ui/types.js';
import type { ButtonVariant as LibButtonVariant, FormControlVariant as LibFormControlVariant, UiSize as LibUiSize } from '../../src/lib/types.js';

/*//////////////////////////////////////////////////
TESTS
//////////////////////////////////////////////////*/

// These expressions are compile-time tests. Hygiene includes them in its strict TypeScript project.
void [
	'dashboard-nav' satisfies ButtonVariant,
	'ghost-destructive' satisfies ButtonVariant,
	{ children: 'Details', collapsible: true } satisfies CardProps,
	{ href: '/details', target: '_blank' } satisfies CardProps,
	{ prefix: '$', setValueAs: val => Number(val) } satisfies InputProps,
	{ value: 'one', label: 'One', score: 1 } satisfies UiComboboxOption,
];

// @ts-expect-error href selects the anchor contract and cannot be omitted.
void ({ target: '_blank' } satisfies CardProps);
// @ts-expect-error the native size attribute is replaced by the UI size contract.
void ({ size: 'large' } satisfies InputProps);
void ({
	value: 'one',
	label: 'One',
	// @ts-expect-error option metadata is limited to scalar or renderable values.
	score: { nested: true },
} satisfies UiComboboxOption);

// Preserve mutual assignability of legacy and canonical variant and sizing imports.
void ({} as { button: ButtonVariant; field: FormControlVariant; size: UiSize } satisfies { button: LibButtonVariant; field: LibFormControlVariant; size: LibUiSize });
void ({} as { button: LibButtonVariant; field: LibFormControlVariant; size: LibUiSize } satisfies { button: ButtonVariant; field: FormControlVariant; size: UiSize });
