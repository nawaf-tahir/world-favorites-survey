// API tests (run with "npm test"). They use in-memory storage, so no database is needed.
// GitHub Actions runs these before every deployment.

const { test, before, after } = require('node:test');
const assert = require('node:assert');
const { createApp } = require('../src/app');
const { createMemoryStore } = require('../src/db/memoryStore');

let server;
let baseUrl;

before(async () => {
  const app = createApp(createMemoryStore());
  await new Promise((resolve) => {
    server = app.listen(0, resolve);
  });
  baseUrl = `http://127.0.0.1:${server.address().port}/api`;
});

after(() => server.close());

const call = async (path, method = 'GET', body) => {
  const res = await fetch(baseUrl + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  return { status: res.status, body: text ? JSON.parse(text) : null };
};

test('health check works', async () => {
  const { status, body } = await call('/health');
  assert.strictEqual(status, 200);
  assert.strictEqual(body.status, 'ok');
});

test('options include default continents, foods and sports', async () => {
  const { body } = await call('/options');
  assert.ok(body.continents.includes('Asia'));
  assert.ok(body.foods.includes('Arab'));
  assert.ok(body.sports.includes('Cricket'));
});

test('full create, read, update, delete flow', async () => {
  const created = await call('/responses', 'POST', { fullName: 'Nawaf', continent: 'asia', food: 'Arab', sport: 'Cricket' });
  assert.strictEqual(created.status, 201);
  assert.strictEqual(created.body.continent, 'Asia');
  const id = created.body.id;

  const list = await call('/responses');
  assert.ok(list.body.some((r) => r.id === id));

  const updated = await call(`/responses/${id}`, 'PUT', { fullName: 'Nawaf T', continent: 'Europe', food: 'Kabsa', sport: 'Hockey' });
  assert.strictEqual(updated.status, 200);
  assert.strictEqual(updated.body.food, 'Kabsa');
  assert.ok(updated.body.updatedAt);

  const options = await call('/options');
  assert.ok(options.body.foods.includes('Kabsa'), 'custom food is added to the options');

  const stats = await call('/stats');
  assert.strictEqual(stats.body.total, 1);
  assert.deepStrictEqual(stats.body.byContinent, [{ name: 'Europe', count: 1 }]);

  const deleted = await call(`/responses/${id}`, 'DELETE');
  assert.strictEqual(deleted.status, 204);
  assert.strictEqual((await call(`/responses/${id}`)).status, 404);
});

test('invalid input is rejected with clear errors', async () => {
  const { status, body } = await call('/responses', 'POST', { fullName: '', continent: 'Mars', food: '', sport: 'x'.repeat(60) });
  assert.strictEqual(status, 400);
  assert.strictEqual(body.errors.length, 4);
});

test('unknown ids return 404', async () => {
  assert.strictEqual((await call('/responses/9999', 'PUT', { fullName: 'A', continent: 'Asia', food: 'Thai', sport: 'Tennis' })).status, 404);
  assert.strictEqual((await call('/responses/abc', 'DELETE')).status, 404);
});
