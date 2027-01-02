# Style guide: Mostly Harmless Econometrics posts

This covers every post with `checks: mhe` in its front matter. Run the automatic checks with:

```
npm run check
```

- **Errors** in a published post make the check fail. In a draft they are only reported.
- **Warnings** never make the check fail.
- **Every `git push`** runs these checks on the commits being pushed. It is blocked if a published post has errors or has changed since its last `/check-post` review. Drafts never block a push.
- **Every deploy** runs these checks again on GitHub, in case the hook was skipped. It does not look at the reviews.
- Rules marked **(auto)** are checked by the script. The rest are checked by Claude with `/check-post`.

## Math

- Put a blank line before every `$$`, and keep each `$$` on its own line. Otherwise Hugo drops the text above it. **(auto)**
- Every formula must render, and all math goes inside `$...$` or `$$...$$`. **(auto)**
- Write a dollar sign as `\$`. **(auto)**
- Each step of a derivation follows from the one before, and says why if it is not obvious.

## Notation

| Meaning | Write | Not | |
|---|---|---|---|
| Expectation | `E[Y_i]` | `E(Y_i)` | **(auto)** |
| Conditioning | `E[Y_i \mid X_i]` | `E[Y_i\|X_i]` | **(auto)** |
| Covariance | `\text{Cov}(a, b)` | `Cov(a, b)` | **(auto)** |
| Multiplication | `\times`, `\cdot` or `2\,\text{Cov}` | `2*Cov` | **(auto)** |
| Variance | `V(Y_i)` | `\text{Var}(Y_i)` | |
| CEF residual | `\varepsilon_i` | `e_i`, `u_i` | |
| Regression error (chapter 2) | `\eta_i` | `\varepsilon_i` | |
| Potential outcomes | `Y_{0i}`, `Y_{1i}` | `Y_i(0)`, `Y_i(1)` | |
| Treatment indicator | `D_i` | `T_i` | |

## Terms

- The book is *Mostly Harmless Econometrics*, by Angrist and Pischke. **(auto)**
- Write "law of iterated expectations" in full. **(auto)**
- Spell out "conditional expectation function (CEF)" the first time, then use "CEF".
- The CEF is the **target**. The population regression function is its best linear **approximation**. Never the other way round.
- The residual is **mean independent** of $X_i$. Do not say it is independent of, or unrelated to, $X_i$.
- "Equals" or "is equal to", not "equals to". **(auto)**
- Use the arrow →, not `->`. **(auto)**

## References

- Say what a number refers to: "Theorem 3.1.1", "section 3.1.1", "Figure 3.1.1". **(auto, warning)**
- Page numbers refer to the March 2008 manuscript, not the printed book.
- Quotes from the book are word for word, in quotation marks.

## Images and links

- Every image has a description that says what it shows, including the formula if there is one. **(auto)**
- Images must exist and be committed to git. **(auto, the git part is a warning)**
- Links to other pages on the site must work. External links are not tested. **(auto)**

## Spelling and grammar

- US spelling. Add names and technical terms to `checks/cspell.json`. **(auto)**
- The script only spots a few kinds of grammar mistakes, such as "an table". **(auto, warning)**
