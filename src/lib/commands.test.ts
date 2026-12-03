import test from 'node:test';
import assert from 'node:assert/strict';
import { buildCommands, filterCommands, type CommandInput } from './commands';

const input: CommandInput = {
  labels: {
    toDay: 'Switch to day mode',
    toNight: 'Switch to night mode',
    nextPalette: 'Try the next color palette',
    writeEmail: 'Write me an email',
    openGithub: 'Open my GitHub',
    openLinkedin: 'Open my LinkedIn',
    backToTop: 'Back to top',
    confetti: 'Throw confetti',
  },
  pages: [
    { href: '/work', label: 'Work', english: 'Work' },
    { href: '/about', label: 'About', english: 'About' },
    { href: '/contact', label: 'Contact', english: 'Contact' },
  ],
  projects: [
    { id: 'kubeguard', name: 'KubeGuard' },
    { id: 'multidoc-rag', name: 'MultiDoc RAG' },
    { id: 'opsflow', name: 'OpsFlow' },
    { id: 'opsflow-mobile', name: 'OpsFlow Mobile' },
  ],
  email: 'me@example.com',
  githubUrl: 'https://github.com/example',
  linkedinUrl: 'https://www.linkedin.com/in/example',
  mode: 'night',
  languages: [
    { code: 'en', native: 'English' },
    { code: 'ar', native: 'العربية' },
  ],
  current: 'en',
};

const commands = buildCommands(input);
const ids = (list: ReadonlyArray<{ id: string }>) => list.map((c) => c.id);

test('buildCommands lists pages, projects, actions and the other languages', () => {
  assert.equal(new Set(ids(commands)).size, commands.length, 'ids are unique');
  assert.deepEqual(
    commands.filter((c) => c.group === 'pages').map((c) => c.action),
    [
      { kind: 'go', href: '/work' },
      { kind: 'go', href: '/about' },
      { kind: 'go', href: '/contact' },
    ],
  );
  assert.equal(commands.filter((c) => c.group === 'projects').length, 4);
  assert.ok(commands.some((c) => c.id === 'language:ar'));
  assert.ok(!commands.some((c) => c.id === 'language:en'), 'the current language is not offered');
});

test('the mode command offers the opposite mode', () => {
  const night = buildCommands(input).find((c) => c.id === 'action:mode');
  const day = buildCommands({ ...input, mode: 'day' }).find((c) => c.id === 'action:mode');
  assert.equal(night?.label, 'Switch to day mode');
  assert.equal(day?.label, 'Switch to night mode');
});

test('with a single language no language commands appear', () => {
  const single = buildCommands({ ...input, languages: [{ code: 'en', native: 'English' }] });
  assert.ok(!single.some((c) => c.group === 'languages'));
});

test('an empty query lists everything in menu order', () => {
  const all = filterCommands(commands, '  ');
  assert.equal(all.length, commands.length);
  const order = ['pages', 'projects', 'actions', 'languages'];
  const groups = all.map((c) => order.indexOf(c.group));
  assert.deepEqual(groups, [...groups].sort((a, b) => a - b));
  assert.equal(all[0].group, 'pages');
});

test('a label that starts with the query beats one that only contains it', () => {
  const found = filterCommands(commands, 'ops');
  assert.deepEqual(ids(found).slice(0, 2), ['project:opsflow', 'project:opsflow-mobile']);
});

test('keywords and English names find a command', () => {
  assert.ok(ids(filterCommands(commands, 'dark')).includes('action:mode'));
  assert.ok(ids(filterCommands(commands, 'mail')).includes('action:email'));
  assert.ok(ids(filterCommands(commands, 'multidoc')).includes('project:multidoc-rag'));
});

test('every word of the query has to match', () => {
  assert.deepEqual(ids(filterCommands(commands, 'opsflow mobile')), ['project:opsflow-mobile']);
  assert.deepEqual(filterCommands(commands, 'opsflow zzz'), []);
});

test('letters in order find a project, accents and case do not matter', () => {
  assert.ok(ids(filterCommands(commands, 'kbg')).includes('project:kubeguard'));
  assert.ok(ids(filterCommands(commands, 'KUBÉ')).includes('project:kubeguard'));
});

test('results keep the group order: pages, projects, actions, languages', () => {
  const order = ['pages', 'projects', 'actions', 'languages'];
  const groups = filterCommands(commands, 'o').map((c) => order.indexOf(c.group));
  assert.deepEqual(groups, [...groups].sort((a, b) => a - b));
});

test('nothing matches nonsense', () => {
  assert.deepEqual(filterCommands(commands, 'qqqxxx'), []);
});
