const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const db = new sqlite3.Database(path.join(__dirname, 'flowgrid.db'));

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT DEFAULT '',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    assignee TEXT DEFAULT 'Unassigned',
    priority TEXT DEFAULT 'Medium',
    status TEXT DEFAULT 'Todo',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (project_id) REFERENCES projects(id)
  )`);

  // Seed a starter project if empty
  db.get('SELECT COUNT(*) AS count FROM projects', (err, row) => {
    if (!err && row.count === 0) {
      db.run(
        'INSERT INTO projects (name, description) VALUES (?, ?)',
        ['Launch FlowGrid', 'Starter board to organize sprints and deliverables.'],
        function () {
          const pid = this.lastID;
          db.run('INSERT INTO tasks (project_id, title, assignee, priority, status) VALUES (?, ?, ?, ?, ?)', [pid, 'Design dashboard layout', 'Bharath', 'High', 'Done']);
          db.run('INSERT INTO tasks (project_id, title, assignee, priority, status) VALUES (?, ?, ?, ?, ?)', [pid, 'Build task API endpoints', 'Bharath', 'High', 'In Progress']);
          db.run('INSERT INTO tasks (project_id, title, assignee, priority, status) VALUES (?, ?, ?, ?, ?)', [pid, 'Push project to GitHub', 'Bharath', 'Medium', 'Todo']);
        }
      );
    }
  });
});

module.exports = db;