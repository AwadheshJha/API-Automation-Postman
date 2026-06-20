#!/usr/bin/env node
/**
 * Newman Runner — run-tests.js
 * Usage:
 *   node scripts/run-tests.js [--env staging|production] [--bail] [--folder "Auth"]
 *
 * Examples:
 *   node scripts/run-tests.js
 *   node scripts/run-tests.js --env production
 *   node scripts/run-tests.js --folder "Authentication" --bail
 */

const newman = require('newman');
const path   = require('path');
const fs     = require('fs');

// ── CLI args ─────────────────────────────────────────────────────
const args     = process.argv.slice(2);
const env      = args[args.indexOf('--env')   + 1] || 'staging';
const bail     = args.includes('--bail');
const folderIdx = args.indexOf('--folder');
const folder   = folderIdx !== -1 ? args[folderIdx + 1] : undefined;

// ── Paths ─────────────────────────────────────────────────────────
const ROOT       = path.resolve(__dirname, '..');
const COLLECTION = path.join(ROOT, 'collections', 'users-api.collection.json');
const ENV_FILE   = path.join(ROOT, 'environments', `${env}.environment.json`);
const REPORTS    = path.join(ROOT, 'reports');

if (!fs.existsSync(ENV_FILE)) {
  console.error(`❌  Environment file not found: ${ENV_FILE}`);
  process.exit(1);
}

if (!fs.existsSync(REPORTS)) fs.mkdirSync(REPORTS, { recursive: true });

const timestamp = new Date().toISOString().replace(/[:.]/g, '-');

console.log(`\n🚀  Newman Runner`);
console.log(`   Environment : ${env}`);
console.log(`   Collection  : ${COLLECTION}`);
console.log(`   Folder      : ${folder || 'all'}`);
console.log(`   Bail on fail: ${bail}\n`);

// ── Run ───────────────────────────────────────────────────────────
newman.run(
  {
    collection:  COLLECTION,
    environment: ENV_FILE,
    folder,
    bail,
    reporters:   ['cli', 'htmlextra', 'junit'],
    reporter: {
      htmlextra: {
        export:          path.join(REPORTS, `report-${env}-${timestamp}.html`),
        title:           `API Test Report — ${env}`,
        darkTheme:       true,
        showMarkdownLinks: true,
        omitRequestBodies: false,
        showFolderDescription: true,
      },
      junit: {
        export: path.join(REPORTS, `junit-${env}-${timestamp}.xml`),
      },
    },
    timeout:          60_000,
    timeoutRequest:   15_000,
    timeoutScript:    5_000,
    color:            'on',
    insecure:         env !== 'production',
    envVar: [
      // Inject secrets from environment variables (CI-friendly)
      { key: 'ADMIN_EMAIL',    value: process.env.ADMIN_EMAIL    || '' },
      { key: 'ADMIN_PASSWORD', value: process.env.ADMIN_PASSWORD || '' },
    ],
  },
  (err, summary) => {
    if (err) {
      console.error('Newman runner error:', err);
      process.exit(1);
    }

    const { stats, failures } = summary.run;

    console.log('\n────────────────────────────────────────');
    console.log(`  Total requests : ${stats.requests.total}`);
    console.log(`  Passed         : ${stats.assertions.total - stats.assertions.failed}`);
    console.log(`  Failed         : ${stats.assertions.failed}`);
    console.log(`  Test scripts   : ${stats.testScripts.total}`);
    console.log('────────────────────────────────────────\n');

    if (failures && failures.length > 0) {
      console.error(`❌  ${failures.length} assertion(s) failed:`);
      failures.forEach((f, i) => {
        console.error(`   ${i + 1}. [${f.source?.name}] ${f.error?.message}`);
      });
      process.exit(1);
    }

    console.log('✅  All assertions passed!\n');
  }
);
