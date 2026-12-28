const { Pool } = require('pg');

const needsSsl =
  process.env.PGSSL === 'true' ||
  /supabase\.co|pooler\.supabase\.com|render\.com/i.test(process.env.DATABASE_URL || '');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: needsSsl ? { rejectUnauthorized: false } : false,
});

module.exports = { pool, query: (text, params) => pool.query(text, params) };