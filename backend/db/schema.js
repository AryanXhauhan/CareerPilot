const { getDB, run, saveDB } = require('./database');

async function initSchema() {
  console.log("🛠️ Initializing Advanced Schema with sql.js...");
  await getDB();

  const schema = `
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT,
      email TEXT UNIQUE,
      password_hash TEXT,
      role TEXT DEFAULT 'user',
      location TEXT,
      title TEXT,
      bio TEXT,
      experience_years INTEGER DEFAULT 0,
      education TEXT,
      goal TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS skills (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE,
      category TEXT,
      demand_score REAL DEFAULT 0.5
    );

    CREATE TABLE IF NOT EXISTS user_skills (
      user_id TEXT,
      skill_id INTEGER,
      proficiency INTEGER DEFAULT 1,
      years_experience INTEGER DEFAULT 0,
      FOREIGN KEY(user_id) REFERENCES users(id),
      FOREIGN KEY(skill_id) REFERENCES skills(id),
      PRIMARY KEY(user_id, skill_id)
    );

    CREATE TABLE IF NOT EXISTS resumes (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      filename TEXT,
      content TEXT,
      parsed_skills TEXT,
      polished_content TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS jobs (
      id TEXT PRIMARY KEY,
      title TEXT,
      company TEXT,
      company_type TEXT,
      location TEXT,
      salary_range TEXT,
      experience_level TEXT,
      requirements TEXT,
      portal_url TEXT,
      posted_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `;

  // We need to execute the schema in parts or as one block if sql.js allows
  // sql.js Database.run() only executes the first statement. 
  // We'll use Database.exec() for multiple statements.
  const db = await getDB();
  db.exec(schema); 
  saveDB();
  console.log("✅ Advanced Schema Initialized");
}

module.exports = { initSchema };

if (require.main === module) {
  initSchema().catch(console.error);
}
