/**
 * packages/auth/src/docs.d.ts
 * Authentication package implementation and verification source.
 */
/*
 * packages/auth/src/docs.d.ts
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// TYPES
import type { TerraAuthOptions } from './server.mjs';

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

export function resolveDocsAuthConfig(settings?: Record<string, unknown>, env?: Record<string, string | undefined>): DocsAuthConfig;

export function createDocsAuth(options: {
	settings?: Record<string, unknown>;
	database: NonNullable<TerraAuthOptions['database']>;
	sendVerificationOTP?: TerraAuthOptions['sendVerificationOTP'];
	baseURL?: string;
	trustedOrigins?: string[];
	secret?: string;
	env?: Record<string, string | undefined>;
}): { auth: ReturnType<typeof import('./server.mjs').createTerraAuth>; config: DocsAuthConfig };
export function guardDocsAuthRequest(request: { path: string; method?: string }, config: DocsAuthConfig, runtime?: { mailerConfigured?: boolean }): { status: number; message: string } | null;

export function ensureDocsAccessSchema(database: object, provider?: 'sqlite' | 'postgres'): Promise<void>;
export function getDocsAuthAccess(database: object, userId: string, provider?: 'sqlite' | 'postgres'): Promise<{ role: string; warrants: string }>;
export function getDocsPathAccess(access: { role?: string; warrants?: string | unknown[] }, pagePath: string, config: DocsAuthConfig): { read: boolean; write: boolean };

export function renderDocsAuthPage(options: { appName?: string; config: DocsAuthConfig; stylesheets?: string[]; themeStyle?: string }): string;
