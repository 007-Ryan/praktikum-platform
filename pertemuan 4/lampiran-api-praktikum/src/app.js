import { createServer } from 'node:http';
import { openStore } from './store.js';

class InputError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
async function readJson(req) {
  const chunks = []; let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 65536) throw new InputError(413, 'Body maksimal 64 KB');
    chunks.push(chunk);
  }
  if (!size) return {};
  try {
    const value = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error();
    return value;
  } catch { throw new InputError(400, 'Body harus objek JSON valid'); }
}
function validatePost(body, users, partial = false) {
  const data = {};
  for (const key of ['title', 'body']) {
    if (partial && !(key in body)) continue;
    if (typeof body[key] !== 'string' || !body[key].trim() || body[key].length > 2000)
      throw new InputError(400, `${key} wajib teks 1–2000 karakter`);
    data[key] = body[key].trim();
  }
  if (!partial || 'userId' in body) {
    if (!Number.isSafeInteger(body.userId) || !users.some(u => u.id === body.userId))
      throw new InputError(400, 'userId harus merujuk pengguna contoh yang tersedia');
    data.userId = body.userId;
  }
  if (!Object.keys(data).length) throw new InputError(400, 'Tidak ada field yang diubah');
  if (Object.keys(body).some(k => !['title', 'body', 'userId'].includes(k)))
    throw new InputError(400, 'Field yang diterima: userId, title, body');
  return data;
}

export function createApi({ file } = {}) {
  const store = openStore(file);
  return createServer(async (req, res) => {
    // Semua data fiktif dan tanpa login; CORS terbuka untuk latihan dua client.
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization,X-Kelas');
    res.setHeader('Cache-Control', 'no-store');
    const send = (status, body) => {
      res.statusCode = status;
      if (body === undefined || status === 204) return res.end();
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify(body));
    };
    try {
      if (req.method === 'OPTIONS') return send(204);
      const url = new URL(req.url, 'http://localhost');
      const path = url.pathname.replace(/\/$/, '') || '/';
      const method = req.method;
      if (method === 'GET' && ['/', '/api/v1', '/api/v1/health'].includes(path))
        return send(200, { status: true, message: 'Welcome to API v1', environment: 'praktikum-lokal' });
      if (method === 'GET' && /^\/status\/\d+$/.test(path)) {
        const code = Number(path.split('/').pop());
        if (![200, 201, 204, 400, 401, 403, 404, 409, 500, 503].includes(code))
          throw new InputError(400, 'Status latihan: 200,201,204,400,401,403,404,409,500,503');
        return send(code, { status: code < 400, message: `Simulasi HTTP ${code}` });
      }
      const echoMethods = { '/get': 'GET', '/post': 'POST', '/put': 'PUT', '/patch': 'PATCH', '/delete': 'DELETE' };
      if (path === '/headers' && method === 'GET') return send(200, { headers: req.headers });
      if (echoMethods[path]) {
        if (method !== echoMethods[path]) throw new InputError(405, 'Method tidak sesuai endpoint');
        const json = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method) ? await readJson(req) : null;
        return send(200, { method, args: Object.fromEntries(url.searchParams), headers: req.headers, json, url: req.url });
      }
      if (method === 'GET' && path === '/users') return send(200, store.data.users);
      const userMatch = /^\/users\/(\d+)$/.exec(path);
      if (method === 'GET' && userMatch) {
        const user = store.data.users.find(u => u.id === Number(userMatch[1]));
        if (!user) throw new InputError(404, 'Pengguna contoh tidak ditemukan');
        return send(200, user);
      }
      if (path === '/posts' && method === 'GET') {
        const userId = url.searchParams.get('userId');
        if (userId !== null && !/^[1-9]\d*$/.test(userId)) throw new InputError(400, 'userId harus bilangan positif');
        return send(200, store.data.posts.filter(p => userId === null || p.userId === Number(userId)));
      }
      if (path === '/posts' && method === 'POST') {
        const body = await readJson(req);
        const data = validatePost(body, store.data.users);
        // Tidak ada await antara perubahan state dan persist: mutasi terserial pada satu proses.
        const post = { id: store.data.nextPostId++, ...data };
        store.data.posts.push(post); store.persist();
        return send(201, post);
      }
      const postMatch = /^\/posts\/(\d+)$/.exec(path);
      if (postMatch) {
        const id = Number(postMatch[1]);
        if (method === 'GET') {
          const post = store.data.posts.find(p => p.id === id);
          if (!post) throw new InputError(404, 'Tulisan tidak ditemukan');
          return send(200, post);
        }
        if (['PUT', 'PATCH'].includes(method)) {
          const body = await readJson(req);
          const data = validatePost(body, store.data.users, method === 'PATCH');
          const post = store.data.posts.find(p => p.id === id);
          if (!post) throw new InputError(404, 'Tulisan tidak ditemukan');
          Object.assign(post, data); store.persist(); return send(200, post);
        }
        if (method === 'DELETE') {
          const index = store.data.posts.findIndex(p => p.id === id);
          if (index < 0) throw new InputError(404, 'Tulisan tidak ditemukan');
          store.data.posts.splice(index, 1); store.persist(); return send(204);
        }
      }
      throw new InputError(404, 'Endpoint tidak ditemukan; lihat README API praktikum');
    } catch (error) {
      if (!error.status) console.error(error);
      send(error.status || 500, { message: error.status ? error.message : 'Gangguan API lokal' });
    }
  });
}
