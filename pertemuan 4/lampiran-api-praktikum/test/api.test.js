import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createApi } from '../src/app.js';

test('placeholder: health, echo, status, CRUD, relasi, dan persistensi setelah restart', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'praktikum-api-'));
  const file = join(dir, 'db.json');
  let server;
  const start = async () => {
    server = createApi({ file }).listen(0, '127.0.0.1');
    await new Promise(resolve => server.once('listening', resolve));
    return `http://127.0.0.1:${server.address().port}`;
  };
  const stop = () => new Promise(resolve => server.close(resolve));
  t.after(async () => { if (server.listening) await stop(); rmSync(dir, { recursive: true, force: true }); });
  let base = await start();
  const call = (path, method = 'GET', body) => fetch(base + path, {
    method, headers: { 'Content-Type': 'application/json', 'X-Kelas': 'TI' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  assert.equal((await call('/api/v1')).status, 200);
  const users = await (await call('/users')).json();
  assert.equal(users.length, 3);
  assert.equal((await (await call('/users/1')).json()).id, 1);
  assert.equal((await call('/users/999')).status, 404);
  const filtered = await (await call('/posts?userId=1')).json();
  assert(filtered.length > 0 && filtered.every(p => p.userId === 1));
  const echo = await (await call('/post?kelas=TI', 'POST', { nama: 'Citra' })).json();
  assert.equal(echo.args.kelas, 'TI'); assert.equal(echo.json.nama, 'Citra');
  assert.equal((await (await call('/headers')).json()).headers['x-kelas'], 'TI');
  for (const [path, method] of [['/get', 'GET'], ['/put', 'PUT'], ['/patch', 'PATCH'], ['/delete', 'DELETE']])
    assert.equal((await call(path, method)).status, 200);
  assert.equal((await call('/get', 'POST')).status, 405);
  for (const code of [200, 201, 204, 400, 401, 403, 404, 409, 500, 503])
    assert.equal((await call(`/status/${code}`)).status, code);
  assert.equal((await call('/status/999')).status, 400);
  const options = await call('/posts', 'OPTIONS');
  assert.equal(options.status, 204); assert.equal(options.headers.get('access-control-allow-origin'), '*');
  assert.equal((await call('/posts', 'POST', { title: 'Tidak lengkap' })).status, 400);
  assert.equal((await call('/posts', 'POST', { userId: 99, title: 'Salah', body: 'Tidak ada user' })).status, 400);
  assert.equal((await call('/posts', 'POST', { userId: 1, title: 'Test', body: 'Isi', id: 999 })).status, 400);
  const created = await call('/posts', 'POST', { userId: 1, title: 'Baru', body: 'Isi baru' });
  assert.equal(created.status, 201);
  const post = await created.json();
  assert.equal((await call(`/posts/${post.id}`, 'PATCH', { title: 'Diubah' })).status, 200);
  assert.equal((await call(`/posts/${post.id}`, 'PUT', { title: 'Kurang lengkap' })).status, 400);
  assert.equal((await call(`/posts/${post.id}`, 'PUT', { userId: 2, title: 'Diganti', body: 'Isi pengganti' })).status, 200);
  await stop(); base = await start();
  const saved = await (await call(`/posts/${post.id}`)).json();
  assert.equal(saved.title, 'Diganti'); assert.equal(saved.userId, 2);
  assert.equal((await call(`/posts/${post.id}`, 'DELETE')).status, 204);
  assert.equal((await call(`/posts/${post.id}`)).status, 404);
  const badJson = await fetch(base + '/posts', { method: 'POST', body: '{broken' });
  assert.equal(badJson.status, 400);
  const tooLarge = await call('/post', 'POST', { text: 'a'.repeat(65536) });
  assert.equal(tooLarge.status, 413);
});
