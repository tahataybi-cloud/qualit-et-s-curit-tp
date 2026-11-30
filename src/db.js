const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgres://test:test@localhost:5432/testdb',
  connectionTimeoutMillis: 3000,
});

async function findUser(id) {
  const result = await pool.query('SELECT id, name, email FROM users WHERE id = $1', [id]);
  return result.rows[0];
}

module.exports = { pool, findUser };
