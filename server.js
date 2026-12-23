const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3002;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Projects
app.get('/api/projects', (req, res) => {
  db.all('SELECT * FROM projects ORDER BY id DESC', (err, rows) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    res.json(rows);
  });
});

app.post('/api/projects', (req, res) => {
  const name = (req.body.name || '').trim();
  const description = (req.body.description || '').trim();
  if (!name) return res.status(400).json({ error: 'Project name required' });
  db.run(
    'INSERT INTO projects (name, description) VALUES (?, ?)',
    [name, description],
    function (err) {
      if (err) return res.status(500).json({ error: 'Create failed' });
      res.status(201).json({ id: this.lastID, name, description });
    }
  );
});

// Tasks
app.get('/api/projects/:id/tasks', (req, res) => {
  db.all(
    'SELECT * FROM tasks WHERE project_id = ? ORDER BY id DESC',
    [Number(req.params.id)],
    (err, rows) => {
      if (err) return res.status(500).json({ error: 'Database error' });
      res.json(rows);
    }
  );
});

app.post('/api/projects/:id/tasks', (req, res) => {
  const projectId = Number(req.params.id);
  const title = (req.body.title || '').trim();
  const assignee = (req.body.assignee || 'Unassigned').trim();
  const priority = req.body.priority || 'Medium';
  const status = req.body.status || 'Todo';
  if (!title) return res.status(400).json({ error: 'Task title required' });
  db.run(
    'INSERT INTO tasks (project_id, title, assignee, priority, status) VALUES (?, ?, ?, ?, ?)',
    [projectId, title, assignee, priority, status],
    function (err) {
      if (err) return res.status(500).json({ error: 'Create task failed' });
      res.status(201).json({ id: this.lastID, project_id: projectId, title, assignee, priority, status });
    }
  );
});

app.patch('/api/tasks/:id', (req, res) => {
  const status = req.body.status;
  if (!['Todo', 'In Progress', 'Done'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }
  db.run('UPDATE tasks SET status = ? WHERE id = ?', [status, Number(req.params.id)], (err) => {
    if (err) return res.status(500).json({ error: 'Update failed' });
    res.json({ ok: true });
  });
});

app.delete('/api/tasks/:id', (req, res) => {
  db.run('DELETE FROM tasks WHERE id = ?', [Number(req.params.id)], (err) => {
    if (err) return res.status(500).json({ error: 'Delete failed' });
    res.json({ ok: true });
  });
});

app.listen(PORT, () => console.log(`FlowGrid running at http://localhost:${PORT}`));