/**
 * scripts/test-report.d.mts
 * Type declarations for the Styling test reporter adapter.
 */

/*//////////////////////////////////////////////////
TYPES
//////////////////////////////////////////////////*/

/**
 * Normalized case result written to Styling's stable evidence files.
 */
export type TestResult = { domain: string; file: string; id: string; title: string; status: 'passed' | 'failed' | 'skipped'; durationMs: number; error: string };

/**
 * Returns the unit-test paths owned by a configured report domain.
 *
 * @param domain Configured manifest suite name.
 *
 * @return Repository-relative test filenames.
 */
export function filesForDomain(domain: string): string[];

/**
 * Checks whether a report domain exists in the manifest.
 *
 * @param domain Candidate manifest suite name.
 *
 * @return Whether the suite is configured.
 */
export function hasTestDomain(domain: string): boolean;

/**
 * Parses Node JUnit output into one record per test case.
 *
 * @param xml JUnit output from Node's test runner.
 * @param domain Executed manifest suite name; the file owner selects the report domain.
 *
 * @return Normalized test records.
 */
export function parseJUnit(xml: string, domain: string): TestResult[];

/**
 * Upserts executed identities and removes explicitly migrated file paths.
 *
 * @param prior Previously saved test records.
 * @param next New records for the selected domain.
 * @param opts Previously executed paths to replace or retired paths to remove.
 *
 * @return Merged records sorted by domain and identity.
 */
export function mergeTestResults(prior: TestResult[], next: TestResult[], opts?: { replaceFiles?: string[]; removeFiles?: string[] }): TestResult[];

/**
 * Writes the canonical workbook, deck, and keyed run state.
 *
 * @param records Normalized test records to write.
 * @param outputDir Artifact output directory.
 * @param opts Executed files to replace and migrated paths to remove.
 *
 * @return Resolves when the artifacts have been written.
 */
export function writeReports(
	records: TestResult[],
	outputDir?: string,
	opts?: { replaceFiles?: string[]; removeFiles?: string[]; screenshotsByFile?: Record<string, string | Buffer | { buffer: Buffer; extension?: 'png' | 'jpeg' | 'gif' }> },
): Promise<void>;
