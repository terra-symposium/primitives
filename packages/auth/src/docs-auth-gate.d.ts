/**
 * packages/auth/src/docs-auth-gate.d.ts
 * Public session gate identity, callbacks, and authentication configuration.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// TYPES
import type { ReactElement, ReactNode } from 'react';

/*//////////////////////////////////////////////////
TYPES
//////////////////////////////////////////////////*/

/**
 * Identity and administrative capability returned by the hosted session gate.
 */
export type AuthGateUser = { id: string; email: string; canAdmin?: boolean };
/**
 * Renders sign-in controls until the host session is available, then supplies the session and sign-out callback.
 *
 * @param props - Session renderer and available authentication methods.
 *
 * @returns The hosted gate or its authenticated child content.
 */
export function AuthGate(props: {
	children: (session: { user: AuthGateUser; signOut: () => Promise<void> }) => ReactNode;
	providers?: readonly ('google' | 'microsoft' | 'github')[];
	emailPasswordEnabled?: boolean;
}): ReactElement;
