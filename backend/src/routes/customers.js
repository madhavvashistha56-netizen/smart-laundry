const router=require('express').Router();const {query}=require('../db/pool');const {auth,allow}=require('../middleware/auth');
router.get('/',auth,allow('owner','staff'),async(req,res)=>{const r=await query('SELECT * FROM customers ORDER BY created_at DESC');res.json(r.rows);});
router.post('/',auth,allow('owner','staff'),async(req,res)=>{const {name,phone,email,address,preferences}=req.body;if(!name)return res.status(400).json({error:'Customer name required'});const r=await query('INSERT INTO customers(name,phone,email,address,preferences) VALUES($1,$2,$3,$4,$5) RETURNING *',[name,phone||null,email||null,address||null,preferences||null]);res.status(201).json(r.rows[0]);});
module.exports=router;
