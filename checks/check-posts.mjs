// Checks every post marked `checks: mhe` in its front matter.
//
//   npm run check                          all marked posts
//   npm run check -- content/blog/x.md     only the posts given
//
// Errors in a published post make the command fail. Errors in a draft and all
// warnings are only reported. The rules are explained in checks/style-guide.md.

import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SERIES = "mhe";

// ---------------------------------------------------------------- rules

// Applied to the LaTeX inside $...$ and $$...$$, with \text{...} removed.
const NOTATION_RULES = [
  [/(?<!\\(?:(?:big|Big|bigg|Bigg)[lrm]?|left|right|middle)?)\|/g, "use \\mid for conditioning, not |"],
  [/(?<![A-Za-z\\])E\s*(?:\\(?:big|Big|bigg|Bigg)l?|\\left)?\(/g, "use square brackets for expectations: E[Y], not E(Y)"],
  [/\*/g, "use \\times, \\cdot or a thin space (\\,) for multiplication, not *"],
  [/(?<![A-Za-z\\])(?:Cov|Var|Corr)(?![A-Za-z])/g, "write operator names upright, e.g. \\text{Cov}"],
];

// Applied to the prose, outside math.
const WORDING_RULES = [
  [/\bMost Harmless Econometrics\b/gi, 'the book is called "Mostly Harmless Econometrics"'],
  [/\blaw of iterations?\b/gi, 'use the full name, "law of iterated expectations"'],
  [/\bequals to\b/gi, 'write "equals" or "is equal to"'],
  [/->/g, "use the arrow →, not ->"],
];

const PLACEHOLDER_ALT = /^\s*(alt text|image|picture|screenshot|figure|todo)?\s*$/i;

// ---------------------------------------------------------------- text helpers

// Blank out text but keep every offset and line number the same.
const blank = (text) => text.replace(/[^\n]/g, " ");
const lineAt = (text, index) => text.slice(0, index).split("\n").length;
const MATH = /\$\$[\s\S]*?\$\$|(?<!\\)\$[^$\n]+?\$/g;
const IMAGE = /!\[((?:[^\[\]]|\[[^\]]*\])*)\]\(([^)\s]+)[^)]*\)/g;

function splitPost(source) {
  const noFrontMatter = source.replace(/^---\r?\n[\s\S]*?\r?\n---/, blank);
  const noCode = noFrontMatter.replace(/```[\s\S]*?```/g, blank).replace(/`[^`\n]+`/g, blank);
  const math = [...noCode.matchAll(MATH)].map((m) => ({
    tex: m[0],
    index: m.index,
    display: m[0].startsWith("$$"),
  }));
  return { body: noCode, math, prose: noCode.replace(MATH, blank) };
}

// Letters and digits only, so that quotes, dashes and spacing cannot matter.
const squash = (text) => text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");

const decode = (html) =>
  html
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&amp;/g, "&")
    .replace(/&[a-z]+;/gi, " ");

// ---------------------------------------------------------------- posts

function frontMatter(source) {
  const block = source.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? "";
  const field = (name) =>
    block.match(new RegExp(`^${name}:\\s*["']?([^"'#\\n]*?)["']?\\s*(?:#.*)?$`, "m"))?.[1];
  return { checks: field("checks"), draft: field("draft") === "true" };
}

function findPosts(onlyThese) {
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

function report(post, level, line, check, message) {
  const repeated = post.findings.some((f) => f.line === line && f.check === check && f.message === message);
  if (!repeated) post.findings.push({ level, line, check, message });
}

// ---------------------------------------------------------------- checks on the source

function checkMathSource(post) {
  const { body, math, prose } = post.parts;
  for (const { tex, index } of math) {
    const visible = tex.replace(/\\text\{[^{}]*\}/g, blank);
    for (const [pattern, message] of NOTATION_RULES)
      for (const hit of visible.matchAll(pattern))
        report(post, "error", lineAt(body, index + hit.index), "notation", message);
    const words = visible.match(/(?<![\\{A-Za-z])[A-Za-z]{2,} [A-Za-z]{2,}(?![}A-Za-z])/)?.[0];
    if (words)
      report(post, "error", lineAt(body, index), "math", `"${words}" is being read as a formula. Write prices as \\$5, or wrap words in \\text{...}`);
  }
  const text = prose.replace(IMAGE, blank).replace(/\]\([^)]*\)/g, blank);
  for (const hit of text.matchAll(/(?<!\\)\$/g))
    report(post, "error", lineAt(text, hit.index), "math", "a $ has no partner on this line (write \\$ for a dollar sign)");
  for (const hit of text.matchAll(/\\[a-zA-Z]{2,}|\\,|(?<![\w/.-])[A-Za-z]_(?:\{|[A-Za-z0-9]\b)/g))
    report(post, "error", lineAt(text, hit.index), "math", `"${hit[0]}" looks like math outside $...$`);
}

function checkWording(post) {
  const text = post.parts.prose.replace(IMAGE, blank);
  for (const [pattern, message] of WORDING_RULES)
    for (const hit of text.matchAll(pattern)) report(post, "error", lineAt(text, hit.index), "wording", message);

  // "3.1.1" on its own could be a section, a theorem or a figure.
  const number = "\\d+(?:\\.\\d+)+";
  const labelled = new RegExp(
    `\\b(?:theorem|figure|section|formula|equation|table|chapter)s?\\s+${number}(?:(?:,\\s*(?:and\\s+)?|\\s+(?:and|to|or)\\s+)${number})*`,
    "gi",
  );
  const rest = text.replace(/^#.*$/gm, blank).replace(labelled, blank);
  for (const hit of rest.matchAll(/(?<![\w.$])\d+\.\d+\.\d+(?![\w])/g))
    report(post, "warning", lineAt(rest, hit.index), "wording", `say what ${hit[0]} is, e.g. "Theorem ${hit[0]}" or "section ${hit[0]}"`);
}

function checkImages(post) {
  const folder = path.dirname(path.join(ROOT, post.file));
  for (const [, alt, target] of post.parts.body.matchAll(IMAGE)) {
    const line = lineAt(post.parts.body, post.parts.body.indexOf(`](${target}`));
    if (PLACEHOLDER_ALT.test(alt)) report(post, "error", line, "image", `${target} needs a real description`);
    if (/^(?:https?:)?\/\//.test(target) || target.startsWith("/")) continue;
    const file = path.join(folder, decodeURI(target));
    if (!fs.existsSync(file)) {
      report(post, "error", line, "image", `${target} does not exist`);
    } else if (spawnSync("git", ["ls-files", "--error-unmatch", file], { cwd: ROOT }).status !== 0) {
      report(post, "warning", line, "image", `${target} is not in git yet, so it would be missing from the live site`);
    }
  }
}

// ---------------------------------------------------------------- checks on the built page

function buildSite() {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), "check-posts-"));
  const options = { cwd: ROOT, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 };
  const build = spawnSync("hugo", ["--buildDrafts", "--buildFuture", "--destination", out], options);
  if (build.error) throw new Error(`Could not run hugo: ${build.error.message}`);
  if (build.status !== 0) throw new Error(`The site does not build:\n${build.stdout}${build.stderr}`);

  const base = new URL(fs.readFileSync(path.join(ROOT, "config.yaml"), "utf8").match(/^baseURL:\s*(\S+)/m)[1]);
  const urls = new Map();
  for (const row of execFileSync("hugo", ["list", "all"], options).split("\n")) {
    const file = row.match(/^"?([^",]+)/)?.[1];
    const url = row.match(/,(https?:\/\/[^,]+),/)?.[1];
    if (file && url) urls.set(file, new URL(url));
  }
  return { out, base, urls };
}

function checkBuiltPage(post, site) {
  const url = site.urls.get(post.file);
  const toFile = (u) => path.join(site.out, decodeURIComponent(u.pathname).slice(site.base.pathname.length));
  const page = url && path.join(toFile(url), "index.html");
  if (!page || !fs.existsSync(page)) return report(post, "error", 1, "build", "Hugo did not build a page for this post");
  const html = fs.readFileSync(page, "utf8").replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, "");
  const { body, math, prose } = post.parts;

  // Formulas KaTeX could not read.
  const broken = [...html.matchAll(/<(?:span|code) class="katex-error"(?: title="([^"]*)")?[^>]*>([\s\S]*?)<\/(?:span|code)>/g)];
  for (const [, reason = "", tex] of broken) {
    const found = math.find((m) => squash(m.tex) === squash(decode(tex)));
    const message = decode(reason).replace(/^ParseError: KaTeX parse error: /, "").replace(/\s+/g, " ");
    report(post, "error", found ? lineAt(body, found.index) : 1, "math", `formula does not render. ${message}`.trim());
  }
  for (const [, command] of html.matchAll(/mathcolor="#cc0000"><mtext>([^<]*)<\/mtext>/g)) {
    const index = body.indexOf(decode(command));
    report(post, "error", index < 0 ? 1 : lineAt(body, index), "math", `unknown LaTeX command ${decode(command)}`);
  }
  const expected = math.filter((m) => m.display).length;
  const built =
    (html.match(/<math[^>]*display="block"/g) ?? []).length +
    broken.filter(([, , tex]) => math.some((m) => m.display && squash(m.tex) === squash(decode(tex)))).length;
  if (built !== expected) report(post, "error", 1, "math", `${expected} displayed equations in the post, ${built} on the page`);

  // Text that is in the post but not on the page.
  const shown = squash(decode(html.replace(/<math[\s\S]*?<\/math>/g, " ").replace(/<[^>]+>/g, "")));
  const lines = body.split("\n");
  const visible = body
    .replace(MATH, (m) => (m.startsWith("$$") ? blank(m) : "\u0000".repeat(m.length)))
    .replace(IMAGE, blank)
    .replace(/\]\([^)\n]*\)/g, "]")
    .replace(/<[^>\n]+>/g, " ")
    .split("\n");
  visible.forEach((text, i) => {
    const pieces = text.replace(/^\s*(?:\d+\.|[-*+]|#+|>)\s/, "").split(/\u0000+|\|/).map(squash);
    if (!pieces.some((piece) => piece.length > 3 && !shown.includes(piece))) return;
    const nextToMath = lines[i].includes("$$") || lines.slice(i + 1).find((l, k) => !l.trim() || l.includes("$$"))?.includes("$$");
    const hint = nextToMath ? " Put a blank line before the $$ and keep the $$ on its own line." : "";
    report(post, "error", i + 1, "math", `this line is missing from the built page.${hint}`);
  });

  // Links to other pages of this site. External links are not followed.
  for (const hit of prose.replace(IMAGE, blank).matchAll(/\]\(([^)\s]+)[^)]*\)/g)) {
    const target = new URL(hit[1], url);
    if (target.origin !== url.origin || !target.pathname.startsWith(site.base.pathname)) continue;
    const file = toFile(target);
    const exists = fs.existsSync(path.join(file, "index.html")) || (fs.existsSync(file) && fs.statSync(file).isFile());
    if (!exists) report(post, "error", lineAt(prose, hit.index), "link", `${hit[1]} does not lead to a page on this site`);
  }
}

// ---------------------------------------------------------------- spelling and grammar

function checkSpelling(posts) {
  const bin = path.join(ROOT, "node_modules", "cspell", "bin.mjs");
  const args = ["lint", "--no-progress", "--no-summary", "--no-color", "--config", "checks/cspell.json"];
  const run = spawnSync(process.execPath, [bin, ...args, ...posts.map((p) => p.file)], { cwd: ROOT, encoding: "utf8" });
  const hits = [...run.stdout.matchAll(/^(.+?):(\d+):\d+ - Unknown word \((.+?)\)(?:.*?fix: \((.+?)\))?/gm)];
  if (run.error || (run.status !== 0 && !hits.length)) throw new Error(`cspell failed:\n${run.stdout}${run.stderr}`);
  for (const [, file, line, word, fix] of hits) {
    const post = posts.find((p) => path.resolve(ROOT, file) === path.join(ROOT, p.file));
    const hint = fix ? `Did you mean "${fix}"?` : "Fix it, or add it to checks/cspell.json if it is correct.";
    report(post, "error", Number(line), "spelling", `unknown word "${word}". ${hint}`);
  }
}

async function checkGrammar(posts) {
  const { LocalLinter } = await import("harper.js");
  const { binary } = await import("harper.js/binary");
  const linter = new LocalLinter({ binary });
  // Harper's other rules raise too many false alarms on text with formulas.
  const kinds = new Set(["Agreement", "Miscellaneous", "Repetition"]);
  for (const post of posts) {
    const text = post.parts.body
      .replace(MATH, (m) => (m.startsWith("$$") ? m.replace(/[^\n]/g, "") : "X"))
      .replace(IMAGE, "");
    for (const lint of await linter.lint(text, { language: "markdown" })) {
      if (!kinds.has(lint.lint_kind())) continue;
      const { start, end } = lint.span();
      const quote = text.slice(Math.max(0, start - 20), end + 20).replace(/\s+/g, " ").trim();
      report(post, "warning", lineAt(text, start), "grammar", `"…${quote}…" ${lint.message()}`);
    }
  }
}

// ---------------------------------------------------------------- run

async function main() {
  const posts = findPosts(process.argv.slice(2));
  if (!posts.length) return console.log(`No posts are marked "checks: ${SERIES}".`);
  for (const post of posts) post.parts = splitPost(post.source);

  const site = buildSite();
  try {
    for (const post of posts) {
      checkMathSource(post);
      checkWording(post);
      checkImages(post);
      checkBuiltPage(post, site);
    }
  } finally {
    fs.rmSync(site.out, { recursive: true, force: true });
  }
  checkSpelling(posts);
  await checkGrammar(posts);

  const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
  let blocking = 0;
  for (const post of posts) {
    const count = (level) => post.findings.filter((f) => f.level === level).length;
    if (!post.draft) blocking += count("error");
    console.log(`\n${post.file} (${post.draft ? "draft" : "published"}): ${plural(count("error"), "error")}, ${plural(count("warning"), "warning")}`);
    for (const f of post.findings.sort((a, b) => a.line - b.line))
      console.log(`  line ${String(f.line).padEnd(4)} ${f.level.padEnd(7)} ${f.check.padEnd(8)} ${f.message}`);
  }
  console.log(blocking ? `\nFAILED: fix the errors in published posts before you push.` : `\nPASSED`);
  process.exitCode = blocking ? 1 : 0;
}

main().catch((error) => {
  console.error(`The check could not run. ${error.message}`);
  process.exitCode = 2;
});
