# Website 


## About 
A static site showcasing blogs and projects, generated with Hugo and hosted via GitHub Pages.

Demo: https://poyasharonlin.github.io/website/



## Directory Structure

The site follows the standard Hugo directory structure:

- `content/`: Contains the markdown source files for your posts and pages. Blog posts are in `content/blog/`.
- `layouts/`: Contains HTML templates that define the site's structure.
- `static/`: Stores static assets (images, CSS, JS, icons) that are copied directly to the build output.
- `assets/`: Contains assets that are processed by Hugo Pipes, such as `main.css`.
- `archetypes/`: Contains the template that `hugo new` uses for new posts.
- `public/`: The built site. Do not edit it by hand. GitHub builds its own copy for each deploy.
- `config.yaml`: The main configuration file for the site.
- `tailwind.config.js`, `postcss.config.js`: The CSS settings.
- `package.json`: The Node.js packages and the `npm run` commands.

These files check the posts about *Mostly Harmless Econometrics* and deploy the site:

```
.claude/skills/check-post/
└── SKILL.md            instructions Claude follows for /check-post
.githooks/
└── pre-push            runs checks/pre-push.mjs before every git push
.github/workflows/
└── hugo.yaml           builds, checks and deploys the site
checks/
├── style-guide.md      the writing rules
├── check-posts.mjs     the automatic checks (npm run check)
├── cspell.json         extra words the spell checker accepts
├── review.mjs          compares each post with its last review
├── reviews.json        the saved reviews, written by review.mjs
├── pre-push.mjs        decides whether a push is blocked
├── posts.mjs           finds the posts marked checks: mhe
├── book.mjs            looks things up in the textbook PDF
└── local.json          where the PDF is on your computer (not in git)
```

## How to add blog post

### 01 Add a new markdown 

```bash
cd content/blog 
hugo new blog/FILE_NAME.md
```
### 02 Preview the blog post 
```bash
hugo server -D
```

Please note that the changes will take several minutes to reflect on github server. 

### 03 Check posts about Mostly Harmless Econometrics
Posts with `checks: mhe` in their front matter are tested before every `git push`. The push is blocked if a published post:

- fails the automatic checks (`npm run check`), or
- has changed since its last review with `/check-post` in Claude Code.

Drafts only get a warning. Run `npm install` once after cloning to turn this on. To skip it in an emergency, use `git push --no-verify`. GitHub still runs the automatic checks before each deploy, and the live site stays as it was if they fail. See [06](#06-review-posts-with-check-post-and-edit-the-policies) for how to run a review and change the rules.

---

## How to run it on your own machine

### 01 Setup virtual environment
```bash
brew install hugo  # macOS
sudo apt-get install hugo  # Ubuntu/Debian
```
Validation 
```bash
hugo version
```

### 02 Clone the Repository
```bash
git clone https://github.com/PoYaSharonLin/website.git
cd website
npm install  # needed to build the CSS, and turns on the pre-push checks
```

### 03 Run the Development Server
```bash
hugo server -D
```

### 04 Build static Website
```bash
hugo
```

- Output is in the public/ folder.
- Check public/blog/ for your new post's HTML.

### 05 Deploy to Github pages 
Follow the steps in the official Hugo guide: [Host on GitHub Pages](https://gohugo.io/hosting-and-deployment/hosting-on-github/).

### 06 Review posts with `/check-post` and edit the policies

`/check-post` is a Claude Code skill. Claude reviews a post's grammar, math, facts and consistency, and compares its claims with the textbook.

#### Set it up once
1. Run `npm install`.
2. Get the March 2008 manuscript of *Mostly Harmless Econometrics* as a PDF. Keep it outside this repo, because it is copyrighted.
3. Create `checks/local.json` with its location:
   ```json
   { "book": "/path/to/the.pdf" }
   ```

#### Review a post
1. Put `checks: mhe` in the post's front matter. Posts without it are never checked.
2. Open Claude Code in this folder and type one of these:
   ```
   /check-post 3                                            chapter 3
   /check-post content/blog/causal_inference_chapter_2.md   one post
   /check-post                                              every post that needs a review
   ```
3. Claude lists its findings and changes nothing yet. Tell it which ones to **fix** and which to **dismiss**, with a short reason for each one you dismiss.
4. Claude makes the fixes and saves the review in `checks/reviews.json`.
5. Commit the post and `checks/reviews.json` together, then push.

If you edit a post after its review, run `/check-post` again. It only reviews the changed paragraphs and what depends on them.

To see where things stand without starting a review:
```bash
npm run check                  # the automatic checks
node checks/review.mjs status  # which posts need a review
```

#### Edit the policies

| To change | Edit |
|---|---|
| Notation, terms and other writing rules | `checks/style-guide.md` |
| Words the spell checker should accept | `words` in `checks/cspell.json` |
| Rules marked **(auto)** in the style guide | `checks/check-posts.mjs`, mainly `NOTATION_RULES` and `WORDING_RULES`, **and** the style guide |
| What Claude looks for and how it reports | `.claude/skills/check-post/SKILL.md` |
| When a push is blocked | `checks/pre-push.mjs`, and `check()` in `checks/review.mjs` |
| What runs before a deploy | `.github/workflows/hugo.yaml` |

- **Claude reads the style guide, but the script does not.** Changing an **(auto)** rule only in the style guide does not change what `npm run check` reports.
- **Commit your policy changes.** The pre-push hook uses the committed version of these files.
- **Reviewed posts stay reviewed when a policy changes.** To apply a new rule to one, ask for a full review, such as `/check-post 3 full review`.
- **Do not edit `checks/reviews.json` by hand.**

### Notes 
- This README assumes a standard Hugo setup with GitHub Actions for deployment, as indicated by your issue. If you’re using a specific theme (e.g., PaperMod, Ananke), you may need to add theme-specific setup steps (e.g., theme = "your-theme-name" in config.toml).

- If your workflow or setup differs (e.g., deploying to a `gh-pages` branch instead of GitHub Actions), visit: 

```bash
.github/workflows/hugo.yaml
```

and change branches to your desired branch 
```yaml
on:
  # Runs on pushes targeting the default branch
  push:
    branches:
      - pages_v1
``` 

