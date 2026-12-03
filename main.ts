// Boost make.fun's newest posts on X — entry program.
//
// The entry itself is the list of X posts in POSTS.json, which sits beside
// this file in the repository root. The grader runs this program twice and
// expects the same bytes out both times, so the whole job is deliberately
// boring: read POSTS.json, check it has the shape the bounty asks for, and
// copy it untouched into the output directory. Nothing here talks to the
// network and nothing is scored on what this program writes; make.fun reads
// POSTS.json from the repository itself.

import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

// The runner hands us the repository in MAKEFUN_BOT_DIR and a place to write
// in MAKEFUN_OUTPUT_DIR; both are plain paths (data, not code), and each has
// a sensible default when the program is run by hand.
const botDir = process.env.MAKEFUN_BOT_DIR ?? here;
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const source = join(botDir, "POSTS.json");
const parsed: unknown = JSON.parse(readFileSync(source, "utf8"));

if (
  typeof parsed !== "object" ||
  parsed === null ||
  !Array.isArray((parsed as { posts?: unknown }).posts)
) {
  throw new Error("POSTS.json must be an object of the form {\"posts\": [...]}");
}

const posts = (parsed as { posts: unknown[] }).posts;
if (posts.length < 1 || posts.length > 4) {
  throw new Error(`POSTS.json must name 1 to 4 posts, found ${posts.length}`);
}
for (const post of posts) {
  if (typeof post !== "string" || !/^https:\/\/(x|twitter)\.com\/[^/]+\/status\/\d+$/.test(post.split(/[?#]/)[0])) {
    throw new Error(`POSTS.json holds an address that is not an X post: ${String(post)}`);
  }
}

mkdirSync(outputDir, { recursive: true });
const target = join(outputDir, "POSTS.json");
copyFileSync(source, target);

// Read the copy back and compare bytes: the run only counts when the output
// is exactly the file the repository ships, so a short or torn write fails
// loudly here instead of silently at grading time.
const shipped = readFileSync(source);
const written = readFileSync(target);
if (!shipped.equals(written)) {
  throw new Error("the copied POSTS.json differs from the repository's file");
}
