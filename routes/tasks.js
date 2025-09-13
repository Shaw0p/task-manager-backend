const express = require('express');
const router = express.Router();
const db = require('../db');
const auth = require('../middleware/auth');

router.get('/', auth, (req, res) => {
  db.all('SELECT * FROM tasks WHERE userId = ?', [req.user.id], (err, rows) => {
    if (err) return res.status(500).json({ message: err.message });
    res.json(rows);
  });
});

router.post('/', auth, (req, res) => {
  const { title } = req.body;
  db.run('INSERT INTO tasks (userId, title) VALUES (?, ?)', [req.user.id, title], function(err) {
    if (err) return res.status(500).json({ message: err.message });
    res.json({ id: this.lastID, title, completed: 0 });
  });
});

router.put('/:id', auth, (req, res) => {
  const { title, completed } = req.body;
  db.run('UPDATE tasks SET title = ?, completed = ? WHERE id = ? AND userId = ?', [title, completed, req.params.id, req.user.id], function(err) {
    if (err) return res.status(500).json({ message: err.message });
    res.json({ message: 'Updated' });
  });
});

router.delete('/:id', auth, (req, res) => {
  db.run('DELETE FROM tasks WHERE id = ? AND userId = ?', [req.params.id, req.user.id], function(err) {
    if (err) return res.status(500).json({ message: err.message });
    res.json({ message: 'Deleted' });
  });
});

module.exports = router;