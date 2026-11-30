const request = require('supertest');
const app = require('../../src/app');
const { pool } = require('../../src/db');

beforeAll(async () => {
  await pool.query('CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL)');
  await pool.query("INSERT INTO users (id, name, email) VALUES (1, 'Alice', 'alice@example.com') ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, email = EXCLUDED.email");
});
afterAll(() => pool.end());

test('identifiant invalide', async () => {
  const res = await request(app).get('/users/abc');
  expect(res.status).toBe(400);
  expect(res.body).toEqual({ erreur: 'id invalide' });
});
test('utilisateur existant en base', async () => {
  const res = await request(app).get('/users/1');
  expect(res.status).toBe(200);
  expect(res.body).toEqual({ id: 1, name: 'Alice', email: 'alice@example.com' });
});
test('utilisateur absent', async () => {
  const res = await request(app).get('/users/2147483647');
  expect(res.status).toBe(404);
});
test('injection SQL rejetée', async () => {
  expect((await request(app).get('/users/1%20OR%201=1')).status).toBe(400);
});
test('ne divulgue pas la technologie du serveur', async () => {
  expect((await request(app).get('/users/1')).headers['x-powered-by']).toBeUndefined();
});
