import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fitQuest } from '../src/content/fitquest.ts';
import { homesPhMobile } from '../src/content/homes-ph-mobile.ts';
import { homesPh } from '../src/content/homes-ph.ts';
import { pages, type Page } from '../src/content/pages.ts';
import { measures, picklePlay, testedPages } from '../src/content/pickleplay.ts';
import { allWork, featured } from '../src/content/projects.ts';

const studies = [homesPh, picklePlay, homesPhMobile, fitQuest];

test('the case studies stand in the order of the home page', () => {
  assert.deepEqual(studies.map(({ name }) => name), featured.map(({ name }) => name));
  assert.deepEqual(studies.map(({ number }) => number), featured.map((_, i) => i + 1));
});

test('every project says what JV did, and every shared one says what the team did', () => {
  for (const { name, mine } of allWork) assert.ok(mine.trim(), name);
  for (const { name, team, myPart } of featured) assert.ok(team.trim() && myPart.trim(), name);
  for (const { name, team, mine } of studies) assert.ok(team.length && mine.length, name);
});

test('no two projects share an id', () => {
  assert.equal(new Set(allWork.map(({ id }) => id)).size, allWork.length);
});

test('page titles and descriptions fit in a search result', () => {
  const list: Page[] = Object.values(pages);
  assert.equal(new Set(list.map(({ title }) => title)).size, list.length);
  for (const { title, description } of list) {
    assert.ok(title.length <= 60, title);
    assert.ok(!description || description.length <= 155, description);
  }
});

test('every measure has a before and an after for every tested page, and fits its scale', () => {
  for (const { id, values, full } of measures) {
    assert.equal(values.length, testedPages.length, id);
    assert.ok(Math.max(...values.flat()) <= full, id);
  }
});

test('the numbers in the text are the numbers in the chart', () => {
  const load = measures.find(({ id }) => id === 'load')?.values[0];
  const access = measures.find(({ id }) => id === 'accessibility')?.values;
  assert.deepEqual(load, [17.9, 4.1]);
  assert.match(picklePlay.result.text, /4\.1 seconds instead of 17\.9/);
  assert.ok(access?.every(([, after]) => after === 100));
});

test('the site uses the tokens of the design system', () => {
  const read = (file: string) => readFileSync(file, 'utf8').replaceAll('\r\n', '\n').trim();
  assert.equal(read('src/styles/tokens.css'), read('docs/design-system/tokens.css'));
});
