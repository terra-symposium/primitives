/**
 * packages/auth/src/docs-hosted-dialog.d.ts
 * Public hosted authentication dialog configuration and callbacks.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// TYPES
import type { ReactElement } from 'react';
/**
 * Renders the hosted authentication dialog with the current session state and configured methods.
 *
 * @param props - Visibility, identity, authentication methods, presentation, and host callbacks.
 *
 * @returns The dialog component.
 */
export function AuthDialog(props: {
	open: boolean;
	user: { email: string; canAdmin?: boolean } | null;
	providers?: readonly ('google' | 'microsoft' | 'github')[];
	socialMode?: 'handoff' | 'local';
	emailPasswordEnabled?: boolean;
	presentation?: 'modal' | 'page';
	onClose: () => void;
	onChange: () => void | Promise<void>;
}): ReactElement | null;
