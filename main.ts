// Entry program for the make.fun bounty "Boost make.fun's newest posts
// on X" (boost-x-daily-20261203-0800).
//
// The real entry is POSTS.json in this directory: the four X posts that
// quote @makefunai pool posts for this round. This program's only job is
// to hand that file to the grader unchanged. It reads POSTS.json from the
// bot directory, refuses the run if the file does not have the shape the
// bounty requires, copies it into the output directory, and reads the copy
// back to prove the bytes survived. It never touches the network, and two
// runs always produce the same output.

import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const botDir = process.env.MAKEFUN_BOT_DIR ?? root;
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const file = join(botDir, "POSTS.json");
const data: unknown = JSON.parse(readFileSync(file, "utf8"));

if (typeof data !== "object" || data === null) {
  throw new Error("POSTS.json must hold an object like {\"posts\": [...]}");
}
const list = (data as { posts?: unknown }).posts;
if (!Array.isArray(list) || list.length < 1 || list.length > 4) {
  throw new Error("POSTS.json must list between 1 and 4 posts");
}
const postUrl = /^https:\/\/(x|twitter)\.com\/[^/]+\/status\/\d+$/;
const seen = new Set<string>();
for (const item of list) {
  const clean = typeof item === "string" ? item.split(/[?#]/)[0] : "";
  if (!postUrl.test(clean)) {
    throw new Error(`not an X post address: ${String(item)}`);
  }
  if (seen.has(clean)) {
    throw new Error(`the same post is listed twice: ${clean}`);
  }
  seen.add(clean);
}

mkdirSync(outDir, { recursive: true });
const dest = join(outDir, "POSTS.json");
copyFileSync(file, dest);
if (!readFileSync(file).equals(readFileSync(dest))) {
  throw new Error("the output POSTS.json does not match the shipped file");
}
