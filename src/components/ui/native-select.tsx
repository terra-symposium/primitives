/**
 * src/components/ui/native-select.tsx
 * Native single-choice picker with shared appearance.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import { cn } from '../../lib/cn.js';

// COMPONENTS
import * as React from 'react';

// DATA
import { FORM_CONTROL_VARIANTS } from './variants.js';

// TYPES
import type { FormControlVariant, Size } from './types.js';

/**
 * Native single-selection properties and shared form appearance.
 */
export type NativeSelectProps = Omit<React.ComponentPropsWithoutRef<'select'>, 'multiple' | 'size'> & {
	controlSize?: Size;
	variant?: FormControlVariant;
};

// @terra-test-source styling.components.ui.native-select.render
/**
 * Renders a native single-choice picker and forwards its actual DOM ref.
 *
 * @param attrs Native select attributes and shared appearance options.
 * @param ref Reference to the actual HTMLSelectElement.
 *
 * @return The native picker.
 */
function renderNativeSelect(attrs: NativeSelectProps, ref: React.ForwardedRef<HTMLSelectElement>): React.JSX.Element {
	const { className, controlSize = 'md', variant = 'primary', children, ...props } = attrs;
	return (
		<select ref={ref} data-slot='native-select' className={cn(FORM_CONTROL_VARIANTS({ variant, size: controlSize }), 'block appearance-auto', className)} {...props}>
			{children}
		</select>
	);
}
const NativeSelect = React.forwardRef(renderNativeSelect);
NativeSelect.displayName = 'NativeSelect';

/**
 * Select one value with native browser and form semantics.
 *
 * @docsId native-select
 * @docsUseWhen Preserve the native picker, label associations and form submission.
 * @docsDont Use FormSelect for rich composed options or React Hook Form integration.
 */
export { NativeSelect };
