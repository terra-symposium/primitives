/**
 * packages/auth/src/server.d.ts
 * Public server-side Terra Auth configuration and factory types.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import { emailOTP, organization, twoFactor } from 'better-auth/plugins';

// TYPES
import type { Auth, BetterAuthOptions } from 'better-auth';

/*//////////////////////////////////////////////////
TYPES
//////////////////////////////////////////////////*/

/**
 * The always enabled two-factor and email OTP plugins.
 */
type CorePlugins = [ReturnType<typeof twoFactor>, ReturnType<typeof emailOTP>];
/**
 * The optional organization plugin followed by core plugins.
 */
type OrganizationPlugins = [ReturnType<typeof organization>, ...CorePlugins];
/**
 * Better Auth options resolved with Terra's supported plugin combinations.
 */
type TerraAuthResolvedOptions = BetterAuthOptions & { plugins: CorePlugins | OrganizationPlugins };

/**
 * Application configuration accepted by the Terra Auth factory.
 */
export type TerraAuthOptions = {
	appName?: string;
	baseURL: string;
	trustedOrigins: string[];
	secret: string;
	database: NonNullable<BetterAuthOptions['database']>;
	google?: { clientId: string; clientSecret?: string; scope?: string[]; accessType?: 'online' | 'offline' } | false;
	microsoft?: { clientId: string; clientSecret?: string };
	github?: { clientId: string; clientSecret?: string };
	registrationEnabled?: boolean;
	emailPasswordEnabled?: boolean;
	issuer?: string;
	organizations?: boolean;
	additionalUserFields?: Record<string, unknown>;
	databaseHooks?: BetterAuthOptions['databaseHooks'];
	sendVerificationOTP?: (payload: { email: string; otp: string; type?: string }) => Promise<void>;
	sendVerificationEmail?: (payload: { user: { email: string; name: string }; url: string; token: string }) => Promise<void>;
	sendResetPassword?: (payload: { user: { email: string; name: string }; url: string; token: string }) => Promise<void>;
	advanced?: BetterAuthOptions['advanced'];
	twoFactorOptions?: Record<string, unknown>;
	requireEmailVerification?: boolean;
};

/**
 * A query-capable PostgreSQL pool shared by Terra auth and application data.
 */
export type TerraAuthQueryable = { query: (text: string, values?: unknown[]) => Promise<{ rows: Array<Record<string, unknown>> }> };

/**
 * Credential state used by Terra's email-first sign-in and sign-up forms.
 */
export type TerraAuthEmailStatus = { exists: boolean; isVerified: boolean; hasPassword: boolean };

/**
 * The shared Terra Website that owns the social provider callbacks.
 */
export const TERRA_AUTH_BROKER_URL: string;

/**
 * Settings used by an instance to start a central social sign-in.
 */
export type TerraAuthHandoffClientOptions = { database: TerraAuthQueryable; client: string; providers: string[]; brokerURL?: string };

/**
 * Settings used by an instance to exchange a central identity and create a local session.
 */
export type TerraAuthHandoffCompleteOptions = TerraAuthHandoffClientOptions & { auth: Auth<TerraAuthResolvedOptions>; secret: string };

/**
 * Exact callback registered for a Terra application in the central broker.
 */
export type TerraAuthHandoffBrokerClient = { callbackURL: string };

/**
 * Settings used by the central Terra Website to issue and exchange social identities.
 */
export type TerraAuthHandoffBrokerOptions = {
	auth: Auth<TerraAuthResolvedOptions>;
	database: TerraAuthQueryable;
	baseURL: string;
	providerIds: { google?: string; microsoft?: string };
	clients: Record<string, TerraAuthHandoffBrokerClient>;
};

/*//////////////////////////////////////////////////
API
//////////////////////////////////////////////////*/

/**
 * Creates a Better Auth instance using Terra's shared server configuration.
 *
 * @param options - Database, trusted origins, providers, and application hooks.
 *
 * @return The configured Better Auth instance.
 */
export function createTerraAuth(options: TerraAuthOptions): Auth<TerraAuthResolvedOptions>;

/**
 * Looks up whether an email has a verified user and credential account.
 *
 * @param database - Shared Better Auth database pool.
 * @param email - Email address to inspect.
 *
 * @return Account status for the email address.
 */
export function checkTerraAuthEmail(database: TerraAuthQueryable, email: string): Promise<TerraAuthEmailStatus>;

/**
 * Starts a same-origin local Docs handoff through Terra's central social sign-in broker.
 *
 * @param request - The local sign-in request.
 * @param options - Local database and broker settings.
 *
 * @return The broker URL and one-time state cookie.
 */
export function startTerraAuthHandoff(request: Request, options: TerraAuthHandoffClientOptions): Promise<Response>;

/**
 * Exchanges a broker handoff and establishes a local Better Auth session.
 *
 * @param request - The broker's form POST.
 * @param options - Local auth and database settings.
 *
 * @return Redirect response with a local session cookie.
 */
export function completeTerraAuthHandoff(request: Request, options: TerraAuthHandoffCompleteOptions): Promise<Response>;

/**
 * Handles central broker routes for a registered Terra application.
 *
 * @param request - The incoming request.
 * @param options - Central auth, provider, database, and callback registry settings.
 *
 * @return The broker response, or `null` when this package does not own the route.
 */
export function handleTerraAuthHandoffBrokerRequest(request: Request, options: TerraAuthHandoffBrokerOptions): Promise<Response | null>;
