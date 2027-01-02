// Looks things up in the Mostly Harmless Econometrics PDF (March 2008 manuscript).
//
//   node checks/book.mjs search "iterated expectations"    pages that mention it
//   node checks/book.mjs page 24                           text and picture of page 24
//
// Page numbers are the ones printed in the manuscript. The PDF is not part of
// this repo: checks/local.json says where it is, e.g. { "book": "/path/to/book.pdf" }.

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import * as mupdf from "mupdf";
import { ROOT } from "./posts.mjs";

const FIRST_PAGE = 16; // printed page 1 is the 17th page of the PDF
const MAX_RESULTS = 12;

function openBook() {
  const settings = path.join(ROOT, "checks", "local.json");
  if (!fs.existsSync(settings)) throw new Error(`Create checks/local.json with { "book": "/path/to/the.pdf" }`);
  const { book } = JSON.parse(fs.readFileSync(settings, "utf8"));
  return mupdf.Document.openDocument(fs.readFileSync(book), "application/pdf");
}

// The PDF stores some letter pairs as other symbols: "e¤ect" is "effect".
const repair = (text) =>
  text.replace(/¢ ?/g, "ffi").replace(/¤/g, "ff").replace(/…/g, "fi").replace(/‡/g, "fl");

const pageText = (book, index) => repair(book.loadPage(index).toStructuredText("preserve-whitespace").asText());

const plain = (text) =>
  text
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/(\w)-\s*\n\s*(\w)/g, "$1$2")
    .replace(/\s+/g, " ");

function search(book, query) {
  const phrase = plain(query).trim().toLowerCase();
  const words = phrase.split(" ").filter((word) => word.length > 2);
  const exact = [];
  const loose = [];
  for (let index = FIRST_PAGE; index < book.countPages(); index++) {
    const text = plain(pageText(book, index));
    const lower = text.toLowerCase();
    const at = lower.indexOf(phrase);
    const quote = (start) => text.slice(Math.max(0, start - 120), start + phrase.length + 160).trim();
    if (at >= 0) exact.push([index - FIRST_PAGE + 1, quote(at)]);
    else if (words.length > 1 && words.every((word) => lower.includes(word)))
      loose.push([index - FIRST_PAGE + 1, quote(lower.indexOf(words[0]))]);
  }
  const results = exact.length ? exact : loose;
  if (!results.length) return console.log(`No page contains "${query}". Try fewer or different words.`);
  console.log(exact.length ? `Pages with the exact phrase: ${exact.length}` : `No exact match. Pages with all the words: ${loose.length}`);
  for (const [page, text] of results.slice(0, MAX_RESULTS)) console.log(`\npage ${page}: …${text}…`);
  if (results.length > MAX_RESULTS) console.log(`\nAlso pages ${results.slice(MAX_RESULTS).map(([page]) => page).join(", ")}`);
}

function showPage(book, number) {
  const index = number + FIRST_PAGE - 1;
  if (!Number.isInteger(number) || number < 1 || index >= book.countPages())
    throw new Error(`The manuscript has pages 1 to ${book.countPages() - FIRST_PAGE}`);
  const folder = path.join(os.homedir(), ".cache", "check-post");
  const file = path.join(folder, `page-${String(number).padStart(3, "0")}.png`);
  const pixels = book.loadPage(index).toPixmap(mupdf.Matrix.scale(2, 2), mupdf.ColorSpace.DeviceRGB, false, true);
  fs.mkdirSync(folder, { recursive: true });
  fs.writeFileSync(file, pixels.asPNG());
  console.log(`Picture of page ${number} (use this for formulas): ${file}\n`);
  console.log(pageText(book, index));
}

try {
  const [command, ...rest] = process.argv.slice(2);
  if (command === "search" && rest.length) search(openBook(), rest.join(" "));
  else if (command === "page" && rest.length === 1) showPage(openBook(), Number(rest[0]));
  else throw new Error(`Use: node checks/book.mjs search "words"  or  node checks/book.mjs page 24`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
