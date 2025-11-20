
// lib/db.js
const { Pool } = require('pg');

const connectionString = process.env.DATABASE_URL || 'postgresql://apple@127.0.0.1:5432/tinylink';

const pool = new Pool({
  connectionString,
  connectionTimeoutMillis: 5000,
});

pool.on('error', (err) => {
  console.error('Unexpected Postgres client error', err);
});

(async function startupCheck() {
  try {
    const client = await pool.connect();
    await client.query('SELECT 1');
    client.release();
    console.log('Postgres connection OK');
  } catch (err) {
    console.error('Postgres startup check failed:', err.message || err);
  }
})();

module.exports = {
  pool,
  query: (text, params) => pool.query(text, params),
};
