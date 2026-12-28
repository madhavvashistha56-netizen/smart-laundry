const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { query } = require('../db/pool');
const { auth } = require('../middleware/auth');

function signToken(u) {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT_SECRET is missing');
  return jwt.sign(
    { id: u.id, role: u.role, email: u.email },
    secret,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

router.post('/register', async (req, res) => {
  try {
    const { name, email, phone, password, role = 'customer' } = req.body;
    if (!name || !email || !password || password.length < 8) {
      return res.status(400).json({ error: 'Name, valid email and password (8+ chars) required' });
    }
    const safeRole = role === 'owner' && process.env.ALLOW_OWNER_SIGNUP === 'true' ? 'owner' : 'customer';
    const hash = await bcrypt.hash(password, 12);
    const result = await query(
      'INSERT INTO users(name,email,phone,password_hash,role) VALUES($1,$2,$3,$4,$5) RETURNING id,name,email,phone,role',
      [name, String(email).toLowerCase(), phone || null, hash, safeRole]
    );
    const user = result.rows[0];
    if (safeRole === 'customer') {
      await query(
        'INSERT INTO customers(user_id,name,phone,email) VALUES($1,$2,$3,$4)',
        [user.id, name, phone || null, String(email).toLowerCase()]
      );
    }
    const token = signToken(user);
    res.status(201).json({ token, user });
  } catch (e) {
    console.error('Register error:', e);
    if (e.code === '23505') return res.status(400).json({ error: 'Email already registered' });
    res.status(500).json({ error: e.message || 'Registration failed' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    const r = await query('SELECT * FROM users WHERE email=$1', [String(email || '').toLowerCase()]);
    if (!r.rowCount || !(await bcrypt.compare(password || '', r.rows[0].password_hash))) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    const u = r.rows[0];
    const token = signToken(u);
    res.json({ token, user: { id: u.id, name: u.name, email: u.email, phone: u.phone, role: u.role } });
  } catch (e) {
    console.error('Login error:', e);
    res.status(500).json({ error: e.message || 'Login failed' });
  }
});

router.get('/me', auth, async (req, res) => {
  try {
    const r = await query('SELECT id,name,email,phone,role FROM users WHERE id=$1', [req.user.id]);
    res.json({ user: r.rows[0] });
  } catch (e) {
    console.error('Me error:', e);
    res.status(500).json({ error: e.message || 'Failed to fetch user' });
  }
});

module.exports = router;