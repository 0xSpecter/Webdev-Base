// _style.scss is source of truth, arrays are the source of truth for types.
// Remember to keep in sync with _style.scss.
export const variants = ['filled', 'border', 'outline', 'ghost'] as const;
export const colors = ['default', 'primary', 'secondary', 'tertiary', 'accent', 'error'] as const;
export const sizes = ['xs', 'sm', 'md', 'lg', 'xl', 'xxl', 'xxxl'] as const;
export const roundeds = ['rounded', 'sharp', 'pill'] as const;
export const fonts = ['mono', 'paragraph', 'header', 'code', 'data', 'comic', 'pixel', 'kode', 'byte'] as const;
export const weights = ['light', 'normal', 'medium', 'semibold', 'bold', 'verybold'] as const;
export const slants = ['upright', 'italic'] as const;
export const shadows = ['flat', 'soft', 'raised', 'floating', 'sunken'] as const;
export const borders = ['hairline', 'thin', 'thick', 'heavy', 'super'] as const;

// Induvidual types
export type Variant = (typeof variants)[number];
export type Color = (typeof colors)[number];
export type Size = (typeof sizes)[number];
export type Rounded = (typeof roundeds)[number];
export type Font = (typeof fonts)[number];
export type Weight = (typeof weights)[number];
export type Slant = (typeof slants)[number];
export type Shadow = (typeof shadows)[number];
export type Border = (typeof borders)[number];

// Primary styling object
export interface Styling {
	variant?: Variant,
	color?: Color,
	size?: Size,
	rounded?: Rounded,
	font?: Font,
	weight?: Weight,
	slant?: Slant,
	shadow?: Shadow,
	border?: Border,
}

// keys for when styling is viewed as a record
export type StylingOption = keyof Styling;

// Predefined common picks
export type TextStyles = Pick<Styling, 'font' | 'weight' | 'slant'>
export type ContainerStyles = Pick<Styling, 'variant' | 'rounded' | 'color' | 'shadow'>

// Prefixed so styling classes never collide with a component's own classes.
// Must match $styling-prefix in _style.scss.
export const stylingPrefix = 'styling-';

// generated auto-classes
export function stylingClassNames(styles: CSSModuleClasses, style: Partial<Styling>) {
	return Object.values(style)
		.map(item => styles[stylingPrefix + item])
		.filter(Boolean)
		.join(" ");
}

// Styling classes followed by any other class names, e.g. classNames(styles, styling, styles.card, className).
export function classNames(styles: CSSModuleClasses, styling: Partial<Styling>, ...cns: string[]): string {
	return [stylingClassNames(styles, styling), ...cns].filter(Boolean).join(" ");
}
