require('dotenv').config();
const express = require('express');
const db = require('./db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const cors = require('cors');
const cloudinary = require('cloudinary').v2;

const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret';
const UPLOADS = process.env.UPLOADS_DIR || path.join(__dirname,'uploads');

if(process.env.CLOUDINARY_CLOUD_NAME){
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
  });
}

if(!fs.existsSync(UPLOADS)) fs.mkdirSync(UPLOADS, { recursive: true });

const storage = multer.diskStorage({
  destination: (req,file,cb)=> cb(null, UPLOADS),
  filename: (req,file,cb)=>{
    const ext = path.extname(file.originalname);
    const name = `${Date.now()}-${Math.random().toString(36).slice(2,9)}${ext}`;
    cb(null, name);
  }
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } }); // 10MB limit

const app = express();
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use('/uploads', express.static(UPLOADS));

function authMiddleware(req,res,next){
  const auth = req.headers.authorization;
  if(!auth) return res.status(401).json({error:'No token'});
  const token = auth.split(' ')[1];
  try{
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  }catch(e){ return res.status(401).json({error:'Invalid token'}); }
}

app.post('/api/register', async (req,res)=>{
  const { name, email, password } = req.body;
  if(!email||!password) return res.status(400).json({error:'Email & password required'});
  const hash = await bcrypt.hash(password, 10);
  db.run(`INSERT INTO users (name,email,password_hash) VALUES (?,?,?)`, [name,email,hash], function(err){
    if(err) return res.status(400).json({error:'Email exists or db error'});
    const userId = this.lastID;
    const token = jwt.sign({ id:userId, email, name }, JWT_SECRET, { expiresIn:'7d' });
    res.json({ token, user:{id:userId,email,name} });
  });
});

app.post('/api/login', (req,res)=>{
  const { email, password } = req.body;
  if(!email||!password) return res.status(400).json({error:'Missing'});
  db.get(`SELECT * FROM users WHERE email = ?`, [email], async (err,row)=>{
    if(err) return res.status(500).json({error:'DB'});
    if(!row) return res.status(400).json({error:'Invalid creds'});
    const ok = await bcrypt.compare(password, row.password_hash);
    if(!ok) return res.status(400).json({error:'Invalid creds'});
    const token = jwt.sign({ id:row.id, email:row.email, name:row.name, role:row.role }, JWT_SECRET, { expiresIn:'7d' });
    res.json({ token, user:{ id:row.id, email:row.email, name:row.name, role:row.role } });
  });
});

app.post('/api/photos', authMiddleware, upload.single('photo'), async (req,res)=>{
  const { caption, city, model } = req.body;
  const filename = req.file.filename;
  const filePath = path.join(UPLOADS, filename);
  let url = `${req.protocol}://${req.get('host')}/uploads/${filename}`;

  if(process.env.CLOUDINARY_CLOUD_NAME){
    try{
      const result = await cloudinary.uploader.upload(filePath, { folder: 'stw_photos' });
      url = result.secure_url;
      fs.unlink(filePath, ()=>{});
    }catch(e){
      console.error('Cloudinary upload failed', e);
    }
  }

  const userId = req.user.id;
  db.run(`INSERT INTO photos (user_id, filename, url, caption, city, model, status) VALUES (?,?,?,?,?,?,?)`,
    [userId, filename, url, caption || '', city || '', model || '', 'pending'],
    function(err){
      if(err) return res.status(500).json({error:'DB insert'});
      res.json({ id: this.lastID, url });
    });
});

app.get('/api/photos', (req,res)=>{
  db.all(`SELECT p.*, u.name as uploader FROM photos p LEFT JOIN users u ON p.user_id=u.id WHERE p.status='published' ORDER BY p.created_at DESC`, [], (err, rows)=>{
    if(err) return res.status(500).json({error:'DB'});
    res.json(rows);
  });
});

app.get('/api/photos/my', authMiddleware, (req,res)=>{
  db.all(`SELECT * FROM photos WHERE user_id = ? ORDER BY created_at DESC`, [req.user.id], (err,rows)=>{
    if(err) return res.status(500).json({error:'DB'});
    res.json(rows);
  });
});

app.post('/api/photos/:id/publish', authMiddleware, (req,res)=>{
  if(req.user.role !== 'admin') return res.status(403).json({error:'Not allowed'});
  const id = req.params.id;
  db.run(`UPDATE photos SET status='published' WHERE id = ?`, [id], function(err){
    if(err) return res.status(500).json({error:'DB'});
    res.json({ ok:true });
  });
});

app.delete('/api/photos/:id', authMiddleware, (req,res)=>{
  const id = req.params.id;
  db.get(`SELECT * FROM photos WHERE id = ?`, [id], (err,row)=>{
    if(err) return res.status(500).json({error:'DB'});
    if(!row) return res.status(404).json({error:'Not found'});
    if(req.user.role !== 'admin' && row.user_id !== req.user.id) return res.status(403).json({error:'Not allowed'});
    const file = path.join(UPLOADS, row.filename);
    fs.unlink(file, ()=>{});
    db.run(`DELETE FROM photos WHERE id = ?`, [id], function(err2){
      if(err2) return res.status(500).json({error:'DB'});
      res.json({ ok:true });
    });
  });
});

app.get('/api/announcements', (req,res)=>{
  db.all(`SELECT * FROM announcements ORDER BY created_at DESC`, [], (err,rows)=>{
    if(err) return res.status(500).json({error:'DB'});
    res.json(rows);
  });
});
app.post('/api/announcements', authMiddleware, (req,res)=>{
  if(req.user.role !== 'admin') return res.status(403).json({error:'Not allowed'});
  const { title, description, eta } = req.body;
  db.run(`INSERT INTO announcements (title, description, eta) VALUES (?,?,?)`, [title, description, eta], function(err){
    if(err) return res.status(500).json({error:'DB'});
    res.json({ id: this.lastID });
  });
});

app.post('/api/seed-admin', (req,res)=>{
  const token = req.body.secret;
  if(token !== (process.env.SEED_SECRET||'seedme')) return res.status(403).json({error:'bad'});
  const pass = 'adminpass';
  bcrypt.hash(pass, 10).then(hash=>{
    db.run(`INSERT OR IGNORE INTO users (name,email,password_hash,role) VALUES (?,?,?,?)`, ['Admin','admin@example.com',hash,'admin'], function(err){
      if(err) return res.status(500).json({error:'db'});
      res.json({ ok:true, email:'admin@example.com', password: pass });
    });
  });
});

app.listen(PORT, ()=> console.log('Server running on', PORT));
