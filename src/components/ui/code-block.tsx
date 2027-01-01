/**
 * src/components/ui/code-block.tsx
 *
 * Shared code presentation for source snippets, terminal output, logs, and diffs.
 * @see https://ui.shadcn.com/docs/components/base/code-block
 */

'use client';

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import { cn } from '../../lib/cn.js';

// COMPONENTS
import { Button } from './button.js';
import { CheckmarkFilled, Copy } from '@carbon/icons-react';
import * as React from 'react';

// DATA
import { BUTTON_VARIANT_VALUES } from './variants.js';

// TYPES
import type { ButtonVariant } from './types.js';
import type {
	CodeBlockActionsProps,
	CodeBlockContentProps,
	CodeBlockCopyButtonProps,
	CodeBlockFooterProps,
	CodeBlockHeaderProps,
	CodeBlockLineProps,
	CodeBlockProps,
	CodeBlockTitleProps,
} from '../../lib/types.js';

/*//////////////////////////////////////////////////
TYPES
//////////////////////////////////////////////////*/

const CODE_BLOCK_STYLES = {
	variant: { ...BUTTON_VARIANT_VALUES, default: BUTTON_VARIANT_VALUES['primary-tonal'], '': BUTTON_VARIANT_VALUES['primary-tonal'] },
	size: { default: 'text-sm', sm: 'text-xs', '': 'text-sm' },
};

const CodeBlockVariantCtx = React.createContext('default');

/*//////////////////////////////////////////////////
COMPONENTS
//////////////////////////////////////////////////*/

/**
 * Displays code, terminal output, logs, and diffs in a styled container.
 */
const CodeBlock = React.forwardRef(
	/**
	 * Displays code, terminal output, logs, and diffs in a styled container.
	 *
	 * @param className - Additional container classes.
	 * @param editor - Applies layout support for a CodeMirror editor.
	 * @param fullHeight - Expands the editor container to the viewport-height layout.
	 * @param variant - Color treatment for the code block.
	 * @param size - Text size for code content.
	 * @param props - Remaining container element properties.
	 * @param ref Forwarded container element reference.
	 *
	 * @return Styled code block container.
	 */
	function CodeBlockRender({ className, editor = false, fullHeight = false, variant, size, ...props }: CodeBlockProps, ref: React.ForwardedRef<HTMLDivElement>): React.JSX.Element {
		return (
			<CodeBlockVariantCtx.Provider value={variant ?? 'default'}>
				<div
					ref={ref}
					data-slot='code-block'
					data-variant={variant ?? 'default'}
					data-size={size ?? 'default'}
					className={cn(
						'group relative my-4 w-full overflow-hidden rounded-lg border font-mono',
						variant !== null && CODE_BLOCK_STYLES.variant[variant ?? 'default'],
						size !== null && CODE_BLOCK_STYLES.size[size ?? 'default'],
						editor &&
							'[&_.cm-editor]:!h-auto [&_.cm-editor]:!max-h-none [&_.cm-editor]:!bg-gray-2 [&_.cm-scroller]:!h-auto [&_.cm-scroller]:!max-h-none [&_.cm-scroller]:overflow-x-auto [&_.cm-scroller]:overflow-y-hidden [&_.cm-scroller]:!text-[13px] [&_.cm-scroller]:!leading-[16px] [&_.cm-content]:!my-0 [&_.cm-content]:!min-h-0 [&_.cm-content]:whitespace-pre [&_.cm-content]:break-normal [&_.cm-line]:!min-h-[16px] [&_.cm-gutters]:!border-r [&_.cm-gutters]:!border-r-gray-6 [&_.cm-gutters]:!bg-gray-2 [&_.cm-gutters]:!text-gray-10 [&_.cm-gutterElement]:!font-mono [&_.cm-gutterElement]:!text-[13px] [&_.cm-gutterElement]:!tabular-nums',
						fullHeight && 'flex min-h-[50vh] flex-col [&_.cm-editor]:!min-h-[calc(50vh-2.5rem)] [&_.cm-scroller]:!min-h-[calc(50vh-2.5rem)]',
						className,
					)}
					{...props}
				/>
			</CodeBlockVariantCtx.Provider>
		);
	},
);
CodeBlock.displayName = 'CodeBlock';

/**
 * Renders the optional title and action row above code content.
 */
const CodeBlockHeader = React.forwardRef(
	/**
	 * Renders the optional title and action row above code content.
	 *
	 * @param className - Additional header classes.
	 * @param props - Header element properties.
	 * @param ref Forwarded header element reference.
	 *
	 * @return Header container.
	 */
	function CodeBlockHeaderRender({ className, ...props }: CodeBlockHeaderProps, ref: React.ForwardedRef<HTMLDivElement>): React.JSX.Element {
		return (
			<div
				ref={ref}
				data-slot='code-block-header'
				className={cn('flex min-h-10 items-center justify-between gap-3 border-b border-inherit bg-transparent px-4 py-2 text-xs text-inherit', className)}
				{...props}
			/>
		);
	},
);
CodeBlockHeader.displayName = 'CodeBlockHeader';

/**
 * Displays a code block's file name or descriptive title.
 */
const CodeBlockTitle = React.forwardRef(
	/**
	 * Displays a code block's file name or descriptive title.
	 *
	 * @param className - Additional title classes.
	 * @param props - Title element properties.
	 * @param ref Forwarded title element reference.
	 *
	 * @return Title element.
	 */
	function CodeBlockTitleRender({ className, ...props }: CodeBlockTitleProps, ref: React.ForwardedRef<HTMLSpanElement>): React.JSX.Element {
		return <span ref={ref} data-slot='code-block-title' className={cn('min-w-0 truncate font-sans font-medium', className)} {...props} />;
	},
);
CodeBlockTitle.displayName = 'CodeBlockTitle';

/**
 * Groups related actions at the edge of a code block header.
 */
const CodeBlockActions = React.forwardRef(
	/**
	 * Groups related actions at the edge of a code block header.
	 *
	 * @param className - Additional action group classes.
	 * @param props - Action group element properties.
	 * @param ref Forwarded action group element reference.
	 *
	 * @return Action group container.
	 */
	function CodeBlockActionsRender({ className, ...props }: CodeBlockActionsProps, ref: React.ForwardedRef<HTMLDivElement>): React.JSX.Element {
		return <div ref={ref} data-slot='code-block-actions' className={cn('flex shrink-0 items-center gap-1', className)} {...props} />;
	},
);
CodeBlockActions.displayName = 'CodeBlockActions';

/**
 * Copies the supplied source and briefly confirms success.
 */
const CodeBlockCopyButton = React.forwardRef(
	/**
	 * Copies the supplied source and briefly confirms success.
	 *
	 * @param val - Source text copied to the clipboard.
	 * @param className - Additional button classes.
	 * @param props - Remaining button properties.
	 * @param ref Forwarded button element reference.
	 *
	 * @return Copy button.
	 */
	function CodeBlockCopyButtonRender({ value: val, className, ...props }: CodeBlockCopyButtonProps, ref: React.ForwardedRef<HTMLButtonElement>): React.JSX.Element {
		const color = /^(primary|secondary|gray|destructive|success|caution)/.exec(React.useContext(CodeBlockVariantCtx))?.[1];
		const [copied, setCopied] = React.useState(false);
		const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

		React.useEffect(() => () => clearTimeout(timer.current), []);

		return (
			<Button
				ref={ref}
				type='button'
				variant={color ? (`${color}-ghost` as ButtonVariant) : 'gray-ghost'}
				size='icon'
				aria-label={copied ? 'Copied code' : 'Copy code'}
				title={copied ? 'Copied' : 'Copy code'}
				className={cn('mt-0 text-inherit', className)}
				onClick={() => {
					void (async () => {
						try {
							await navigator.clipboard.writeText(val);
							setCopied(true);
							clearTimeout(timer.current);
							timer.current = setTimeout(() => setCopied(false), 1600);
						} catch {
							setCopied(false);
						}
					})();
				}}
				{...props}
			>
				{copied ? <CheckmarkFilled aria-hidden='true' /> : <Copy aria-hidden='true' />}
			</Button>
		);
	},
);
CodeBlockCopyButton.displayName = 'CodeBlockCopyButton';

/**
 * Displays selectable code with optional line numbers and wrapping.
 */
const CodeBlockContent = React.forwardRef(
	/**
	 * Displays selectable code with optional line numbers and wrapping.
	 *
	 * @param children - Code text or nodes to display.
	 * @param className - Additional content classes.
	 * @param lineNumbers - Displays line numbers when children is a string.
	 * @param startLine - First displayed line number.
	 * @param wrap - Wraps long lines instead of scrolling horizontally.
	 * @param props - Remaining preformatted element properties.
	 * @param ref Forwarded code element reference.
	 *
	 * @return Preformatted code content.
	 */
	function CodeBlockContentRender(
		{ children, className, lineNumbers = false, startLine = 1, wrap = false, ...props }: CodeBlockContentProps,
		ref: React.ForwardedRef<HTMLPreElement>,
	): React.JSX.Element {
		const lines = (typeof children === 'string' ? children : undefined)?.split('\n');

		return (
			<pre
				ref={ref}
				data-slot='code-block-content'
				tabIndex={0}
				dir='ltr'
				className={cn(
					'my-0 max-h-[32rem] overflow-auto bg-transparent px-4 py-3 leading-relaxed text-inherit outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-current group-data-[size=sm]:text-xs group-data-[size=default]:text-sm',
					wrap ? 'whitespace-pre-wrap break-words' : 'whitespace-pre',
					className,
				)}
				{...props}
			>
				{lines && lineNumbers ? (
					<code className='text-inherit'>
						{lines.map((l, i) => (
							<span className='flex' key={`${i}-${l}`}>
								<span aria-hidden='true' className='mr-4 inline-block min-w-5 select-none text-right text-gray-9'>
									{startLine + i}
								</span>
								<span>{l || ' '}</span>
								{i < lines.length - 1 ? '\n' : null}
							</span>
						))}
					</code>
				) : (
					<code className='text-inherit'>{children}</code>
				)}
			</pre>
		);
	},
);
CodeBlockContent.displayName = 'CodeBlockContent';

/**
 * Marks a source line as highlighted or part of a diff.
 */
const CodeBlockLine = React.forwardRef(
	/**
	 * Marks a source line as highlighted or part of a diff.
	 *
	 * @param className - Additional line classes.
	 * @param variant - Highlight or diff treatment.
	 * @param props - Remaining line element properties.
	 * @param ref Forwarded line element reference.
	 *
	 * @return Styled code line.
	 */
	function CodeBlockLineRender({ className, variant, ...props }: CodeBlockLineProps, ref: React.ForwardedRef<HTMLSpanElement>): React.JSX.Element {
		return (
			<span
				ref={ref}
				data-slot='code-block-line'
				data-variant={variant ?? 'default'}
				className={cn(
					'relative flex min-h-6 w-full pl-8 before:absolute before:left-2 before:top-0 before:w-4 before:text-center before:opacity-70',
					variant === 'highlighted' && 'bg-gray-3',
					variant === 'added' && "bg-emerald-50 before:content-['+'] dark:bg-emerald-950/40",
					variant === 'removed' && "bg-rose-50 before:content-['−'] dark:bg-rose-950/40",
					className,
				)}
				{...props}
			/>
		);
	},
);
CodeBlockLine.displayName = 'CodeBlockLine';

/**
 * Renders a footer below the code content.
 */
const CodeBlockFooter = React.forwardRef(
	/**
	 * Renders a footer below the code content.
	 *
	 * @param className - Additional footer classes.
	 * @param props - Footer element properties.
	 * @param ref Forwarded footer element reference.
	 *
	 * @return Footer container.
	 */
	function CodeBlockFooterRender({ className, ...props }: CodeBlockFooterProps, ref: React.ForwardedRef<HTMLDivElement>): React.JSX.Element {
		return <div ref={ref} data-slot='code-block-footer' className={cn('border-t border-inherit px-3 py-2 text-xs', className)} {...props} />;
	},
);
CodeBlockFooter.displayName = 'CodeBlockFooter';

/*//////////////////////////////////////////////////
EXPORTS
//////////////////////////////////////////////////*/

export { CodeBlock, CodeBlockActions, CodeBlockContent, CodeBlockCopyButton, CodeBlockFooter, CodeBlockHeader, CodeBlockLine, CodeBlockTitle };
