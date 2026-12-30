/**
 * src/lib/types.ts
 * Shared TypeScript contracts for Styling.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// TYPES
import type * as PopoverPrimitive from '@radix-ui/react-popover';
import type * as ScrollAreaPrimitive from '@radix-ui/react-scroll-area';
import type * as TooltipPrimitive from '@radix-ui/react-tooltip';
import type { OTPInput } from 'input-otp';
import type * as React from 'react';
import type { ComponentProps, ElementType, ReactNode } from 'react';
import type { Button } from '../components/ui/button.js';

/*//////////////////////////////////////////////////
ACTIONS
//////////////////////////////////////////////////*/

// CONTROL ACTIONS
/**
 * Action styles, including color treatments and named navigation or specialized-control variants.
 */
export type ButtonVariant =
	| UiColor
	| `${UiColor}-${Exclude<UiType, 'default'>}`
	| 'default'
	| 'secondary'
	| 'destructive'
	| 'outline'
	| 'ghost'
	| 'tonal'
	| 'underline'
	| 'ghost-destructive'
	| 'dashboard-nav'
	| 'plain'
	| 'authority'
	| 'connection'
	| 'drawer';

/*//////////////////////////////////////////////////
CODE
//////////////////////////////////////////////////*/

// CODE BLOCKS
/**
 * Props for selectable code content.
 */
export type CodeBlockContentProps = React.ComponentPropsWithoutRef<'pre'> & {
	lineNumbers?: boolean;
	startLine?: number;
	wrap?: boolean;
};
/**
 * Props for the copy button and its source value.
 */
export type CodeBlockCopyButtonProps = Omit<React.ComponentPropsWithoutRef<typeof Button>, 'children' | 'onClick'> & { value: string };
/**
 * Props for a highlighted or diff code line.
 */
export type CodeBlockLineProps = React.ComponentPropsWithoutRef<'span'> & { variant?: 'default' | 'highlighted' | 'added' | 'removed' };
/**
 * Props for the outer code block container.
 */
export type CodeBlockProps = React.ComponentPropsWithoutRef<'div'> & {
	variant?: 'default' | 'primary' | 'secondary' | 'gray' | 'destructive' | 'success' | 'caution' | `${UiColor}-${Exclude<UiType, 'default'>}`;
	size?: 'default' | 'sm';
} & {
	editor?: boolean;
	fullHeight?: boolean;
};
/**
 * Props shared by code-block header, actions, and footer containers.
 */
export type CodeBlockSectionProps = React.ComponentPropsWithoutRef<'div'>;
/**
 * Attributes accepted by the code block header container.
 */
export type CodeBlockHeaderProps = CodeBlockSectionProps;
/**
 * Attributes accepted by the code block action container.
 */
export type CodeBlockActionsProps = CodeBlockSectionProps;
/**
 * Attributes accepted by the code block footer container.
 */
export type CodeBlockFooterProps = CodeBlockSectionProps;
/**
 * Props for the code block title.
 */
export type CodeBlockTitleProps = React.ComponentPropsWithoutRef<'span'>;

/*//////////////////////////////////////////////////
DATA
//////////////////////////////////////////////////*/

// DATA COMPONENTS
/**
 * One label and value in a shared semantic metric grid.
 */
export type MetricGridItem = {
	label: string;
	value: ReactNode;
	itemClassName?: string;
	labelClassName?: string;
	valueClassName?: string;
};

/*//////////////////////////////////////////////////
FORM CONTROLS
//////////////////////////////////////////////////*/

// FIELD SUPPORT
/**
 * Supported field group layouts, including container-responsive orientation.
 */
export type FieldOrientation = 'vertical' | 'horizontal' | 'responsive';

// INPUTS
/**
 * OTP input props with an optional class hook for its container.
 */
export type InputOTPProps = React.ComponentPropsWithoutRef<typeof OTPInput> & { containerClassName?: string };

// SELECTORS
/**
 * Bare colors and color variants supported by form controls.
 */
export type FormControlVariant = UiColor | `${UiColor}-${Extract<UiType, 'outline' | 'ghost' | 'tonal'>}`;
/**
 * Selectable value and disabled state shared by form option types.
 */
type FormOptBase = { value: string; disabled?: boolean };

/*//////////////////////////////////////////////////
FORM MODELS
//////////////////////////////////////////////////*/

// FIELD GROUPS
/**
 * Named layouts available to shared data-driven form fields.
 */
export type FormLayout = 'stacked' | 'compact' | 'spacious' | 'two-column' | 'two-column-sm' | 'two-column-compact-sm' | 'three-column' | 'four-column' | 'four-column-sm' | 'inline' | 'contents';
/**
 * Describes one titled section in a mapped form.
 */
export type MappedFormFieldGroup = {
	title?: ReactNode;
	fields: readonly MappedFormField[];
	grid?: string;
	layout?: FormLayout;
	className?: string;
	titleClassName?: string;
	groupClassName?: string;
};
/**
 * Per-field control and label placement used by mapped checkbox fields.
 */
export type MappedFormFieldOrientation = 'vertical' | 'horizontal';
/**
 * Groups several field sections under one MappedFormFields data prop.
 */
export type MappedFormFieldsData = {
	groups: readonly MappedFormFieldGroup[];
};

// FIELD VARIANTS
/**
 * Checkbox field whose orientation controls whether its control precedes the label.
 */
export type MappedCheckboxFormField = MappedFormFieldBase &
	MappedFormFieldControlProps & {
		type: 'checkbox';
		checked?: boolean;
		defaultChecked?: boolean;
		orientation?: MappedFormFieldOrientation;
		onCheckedChange?: (checked: boolean) => void;
	};
/**
 * Models a supplied control or input, select, textarea, checkbox, radio, or display field.
 */
export type MappedFormField =
	| (MappedFormFieldBase & Pick<MappedFormFieldControlProps, 'name'> & { control: ReactNode; type?: MappedFormFieldInputType; autoComplete?: string } & MappedFormFieldPlaceholderProps)
	| (MappedFormFieldBase &
			MappedFormFieldControlProps &
			MappedFormFieldValProps<string> &
			MappedFormFieldTextProps & {
				type: 'input';
				inputType?: MappedFormFieldInputType;
				accept?: string;
				autoComplete?: string;
				autoFocus?: boolean;
				variant?: FormControlVariant | 'ghost';
				size?: UiSize;
				prefix?: ReactNode;
				onClear?: () => void;
				suffix?: ReactNode;
				suffixInteractive?: boolean;
				onInputChange?: ComponentProps<'input'>['onChange'];
			} & MappedFormFieldBoundsProps<string>)
	| (MappedFormFieldBase &
			MappedFormFieldControlProps &
			MappedFormFieldValProps<string> &
			MappedFormFieldOptsProps &
			MappedFormFieldPlaceholderProps & { type: 'select'; variant?: FormControlVariant | 'ghost'; size?: UiSize })
	| (MappedFormFieldBase & MappedFormFieldControlProps & MappedFormFieldValProps<string> & MappedFormFieldTextProps & { type: 'textarea'; rows?: number })
	| (MappedFormFieldBase & MappedFormFieldControlProps & MappedFormFieldValProps<number> & MappedFormFieldBoundsProps<number> & { type: 'slider' })
	| MappedCheckboxFormField
	| (MappedFormFieldBase & MappedFormFieldControlProps & MappedFormFieldValProps<string> & MappedFormFieldOptsProps & { type: 'radio' })
	| (MappedFormFieldBase & { type: 'display'; value: string; inputType?: MappedFormFieldInputType; readOnly?: boolean; disabled?: boolean; control?: never });

// MAPPED FIELD SHAPES
/**
 * Shared label, validation, and styling properties for mapped field variants.
 */
type MappedFormFieldBase = {
	key?: string;
	id?: string;
	label: ReactNode;
	ariaLabel?: string;
	className?: string;
	controlClassName?: string;
	labelClassName?: string;
	descriptionClassName?: string;
	required?: boolean;
	description?: ReactNode;
	helper?: ReactNode;
	error?: ReactNode;
};
/**
 * Minimum, maximum, and step values for range-like field variants.
 */
type MappedFormFieldBoundsProps<Value> = Partial<{ min: Value; max: Value; step: Value }>;
/**
 * Shared name, disabled state, and controlled-slot constraint for field variants.
 */
type MappedFormFieldControlProps = Partial<{ name: string; disabled: boolean; control: never }>;
/**
 * Native input types accepted by mapped input controls.
 */
type MappedFormFieldInputType = ComponentProps<'input'>['type'];
/**
 * Shared options list used by select and radio fields.
 */
type MappedFormFieldOptsProps = { options: readonly MappedSelectOption[] };
/**
 * Placeholder text shared by editable field variants.
 */
type MappedFormFieldPlaceholderProps = Partial<{ placeholder: string }>;
/**
 * Shared placeholder and length constraints for text fields.
 */
type MappedFormFieldTextProps = MappedFormFieldPlaceholderProps & Partial<{ minLength: number; maxLength: number }>;
/**
 * Shared initial value, current value, and change handler for value-based fields.
 */
type MappedFormFieldValProps<Value> = Partial<{ defaultValue: Value; value: Value; onValueChange: (val: Value) => void }>;
/**
 * Defines a selectable value and its label for mapped select and radio fields.
 */
export type MappedSelectOption = FormOptBase & { label: ReactNode };

/*//////////////////////////////////////////////////
LAYOUT
//////////////////////////////////////////////////*/

// CAROUSELS
// SCROLLING
/**
 * Configuration for repeated text, animation, interaction, and responsive row layout.
 */
export type MarqueeProps = {
	reverse?: boolean;
	alternate?: boolean;
	duration?: number;
	delay?: number;
	ease?: string | true;
	pauseOnHover?: boolean;
	pauseOnClick?: boolean;
	className?: string;
	rowClassName?: string;
	size?: 'sm' | 'lg';
	as?: ElementType;
	terms?: string[];
	separator?: string;
	rows?: number;
	fit?: boolean;
	/**
	 *  Wait to show the marquee until its responsive layout is measured.
	 */
	measureBeforeShow?: boolean;
	/**
	 *  Give each row a random starting offset that stays fixed as it resizes.
	 */
	randomizeDelay?: boolean;
};
/** Scroll area props that partition root and viewport layout classes. * @property children - Scroll area content elements.
 * @property viewportClassName - Additional class name applied to the viewport.
 */
export type ScrollAreaProps = React.ComponentPropsWithoutRef<typeof ScrollAreaPrimitive.Root> & { viewportClassName?: string };

/*//////////////////////////////////////////////////
OVERLAYS
//////////////////////////////////////////////////*/

// COMMANDS
// FLOATING CONTENT
/**
 * Props accepted by the styled Radix floating popover content panel.
 */
export type PopoverContentProps = React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Content>;
/**
 * Radix tooltip content props with the shared visual size variant.
 */
export type TooltipContentProps = React.ComponentPropsWithoutRef<typeof TooltipPrimitive.Content> & { size?: UiSize | 'default' };

/*//////////////////////////////////////////////////
THEME
//////////////////////////////////////////////////*/

// COLOR SCALES
/**
 * Fixed-length tuple for the twelve ordered steps in a color scale.
 */
export type ArrayOf12<T> = [T, T, T, T, T, T, T, T, T, T, T, T];

/**
 * Optional numeric settings accepted by the `colors` palette generator.
 */
export type ColorGenOpts = {
	accentLightness?: number;
	accentChroma?: number;
	hueAvoidanceShift?: number;
	hoverLightnessShift?: number;
	hoverChromaMultiplier?: number;
};

/**
 * Light and dark appearances of a twelve-step color scale.
 */
export type ColorScales = { light: ArrayOf12<string>; dark: ArrayOf12<string> };

// HUE DEMO
/**
 * Required color-generation settings used by the hue demo.
 */
export type HueDemoOptions = Required<ColorGenOpts>;
/**
 * Properties for rendering the generated palette without its controls.
 */
export type HueDemoPreviewProps = {
	hue: number;
	appearance?: 'light' | 'dark';
	generatorOpts?: Required<ColorGenOpts>;
	showGeneratorConstants?: boolean;
	compact?: boolean;
	className?: string;
};
/**
 * Optional controlled value, callback, and layout settings for the standalone hue demo.
 */
export type HueDemoProps = {
	hue?: number;
	onHueChange?: (hue: number) => void;
	compact?: boolean;
	className?: string;
};

/*//////////////////////////////////////////////////
VARIANTS
//////////////////////////////////////////////////*/

// SIZING
/**
 * Shared size presets for UI components.
 */
export type UiSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

// SURFACES
/**
 * Palette colors available to the shared UI style matrices.
 */
type UiColor = 'primary' | 'secondary' | 'gray' | 'destructive' | 'success' | 'caution';
/**
 * Visual treatments used to build the shared color variant families.
 */
type UiType = 'default' | 'outline' | 'ghost' | 'tonal' | 'saturated' | 'underline' | 'glass';
