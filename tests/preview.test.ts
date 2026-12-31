import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { existsSync } from 'node:fs';
import { get } from 'node:http';
import { test } from 'node:test';

const skip = existsSync('dist/client/index.html') ? false : 'There is no build to serve';

test('the preview gives out nothing from outside the finished site, and survives every address', { skip }, async () => {
  const port = 4300 + Math.floor(Math.random() * 600);
  const server = spawn(process.execPath, ['scripts/preview.ts', String(port)], { stdio: ['ignore', 'pipe', 'inherit'] });
  // Not with fetch(): it tidies an address up before it asks.
  const ask = (path: string) =>
    new Promise<number | undefined>((done, fail) => {
      get({ host: '127.0.0.1', port, path }, (answer) => {
        answer.resume();
        done(answer.statusCode);
      }).on('error', fail);
    });
  try {
    await once(server.stdout, 'data');
    const outside = ['/%5c..%5c..%5cpackage.json', '/..%5c..%5cpackage.json', '/..%2f..%2fpackage.json', '/../../package.json', '/%5c%5c..%5c..%5cpackage.json', '/c:/Windows/win.ini', '/c%3a%5cWindows%5cwin.ini'];
    for (const path of outside) assert.equal(await ask(path), 404, path);
    assert.equal(await ask('/%'), 400);
    // Letters that are not allowed in the answer as they are
    for (const path of ['/%E6%97%A5/', '/a%0a.html']) assert.equal(await ask(path), 308, path);
    for (const path of ['//', '/', '/work']) assert.equal(await ask(path), 200, path);
  } finally {
    server.kill();
  }
});
