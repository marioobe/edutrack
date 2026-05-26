const db = require('../config/db');

// GET semua tugas milik user yang login
const getTasks = async (req, res) => {
  try {
    const [tasks] = await db.query('SELECT * FROM tasks WHERE user_id = ? ORDER BY created_at DESC', [req.user.id]);
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// POST tambah tugas baru
const createTask = async (req, res) => {
  const { title, mata_kuliah, priority, deadline } = req.body;
  try {
    const [result] = await db.query('INSERT INTO tasks (user_id, title, mata_kuliah, priority, deadline) VALUES (?, ?, ?, ?, ?)', [req.user.id, title, mata_kuliah, priority, deadline]);
    res.status(201).json({ message: 'Tugas ditambahkan', id: result.insertId });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// PUT edit tugas
const updateTask = async (req, res) => {
  const { title, mata_kuliah, priority, deadline, is_done } = req.body;
  try {
    await db.query('UPDATE tasks SET title=?, mata_kuliah=?, priority=?, deadline=?, is_done=? WHERE id=? AND user_id=?', [title, mata_kuliah, priority, deadline, is_done, req.params.id, req.user.id]);
    res.json({ message: 'Tugas diperbarui' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// DELETE hapus tugas
const deleteTask = async (req, res) => {
  try {
    await db.query('DELETE FROM tasks WHERE id=? AND user_id=?', [req.params.id, req.user.id]);
    res.json({ message: 'Tugas dihapus' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

module.exports = { getTasks, createTask, updateTask, deleteTask };
