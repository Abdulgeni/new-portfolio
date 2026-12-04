# Updating the portfolio

Everything on the site comes from one file: **`src/data/me.json`**. The pages, the search results, the sitemap, the resume and the AI's answers all read it, so you change a fact once.

The site has five languages. English is the text in `me.json`. The other four (Turkish, Arabic, Amharic and Afaan Oromoo) are stored in `src/i18n/glossary/`, keyed by the exact English sentence. That is why changing an English sentence means its translations need to follow. Two commands take care of most of that for you.

## The routine, every time

1. Edit `src/data/me.json`.
2. Run `npm run content:check`. It tells you what, if anything, needs translating.
3. If it says sentences need a translation, it writes **`content-todo.json`**. Fill in each `"translation"` (see "Getting translations" below), then run `npm run content:fix`.
4. Run `npm run verify` (types, tests and a production build). Every test must pass.
5. Commit and push. Vercel redeploys on its own.

```bash
npm run content:check
npm run content:fix
npm run verify
git add -A
git commit -m "Update the portfolio content"
git push origin main
```

## The common updates

### The counts (repositories and live deployments)

One command changes the numbers, the date, and carries the translations over to the new numbers:

```bash
npm run content:counts -- --repos 52 --live 11
```

Use only `--live 11` if only the deployments changed. The site reads the repository count live from GitHub when it can, so the number in `me.json` is the fallback. The live deployment count is yours to confirm, because it includes sites built from private repositories. The README's statistics picture (`docs/readme/stats.svg`) and its "Counts as of" line are not updated by the command.

### A new project

Copy an existing entry in the `projects` list, change every field and give it a new unique `id`. It then appears on the Work page and in the sitemap by itself. Each sentence you write (tagline, problem, outcome and so on) will need a translation, so run `npm run content:check` afterwards.

### Fixing a typo or rewording a sentence

Edit it in `me.json`. The old translation is now attached to the old wording, so `content:check` lists the new sentence as missing and shows the older English and translation next to it in `content-todo.json`. Update that translation if the meaning changed. If only a typo changed, copy the previous translation across.

### Contact details, links and the portfolio address

`contact` and `links` in `me.json`. These are not translated, so nothing more is needed. The site address is `links.portfolio`; the sitemap and share previews follow it.

### The CV and the portrait

Replace `public/cv/abdulgeni-abdulaziz-cv.pdf`. For the About portrait, add `public/images/portrait.jpg`. The site picks both up by itself.

## Getting translations

`content-todo.json` lists only the sentences that need work. Any of these will do:

- Translate them yourself if you know the language.
- Ask a person who speaks it.
- Paste the file to an AI assistant and ask it to fill in the `"translation"` fields, keeping numbers and names such as RAG, MCP and Next.js exactly as they are. Have a native speaker review it before you rely on it for the other three languages.

Until a sentence is translated, the page for that language shows the English sentence, so nothing breaks while you wait. The tests still insist on a complete set, so `npm run verify` fails until `content:fix` has been run with all translations filled in.

## Other things the commands do

- `npm run content:check` also checks that `me.json` is valid and warns when the counts are over 45 days old.
- `npm run content:fix -- --prune` deletes translation entries for text that no longer exists in `me.json`.
- The tests protect the result: every sentence must have a translation in every language, no entry may be left over, and numbers and names must survive translation.

## When something goes wrong

- **`me.json is not valid yet`** lists the field and the problem. Fix it and run the check again.
- **A test fails after you edited text:** run `npm run content:check` first. It names the sentence.
- **You made a mistake:** `git diff` shows what changed and `git checkout -- src/data/me.json src/i18n/glossary` puts those files back as they were at your last commit.
