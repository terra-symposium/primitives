/**
 * packages/auth/src/docs-auth-gate.jsx
 * Shared session gate for hosted authentication and authenticated child content.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import { useEffect, useState } from 'react';

// COMPONENTS
import { AuthDialog } from './docs-hosted-dialog.jsx';
import { AuthMessage } from './ui.jsx';
import { Button } from '@terra-symposium/styling/ui';

/*//////////////////////////////////////////////////
COMPONENTS
//////////////////////////////////////////////////*/

/**
 * Render children after authentication. The child receives the session user and sign-out action.
 *
 * @param children - Renders authenticated content from the session identity and sign-out function.
 * @param providers - Enabled social providers supplied by the host.
 * @param emailPasswordEnabled - Whether email and password sign-in are available.
 *
 * @returns A loading state, sign-in dialog, or authenticated host content.
 */
export function AuthGate({ children, providers, emailPasswordEnabled = true }) {
	const [user, setUser] = useState(null);
	const [loading, setLoading] = useState(true);
	const [err, setErr] = useState('');
	const [availableProviders, setAvailableProviders] = useState([]);

	async function refresh() {
		const res = await fetch('/api/auth/get-session', { credentials: 'same-origin' });
		if (!res.ok) throw new Error('Unable to check your account session.');
		const session = await res.json();
		setUser(session?.user ?? null);
		setErr('');
	}

	useEffect(() => {
		void Promise.all([
			refresh(),
			providers
				? Promise.resolve()
				: fetch('/api/auth/terra-providers', { credentials: 'same-origin' })
						.then(res => (res.ok ? res.json() : { providers: [] }))
						.then(data => setAvailableProviders(Array.isArray(data.providers) ? data.providers : []))
						.catch(() => {}),
		])
			.catch(err => setErr(err.message))
			.finally(() => setLoading(false));
	}, []);

	async function signOut() {
		try {
			const res = await fetch('/api/auth/sign-out', {
				method: 'POST',
				credentials: 'same-origin',
				headers: { 'Content-Type': 'application/json' },
				body: '{}',
			});
			if (!res.ok) throw new Error('Could not sign out.');
			setUser(null);
			setErr('');
		} catch (err) {
			setErr(err.message);
		}
	}

	if (loading)
		return (
			<main className='auth-loading' role='status'>
				Loading account…
			</main>
		);
	if (user)
		return (
			<>
				{err && <AuthMessage error={err} />}
				{children({ user, signOut })}
			</>
		);
	if (err)
		return (
			<main className='auth-loading'>
				<AuthMessage error={err} />
				<Button
					type='button'
					onClick={() => {
						setLoading(true);
						void Promise.all([
							refresh(),
							providers
								? Promise.resolve()
								: fetch('/api/auth/terra-providers', { credentials: 'same-origin' })
										.then(res => (res.ok ? res.json() : { providers: [] }))
										.then(data => setAvailableProviders(Array.isArray(data.providers) ? data.providers : []))
										.catch(() => {}),
						])
							.catch(err => setErr(err.message))
							.finally(() => setLoading(false));
					}}
				>
					Retry
				</Button>
			</main>
		);
	return (
		<AuthDialog open user={null} providers={providers ?? availableProviders} socialMode='local' emailPasswordEnabled={emailPasswordEnabled} presentation='page' onClose={() => {}} onChange={refresh} />
	);
}
