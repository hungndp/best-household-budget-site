// HomeLedger v2 — the program that hands the Nguyen family budget site in.
//
// The site is plain static files under app/: an index page, a stylesheet, and
// ES modules that render six sections (dashboard, transactions, budget planner,
// savings goals, bills, reports) with hand-drawn SVG charts, no build step and
// no network request. This program copies app/ and screenshots/ from beside
// this file to the output directory and writes /output/dossier.json with
// buildDossier from vendor/makefun-frontend.ts, which the kit ships and which
// stays unchanged.
//
// Run it outside the grader with MAKEFUN_OUTPUT_DIR standing in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the
// bytes; the others refuse an entry the scorer would refuse (more than 4
// screenshots or one over 256 KiB; more than 993 files and directories in app/
// or 16 MiB of app files: app/ counts beside /output's own 1000-entry cap, its
// screenshots/ and dossier.json).
const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

// Copy one directory tree, creating the destination first.
function copyTree(fromDir, toDir) {
  mkdirSync(toDir, { recursive: true });
  cpSync(fromDir, toDir, { recursive: true });
}

// How many screenshots ship with the entry — the judge's first view of it.
function countScreenshots(dir) {
  if (!existsSync(dir)) return 0;
  return readdirSync(dir).filter((f) => /\.(png|jpe?g)$/i.test(f)).length;
}

// Copy the site and its screenshots into the output directory. Screenshots
// are optional on disk but expected in the entry, so a missing directory
// still leaves an empty one behind rather than failing the run.
function copySite(fromDir, toDir) {
  copyTree(join(fromDir, 'app'), join(toDir, 'app'));
  if (existsSync(join(fromDir, 'screenshots'))) {
    copyTree(join(fromDir, 'screenshots'), join(toDir, 'screenshots'));
  } else {
    mkdirSync(join(toDir, 'screenshots'), { recursive: true });
  }
}

// Build the dossier from the copied site and write it beside it. The dossier
// is byte for byte what the kit's own library writes, so the gate can rebuild
// it and compare. A dossier without its Totals block is not a dossier, so
// refuse to hand one in.
function writeDossier(outDir) {
  const dossier = buildDossier(outDir, DOSSIER_CAPS);
  if (!dossier.includes('Totals')) throw new Error('dossier has no Totals block');
  writeFileSync(join(outDir, 'dossier.json'), dossier);
  return dossier.length;
}

// The hand-in, in order: count what ships, copy the site, build the dossier.
// Any failure stops the run with a plain message instead of leaving a
// half-written /output behind for the grader to read.
function main() {
  try {
    const shots = countScreenshots(join(here, 'screenshots'));
    copySite(here, out);
    const dossierBytes = writeDossier(out);
    console.log(`HomeLedger v2: app + ${shots} screenshots copied, dossier ${dossierBytes} bytes`);
  } catch (err) {
    console.error(`HomeLedger v2 failed: ${err instanceof Error ? err.message : err}`);
    process.exit(1);
  }
}

main();
