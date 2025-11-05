const db = require('../db');

const migrations = [
`CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT,
  email TEXT UNIQUE,
  password_hash TEXT,
  role TEXT DEFAULT 'user',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);`,
`CREATE TABLE IF NOT EXISTS photos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER,
  filename TEXT,
  url TEXT,
  caption TEXT,
  city TEXT,
  model TEXT,
  status TEXT DEFAULT 'pending',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(user_id) REFERENCES users(id)
);`,
`CREATE TABLE IF NOT EXISTS announcements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT,
  description TEXT,
  eta TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);`
];

db.serialize(()=>{
  migrations.forEach((sql)=>{
    db.run(sql, (err)=>{
      if(err) console.error('Migration error', err);
    });
  });
  console.log('Migrations executed');
  db.close();
});
