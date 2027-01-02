// Runs before every `git push`, started by .githooks/pre-push.
//
// Blocks the push if a published post marked `checks: mhe` fails the automatic
// checks or has changed since its /check-post review. Drafts only get a warning.
//
// It tests the commits being pushed, not the files in this folder, so a fix or a
// review record that is not committed does not count.

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { ROOT } from "./posts.mjs";

const say = (text) => console.error(text);

// Git tells hooks which repo to use through GIT_* variables. Without them, the
// commands below use the folder they run in.
const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith("GIT_")));

function git(cwd, ...args) {
  const run = spawnSync("git", args, { cwd, env, encoding: "utf8" });
  if (run.error || run.status !== 0) throw new Error(`git ${args[0]} failed: ${run.error?.message ?? run.stderr}`);
  return run.stdout;
}

// Each commit with the branches it goes to. Git gives one line per branch or tag:
// <local ref> <local commit> <remote ref> <remote commit>
function commitsToCheck() {
  const commits = new Map();
  for (const line of fs.readFileSync(0, "utf8").split("\n").filter(Boolean)) {
    const [, commit, remoteRef] = line.split(" ");
    const deleted = /^0+$/.test(commit);
    if (deleted || !remoteRef.startsWith("refs/heads/")) continue;
    commits.set(commit, [...(commits.get(commit) ?? []), remoteRef.slice("refs/heads/".length)]);
  }
  return commits;
}

// Returns true if this commit may be pushed.
function checkCommit(commit, branches) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), "pre-push-"));
  const copy = path.join(folder, "website");
  const modules = path.join(copy, "node_modules");
  try {
    git(ROOT, "clone", "--quiet", "--shared", "--no-checkout", ROOT, copy);
    git(copy, "checkout", "--quiet", "--detach", commit);
    say(`\nChecking ${commit.slice(0, 7)} before it goes to ${branches.join(", ")}...`);
    if (!fs.existsSync(path.join(copy, "checks", "pre-push.mjs"))) {
      say("Not checked: this commit is from before the pre-push checks were added.");
      return true;
    }
    fs.symlinkSync(path.join(ROOT, "node_modules"), modules);

    const options = { cwd: copy, env: { ...env, TMPDIR: folder }, stdio: ["ignore", 2, 2] };
    const run = (...args) => {
      const { status, signal } = spawnSync(process.execPath, args, options);
      if (signal) throw new Error("They were stopped before they finished.");
      return status === 0;
    };
    say("\n--- Automatic checks ---");
    const passed = run("checks/check-posts.mjs");
    say("\n--- Reviews ---");
    const reviewed = run("checks/review.mjs", "check");
    if (passed && reviewed) return true;

    say("\nPUSH BLOCKED. Nothing was pushed.");
    const uncommitted = git(ROOT, "status", "--porcelain", "--untracked-files=all", "--", "content", "checks").trimEnd();
    if (uncommitted) say(`These files are not committed, so they were not checked. Did you forget one?\n${uncommitted}`);
    say("What to do:");
    if (!passed) say("  - Fix the errors above. To run the same checks yourself: npm run check");
    if (!reviewed) say("  - Review the changed posts in Claude Code with /check-post");
    say("  - Commit your changes, including checks/reviews.json, and push again.");
    return false;
  } finally {
    fs.rmSync(modules, { force: true }); // only the link, never the real folder
    fs.rmSync(folder, { recursive: true, force: true });
  }
}

// With a handler, Ctrl+C stops the running check but still cleans up.
process.on("SIGINT", () => {});

try {
  const commits = commitsToCheck();
  if (commits.size && !fs.existsSync(path.join(ROOT, "node_modules"))) throw new Error("Run `npm install` first.");
  const results = [...commits].map(([commit, branch]) => checkCommit(commit, branch));
  process.exitCode = results.every(Boolean) ? 0 : 1;
} catch (error) {
  say(`Push blocked: the checks could not run. ${error.message}`);
  process.exitCode = 2;
}
