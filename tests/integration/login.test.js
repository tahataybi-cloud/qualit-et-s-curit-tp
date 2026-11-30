const request = require('supertest');
const app = require('../../src/app');
test('connexion valide', async () => {
  expect((await request(app).post('/login').send({ email: 'demo@example.com', password: 'atelier-local' })).status).toBe(200);
});
test('connexion refusée', async () => {
  expect((await request(app).post('/login').send({ email: 'demo@example.com', password: 'incorrect' })).status).toBe(401);
});
