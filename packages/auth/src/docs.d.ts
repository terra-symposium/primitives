/**
 * packages/auth/src/docs.d.ts
 * Public configuration, authorization and UI contracts for Docs consumers.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// TYPES
import type { TerraAuthOptions } from './server.mjs';

/*//////////////////////////////////////////////////
TYPES
//////////////////////////////////////////////////*/

/**
 * Resolved Docs authentication policy including registration, providers and role capabilities.
 */
export type DocsAuthConfig = {
	enabled: boolean;
	workflow: 'form' | 'api';
	registrationEnabled: boolean;
	methods: { emailPassword: boolean };
	requireEmailVerification: boolean;
	warrantsEnabled: boolean;
	database: Record<string, unknown> & { provider: 'sqlite' | 'postgres' };
	roles: Record<string, { read: boolean; write: boolean; manageUsers: boolean }>;
	google?: { clientId: string; clientSecret: string };
	microsoft?: { clientId: string; clientSecret: string };
};

/**
 * Normalizes consumer auth settings against runtime environment values.
 *
 * @param settings - Optional consumer Docs auth configuration.
 * @param env - Runtime environment used for configurable auth values.
 *
 * @returns Resolved Docs auth policy.
 */
export function resolveDocsAuthConfig(settings?: Record<string, unknown>, env?: Record<string, string | undefined>): DocsAuthConfig;

/**
 * Creates a shared auth instance for the consumer database.
 *
 * @param options - Database, security, origin and notification settings.
 *
 * @returns Auth instance and its normalized policy.
 */
export function createDocsAuth(options: {
	settings?: Record<string, unknown>;
	database: NonNullable<TerraAuthOptions['database']>;
	sendVerificationOTP?: TerraAuthOptions['sendVerificationOTP'];
	baseURL?: string;
	trustedOrigins?: string[];
	secret?: string;
	env?: Record<string, string | undefined>;
}): { auth: ReturnType<typeof import('./server.mjs').createTerraAuth>; config: DocsAuthConfig };
/**
 * Checks whether the current auth route is permitted by Docs policy.
 *
 * @param request - Incoming request path and optional method.
 * @param config - Resolved Docs auth policy.
 * @param runtime - Whether an optional verification mailer is configured.
 *
 * @returns Denial status and message, or null when allowed.
 */
export function guardDocsAuthRequest(request: { path: string; method?: string }, config: DocsAuthConfig, runtime?: { mailerConfigured?: boolean }): { status: number; message: string } | null;

/**
 * Ensures the shared Docs access schema exists.
 *
 * @param database - Consumer database connection.
 * @param provider - Driver used by the consumer database.
 *
 * @returns Promise resolving when schema preparation finishes.
 */
export function ensureDocsAccessSchema(database: object, provider?: 'sqlite' | 'postgres'): Promise<void>;
/**
 * Fetches the user role and stored access warrants.
 *
 * @param database - Consumer database connection.
 * @param userId - Authenticated user identifier.
 * @param provider - Driver used by the consumer database.
 *
 * @returns Role and serialized warrants for the user.
 */
export function getDocsAuthAccess(database: object, userId: string, provider?: 'sqlite' | 'postgres'): Promise<{ role: string; warrants: string }>;
/**
 * Resolves the effective access to a requested Docs path.
 *
 * @param access - User role and path-level warrants.
 * @param pagePath - Requested documentation path.
 * @param config - Resolved role and warrant policy.
 *
 * @returns Effective read and write permissions.
 */
export function getDocsPathAccess(access: { role?: string; warrants?: string | unknown[] }, pagePath: string, config: DocsAuthConfig): { read: boolean; write: boolean };

/**
 * Renders the consumer authentication page.
 *
 * @param options - Resolved policy, stylesheet URLs, theme and application name.
 *
 * @returns Complete authentication page HTML.
 */
export function renderDocsAuthPage(options: { appName?: string; config: DocsAuthConfig; stylesheets?: string[]; themeStyle?: string }): string;
