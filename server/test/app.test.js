const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { createApp } = require('../app');

async function withApi(run) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'api-'));
  const messagesFile = path.join(dir, 'messages.json');
  const server = createApp({ messagesFile }).listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  const base = `http://localhost:${server.address().port}`;
  const post = (body) =>
    fetch(`${base}/api/contact`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  try {
    await run({ base, post, messagesFile });
  } finally {
    server.closeAllConnections();
    server.close();
    await fs.rm(dir, { recursive: true, force: true });
  }
}
const good = { name: 'Kim', email: 'kim@example.com', message: 'Hello, I liked your projects.' };

test('health, projects, filter and 404', () =>
  withApi(async ({ base }) => {
    assert.deepEqual(await (await fetch(`${base}/api/health`)).json(), { status: 'ok' });
    const all = await (await fetch(`${base}/api/projects`)).json();
    assert.equal(all.total, all.data.length);
    assert.ok(all.total >= 3);
    const python = await (await fetch(`${base}/api/projects?tech=Python`)).json();
    assert.ok(python.total > 0 && python.data.every((p) => p.tech.includes('Python')));
    assert.equal((await fetch(`${base}/api/projects/${all.data[0].id}`)).status, 200);
    assert.equal((await fetch(`${base}/api/projects/nope`)).status, 404);
  }));

test('contact: validates, stores and counts', () =>
  withApi(async ({ base, post, messagesFile }) => {
    const bad = await post({ name: 'K', email: 'no', message: 'hi' });
    assert.equal(bad.status, 400);
    assert.deepEqual(Object.keys((await bad.json()).errors), ['name', 'email', 'message']);

    const [a, b] = await Promise.all([post(good), post(good)]);
    assert.equal(a.status, 201);
    assert.equal(b.status, 201);
    assert.equal(JSON.parse(await fs.readFile(messagesFile, 'utf8')).length, 2);
    assert.equal((await (await fetch(`${base}/api/stats`)).json()).messages, 2);
  }));

test('contact: rate limit after five requests', () =>
  withApi(async ({ post }) => {
    for (let i = 0; i < 5; i++) assert.equal((await post(good)).status, 201);
    assert.equal((await post(good)).status, 429);
  }));

test('CORS allows my frontend only', () =>
  withApi(async ({ base }) => {
    const mine = await fetch(`${base}/api/health`, { headers: { Origin: 'http://localhost:5173' } });
    assert.equal(mine.headers.get('access-control-allow-origin'), 'http://localhost:5173');
    const other = await fetch(`${base}/api/health`, { headers: { Origin: 'https://evil.example' } });
    assert.equal(other.headers.get('access-control-allow-origin'), null);
  }));
