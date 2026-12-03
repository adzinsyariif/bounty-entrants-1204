// Entry program for the make.fun most-entrants bounty
// "Bring the most people to the bounties you make on make.fun"
// (bounty-entrants-daily-20261203-1400).
//
// The entry itself is the sponsored bounty named in BOUNTY.json; this
// program only has to copy BOUNTY.json from the repository root into the
// output directory, where the grader reads it.
//
// The source path is resolved relative to this script file, so the
// program works no matter which folder the grader starts it from.

import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = dirname(fileURLToPath(import.meta.url));
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Look for BOUNTY.json next to this script first; the bot dir env var and
// the grader's /bot mount are fallbacks for other layouts.
const candidates = [
  join(scriptDir, 'BOUNTY.json'),
  ...(process.env.MAKEFUN_BOT_DIR ? [join(process.env.MAKEFUN_BOT_DIR, 'BOUNTY.json')] : []),
  '/bot/BOUNTY.json',
];

const source = candidates.find((p) => existsSync(p));
if (!source) {
  console.error(`BOUNTY.json not found; looked in: ${candidates.join(', ')}`);
  process.exit(1);
}

// Fail loudly here if the file is malformed, instead of at the gate.
let parsed: unknown;
try {
  parsed = JSON.parse(readFileSync(source, 'utf8'));
} catch (err) {
  console.error(`BOUNTY.json at ${source} is not valid JSON: ${(err as Error).message}`);
  process.exit(1);
}
const list = (parsed as { bounties?: unknown }).bounties;
if (!Array.isArray(list) || list.length === 0 || list.some((x) => typeof x !== 'string')) {
  console.error('BOUNTY.json must hold a non-empty "bounties" array of address strings');
  process.exit(1);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
copyFileSync(source, join(OUTPUT_DIR, 'BOUNTY.json'));
