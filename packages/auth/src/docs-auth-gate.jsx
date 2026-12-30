/** Shared session gate for applications using the hosted Auth dialog. */
import { useEffect, useState } from 'react';
import { AuthDialog } from './docs-hosted-dialog.jsx';
import { AuthMessage } from './ui.jsx';

/**
 * Render children after authentication. The child receives the session user and sign-out action.
 */
export function AuthGate({ children, providers, emailPasswordEnabled = true }) {
	const [user, setUser] = useState(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState('');
	const [availableProviders, setAvailableProviders] = useState([]);

	async function refresh() {
		const response = await fetch('/api/auth/get-session', { credentials: 'same-origin' });
		if (!response.ok) throw new Error('Unable to check your account session.');
		const session = await response.json();
		setUser(session?.user ?? null);
		setError('');
	}

	useEffect(() => {
		void Promise.all([
			refresh(),
			providers
				? Promise.resolve()
				: fetch('/api/auth/terra-providers', { credentials: 'same-origin' })
						.then(response => (response.ok ? response.json() : { providers: [] }))
						.then(data => setAvailableProviders(Array.isArray(data.providers) ? data.providers : []))
						.catch(() => {}),
		])
			.catch(err => setError(err.message))
			.finally(() => setLoading(false));
	}, []);

	async function signOut() {
		try {
			const response = await fetch('/api/auth/sign-out', {
				method: 'POST',
				credentials: 'same-origin',
				headers: { 'Content-Type': 'application/json' },
				body: '{}',
			});
			if (!response.ok) throw new Error('Could not sign out.');
			setUser(null);
			setError('');
		} catch (err) {
			setError(err.message);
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
				{error && <AuthMessage error={error} />}
				{children({ user, signOut })}
			</>
		);
	if (error)
		return (
			<main className='auth-loading'>
				<AuthMessage error={error} />
				<button
					type='button'
					onClick={() => {
						setLoading(true);
						void Promise.all([
							refresh(),
							providers
								? Promise.resolve()
								: fetch('/api/auth/terra-providers', { credentials: 'same-origin' })
										.then(response => (response.ok ? response.json() : { providers: [] }))
										.then(data => setAvailableProviders(Array.isArray(data.providers) ? data.providers : []))
										.catch(() => {}),
						])
							.catch(err => setError(err.message))
							.finally(() => setLoading(false));
					}}
				>
					Retry
				</button>
			</main>
		);
	return (
		<AuthDialog open user={null} providers={providers ?? availableProviders} socialMode='local' emailPasswordEnabled={emailPasswordEnabled} presentation='page' onClose={() => {}} onChange={refresh} />
	);
}
