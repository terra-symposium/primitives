/**
 * packages/auth/tests/playwright.config.ts
 * Authentication package implementation and verification source.
 */
/*
 * packages/auth/tests/playwright.config.ts
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import { defineConfig, devices } from '@playwright/test';

const baseURL = process.env.AUTH_TEST_URL?.trim() || 'http://127.0.0.1:39773';

export default defineConfig({
	testDir: '.',
	testMatch: '*.spec.ts',
	fullyParallel: true,
	reporter: 'list',
	use: { baseURL, ...devices['Desktop Chrome'] },
	webServer: { command: 'pnpm exec vite fixture --host 127.0.0.1 --port 39773 --strictPort', url: 'http://127.0.0.1:39773', reuseExistingServer: true },
});
