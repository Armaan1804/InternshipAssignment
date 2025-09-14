const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');

let db;

function initDB() {
  if (db) return db;
  
  db = new sqlite3.Database(':memory:');
  
  // Create tables
  db.serialize(() => {
    // Tenants table
    db.run(`CREATE TABLE tenants (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      plan TEXT DEFAULT 'free'
    )`);
    
    // Users table
    db.run(`CREATE TABLE users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL,
      tenant_id INTEGER NOT NULL,
      FOREIGN KEY (tenant_id) REFERENCES tenants (id)
    )`);
    
    // Notes table
    db.run(`CREATE TABLE notes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      content TEXT,
      tenant_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (tenant_id) REFERENCES tenants (id),
      FOREIGN KEY (user_id) REFERENCES users (id)
    )`);
    
    // Insert test tenants
    db.run("INSERT INTO tenants (slug, name, plan) VALUES ('acme', 'Acme Corp', 'free')");
    db.run("INSERT INTO tenants (slug, name, plan) VALUES ('globex', 'Globex Inc', 'free')");
    
    // Insert test users
    const hashedPassword = bcrypt.hashSync('password', 10);
    db.run("INSERT INTO users (email, password, role, tenant_id) VALUES ('admin@acme.test', ?, 'admin', 1)", [hashedPassword]);
    db.run("INSERT INTO users (email, password, role, tenant_id) VALUES ('user@acme.test', ?, 'member', 1)", [hashedPassword]);
    db.run("INSERT INTO users (email, password, role, tenant_id) VALUES ('admin@globex.test', ?, 'admin', 2)", [hashedPassword]);
    db.run("INSERT INTO users (email, password, role, tenant_id) VALUES ('user@globex.test', ?, 'member', 2)", [hashedPassword]);
  });
  
  return db;
}

module.exports = { initDB };