// NationAtlas — a national statistics site: 16 countries x 13 indicators x 2015-2024, all figures from World Bank
// Open Data. The site itself lives in this directory's app/ folder (plain static files, opened at app/index.html,
// no build step, nothing fetched over the network at runtime). This program hands it in: it copies app/ and
// screenshots/ from beside this file to /output and writes /output/dossier.json, the summary the judge reads, with
// the vendored make.fun library. Leave vendor/makefun-frontend.ts as it is: the scorer requires dossier.json to be
// byte for byte what its own copy writes. buildDossier below is called with the scorer's own caps (see reference/
// gate.json) so an oversized entry is refused here, under the same limits, instead of failing at grading.
//
// A starting point, not a winner: a plain recipe collection, a list of recipes and a page for each. Build the site the
// brief asks for in app/ (its content, ease of use, a phone layout, its look), put 3 or 4 PNG or JPEG screenshots of
// it running in screenshots/ (the first by name is the cover; one may be a 390 x 844 phone view; shots.json says which
// views this starter's were taken of), and run it.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
const appDir = join(here, 'app');
if (!existsSync(appDir)) throw new Error(`NationAtlas entry is missing its site folder: ${appDir} does not exist`);
cpSync(appDir, join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the bytes; the others refuse an entry the
// scorer would refuse (more than 4 screenshots or one over 256 KiB; more than 993 files and directories in app/ or
// 16 MiB of app files: app/ counts beside /output's own 1000-entry cap, its screenshots/ and dossier.json).
const dossier = buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 });
const dossierPath = join(out, 'dossier.json');
writeFileSync(dossierPath, dossier);
console.log(`NationAtlas dossier written to ${dossierPath} (${Buffer.byteLength(dossier)} bytes)`);
