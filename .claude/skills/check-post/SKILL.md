---
name: check-post
description: Review a Mostly Harmless Econometrics blog post for grammar, math, facts against the textbook, and consistency, then record the reviewed version. Use when the user asks to check, review or fact-check a post marked `checks: mhe`, or before such a post is pushed.
argument-hint: "[chapter number or path]"
allowed-tools: Read, Bash(npm run check*), Bash(node checks/book.mjs *), Bash(node checks/review.mjs status*)
---

# Check a post

Review this post: $ARGUMENTS

If that is empty, run `node checks/review.mjs status` and review every post that is not up to date, one at a time. If it is a chapter number, find the post with that chapter in its title.

**You report, the user decides.** Change nothing in the post until the user has approved that change. Do not commit or push.

## 1. Prepare

1. Run `node checks/review.mjs status <post>`.
   - **Never reviewed:** review the whole post.
   - **Changed:** review the listed paragraphs and everything that depends on them: later steps that use a changed formula, the opening questions, and the section summary.
   - **Up to date:** say so and stop, unless the user asked for a full review.
   - **Dismissed earlier:** do not raise these again unless the text they refer to has changed.
2. Run `npm run check -- --strict <post>`. Include its errors and warnings in your report.
3. Read `checks/style-guide.md`, then read the whole post, even if you only review part of it.

## 2. Review

Make four separate passes.

### Grammar
Look for grammar mistakes, run-on sentences, fragments, and sentences that can be read two ways. Keep the writer's voice: do not report a sentence only because you would phrase it differently.

### Math
- Check that each step follows from the one before, and that the reason given for it is the right one.
- Check that every theorem or formula the post cites says what the post uses it for.
- Recalculate every number with a short script. Do not do it in your head.
- Check conditions that are easy to lose, such as mean independence written as independence.

### Facts
List every claim about what the book says, shows, names or numbers, and every general claim about econometrics. Check each one in the book:

```
node checks/book.mjs search "a few words"
node checks/book.mjs page 24
```

- Page numbers are the ones printed in the March 2008 manuscript.
- Formulas in the extracted text are garbled. For any formula, figure or theorem, open the picture that the `page` command saves and read it there.
- Read the full page before you judge a claim. A search result is only a lead.
- If a search finds nothing, try other words before you conclude anything.
- Give each claim one of these results:
  - **Supported:** the book says it. Count these, but do not list them.
  - **Contradicted:** the book says something else. This is a finding.
  - **Not found:** you could not find it. This is a finding only if the post says it comes from the book. Say where you looked.
- The writer's own examples and explanations are not in the book, and that is fine. Report them only if they are wrong.
- If the book cannot be opened, say that the fact check was not done, and do not record the review. Never check facts from memory instead.

### Consistency
- Notation, terms and names match the style guide and stay the same through the post.
- The summary and the opening questions match what the body shows, and nothing in the summary is new.
- The post agrees with the other posts in the series.
- Numbering and cross-references point to the right place.

## 3. Check your own findings

Go back to the post and the evidence for each finding, and try to prove yourself wrong. Drop anything you cannot support. A false alarm costs the writer more than a small miss, and a short list of real problems is the goal. If you are unsure but it matters, keep it and say that you are unsure.

## 4. Report

Start with one sentence: how many findings, and whether any change the meaning. Then number the findings, most serious first:

> **1. Math, line 191: wrong theorem cited**
> The post says: "According to Theorem 3.1.2, … equals zero"
> Problem: this is the result of Theorem 3.1.1 (ii), on page 25.
> Evidence: "εi is uncorrelated with any function of Xi" (page 25)
> Suggested fix: change "Theorem 3.1.2" to "Theorem 3.1.1 (ii)"

Keep quotes from the book to a sentence or two. Put small grammar fixes together in one table at the end. Say how many claims were supported, and list anything you could not check.

Then ask which findings to **fix** and which to **dismiss**. For each one dismissed, a few words on why are enough.

## 5. Fix and record

1. Read the file again before you edit, because the user may have changed it. Make only the approved changes.
2. Run the automatic checks again, and review the paragraphs you changed as in step 2. A fix can introduce a new mistake.
3. Run `git diff <post>` and make sure your changes are there and nothing unexpected is. The user's editor may have saved an older version over them.
4. When every finding is fixed or dismissed, get the fingerprint with `node checks/review.mjs status <post>` and record it, with one `--dismiss` for each dismissed finding:

   ```
   node checks/review.mjs record <post> <fingerprint> --dismiss "line 36, 'layer of the CEF': the writer prefers this wording"
   ```

   Never record a review that has open findings or a pass you skipped. If the command says the post changed, review that change first.
5. Tell the user what was fixed, what was dismissed, and that the review is recorded. Remind them to commit `checks/reviews.json` together with the post, because the pre-push hook only accepts a committed record. If the post is open in an editor, remind them to reload it.
