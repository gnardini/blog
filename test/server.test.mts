import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import test from 'node:test';

test(
  'the compiled server starts and serves HTML, assets, and redirects',
  { timeout: 15_000 },
  async (t) => {
    const server = spawn(process.execPath, ['dist/server.mjs'], {
      env: { ...process.env, APP_ENV: 'local', PORT: '0' },
      stdio: ['ignore', 'pipe', 'inherit'],
    });
    const exited = once(server, 'exit');
    t.after(async () => {
      server.kill();
      await exited;
    });

    let output = '';
    const base = await new Promise<string>((resolve, reject) => {
      server.stdout.setEncoding('utf8');
      server.stdout.on('data', (chunk: string) => {
        output += chunk;
        const address = output.match(/Server listening at (http:\/\/127\.0\.0\.1:\d+)/)?.[1];
        if (address) resolve(address);
      });
      server.once('error', reject);
      void exited.then(([code]) =>
        reject(new Error(`The server exited with code ${code}: ${output}`)),
      );
    });

    const home = await fetch(base);
    assert.equal(home.status, 200);
    assert.match(await home.text(), /<title>Gonza Nardini<\/title>/);
    for (const asset of ['/assets/client.js', '/assets/site.css', '/favicon.ico']) {
      const response = await fetch(base + asset);
      assert.equal(response.status, 200);
      await response.body?.cancel();
    }

    for (const path of ['/blog', '/blog/example', '/api/subscribe']) {
      const response = await fetch(base + path + '/?from=test', { redirect: 'manual' });
      assert.equal(response.status, 308);
      assert.equal(response.headers.get('location'), path + '?from=test');
    }

    const method = await fetch(base + '/api/subscribe');
    assert.equal(method.status, 405);
    assert.equal(method.headers.get('allow'), 'POST');

    const invalidSubscription = await fetch(base + '/api/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'invalid' }),
    });
    assert.equal(invalidSubscription.status, 400);
    const error = (await invalidSubscription.json()) as { error: { path: string[] }[] };
    assert.deepEqual(error.error[0].path, ['email']);
  },
);
