// Remembers which version of each post has been reviewed with /check-post.
//
//   node checks/review.mjs status [post...]
//   node checks/review.mjs record <post> <fingerprint> [--dismiss "finding: reason"]...
//   node checks/review.mjs check             fails if a published post needs a review
//
// The fingerprint covers the text and the images. Changing `draft:` or
// `checks:`, or only spacing, does not change it.

import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { IMAGE, ROOT, findPosts } from "./posts.mjs";

const RECORDS = path.join(ROOT, "checks", "reviews.json");
const readRecords = () => (fs.existsSync(RECORDS) ? JSON.parse(fs.readFileSync(RECORDS, "utf8")) : {});
const hash = (data) => createHash("sha256").update(data).digest("hex").slice(0, 12);

// Paragraphs with their line numbers, plus the local images they show.
function snapshot(post) {
  const blocks = [];
  let current = null;
  post.source.split(/\r?\n/).forEach((text, i) => {
    const line = text.trimEnd();
    if (!line) return void (current = null);
    if (i < 20 && /^(draft|checks):/.test(line)) return;
    if (!current) blocks.push((current = { line: i + 1, text: "" }));
    current.text += line + "\n";
  });
  for (const block of blocks) block.hash = hash(block.text);

  const folder = path.dirname(path.join(ROOT, post.file));
  const images = {};
  for (const [, , target] of post.source.matchAll(IMAGE)) {
    const file = path.join(folder, decodeURI(target));
    if (!/^(?:https?:)?\//.test(target) && fs.existsSync(file)) images[target] = hash(fs.readFileSync(file));
  }
  const fingerprint = hash(JSON.stringify([blocks.map((b) => b.hash), images]));
  return { blocks, images, fingerprint };
}

function status(files) {
  const records = readRecords();
  for (const post of findPosts(files)) {
    const now = snapshot(post);
    const before = records[post.file];
    console.log(`\n${post.file} (${post.draft ? "draft" : "published"})`);
    console.log(`  fingerprint: ${now.fingerprint}`);
    if (!before) {
      console.log("  never reviewed");
      continue;
    }
    if (before.fingerprint === now.fingerprint) {
      console.log(`  up to date, reviewed ${before.reviewed}`);
    } else {
      console.log(`  CHANGED since the review on ${before.reviewed}`);
      const known = new Set(before.blocks.split(" "));
      const changed = now.blocks.filter((block) => !known.has(block.hash));
      for (const block of changed) console.log(`    line ${block.line}: ${block.text.slice(0, 90).replace(/\n/g, " ")}`);
      for (const name of Object.keys(now.images))
        if (before.images[name] !== now.images[name]) console.log(`    image ${name}`);
      const current = new Set(now.blocks.map((block) => block.hash));
      const gone = [...known].filter((h) => !current.has(h)).length;
      if (gone > changed.length) console.log(`    paragraphs removed: at least ${gone - changed.length}`);
      if (!changed.length && !gone) console.log("    paragraphs were moved or repeated, or an image was removed");
    }
    for (const note of before.dismissed) console.log(`  dismissed earlier: ${note}`);
  }
}

// Used before a push. Drafts that need a review are listed but do not fail.
function check() {
  const records = readRecords();
  const outdated = findPosts().filter((post) => records[post.file]?.fingerprint !== snapshot(post).fingerprint);
  if (!outdated.length) return console.log("\nPASSED: every post was reviewed in its current version.");
  status(outdated.map((post) => path.join(ROOT, post.file)));
  const blocking = outdated.filter((post) => !post.draft).length;
  console.log(blocking ? "\nFAILED: published posts need a review." : "\nPASSED: only drafts still need a review.");
  process.exitCode = blocking ? 1 : 0;
}

function record([file, fingerprint, ...rest]) {
  const dismissed = [];
  while (rest.length) {
    if (rest.shift() !== "--dismiss" || !rest.length) throw new Error('Use --dismiss "finding: reason"');
    dismissed.push(rest.shift());
  }
  if (!file || !fingerprint) throw new Error("Use: node checks/review.mjs record <post> <fingerprint>");
  const [post] = findPosts([file]);
  const now = snapshot(post);
  if (now.fingerprint !== fingerprint)
    throw new Error(`Not recorded: ${post.file} is now ${now.fingerprint}, so it changed after it was reviewed.`);
  const automatic = spawnSync(process.execPath, [path.join(ROOT, "checks", "check-posts.mjs"), "--strict", path.join(ROOT, post.file)], {
    encoding: "utf8",
  });
  if (automatic.status !== 0) throw new Error(`Not recorded: the automatic checks do not pass.\n${automatic.stdout}${automatic.stderr}`);

  const records = readRecords();
  const today = new Date();
  records[post.file] = {
    reviewed: new Date(today - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10),
    fingerprint,
    dismissed: [...new Set([...(records[post.file]?.dismissed ?? []), ...dismissed])],
    images: now.images,
    blocks: now.blocks.map((block) => block.hash).join(" "),
  };
  fs.writeFileSync(RECORDS, JSON.stringify(records, null, 2) + "\n");
  console.log(`Recorded: ${post.file} was reviewed as ${fingerprint}.`);
}

try {
  const [command, ...rest] = process.argv.slice(2);
  if (command === "status") status(rest);
  else if (command === "record") record(rest);
  else if (command === "check") check();
  else throw new Error("Use: node checks/review.mjs status, check, or record <post> <fingerprint>");
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
