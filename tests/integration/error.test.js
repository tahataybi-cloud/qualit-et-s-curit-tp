jest.mock('../../src/db', () => ({ findUser: jest.fn().mockRejectedValue(new Error('database unavailable')) }));
const request = require('supertest');
const app = require('../../src/app');
test('erreur SQL masquée au client', async () => {
  const res = await request(app).get('/users/1');
  expect(res.status).toBe(500);
  expect(res.body).toEqual({ erreur: 'erreur interne' });
});
