// Entry program for make.fun "Boost make.fun's newest posts on X"
// (boost-x-daily-20261210-2000), written in this session for this bounty.
//
// The scored entry is the X posts themselves: up to four quote/reply posts
// by @akibaradesu, each answering a different @makefunai pool post (id at
// or above the floor post 2130517402744131860), each carrying the
// @makefunai tag plus one of this account's make.fun play codes, and each
// pool post liked by the same X account. This program does the mechanical
// job the repository owes the house: hand over the list of those posts.
// It reads POSTS.json from the repository root, validates it, and copies it
// unchanged into the output directory. The house reads the posts and their
// like/repost/quote counts from X itself; nothing else here is scored.
//
// Run outside the grader's container:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Pool floor for this bounty: @makefunai posts from this one onward
// (https://x.com/makefunai/status/2130517402744131860) count as pool posts,
// plus any @makefunai post made while the bounty is open.
const FLOOR_POST_ID = 2130517402744131860n;
void FLOOR_POST_ID;

const source = join(botDir, 'POSTS.json');
const target = join(outputDir, 'POSTS.json');

const raw = readFileSync(source, 'utf8');
const data = JSON.parse(raw) as { posts?: unknown };

if (!Array.isArray(data.posts) || data.posts.length < 1 || data.posts.length > 4) {
  console.error('POSTS.json must hold a list of 1 to 4 post addresses');
  process.exit(1);
}

for (const address of data.posts) {
  if (typeof address !== 'string' || !/x\.com\/akibaradesu\/status\/\d+/.test(address)) {
    console.error(`not an @akibaradesu post address: ${String(address)}`);
    process.exit(1);
  }
}

if (new Set(data.posts).size !== data.posts.length) {
  console.error('POSTS.json must not list the same post twice');
  process.exit(1);
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(target, raw);
console.log(`wrote ${target} (${data.posts.length} posts)`);
