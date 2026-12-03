// Boost-X daily entry for make.fun bounty boost-x-daily-20261203-0800
// (Node 22, standard library only). Pool floor post:
// https://x.com/makefunai/status/2127714998575321542
//
// The entry is the posts themselves: up to 4 of your own posts on X, each
// quoting or replying directly to a different one of make.fun's newest posts
// on x.com/makefunai, with make.fun / @makefunai and your play code in each
// post's own words, and a like on each make.fun post answered. This program
// only hands the list in: it reads POSTS.json from the repository root and
// copies it byte-for-byte to the output directory, then exits 0. The house
// reads POSTS.json from the repository and the posts' counts from X itself;
// nothing this program writes is scored.
//
// Layout outside the grader: MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR stand
// in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const POSTS_PATH = join(BOT_DIR, 'POSTS.json');

function fail(message) {
  console.error(`POSTS.json rejected: ${message}`);
  process.exit(1);
}

// Validate the shape before copying: {"posts": [...]} with 1-4 entries,
// each either null (placeholder slot, not yet filled in — the entry is
// only submitted once real post URLs replace every null) or a status URL
// on x.com / twitter.com. Anything else is refused at build time, not by
// the house at submit time.
let raw;
try {
  raw = readFileSync(POSTS_PATH, 'utf8');
} catch (err) {
  fail(`could not be read from ${POSTS_PATH}: ${err.message}`);
}

let parsed;
try {
  parsed = JSON.parse(raw);
} catch (err) {
  fail(`is not valid JSON: ${err.message}`);
}

if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
  fail('must be an object {"posts": [...]}');
}
if (!Array.isArray(parsed.posts)) {
  fail('"posts" must be an array');
}
if (parsed.posts.length < 1 || parsed.posts.length > 4) {
  fail(`"posts" must name 1 to 4 posts, got ${parsed.posts.length}`);
}
const STATUS_URL = /^https:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\/([^/]+\/status\/\d+|i\/web\/status\/\d+)\/?([?#].*)?$/;
const seen = new Set();
for (const entry of parsed.posts) {
  if (entry !== null && (typeof entry !== 'string' || !STATUS_URL.test(entry))) {
    fail(`entry ${JSON.stringify(entry)} is not null or an x.com/twitter.com status URL`);
  }
  if (typeof entry === 'string') {
    const id = entry.match(/\/status\/(\d+)/)[1];
    if (seen.has(id)) fail(`post ${id} is named twice`);
    seen.add(id);
  }
}

mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  copyFileSync(POSTS_PATH, join(OUTPUT_DIR, 'POSTS.json'));
} catch (err) {
  fail(`could not be copied to ${OUTPUT_DIR}: ${err.message}`);
}
