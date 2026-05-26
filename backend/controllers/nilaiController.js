const db = require('../config/db');

// Konversi angka ke huruf
function toHuruf(angka) {
  if (angka >= 85) return 'A';
  if (angka >= 80) return 'A-';
  if (angka >= 75) return 'B+';
  if (angka >= 70) return 'B';
  if (angka >= 65) return 'B-';
  if (angka >= 60) return 'C+';
  if (angka >= 55) return 'C';
  if (angka >= 50) return 'D';
  return 'E';
}

// Konversi angka ke bobot (untuk IPK)
function toBobot(angka) {
  if (angka >= 85) return 4.0;
  if (angka >= 80) return 3.7;
  if (angka >= 75) return 3.3;
  if (angka >= 70) return 3.0;
  if (angka >= 65) return 2.7;
  if (angka >= 60) return 2.3;
  if (angka >= 55) return 2.0;
  if (angka >= 50) return 1.0;
  return 0.0;
}

// GET semua nilai milik user
const getNilai = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM nilai WHERE user_id = ? ORDER BY semester ASC, mata_kuliah ASC', [req.user.id]);
    const result = rows.map((n) => ({
      ...n,
      nilai_huruf: toHuruf(parseFloat(n.nilai_angka)),
      bobot: toBobot(parseFloat(n.nilai_angka)),
    }));
    res.json(result);
  } catch (err) {
    console.error('[getNilai ERROR]', err.message);
    res.status(500).json({ message: `Server error: ${err.message}` });
  }
};

// POST tambah nilai
const addNilai = async (req, res) => {
  const { mata_kuliah, semester, sks, nilai_angka } = req.body;

  if (!mata_kuliah || !semester || !sks || nilai_angka === undefined) {
    return res.status(400).json({ message: 'Semua kolom wajib diisi.' });
  }

  const angka = parseFloat(nilai_angka);
  if (isNaN(angka) || angka < 0 || angka > 100) {
    return res.status(400).json({ message: 'Nilai harus antara 0 – 100.' });
  }

  // Pastikan semester dan sks adalah integer
  const semInt = parseInt(semester, 10);
  const sksInt = parseInt(sks, 10);

  try {
    const [result] = await db.query('INSERT INTO nilai (user_id, mata_kuliah, semester, sks, nilai_angka) VALUES (?, ?, ?, ?, ?)', [req.user.id, mata_kuliah, semInt, sksInt, angka]);
    res.status(201).json({
      message: 'Nilai ditambahkan',
      id: result.insertId,
      nilai_huruf: toHuruf(angka),
    });
  } catch (err) {
    console.error('[addNilai ERROR]', err.message);
    res.status(500).json({ message: `Server error: ${err.message}` });
  }
};

// PUT edit nilai
const updateNilai = async (req, res) => {
  const { mata_kuliah, semester, sks, nilai_angka } = req.body;
  const angka = parseFloat(nilai_angka);

  if (isNaN(angka) || angka < 0 || angka > 100) {
    return res.status(400).json({ message: 'Nilai harus antara 0 – 100.' });
  }

  const semInt = parseInt(semester, 10);
  const sksInt = parseInt(sks, 10);

  try {
    await db.query('UPDATE nilai SET mata_kuliah=?, semester=?, sks=?, nilai_angka=? WHERE id=? AND user_id=?', [mata_kuliah, semInt, sksInt, angka, req.params.id, req.user.id]);
    res.json({ message: 'Nilai diperbarui', nilai_huruf: toHuruf(angka) });
  } catch (err) {
    console.error('[updateNilai ERROR]', err.message);
    res.status(500).json({ message: `Server error: ${err.message}` });
  }
};

// DELETE hapus nilai
const deleteNilai = async (req, res) => {
  try {
    await db.query('DELETE FROM nilai WHERE id=? AND user_id=?', [req.params.id, req.user.id]);
    res.json({ message: 'Nilai dihapus' });
  } catch (err) {
    console.error('[deleteNilai ERROR]', err.message);
    res.status(500).json({ message: `Server error: ${err.message}` });
  }
};

module.exports = { getNilai, addNilai, updateNilai, deleteNilai };
