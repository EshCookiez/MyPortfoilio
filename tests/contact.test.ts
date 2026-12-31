import assert from 'node:assert/strict';
import { test } from 'node:test';
import { check } from '../src/lib/contact.ts';

const good = { name: 'Ana', email: 'ana@mail.ph', message: 'Sell bread.' };

test('a filled-in form is ready to send', () => {
  assert.deepEqual(check(good), {});
  assert.deepEqual(check({ ...good, email: '  ana@mail.ph ' }), {});
});

test('an empty form gets one remark per question', () => {
  assert.deepEqual(Object.keys(check({ name: ' ', email: '', message: '\n' })), ['name', 'email', 'message']);
});

test('an incomplete email address is caught', () => {
  for (const email of ['ana', 'ana@', 'ana@mail', '@mail.ph', 'ana@mail.p', 'ana maria@mail.ph', 'ana@@mail.ph']) {
    assert.ok(check({ ...good, email }).email, email);
  }
});
