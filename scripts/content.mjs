import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { siteDataSchema } from '../src/lib/schema.ts';
import { sanitizeSiteData } from '../src/lib/sanitize.ts';
import { glossarySources } from '../src/i18n/sources.ts';
import { LOCALES } from '../src/i18n/config.ts';
import { glossaryOf } from '../src/i18n/glossary/index.ts';
import { editGlossary, numbersOf, planGlossary, setCounts } from '../src/lib/content-tools.ts';

const ME = 'src/data/me.json';
const TODO = 'content-todo.json';
const OTHER = LOCALES.filter((code) => code !== 'en');
const NAMES = { tr: 'Turkish', ar: 'Arabic', am: 'Amharic', om: 'Afaan Oromoo' };

const HELP = `Keeping the site content and its translations in step.

  npm run content:check                       See what needs attention after you edit src/data/me.json.
  npm run content:fix                         Apply what can be done automatically, plus any translations you filled in.
  npm run content:fix -- --prune              The same, and also delete glossary entries for text that no longer exists.
  npm run content:counts -- --repos 52 --live 11
                                              Update the counts on the site (either one or both), then fix the translations.

Full guide: docs/UPDATING.md`;

function load() {
  let raw;
  try {
    raw = JSON.parse(fs.readFileSync(ME, 'utf8'));
  } catch (error) {
    console.error(`Could not read ${ME}: ${error.message}`);
    process.exit(1);
  }
  const parsed = siteDataSchema.safeParse(raw);
  if (!parsed.success) {
    console.error(`${ME} is not valid yet:`);
    for (const issue of parsed.error.issues) console.error(`  - ${issue.path.join('.') || '(top)'}: ${issue.message}`);
    process.exit(1);
  }
  try {
    return { raw: parsed.data, site: sanitizeSiteData(parsed.data) };
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}

function readTodo() {
  if (!fs.existsSync(TODO)) return {};
  try {
    return JSON.parse(fs.readFileSync(TODO, 'utf8'));
  } catch (error) {
    console.error(`${TODO} is not valid JSON (${error.message}). Fix it or delete it, then run this again.`);
    process.exit(1);
  }
}

function daysSince(isoDate) {
  const then = Date.parse(`${isoDate}T00:00:00Z`);
  return Number.isNaN(then) ? null : Math.floor((Date.now() - then) / 86400000);
}

function plans(site) {
  const sources = glossarySources(site);
  return OTHER.map((code) => ({ code, plan: planGlossary(sources, glossaryOf(code)) }));
}

function check() {
  const { raw, site } = load();
  console.log(`${ME} is valid.`);
  const counts = raw.verifiedCounts;
  const age = daysSince(counts.asOf);
  console.log(`Counts: ${counts.publicRepos} public repositories (the site uses the live GitHub number when it can), ${counts.liveDeployments} live deployments, confirmed on ${counts.asOf}.`);
  if (age !== null && age > 45) console.log(`  Note: that is ${age} days ago. If the numbers changed, run: npm run content:counts -- --repos N --live N`);

  const todo = readTodo();
  const nextTodo = {};
  let problems = 0;
  for (const { code, plan } of plans(site)) {
    const label = `${NAMES[code] ?? code} (${code})`;
    const manual = plan.missing.length;
    const leftovers = plan.stale.length;
    if (plan.renames.length + manual + leftovers === 0) {
      console.log(`${label}: complete.`);
      continue;
    }
    console.log(`${label}:`);
    if (plan.renames.length > 0) console.log(`  ${plan.renames.length} sentence(s) only changed numbers: content:fix will carry the translation over.`);
    if (manual > 0) {
      console.log(`  ${manual} sentence(s) need a translation:`);
      for (const text of plan.missing) console.log(`    - ${text}`);
      problems += manual;
      nextTodo[code] = {};
      for (const text of plan.missing) {
        const filled = todo[code]?.[text];
        const hint = plan.hints[text];
        nextTodo[code][text] = {
          translation: typeof filled?.translation === 'string' ? filled.translation : '',
          ...(hint ? hint : {}),
        };
      }
    }
    if (leftovers > 0) {
      console.log(`  ${leftovers} old entr${leftovers === 1 ? 'y' : 'ies'} no longer match any text (content:fix -- --prune removes them):`);
      for (const text of plan.stale) console.log(`    - ${text}`);
      problems += leftovers;
    }
    problems += plan.renames.length;
  }

  if (Object.keys(nextTodo).length > 0) {
    const file = {
      _help: 'Fill in every "translation" (keep numbers and names such as RAG or Next.js exactly as in the English), then run: npm run content:fix. "previousEnglish" and "previousTranslation" show the older wording when one was found.',
      ...nextTodo,
    };
    fs.writeFileSync(TODO, `${JSON.stringify(file, null, 2)}\n`);
    console.log(`\nWrote ${TODO}: fill in the translations there, then run: npm run content:fix`);
  } else if (fs.existsSync(TODO)) {
    fs.rmSync(TODO);
  }
  if (problems === 0) console.log('\nEverything is in step. Run: npm run verify');
  return problems;
}

function fix(prune) {
  const { site } = load();
  const todo = readTodo();
  let changed = 0;
  for (const { code, plan } of plans(site)) {
    const file = `src/i18n/glossary/${code}.ts`;
    const edits = { rename: plan.renames, add: {}, remove: [] };
    for (const text of plan.missing) {
      const filled = todo[code]?.[text]?.translation;
      if (typeof filled !== 'string' || filled.trim() === '') continue;
      if (numbersOf(filled).sort().join(',') !== numbersOf(text).sort().join(',')) {
        console.log(`${code}: skipped, the numbers differ from the English in: ${text}`);
        continue;
      }
      edits.add[text] = filled.trim();
      const hint = plan.hints[text];
      if (hint) edits.remove.push(hint.previousEnglish);
    }
    if (prune) {
      for (const key of plan.stale) if (!edits.remove.includes(key)) edits.remove.push(key);
    }
    const total = edits.rename.length + Object.keys(edits.add).length + edits.remove.length;
    if (total === 0) continue;
    const before = fs.readFileSync(file, 'utf8');
    const after = editGlossary(before, edits);
    for (const key of after.notFound) console.log(`${code}: could not find this entry to change: ${key}`);
    fs.writeFileSync(file, after.source);
    console.log(`${code}: ${edits.rename.length} renamed, ${Object.keys(edits.add).length} added, ${edits.remove.length} removed.`);
    changed += total;
  }
  if (changed === 0) console.log('Nothing to apply automatically.');
  console.log('');
  const again = spawnSync(process.execPath, ['--import', 'tsx', 'scripts/content.mjs', 'check'], { stdio: 'inherit' });
  return again.status ?? 1;
}

function counts(args) {
  const value = (flag) => {
    const at = args.indexOf(flag);
    if (at < 0) return undefined;
    const n = Number(args[at + 1]);
    if (!Number.isInteger(n) || n < 0) {
      console.error(`${flag} needs a whole number, for example ${flag} 52`);
      process.exit(1);
    }
    return n;
  };
  const repos = value('--repos');
  const live = value('--live');
  if (repos === undefined && live === undefined) {
    console.error('Give at least one number, for example: npm run content:counts -- --repos 52 --live 11');
    process.exit(1);
  }
  load();
  const today = new Date().toISOString().slice(0, 10);
  fs.writeFileSync(ME, setCounts(fs.readFileSync(ME, 'utf8'), { repos, live, today }));
  console.log(`Updated the counts in ${ME} (confirmed ${today}).`);
  console.log('Also update the numbers in docs/readme/stats.svg and the README sentence "Counts as of ..." by hand, if you want them to match.\n');
  return fix(false);
}

const [command = 'check', ...rest] = process.argv.slice(2);
if (command === 'check') process.exit(check() === 0 ? 0 : 1);
else if (command === 'fix') process.exit(fix(rest.includes('--prune')));
else if (command === 'counts') process.exit(counts(rest));
else {
  console.log(HELP);
  process.exit(command === 'help' || command === '--help' ? 0 : 1);
}
