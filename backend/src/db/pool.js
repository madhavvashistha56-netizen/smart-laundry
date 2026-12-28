const { Pool } = require('pg');

const connStr = process.env.DATABASE_URL || '';
const isLocal = /localhost|127\.0\.0\.1|::1/i.test(connStr);
const sslOff = /sslmode=disable/i.test(connStr) || process.env.PGSSL === 'false' || isLocal;
const sslOn = /supabase\.co|pooler\.supabase\.com|render\.com|sslmode=require/i.test(connStr) || process.env.PGSSL === 'true';

const pool = new Pool({
  connectionString: connStr,
  ssl: sslOff ? false : (sslOn ? { rejectUnauthorized: false } : false),
});

module.exports = { pool, query: (text, params) => pool.query(text, params) };
