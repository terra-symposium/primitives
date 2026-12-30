/**
 * packages/auth/src/github.d.ts
 * GitHub OAuth helpers for applications that need authenticated GitHub API access.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// TYPES
import type { createTerraAuth } from './server.mjs';

/*//////////////////////////////////////////////////
TYPES
//////////////////////////////////////////////////*/

/**
 * Better Auth instance returned by the shared factory.
 */
type TerraAuth = ReturnType<typeof createTerraAuth>;

/**
 * GitHub identity and OAuth token for an authenticated application request.
 */
export type TerraGitHubSession = { github_user_id: number; github_login: string; access_token: string };

/**
 * Starts the GitHub OAuth flow and returns its redirect response.
 *
 * @param auth - Application Better Auth instance.
 * @param request - Incoming request carrying session headers.
 * @param callbackURL - Destination after the OAuth provider completes.
 *
 * @returns HTTP redirect to the provider authorization URL.
 */
export function startGitHubSignIn(auth: TerraAuth, request: Request, callbackURL?: string): Promise<Response>;

/**
 * Reads the current GitHub identity and refreshes its provider token when needed.
 *
 * @param auth - Application Better Auth instance.
 * @param request - Incoming request with authenticated session headers.
 * @param fetcher - HTTP client used to read the authenticated GitHub identity.
 *
 * @returns GitHub session identity and access token, or null when unavailable.
 */
export function getGitHubSession(auth: TerraAuth, request: Request, fetcher?: typeof fetch): Promise<TerraGitHubSession | null>;

/**
 * Ends the authenticated session associated with the incoming request.
 *
 * @param auth - Application Better Auth instance.
 * @param request - Incoming authenticated request.
 *
 * @returns Sign-out response from Better Auth.
 */
export function signOutTerraAuth(auth: TerraAuth, request: Request): Promise<Response>;
