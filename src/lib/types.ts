/**
 * src/lib/types.ts
 * Shared TypeScript contracts for Styling.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// TYPES
import type * as CheckboxPrimitive from '@radix-ui/react-checkbox';
import type * as DialogPrimitive from '@radix-ui/react-dialog';
import type * as PopoverPrimitive from '@radix-ui/react-popover';
import type * as ScrollAreaPrimitive from '@radix-ui/react-scroll-area';
import type * as TabsPrimitive from '@radix-ui/react-tabs';
import type * as TooltipPrimitive from '@radix-ui/react-tooltip';
import type { VariantProps } from 'class-variance-authority';
import type * as CommandPrimitive from 'cmdk';
import type * as EmblaCarouselReact from 'embla-carousel-react';
import type { OTPInput } from 'input-otp';
import type * as React from 'react';
import type { ComponentProps, ElementType, ReactNode } from 'react';
import type { DayPicker } from 'react-day-picker';
import type { FieldPath, FieldValues } from 'react-hook-form';
import type { Button } from '../components/ui/button.js';
import type { TooltipContent } from '../components/ui/tooltip.js';
import type { ACTION_VARIANTS } from '../components/ui/variants.js';

/*//////////////////////////////////////////////////
ACTIONS
//////////////////////////////////////////////////*/

// CONTROL ACTIONS
/**
 * Content and accessibility properties accepted by each status alert.
 */
type AlertStatusProps = {
	children?: React.ReactNode;
	className?: string;
	description?: React.ReactNode;
	id?: string;
	title?: React.ReactNode;
};
/**
 * Attributes and variant choices for an anchor styled to match buttons.
 * The anchor defaults to the underline treatment.
 */
type ButtonLinkProps = React.AnchorHTMLAttributes<HTMLAnchorElement> & {
	variant?: ButtonVariant;
	size?: ButtonSize;
	controlEnvironment?: 'selected' | 'available';
};
/**
 * Button dimensions, including icon-only sizes beyond the shared scale.
 */
type ButtonSize = UiSize | 'default' | 'icon' | 'icon-xs' | 'icon-sm' | 'icon-lg';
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
/**
 * Button action variants used by tab triggers.
 */
type TabActionVariant = ButtonVariant;
/**
 * Alias for the shared button contract used by button-adjacent controls.
 */
type UiButtonButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> &
	Omit<VariantProps<typeof ACTION_VARIANTS>, 'variant'> & {
		variant?: ButtonVariant;
		asChild?: boolean;
		loading?: boolean;
		loadingText?: React.ReactNode;
		menuTrigger?: 'active' | 'inactive';
	};

/*//////////////////////////////////////////////////
BRANDING
//////////////////////////////////////////////////*/

// MEDIA KIT
/**
 * Identifies a family of brand logo assets.
 */
type BrandLogoKind = 'wordmarks' | 'favicons' | 'socials';
/**
 * Describes an action shown beside a shared brand asset.
 */
type MediaKitAction = {
	ariaLabel?: string;
	download?: string;
	href: string;
	icon?: 'download' | 'open';
	label?: string;
	rel?: string;
	target?: string;
	variant?: 'ghost' | 'underline';
};
/**
 * Describes a logo variant and the files available for download.
 */
type MediaKitLogo = {
	alt: string;
	className?: string;
	downloads: readonly { filename: string; format: string; href: string }[];
	kind?: BrandLogoKind;
	imageClassName?: string;
	label: string;
	layoutClassName?: string;
	mediaClassName?: string;
	preview: string;
};

/*//////////////////////////////////////////////////
CARDS
//////////////////////////////////////////////////*/

// CARD CONTRACTS
/**
 * Props for a card rendered as a link; `href` is required.
 */
type AnchorCardProps = CardAppearanceProps & CardBehaviorProps & React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };
/**
 * Appearance options shared by link and non-link cards.
 */
type CardAppearanceProps = {
	variant?: CardVariant;
	size?: UiSize;
	inverse?: boolean;
	interactive?: boolean;
	printed?: boolean;
	disabled?: boolean;
};
/**
 * Shared disclosure and composition options for card surfaces.
 */
type CardBehaviorProps = {
	asChild?: boolean;
	collapsible?: boolean;
	disclosureVariant?: 'card' | 'section';
	defaultOpen?: boolean;
	open?: boolean;
	onOpenChange?: (open: boolean) => void;
};
/**
 * Props for cards that render as a div or, when `href` is present, as an anchor.
 */
type CardProps = (CardAppearanceProps & CardBehaviorProps & React.HTMLAttributes<HTMLDivElement> & { href?: never }) | AnchorCardProps;
/**
 * Props for the summary disclosure trigger inside a collapsible card.
 */
type CardSummaryProps = Omit<React.ComponentProps<'button'>, 'size'> & {
	variant?: 'default' | 'surface' | 'bordered' | 'section' | 'card' | 'compact' | 'accordion' | 'accordionMuted' | 'pill' | 'tiny';
	buttonVariant?: ButtonVariant;
	size?: ButtonSize;
};
/**
 * Card color/treatment combinations exclude a default treatment; cards default to primary-tonal.
 */
type CardVariant = `${UiColor}-${Exclude<UiType, 'default' | 'underline'>}` | 'transparent' | 'dark' | 'error' | 'correct' | 'info' | 'success' | 'warning';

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
export type CodeBlockHeaderProps = CodeBlockSectionProps;
export type CodeBlockActionsProps = CodeBlockSectionProps;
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
 * Models a table cell's static content or mapped control and its presentation.
 */
type DataTableCell = DataTablePresentationProps & {
	key: string;
	content?: ReactNode;
	field?: MappedFormField;
};
/**
 * Defines a data-driven table column backed by a row property or custom content.
 */
type DataTableCol<Row extends object> = DataTablePresentationProps & {
	key: string;
	label: ReactNode;
	render?: (row: Row, index: number) => ReactNode;
	field?: (row: Row, index: number) => MappedFormField | undefined;
};
/**
 * Table cell and column alignment, sizing, and text treatments.
 */
type DataTablePresentationProps = {
	align?: 'left' | 'center' | 'right';
	width?: 'compact' | 'icon' | 'actions' | 'wide' | 'wide-wrapped' | 'wider-wrapped';
	rowHeader?: boolean;
	verticalAlign?: 'top' | 'middle';
	height?: 'auto';
	textSize?: 'sm';
	fontWeight?: 'semibold';
};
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
/**
 * Search option with a string key, displayable label, and optional caller data.
 */
type UiComboboxOpt = {
	value: string;
	label: React.ReactNode;
	[key: string]: string | number | React.ReactNode;
};

/*//////////////////////////////////////////////////
DOCUMENTS
//////////////////////////////////////////////////*/

// COLOR SYSTEM
/**
 * Public colors intentionally name the same roles used by Styling's UI palette.
 */
type DocColors = {
	primary: string;
	primaryStrong: string;
	primarySoft: string;
	secondary: string;
	ink: string;
	muted: string;
	paper: string;
	surface: string;
	line: string;
	/**
	 *  Backward-compatible aliases for earlier template consumers.
	 */
	accent: string;
	accentStrong: string;
	accentSoft: string;
};
/**
 * Light/dark color scales applied to shared template roles.
 */
type DocColorScales = { primary: ColorScales; secondary: ColorScales; gray: ColorScales };

/**
 * Required display and body fonts used by generated documents.
 */
type TerraDocFonts = { display: string; body: string };

// DOCUMENT TEMPLATES
/**
 * Resolved palette, fonts, and logo assets consumed by document templates.
 */
type TerraDocBrand = {
	logo: false | string;
	logoOnDark: false | string;
	hue: number | null;
	colors: DocColors;
	scales: DocColorScales;
	fonts: TerraDocFonts;
};
/**
 * Optional consumer settings for document branding and palette generation.
 */
type TerraDocBrandOpts = {
	/**
	 *  `false` removes the Terra wordmark; a path supplies a consumer logo.
	 */
	logo?: false | string;
	/**
	 *  Optional alternate logo for saturated backgrounds.
	 */
	logoOnDark?: false | string;
	/**
	 *  Hue passed to Styling's palette generator. Omit for the website's random hue; null selects grayscale.
	 */
	hue?: number | null;
	colors?: Partial<DocColors>;
	fonts?: Partial<TerraDocFonts>;
};
/**
 * Shared title, subtitle, brand, and showcase options for document templates.
 */
type TerraDocTemplateOpts = {
	title?: string;
	/**
	 * Subtitle displayed below a template title when supported.
	 */
	subtitle?: string;
	brand?: TerraDocBrandOpts;
	/**
	 * Whether to include optional showcase content in the generated document.
	 */
	showcase?: boolean;
};

/*//////////////////////////////////////////////////
FORM CONTROLS
//////////////////////////////////////////////////*/

// FIELD SUPPORT
/**
 * Supported field group layouts, including container-responsive orientation.
 */
export type FieldOrientation = 'vertical' | 'horizontal' | 'responsive';
/**
 * Field name stored in the React Hook Form context for a rendered control.
 */
type FormFieldCtxVal<TFieldValues extends FieldValues = FieldValues, TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>> = { name: TName };
/**
 * Generated identifier used to associate a form item with its control and messages.
 */
type IdArgs = { id: string };

// INPUTS
/**
 * OTP input props with an optional class hook for its container.
 */
export type InputOTPProps = React.ComponentPropsWithoutRef<typeof OTPInput> & { containerClassName?: string };
/**
 * Shared input attributes with optional adornments, clearing, value conversion, and control styling.
 */
type InputProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'prefix'> & {
	icon?: React.ReactNode;
	prefix?: React.ReactNode;
	suffix?: React.ReactNode;
	onClear?: () => void;
	setValueAs?: (val: string) => unknown;
	variant?: FormControlVariant | 'ghost';
	size?: UiSize;
};
/**
 * Native input props accepted by the password field, excluding its fixed type.
 */
type PasswordInputProps = Omit<InputProps, 'type'>;
/**
 * Multiline input attributes with Terra control sizing and optional form conversion.
 */
type TextareaProps = React.ComponentProps<'textarea'> & { variant?: FormControlVariant; size?: UiSize; setValueAs?: (val: string) => unknown };

// SELECTORS
/**
 * Radix checkbox attributes with an optional react-hook-form field name.
 */
type CheckboxProps = React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root> & { name?: string };
/**
 * DayPicker's component override map with optional entries made concrete.
 */
type DayPickerComponents = NonNullable<React.ComponentProps<typeof DayPicker>['components']>;
/**
 * Bare colors and color variants supported by form controls.
 */
export type FormControlVariant = UiColor | `${UiColor}-${Extract<UiType, 'outline' | 'ghost' | 'tonal'>}`;
/**
 * Selectable value and disabled state shared by form option types.
 */
type FormOptBase = { value: string; disabled?: boolean };
/**
 * Option data accepted by `FormSelect` and `FormSelectOpts`.
 */
type FormSelectOptProps = FormOptBase & Partial<Pick<MappedSelectOption, 'label'>> & { children?: React.ReactNode };
/**
 * Select sizing; `default` inherits the size provided by the root select.
 */
type SelectSize = 'default' | UiSize;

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
/**
 * Embla API exposed by the carousel hook.
 */
type CarouselApi = EmblaCarouselReact.UseEmblaCarouselType[1];
/**
 * State and navigation helpers shared with carousel descendants.
 */
type CarouselCtxProps = {
	carouselRef: ReturnType<typeof EmblaCarouselReact.default>[0];
	api: ReturnType<typeof EmblaCarouselReact.default>[1];
	scrollPrev: () => void;
	scrollNext: () => void;
	canScrollPrev: boolean;
	canScrollNext: boolean;
} & CarouselProps;
/**
 * Embla options, axis choice, plugins, and API callback accepted by the carousel root.
 */
type CarouselProps = {
	opts?: UseCarouselParams[0];
	plugins?: UseCarouselParams[1];
	orientation?: 'horizontal' | 'vertical';
	setApi?: (api: CarouselApi) => void;
};
/**
 * Parameter tuple accepted by Embla's React hook.
 */
type UseCarouselParams = Parameters<typeof EmblaCarouselReact.default>;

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
NAVIGATION
//////////////////////////////////////////////////*/

// SIDEBARS
/**
 * Desktop sidebar state and controls, including the separate mobile-open state.
 */
type SidebarCtxProps = {
	state: 'expanded' | 'collapsed';
	open: boolean;
	setOpen: (open: boolean) => void;
	openMobile: boolean;
	setOpenMobile: (open: boolean) => void;
	isMobile: boolean;
	toggleSidebar: () => void;
};
/**
 * Props for a secondary action button or slotted action in a sidebar group header.
 */
type SidebarGroupActionProps = React.ComponentProps<'button'> & SidebarSlotProps;
/**
 * Props for a sidebar group text label that can render as a slotted child.
 */
type SidebarGroupLabelProps = React.ComponentProps<'div'> & SidebarSlotProps;
/**
 * Props for an action displayed beside a sidebar menu button.
 */
type SidebarMenuActionProps = React.ComponentProps<'button'> &
	SidebarSlotProps & {
		showOnHover?: boolean;
	};
/**
 * Props for the primary sidebar link, including its collapsed tooltip.
 */
type SidebarMenuButtonProps = React.ComponentProps<'button'> &
	SidebarSlotProps & {
		isActive?: boolean;
		tooltip?: string | React.ComponentProps<typeof TooltipContent>;
	} & { variant?: 'default' | 'outline'; size?: 'default' | 'sm' | 'lg' };
/**
 * Props that configure sidebar placement, collapse behavior, and DOM attributes.
 */
type SidebarProps = React.ComponentProps<'div'> & {
	side?: 'left' | 'right';
	sticky?: boolean;
	variant?: 'sidebar' | 'floating' | 'inset';
	collapsible?: 'offcanvas' | 'icon' | 'none';
};

// TABS
/**
 * Radix tab-list container attributes plus the supported layout variants.
 */
type TabsListProps = React.ComponentPropsWithoutRef<typeof TabsPrimitive.List> & {
	variant?: 'default' | 'line' | 'dashboard-nav';
};
/**
 * Radix tab-trigger attributes plus action and selection variants.
 */
type TabsTriggerProps = React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger> & {
	variant?: ButtonVariant | 'dashboard-nav';
	selection?: 'none' | 'surface' | 'line';
};

/*//////////////////////////////////////////////////
OVERLAYS
//////////////////////////////////////////////////*/

// COMMANDS
/**
 * Dialog state and attributes accepted by the command dialog, plus its size and content class.
 */
type CmdDialogProps = DialogPrimitive.DialogProps & {
	size?: UiSize;
	className?: string;
};
/**
 * Optional child-slot behavior shared by sidebar controls.
 */
type SidebarSlotProps = {
	asChild?: boolean;
};
/**
 * Cmd input attributes with controlled value, change, and clear handlers.
 */
type CmdInputProps = React.ComponentPropsWithoutRef<typeof CommandPrimitive.Command.Input> & {
	value?: string;
	onValueChange?: ((val: string) => void) | undefined;
	onClear?: (() => void) | undefined;
};

// FLOATING CONTENT
/**
 * Props accepted by the styled Radix floating popover content panel.
 */
export type PopoverContentProps = React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Content>;
/**
 * Radix tooltip content props with the shared visual size variant.
 */
export type TooltipContentProps = React.ComponentPropsWithoutRef<typeof TooltipPrimitive.Content> & { size?: UiSize | 'default' };
/**
 * Minimal PptxGenJS API surface used by the presentation builder.
 */
type TerraPresentation = {
	layout: string;
	author: string;
	company: string;
	subject: string;
	title: string;
	lang: string;
	theme: Record<string, string>;
	ShapeType: { line: string; rect: string; roundRect: string };
	addSlide: (opts?: { masterName?: string }) => TerraSlide;
	defineSlideMaster: (props: Record<string, unknown>) => void;
	writeFile: (opts: { fileName: string }) => Promise<string>;
};
/**
 * Minimal slide surface consumed by the Terra presentation builder.
 */
type TerraSlide = {
	background: { color: string };
	addText: (val: string | { text: string; options?: Record<string, unknown> }[], opts: Record<string, unknown>) => void;
	addShape: (shape: string, opts: Record<string, unknown>) => void;
	addImage: (opts: Record<string, unknown>) => void;
	addTable: (rows: unknown[][], opts: Record<string, unknown>) => void;
	addChart: (type: string, data: unknown[], opts: Record<string, unknown>) => void;
};

/*//////////////////////////////////////////////////
SPREADSHEETS
//////////////////////////////////////////////////*/

// WORKBOOKS
/**
 * Cell values keyed by worksheet name and address for template customization.
 */
type SpreadsheetCellEdits = Record<string, Record<string, string | number | boolean | Date | null>>;
/**
 * Workbook title and Terra brand settings for a generated spreadsheet.
 */
type SpreadsheetTemplateOpts = Pick<TerraDocTemplateOpts, 'title' | 'brand'>;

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

// PALETTE CONFIGURATION
/**
 * Optional numeric settings accepted by the `colors` palette generator.
 */
/**
 * Theme resolver passed to computed min-width and typography extensions.
 */
type ThemeExtOpts = { theme: (path: string) => unknown };

/*//////////////////////////////////////////////////
VARIANTS
//////////////////////////////////////////////////*/

// SIZING
/**
 * Shared size scale without the extra-large preset.
 */
type CompactSize = Exclude<UiSize, 'xl'>;
/**
 * Shared size presets for UI components.
 */
export type UiSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
/**
 * Accordion density presets shared by its root, item, trigger, and content.
 */
type Variant = 'default' | 'sm' | 'xs';

// SURFACES
/**
 * Surface and solid-color variants accepted by the shared Badge component.
 */
type BadgeVariant = SurfaceMatrixVariant | `${UiColor}-default`;
/**
 * Surface color/treatment combinations, excluding underline treatments.
 */
type SurfaceMatrixVariant = `${UiColor}-${Exclude<UiType, 'underline'>}`;
/**
 * Surface choices including matrix variants and named semantic treatments.
 */
type SurfaceVariant = UiColor | SurfaceMatrixVariant | 'transparent' | 'dark' | 'error' | 'correct' | 'info' | 'success' | 'warning';
/**
 * Palette colors available to the shared UI style matrices.
 */
type UiColor = 'primary' | 'secondary' | 'gray' | 'destructive' | 'success' | 'caution';
/**
 * Visual treatments used to build the shared color variant families.
 */
type UiType = 'default' | 'outline' | 'ghost' | 'tonal' | 'saturated' | 'underline' | 'glass';
