// Regression test: the login-only GET routes must stay gated however the path is spelled.
// Express matches routes case-insensitively and with an optional trailing slash, and the old
// gate was a regex on req.path, so /api/resources/ and /api/Roadmaps/<id> skipped it.
//
// Needs no database: the gate answers 401 before any query runs, and the "signed in" checks only
// assert that the request got *past* the gate (it then fails on the unreachable database).
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';

process.env.MONGODB_URI = 'mongodb://127.0.0.1:1/?serverSelectionTimeoutMS=300&connectTimeoutMS=300';
process.env.MONGODB_DB = 'auth_gate_test_never_exists';
process.env.ADMIN_PASSWORD = randomBytes(12).toString('base64url');
delete process.env.GEMINI_API_KEY;

const GATED = [
  '/api/roadmaps/abc', '/api/roadmaps/abc/', '/api/Roadmaps/abc', '/api/ROADMAPS/abc/',
  '/api/pages/abc', '/api/pages/abc/', '/api/Pages/abc', '/api/PAGES/abc/',
  '/api/resources', '/api/resources/', '/api/Resources', '/api/RESOURCES/',
];

let server;
let base;
let memberCookie;

before(async () => {
  const auth = await import('../src/auth.js');
  const { default: app } = await import('../src/app.js');
  server = await new Promise((resolve) => { const s = app.listen(0, '127.0.0.1', () => resolve(s)); });
  base = `http://127.0.0.1:${server.address().port}`;
  // Sign a real member session cookie the same way the login route does.
  let header = '';
  auth.setSession({ headers: {}, secure: false }, { setHeader: (_, v) => { header = v; } }, { role: 'member', username: 'gate-test' });
  memberCookie = header.split(';')[0];
});

after(async () => {
  server?.close();
  await (await import('../src/store.js')).closeDb?.();
});

test('signed-out visitors get 401 on every spelling of a login-only route', async () => {
  for (const path of GATED) {
    const res = await fetch(base + path);
    assert.equal(res.status, 401, `${path} must require login`);
  }
});

test('a signed-in member gets past the gate on the same spellings', async () => {
  const log = console.error;
  console.error = () => {}; // the unreachable test database is logged by the error handler
  try {
    for (const path of ['/api/roadmaps/abc/', '/api/Resources', '/api/PAGES/abc/']) {
      const res = await fetch(base + path, { headers: { Cookie: memberCookie } });
      assert.notEqual(res.status, 401, `${path} should reach the handler for a signed-in member`);
    }
  } finally {
    console.error = log;
  }
});

test('writes still need the owner, whatever the path spelling', async () => {
  for (const path of ['/api/roadmaps', '/api/roadmaps/', '/api/Roadmaps']) {
    const res = await fetch(base + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{"title":"x"}' });
    assert.equal(res.status, 401, `POST ${path} must require the owner`);
  }
  const asMember = await fetch(`${base}/api/roadmaps`, { method: 'POST', headers: { 'Content-Type': 'application/json', Cookie: memberCookie }, body: '{"title":"x"}' });
  assert.equal(asMember.status, 401, 'a member must not be able to create roadmaps');
});
