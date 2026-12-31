import assert from 'node:assert/strict';
import { globSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { forOldBrowsers } from '../scripts/old-browsers.ts';

test('a question about the page becomes one about the window', () => {
  const ask = (query: string) => forOldBrowsers(`@container (${query}) {a{b:c}}`).split('{')[0];
  assert.equal(ask('max-width: 46rem'), '@media (max-width: 46rem) ');
  assert.equal(ask('width > 46rem'), '@media (min-width:46.01rem) ');
  assert.equal(ask('width>46rem'), '@media (min-width:46.01rem) ');
  assert.equal(ask('34rem < width <= 70rem'), '@media (min-width:34.01rem) and (max-width:70rem) ');
  assert.throws(() => ask('height > 20rem'), /doesn't know/);
});

test('nothing in it is still too new, except for the pictures in layers, which get rules of their own', () => {
  for (const file of globSync('src/styles/*.css')) {
    const css = forOldBrowsers(readFileSync(file, 'utf8')).replace(/^\.scene[^{]*\{[^}]*\}/gm, '').replace(/^ {2}\.scene[^{]*\{[^}]*\}/gm, '');
    assert.doesNotMatch(css, /@container|container-type|\dcq/, file);
  }
});

test('no script uses what Safari learned only in iOS 15.4: on older iPhones the page would be an error page', () => {
  const tooNew = /\.at\(-?\d|\.findLast(Index)?\(|\.hasOwn\(|structuredClone\(|randomUUID\(|\.to(Sorted|Reversed|Spliced)\(/;
  for (const file of globSync('src/**/*.{ts,tsx}')) assert.doesNotMatch(readFileSync(file, 'utf8'), tooNew, file);
});

test('no script looks back in a regular expression: Safari before 16.4 stops at it, and the page would be an error page', () => {
  for (const file of globSync('src/**/*.{ts,tsx}')) assert.doesNotMatch(readFileSync(file, 'utf8'), /\(\?<[=!]/, file);
});
