import type { ReactElement } from 'react';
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
