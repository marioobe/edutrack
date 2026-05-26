const db = require('../config/db');

// GET semua mata kuliah milik user
const getMatkul = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM mata_kuliah WHERE user_id = ? ORDER BY nama ASC', [req.user.id]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// POST tambah mata kuliah baru
const addMatkul = async (req, res) => {
  const { nama } = req.body;
  if (!nama) return res.status(400).json({ message: 'Nama mata kuliah wajib diisi' });
  try {
    const [result] = await db.query('INSERT INTO mata_kuliah (user_id, nama) VALUES (?, ?)', [req.user.id, nama]);
    res.status(201).json({ message: 'Mata kuliah ditambahkan', id: result.insertId });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// DELETE hapus mata kuliah
const deleteMatkul = async (req, res) => {
  try {
    await db.query('DELETE FROM mata_kuliah WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    res.json({ message: 'Mata kuliah dihapus' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

module.exports = { getMatkul, addMatkul, deleteMatkul };
