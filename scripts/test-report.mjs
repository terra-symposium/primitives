/**
 * scripts/test-report.mjs
 * Runs one Styling test domain and upserts its JUnit cases into shared artifacts.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import pptxgen from 'pptxgenjs';

// COMPONENTS
import ExcelJS from 'exceljs';
/**
 * Creates the regular expression that identifies literal glob characters requiring escaping.
 *
 * @returns A fresh global matcher for regex metacharacters.
 */
const GU_REGEX = () => /[|\\{}()[\]^$+?.]/gu;

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const testPlan = JSON.parse(fs.readFileSync(path.join(root, 'config/tests.json'), 'utf8'));

// @terra-test-source styling.scripts.test-report.files-for-domain
/**
 * Expands the canonical suite ownership patterns to Node test files.
 *
 * @param domain - Suite name selected in the canonical test plan.
 *
 * @returns List of files owned by that suite.
 */
export function filesForDomain(domain) {
	const suite = testPlan.suites.find(
		// @terra-test-source styling.scripts.test-report.domain-suite-lookup
		e => e.name === domain,
	);
	if (!suite) throw new Error(`Unknown test domain: ${domain}`);
	return (suite.owns ?? suite.files ?? []).flatMap(
		// @terra-test-source styling.scripts.test-report.domain-pattern
		p => {
			const dir = path.dirname(p);
			const files = [];
			// @terra-test-source styling.scripts.test-report.visit-owned-tree
			const visit = currDir => {
				for (const entry of fs.readdirSync(path.join(root, currDir), { withFileTypes: true })) {
					const file = `${currDir}/${entry.name}`;
					if (entry.isDirectory()) visit(file);
					else if (entry.isFile()) files.push(file);
				}
			};
			visit(dir);
			return files
				.filter(
					// @terra-test-source styling.scripts.test-report.domain-filter
					f => matchesOwner(f, p) && /\.test\.(?:[cm]?js|[cm]?ts|tsx)$/u.test(f),
				)
				.map(
					// @terra-test-source styling.scripts.test-report.domain-path
					f => f,
				);
		},
	);
}

// @terra-test-source styling.scripts.test-report.matches-owner
/**
 * Matches a repository-relative test path against the plan's supported globs.
 *
 * @param file - Repository-relative test path.
 * @param pattern - Supported glob pattern declared by the suite.
 *
 * @returns Whether the path is owned by the glob.
 */
function matchesOwner(file, pattern) {
	let expr = '^';
	for (let index = 0; index < pattern.length; index++) {
		if (pattern[index] === '*') {
			if (pattern[index + 1] === '*') {
				index++;
				expr += '.*';
			} else expr += '[^/]*';
		} else expr += pattern[index].replace(GU_REGEX(), '\\$&');
	}
	return new RegExp(`${expr}$`, 'u').test(file);
}

// @terra-test-source styling.scripts.test-report.report-domain
/**
 * Resolves the reporting domain from the suite that owns a test file.
 *
 * @param file - Path whose result is being classified.
 * @param fallback - Domain to use when no owning suite matches.
 *
 * @returns Domain name from the canonical suite, or the fallback.
 */
function reportDomainForFile(file, fallback) {
	const owner = testPlan.suites.find(
		// @terra-test-source styling.scripts.test-report.owner-finder
		s =>
			(s.files ?? s.owns ?? []).some(
				// @terra-test-source styling.scripts.test-report.owner-pattern
				p => matchesOwner(file, p),
			),
	);
	return owner?.domain ?? owner?.name ?? fallback;
}

// @terra-test-source styling.scripts.test-report.infer-owned-file
/**
 * Infers an owned path when Playwright JUnit provides only the spec basename.
 *
 * @param className - Reported JUnit file or class name.
 * @param suiteName - Canonical suite selected for the current report.
 *
 * @returns Matching owned path or the unmodified class name.
 */
function inferOwnedFile(className, suiteName) {
	const suite = testPlan.suites.find(
		// @terra-test-source styling.scripts.test-report.suite-finder
		e => e.name === suiteName,
	);
	for (const pattern of suite?.owns ?? []) {
		const basenamePattern = pattern.split('/').at(-1) ?? '';
		if (new RegExp(`^${basenamePattern.replace(GU_REGEX(), '\\$&').replaceAll('*', '.*')}$`, 'u').test(className)) return pattern.replace(basenamePattern, className);
	}
	return className;
}

// @terra-test-source styling.scripts.test-report.decode
/**
 * Decodes the XML entities emitted in JUnit attributes and text.
 *
 * @param val XML attribute or text content.
 *
 * @return The decoded text.
 */
const decode = (val = '') => val.replaceAll('&quot;', '"').replaceAll('&apos;', "'").replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&');
// @terra-test-source styling.scripts.test-report.attribute
/**
 * Reads and decodes one named attribute from an XML element.
 *
 * @param tag XML opening tag.
 * @param name Attribute name to read.
 *
 * @return The decoded attribute value, or an empty string.
 */
const attr = (tag, name) => decode(tag.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1] || '');

// @terra-test-source styling.scripts.test-report.parse-junit
// hygiene-ignore single-use -- Keep the JUnit parser exported so its normalized record contract can be asserted independently of the CLI process.
/**
 * Converts JUnit test cases into stable Styling domain result records.
 *
 * @param xml JUnit XML produced by Node's test runner.
 * @param suiteName Owning Styling test suite.
 *
 * @return Parsed test case results.
 */
export const parseJUnit = (xml, suiteName) => {
	const records = [];
	for (const match of xml.matchAll(/<testcase\b[^>]*\/>|<testcase\b[^>]*>([\s\S]*?)<\/testcase>/g)) {
		const tag = match[0].slice(0, match[0].indexOf('>') + 1);
		const body = match[1] || '';
		const reportedFile = attr(tag, 'file').replaceAll('\\', '/');
		const className = attr(tag, 'classname').replaceAll('\\', '/');
		const file = reportedFile
			? (path.isAbsolute(reportedFile) ? path.relative(root, reportedFile) : reportedFile).replaceAll('\\', '/')
			: suiteName === 'browser'
				? className.includes('/')
					? className.startsWith('tests/')
						? className
						: `tests/${className}`
					: inferOwnedFile(className, suiteName)
				: className;
		const domain = reportDomainForFile(file, suiteName);
		const title = attr(tag, 'name') || 'unnamed test';
		records.push({
			domain,
			file: file || `tests/${domain}`,
			id: `${domain}/${file}/${title}`,
			title,
			status: /<(failure|error)\b/.test(body) ? 'failed' : /<skipped\b/.test(body) ? 'skipped' : 'passed',
			durationMs: Math.round((Number(attr(tag, 'time')) || 0) * 1000),
			error: decode(body.match(/<(?:failure|error)\b[^>]*>([\s\S]*?)<\/(?:failure|error)>/)?.[1] || ''),
		});
	}
	return records;
};

// @terra-test-source styling.scripts.test-report.merge
/**
 * Upserts executed test identities and optionally removes explicitly migrated files.
 *
 * @param prior Previously saved result records.
 * @param next New records from the selected domain.
 * @param opts Replacement and retirement paths supplied for an explicit migration.
 *
 * @return Merged and stably sorted result records.
 */
export const mergeTestResults = (prior, next, opts = {}) => {
	const identities = new Set(
		next.map(
			// @terra-test-source styling.scripts.test-report.next-identity
			r => r.id,
		),
	);
	const replacedPaths = new Set(opts.replaceFiles ?? []);
	const removedPaths = new Set(opts.removeFiles ?? []);
	return [
		...prior.filter(
			// @terra-test-source styling.scripts.test-report.prior-filter
			r => {
				const relativeFile = path.relative(root, path.resolve(root, r.file)).replaceAll('\\', '/');
				const normFile = relativeFile.startsWith('tests/') ? relativeFile : `tests/${relativeFile}`;
				return !identities.has(r.id) && !replacedPaths.has(r.file) && !replacedPaths.has(normFile) && !removedPaths.has(r.file) && !removedPaths.has(normFile);
			},
		),
		...next,
	].sort(
		// @terra-test-source styling.scripts.test-report.result-sort
		(a, b) => a.domain.localeCompare(b.domain) || a.id.localeCompare(b.id),
	);
};

// @terra-test-source styling.scripts.test-report.has-domain
/**
 * Returns whether the requested test domain exists in the canonical plan.
 *
 * @param domain - Requested suite name.
 *
 * @returns Whether the suite is registered in the plan.
 */
export function hasTestDomain(domain) {
	for (const suite of testPlan.suites) {
		if (suite.name === domain) return true;
	}
	return false;
}

// @terra-test-source styling.scripts.test-report.write-reports
// hygiene-ignore single-use -- Keep the report writer exported so tests can verify real workbook and deck updates in an isolated directory.
/**
 * Writes the keyed workbook and domain summary deck; the workbook contains the merge state.
 *
 * @param records Latest normalized test records.
 * @param outputDir Destination directory for the canonical artifacts.
 * @param opts Replacement files, retired files and visual captures for this run.
 *
 * @return Resolves after all artifacts are written.
 */
export const writeReports = async (records, outputDir = path.join(root, 'tests/results'), opts = {}) => {
	fs.mkdirSync(outputDir, { recursive: true });
	let prior = [];
	const visualCaptures = new Map();
	const visualCapturesInput = opts.screenshotsByFile ?? {};
	for (const [file, capture] of Object.entries(visualCapturesInput)) visualCaptures.set(file, capture);
	const workbookPath = path.join(outputDir, 'report.xlsx');
	if (fs.existsSync(workbookPath)) {
		const oldWorkbook = new ExcelJS.Workbook();
		await oldWorkbook.xlsx.readFile(workbookPath);
		const stateSheet = oldWorkbook.getWorksheet('_TestState');
		for (const sheet of oldWorkbook.worksheets) {
			for (const image of sheet.getImages()) {
				const row = image.range.tl.nativeRow + 1;
				const file = sheet.getCell(row, 2).value;
				const media = oldWorkbook.model.media[image.imageId];
				if (typeof file === 'string' && media?.buffer)
					visualCaptures.set(file, {
						buffer: media.buffer,
						extension: media.extension ?? 'png',
					});
			}
		}
		if (stateSheet) {
			for (let index = 2; index <= stateSheet.rowCount; index++) {
				const val = stateSheet.getCell(index, 1).value;
				if (typeof val !== 'string') throw new TypeError('Invalid Styling report state row');
				prior.push(JSON.parse(val));
			}
		} else {
			// Import the previous visible workbook once; legacy screenshot data cannot be recovered from it.
			for (const sheet of oldWorkbook.worksheets) {
				if (sheet.name === 'Summary') continue;
				for (let index = 2; index <= sheet.rowCount; index++) {
					const vals = sheet.getRow(index).values;
					if (!vals[1]) continue;
					prior.push({
						id: vals[1],
						domain: sheet.name,
						file: vals[2],
						title: vals[3],
						status: vals[4],
						durationMs: vals[5],
						error: vals[6] ?? '',
					});
				}
			}
		}
	}
	for (const [file, capture] of Object.entries(visualCapturesInput)) visualCaptures.set(file, capture);
	const merged = mergeTestResults(prior, records, opts);
	const wb = new ExcelJS.Workbook();
	const summary = wb.addWorksheet('Summary');
	summary.addRow(['Domain', 'Passed', 'Failed', 'Skipped', 'Total']);
	for (const domain of [
		...new Set(
			merged.map(
				// @terra-test-source styling.scripts.test-report.workbook-domain
				r => r.domain,
			),
		),
	]) {
		const rows = merged.filter(
			// @terra-test-source styling.scripts.test-report.workbook-domain-rows
			r => r.domain === domain,
		);
		summary.addRow([
			domain,
			rows.filter(
				// @terra-test-source styling.scripts.test-report.workbook-passed
				r => r.status === 'passed',
			).length,
			rows.filter(
				// @terra-test-source styling.scripts.test-report.workbook-failed
				r => r.status === 'failed',
			).length,
			rows.filter(
				// @terra-test-source styling.scripts.test-report.workbook-skipped
				r => r.status === 'skipped',
			).length,
			rows.length,
		]);
		const sheet = wb.addWorksheet(domain);
		sheet.addRow(['Test ID', 'File', 'Test', 'Status', 'Duration (ms)', 'Error', 'Evidence']);
		for (const row of rows) sheet.addRow([row.id, row.file, row.title, row.status, row.durationMs, row.error, '']);
		sheet.views = [{ state: 'frozen', ySplit: 1 }];
		for (const [index, row] of rows.entries()) {
			const screenshot = visualCaptures.get(row.file);
			const image = Buffer.isBuffer(screenshot) ? screenshot : (screenshot?.buffer ?? (typeof screenshot === 'string' && fs.existsSync(screenshot) ? fs.readFileSync(screenshot) : undefined));
			if (!image) continue;
			const width = image.readUInt32BE(16);
			const height = image.readUInt32BE(20);
			const scale = Math.min(160 / width, 90 / height);
			const imgSize = {
				width: Math.round(width * scale),
				height: Math.round(height * scale),
			};
			const worksheetRow = index + 2;
			sheet.getRow(worksheetRow).height = Math.ceil(imgSize.height * 0.75) + 6;
			sheet.addImage(
				wb.addImage({
					buffer: image,
					extension: typeof screenshot === 'object' && screenshot.extension ? screenshot.extension : 'png',
				}),
				{
					editAs: 'oneCell',
					ext: imgSize,
					tl: { col: 6, row: worksheetRow - 1 },
				},
			);
		}
	}
	const state = wb.addWorksheet('_TestState', { state: 'veryHidden' });
	state.addRow(['Result JSON']);
	for (const record of merged) state.addRow([JSON.stringify(record)]);
	for (const sheet of wb.worksheets) {
		sheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
		sheet.getRow(1).fill = {
			type: 'pattern',
			pattern: 'solid',
			fgColor: { argb: 'FF1F4E78' },
		};
		sheet.columns.forEach(
			// @terra-test-source styling.scripts.test-report.column-width
			(col, i) => {
				col.width = [42, 38, 42, 14, 16, 60, 22][i] || 18;
			},
		);
	}
	const tmpXlsx = path.join(os.tmpdir(), `styling-report-${process.pid}.xlsx`);
	await wb.xlsx.writeFile(tmpXlsx);
	fs.renameSync(tmpXlsx, path.join(outputDir, 'report.xlsx'));

	const pptx = new pptxgen();
	pptx.layout = 'LAYOUT_WIDE';
	pptx.author = 'Terra Styling test reporter';
	pptx.title = 'Styling test results';
	const visualResults = [];
	const seenVisualFiles = new Set();
	for (const result of merged) {
		const screenshot = visualCaptures.get(result.file);
		if (!screenshot || seenVisualFiles.has(result.file)) continue;
		seenVisualFiles.add(result.file);
		visualResults.push({ result, screenshot });
	}
	for (const { result, screenshot } of visualResults) {
		const slide = pptx.addSlide();
		slide.addText(`Styling · ${result.domain} · ${result.title}`, {
			x: 0.5,
			y: 0.35,
			w: 12,
			h: 0.5,
			fontSize: 20,
			bold: true,
			color: '1F4E78',
		});
		slide.addText(`${result.status.toUpperCase()} · ${result.id} · ${result.durationMs} ms`, { x: 0.6, y: 0.95, w: 12, h: 0.35, fontSize: 12, color: '333333' });
		slide.addText(`${result.file}${result.error ? `\n\n${result.error}` : ''}`, {
			x: 0.6,
			y: 1.35,
			w: 12,
			h: 0.6,
			fontSize: 10,
			color: '555555',
			valign: 'top',
		});
		if (Buffer.isBuffer(screenshot) || screenshot?.buffer)
			slide.addImage({
				data: `data:image/${screenshot.extension ?? 'png'};base64,${(Buffer.isBuffer(screenshot) ? screenshot : screenshot.buffer).toString('base64')}`,
				x: 2.15,
				y: 2.05,
				w: 9.03,
				h: 5.08,
			});
		else if (typeof screenshot === 'string' && fs.existsSync(screenshot)) slide.addImage({ path: screenshot, x: 2.15, y: 2.05, w: 9.03, h: 5.08 });
		else
			slide.addText('Expected screenshot is unavailable.', {
				x: 0.8,
				y: 3.8,
				w: 11.8,
				h: 0.5,
				fontSize: 16,
				color: '777777',
				align: 'center',
			});
	}
	if (!visualResults.length) {
		const slide = pptx.addSlide();
		slide.addText('Styling test evidence', {
			x: 0.7,
			y: 0.55,
			w: 12,
			h: 0.6,
			fontSize: 24,
			bold: true,
			color: '1F4E78',
		});
		slide.addText('No screenshot-backed visual tests ran in this update.', {
			x: 0.8,
			y: 1.35,
			w: 11.6,
			h: 0.5,
			fontSize: 16,
			color: '555555',
		});
	}
	const tmpPptx = path.join(os.tmpdir(), `styling-report-${process.pid}.pptx`);
	await pptx.writeFile({ fileName: tmpPptx });
	fs.renameSync(tmpPptx, path.join(outputDir, 'report.pptx'));
};

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	const domain = process.argv[2];
	if (!hasTestDomain(domain)) {
		console.error(`Usage: node scripts/test-report.mjs <${testPlan.suites.map(s => s.name).join('|')}>`);
		process.exit(2);
	}
	const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'styling-junit-'));
	try {
		const junit = path.join(temp, `${domain}.xml`);
		const result = spawnSync(
			process.execPath,
			[
				'--import',
				import.meta.resolve('tsx'),
				'--test',
				'--test-reporter=spec',
				'--test-reporter-destination=stdout',
				'--test-reporter=junit',
				`--test-reporter-destination=${junit}`,
				...filesForDomain(domain).map(
					// @terra-test-source styling.scripts.test-report.runner-path
					f => path.join(root, f),
				),
			],
			{
				cwd: root,
				stdio: ['inherit', 'inherit', 'inherit'],
				env: { ...process.env, TSX_TSCONFIG_PATH: 'config/tsconfig.json' },
			},
		);
		const records = fs.existsSync(junit) ? parseJUnit(fs.readFileSync(junit, 'utf8'), domain) : [];
		if (records.length)
			await writeReports(records, undefined, {
				replaceFiles: filesForDomain(domain),
				...(domain === 'tooling' ? { removeFiles: ['tests/tooling/hygiene-runner-commands.test.mjs'] } : {}),
			});
		else if (result.status === 0) console.error(`No JUnit test cases were found for ${domain}.`);
		process.exitCode = result.status ?? 1;
	} finally {
		fs.rmSync(temp, { recursive: true, force: true });
	}
}
