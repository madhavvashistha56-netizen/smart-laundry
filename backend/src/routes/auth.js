const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { query } = require('../db/pool');
const { auth } = require('../middleware/auth');

router.post('/register', async (req, res) => {
  try {
    const { name, email, phone, password, role = 'customer' } = req.body;
    if (!name || !email || !password || password.length < 8) return res.status(400).json({ error: 'Name, valid email and password (8+ chars) required' });
    const safeRole = role === 'owner' && process.env.ALLOW_OWNER_SIGNUP === 'true' ? 'owner' : 'customer';
    const hash = await bcrypt.hash(password, 12);
    const result = await query('INSERT INTO users(name,email,phone,password_hash,role) VALUES($1,$2,$3,$4,$5) RETURNING id,name,email,phone,role', [name,email.toLowerCase(),phone || null,hash,safeRole]);
    const user = result.rows[0];
    if (safeRole === 'customer') await query('INSERT INTO customers(user_id,name,phone,email) VALUES($1,$2,$3,$4)', [user.id,name,phone || null,email.toLowerCase()]);
    const token = jwt.sign({ id:user.id, role:user.role, email:user.email }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
    res.status(201).json({ token, user });
  } catch (e) { res.status(400).json({ error: e.code === '23505' ? 'Email already registered' : 'Registration failed' }); }
});
router.post('/login', async (req,res) => {
  const { email,password } = req.body;
  const r = await query('SELECT * FROM users WHERE email=$1',[String(email || '').toLowerCase()]);
  if (!r.rowCount || !(await bcrypt.compare(password || '',r.rows[0].password_hash))) return res.status(401).json({ error:'Invalid email or password' });
  const u=r.rows[0], token=jwt.sign({id:u.id,role:u.role,email:u.email},process.env.JWT_SECRET,{expiresIn:process.env.JWT_EXPIRES_IN||'7d'});
  res.json({token,user:{id:u.id,name:u.name,email:u.email,phone:u.phone,role:u.role}});
});
router.get('/me',auth,async(req,res)=>{ const r=await query('SELECT id,name,email,phone,role FROM users WHERE id=$1',[req.user.id]); res.json({user:r.rows[0]}); });
module.exports=router;
