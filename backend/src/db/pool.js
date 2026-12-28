const { Pool } = require('pg');

const connStr = process.env.DATABASE_URL || '';
const isLocalHost = /localhost|127\.0\.0\.1|::1/i.test(connStr);
const disableSslParam = /sslmode=disable/i.test(connStr);
const requireSslParam = /sslmode=require|sslmode=no-verify/i.test(connStr);

let ssl = false;
if (!disableSslParam) {
  if (process.env.PGSSL === 'true' || requireSslParam) {
    ssl = { rejectUnauthorized: false };
  } else if (process.env.PGSSL === 'false' || isLocalHost || !connStr) {
    ssl = false;
  } else if (/supabase\.co|pooler\.supabase\.com|render\.com/i.test(connStr)) {
    ssl = { rejectUnauthorized: false };
  }
}

const pool = new Pool({
  connectionString: connStr,
  ssl,
});

module.exports = { pool, query: (text, params) => pool.query(text, params) };
