// Finds the posts marked `checks: mhe` in their front matter.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const SERIES = "mhe";

// Markdown images: ![alt](target). The alt text may contain one level of [].
export const IMAGE = /!\[((?:[^\[\]]|\[[^\]]*\])*)\]\(([^)\s]+)[^)]*\)/g;

function frontMatter(source) {
  const block = source.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? "";
  const field = (name) =>
    block.match(new RegExp(`^${name}:\\s*["']?([^"'#\\n]*?)["']?\\s*(?:#.*)?$`, "m"))?.[1];
  return { checks: field("checks"), draft: field("draft") === "true" };
}

// All marked posts, or only the ones given as paths.
export function findPosts(onlyThese = []) {
  const marked = fs
    .readdirSync(path.join(ROOT, "content"), { recursive: true })
    .filter((file) => file.endsWith(".md"))
    .map((file) => path.posix.join("content", file.split(path.sep).join("/")))
    .map((file) => {
      const source = fs.readFileSync(path.join(ROOT, file), "utf8");
      return { file, source, ...frontMatter(source), findings: [] };
    })
    .filter((post) => post.checks === SERIES);
  if (!onlyThese.length) return marked;

  const wanted = onlyThese.map((file) => path.relative(ROOT, path.resolve(file)).split(path.sep).join("/"));
  const unknown = wanted.filter((file) => !marked.some((post) => post.file === file));
  if (unknown.length) throw new Error(`Not a post marked "checks: ${SERIES}": ${unknown.join(", ")}`);
  return marked.filter((post) => wanted.includes(post.file));
}
