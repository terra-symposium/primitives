/**
 * packages/auth/src/github.d.ts
 * GitHub OAuth helpers for applications that need authenticated GitHub API access.
 */

import type { createTerraAuth } from './server.mjs';

type TerraAuth = ReturnType<typeof createTerraAuth>;

/**
 * GitHub identity and OAuth token for an authenticated application request.
 */
export type TerraGitHubSession = { github_user_id: number; github_login: string; access_token: string };

/**
 * Starts the GitHub OAuth flow and returns its redirect response.
 */
export function startGitHubSignIn(auth: TerraAuth, request: Request, callbackURL?: string): Promise<Response>;

/**
 * Reads the current GitHub identity and refreshes its provider token when needed.
 */
export function getGitHubSession(auth: TerraAuth, request: Request, fetcher?: typeof fetch): Promise<TerraGitHubSession | null>;

/**
 * Ends the authenticated session associated with the incoming request.
 */
export function signOutTerraAuth(auth: TerraAuth, request: Request): Promise<Response>;
