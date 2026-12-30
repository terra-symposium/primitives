/**
 * packages/auth/src/docs-service.d.ts
 * Authentication package implementation and verification source.
 */
/*
 * packages/auth/src/docs-service.d.ts
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// TYPES
import type { DatabaseSync } from 'node:sqlite';
import type { Pool } from 'pg';
import type { createTerraAuth } from '@terra-symposium/auth/server';

/**
 * Access levels stored for Docs accounts.
 */
export type DocsServiceRole = 'reader' | 'editor' | 'owner';
/**
 * Read, write, and role-management capabilities for a Docs access level.
 */
export type DocsServiceRolePolicy = { read: boolean; write: boolean; manageUsers: boolean };
/**
 * Resolved configuration used by the shared Docs auth service.
 */
export type DocsServiceConfig = {
	enabled: boolean;
	secretEnv: string;
	workflow: 'form' | 'api';
	database: { provider: 'sqlite' | 'postgres'; pathEnv?: string; path?: string; urlEnv?: string };
	registration: { enabled: boolean };
	methods: { emailPassword: boolean };
	emailVerification: { required: boolean; smtpUrlEnv: string; fromEnv: string };
	providers: Record<'google' | 'microsoft' | 'github', { enabled: boolean; clientIdEnv: string; clientSecretEnv: string }>;
	warrants: { enabled: boolean };
	roles: Record<DocsServiceRole, DocsServiceRolePolicy>;
	firstAccountRole: 'owner';
	laterAccountRole: 'reader';
};
/**
 * Auth instance and lifecycle for a consumer's project database connection.
 */
export type DocsService = { auth: ReturnType<typeof createTerraAuth>; database: DatabaseSync | Pool; registrationEnabled: boolean; close: () => Promise<void> };
/**
 * Resolves Docs auth package settings and CI environment overrides.
 */
export function resolveDocsServiceConfig(settings?: Record<string, unknown>, env?: NodeJS.ProcessEnv): DocsServiceConfig;
/**
 * Opens the configured project database and creates the Docs auth service.
 */
export function openDocsAuthService(options: {
	config: DocsServiceConfig;
	baseURL: string;
	trustedOrigins: string[];
	secret: string;
	sendVerificationOTP?: (payload: { email: string; otp: string; type?: string }) => Promise<void>;
	env?: NodeJS.ProcessEnv;
}): Promise<DocsService>;
/**
 * Creates or reads the user's Docs access record.
 */
export function ensureDocsServiceAccess(
	database: DatabaseSync | Pool,
	provider: 'sqlite' | 'postgres',
	userId: string,
): Promise<{ role: DocsServiceRole; warrants: Array<{ path: string; permission: 'read' | 'write' }> }>;
/**
 * Resolves the effective read and write access for one Docs path.
 */
export function resolveDocsServicePathAccess(options: {
	role: DocsServiceRole;
	warrants?: Array<{ path: string; permission: 'read' | 'write' }>;
	path: string;
	warrantsEnabled?: boolean;
	roles?: Record<DocsServiceRole, DocsServiceRolePolicy>;
}): { read: boolean; write: boolean };
