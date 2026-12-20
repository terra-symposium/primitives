import type { ReactElement, ReactNode } from 'react';

export type AuthGateUser = { id: string; email: string; canAdmin?: boolean };
export function AuthGate(props: {
  children: (session: { user: AuthGateUser; signOut: () => Promise<void> }) => ReactNode;
  providers?: readonly ('google' | 'microsoft' | 'github')[];
  emailPasswordEnabled?: boolean;
}): ReactElement;
