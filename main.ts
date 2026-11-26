// HomeLedger — the program that hands the Nguyen family budget site in.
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

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Copy the site and its screenshots into the output directory, creating it
// first. Screenshots are optional on disk but expected in the entry.
function copySite(fromDir, toDir) {
  mkdirSync(toDir, { recursive: true });
  cpSync(join(fromDir, 'app'), join(toDir, 'app'), { recursive: true });
  mkdirSync(join(toDir, 'screenshots'), { recursive: true });
  if (existsSync(join(fromDir, 'screenshots'))) {
    cpSync(join(fromDir, 'screenshots'), join(toDir, 'screenshots'), { recursive: true });
  }
}

copySite(here, out);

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

// Build the dossier from the copied site and write it beside it. The dossier
// is byte for byte what the kit's own library writes, so the gate can rebuild
// it and compare.
function writeDossier(outDir) {
  const dossier = buildDossier(outDir, DOSSIER_CAPS);
  writeFileSync(join(outDir, 'dossier.json'), dossier);
  return dossier.length;
}

writeDossier(out);
