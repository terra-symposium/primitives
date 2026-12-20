/**
 * packages/auth/tests/service-types.ts
 * Authentication package implementation and verification source.
 */
/*
 * packages/auth/tests/service-types.ts
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import { resolveDocsServiceConfig } from '@terra-symposium/auth/docs/service';
const mode: 'form' | 'api' = resolveDocsServiceConfig({ enabled: true }, {}).workflow;
void mode;
