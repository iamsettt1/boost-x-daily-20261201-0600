// Entry for make.fun's "Boost make.fun's newest posts on X" bounty.
//
// The entry itself is the X posts listed in POSTS.json: up to four of our own
// posts, each quoting or directly replying to a different one of make.fun's
// newest posts on X. This program does nothing scored — it only hands the
// list over, copying POSTS.json from the repository root into the output
// directory byte-for-byte so the house can read it.
//
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Node 22+, standard library only. No network, no clock, no secrets.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function main(): void {
  const sourcePath = join(botDir, 'POSTS.json');
  const targetPath = join(outputDir, 'POSTS.json');

  // Read the list exactly as stored, then sanity-check its shape before
  // handing it on. The bytes written out are the bytes read in, untouched,
  // so two runs over the same repository produce identical output.
  const bytes = readFileSync(sourcePath);
  const parsed: unknown = JSON.parse(bytes.toString('utf8'));
  if (
    typeof parsed !== 'object' ||
    parsed === null ||
    !Array.isArray((parsed as { posts?: unknown }).posts) ||
    !(parsed as { posts: unknown[] }).posts.every((post) => typeof post === 'string')
  ) {
    throw new Error('POSTS.json must be an object with a "posts" array of strings');
  }

  mkdirSync(outputDir, { recursive: true });
  writeFileSync(targetPath, bytes);
}

try {
  main();
} catch (error) {
  console.error(`error: could not copy POSTS.json from ${botDir} to ${outputDir}: ${(error as Error).message}`);
  process.exit(1);
}
