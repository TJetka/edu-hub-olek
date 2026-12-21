import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { test } from 'node:test';
import { links, levels, mathsChoices, planets, preferences, readPreferences, savePreferences } from '../src/shared/preferences.js';
import { SERIES, makeSet } from '../src/activities/mathematics/src/questions.js';
import { audioPaths, validateCatalogue } from '../src/activities/reading/src/catalogue.js';
import { drawRound } from '../src/activities/reading/src/round.js';
import { sha256 } from '../src/activities/reading/scripts/content.mjs';

const file = path => readFile(new URL('../docs/' + path, import.meta.url), 'utf8');
const defaults = { maths: '', reading: '' };

test('only known shortcuts survive broken or unexpected parent settings', () => {
  for (const raw of [null, 1, [], { maths: '../', reading: '<script>' }, { maths: ['final'] }]) {
    assert.deepEqual(preferences(raw), defaults);
    assert.deepEqual(links(raw), { maths: './licze/', reading: './czytam/' });
  }
  assert.deepEqual(links({ maths: 'final', reading: 'proste' }),
    { maths: './licze/#final', reading: './czytam/#proste' });
  assert.deepEqual(links({ maths: 'nalesniki', reading: 'proste' }),
    { maths: './licze/', reading: './czytam/#proste' });
  assert.equal(links({ maths: 'puchar' }).maths, './licze/#puchar');
  assert.equal(planets.length, 5);
});

test('storage failure keeps both menus available and never touches maths history', t => {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  t.after(() => {
    if (descriptor) Object.defineProperty(globalThis, 'localStorage', descriptor);
    else delete globalThis.localStorage;
  });
  const storage = new Map([['kosmiczne.milo-1000-v2.history', '[]']]);
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: k => storage.get(k), setItem: (k, v) => storage.set(k, v),
  } });
  assert.equal(savePreferences({ maths: 'final', extra: 'ignore' }), true);
  assert.deepEqual(readPreferences(), { maths: 'final', reading: '' });
  assert.deepEqual([...storage.values()], ['[]', '{"maths":"final","reading":""}']);
  Object.defineProperty(globalThis, 'localStorage', { get() { throw new Error('blocked'); } });
  assert.equal(savePreferences(defaults), false);
  assert.deepEqual(readPreferences(), defaults);
});

test('both routes work below a nested Pages path and expose matching parent shortcuts', async () => {
  const home = await file('index.html');
  const math = await file('licze/index.html');
  const read = await file('czytam/index.html');
  for (const path of ['licze', 'czytam']) {
    assert.ok(home.includes('href="./' + path + '/"'));
    const base = new URL(path + '/', 'https://example.test/edu-hub-olek/');
    const target = (await file(path + '/index.html')).match(/class="hub-link" href="([^"]+)"/)[1];
    assert.equal(new URL(target, base).pathname, '/edu-hub-olek/');
  }
  assert.deepEqual([...home.matchAll(/<option value="([^"]+)"/g)].map(m => m[1]), [...mathsChoices, ...levels]);
  assert.ok(math.includes('data-planets="' + planets.join(',') + '"'));
  assert.ok(read.includes('data-levels="' + levels.join(',') + '"'));
  assert.match(read, /<dialog[\s\S]*class="hub-link"/);
  assert.match(math, /id="hub-navigation"/);
  assert.doesNotMatch(math, /<script[^>]+src=|<iframe/i);
  assert.match(await file('milo.svg'), /id="milo"/);
  assert.match(await file('book.svg'), /<svg/);
});

test('published files contain validated exercises, licensed audio and no private tooling', async () => {
  const meta = JSON.parse(await file('build-info.json'));
  const reading = JSON.parse(await file('czytam/build-info.json'));
  const catalogue = await file('czytam/word-catalogue.json');
  assert.equal(meta.catalogueHash, sha256(catalogue));
  assert.equal(meta.readingMode, 'public-preview');
  assert.equal(reading.reviewStatus, 'pending');
  assert.equal(meta.series, SERIES);
  assert.equal(meta.mathsHash, sha256(await file('licze/index.html')));
  assert.equal(makeSet(42).length, 46);
  const { words } = validateCatalogue(JSON.parse(catalogue));
  for (const level of [1, 2]) assert.equal(drawRound(words, level, () => .5).length, 12);
  const expected = new Set(words.flatMap(audioPaths));
  const entries = await readdir(new URL('../docs/', import.meta.url), { recursive: true });
  const clips = entries.filter(path => path.endsWith('.mp3')).map(path => path.slice('czytam/'.length));
  assert.equal(clips.length, meta.audioFiles);
  assert.deepEqual(new Set(clips), expected);
  assert.ok(entries.includes('OFL.txt') && entries.includes('czytam/audio/NOTICE.md'));
  assert.deepEqual(entries.filter(path => /(^|\/)(tests?|tools|scripts|content|\.cache|\.env|reviews\.json|local-preview\.html)(\/|$)/.test(path)), []);
});
