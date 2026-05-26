const db = require('../config/db');

// ── GET semua jadwal ──────────────────────────────────────────
const getJadwal = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT * FROM jadwal
       WHERE user_id = ?
       ORDER BY FIELD(hari,'senin','selasa','rabu','kamis','jumat','sabtu'), jam_mulai ASC`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// ── POST tambah jadwal baru ───────────────────────────────────
const addJadwal = async (req, res) => {
  const { mata_kuliah, jenis, hari, jam_mulai, jam_selesai, ruang } = req.body;

  if (!mata_kuliah || !hari || !jam_mulai || !jam_selesai) {
    return res.status(400).json({ message: 'Mata kuliah, hari, dan jam wajib diisi.' });
  }
  if (jam_mulai >= jam_selesai) {
    return res.status(400).json({ message: 'Jam mulai harus lebih awal dari jam selesai.' });
  }

  try {
    // Cek bentrok jadwal di hari yang sama
    const [bentrok] = await db.query(
      `SELECT id, mata_kuliah FROM jadwal
       WHERE user_id = ? AND hari = ?
       AND NOT (jam_selesai <= ? OR jam_mulai >= ?)`,
      [req.user.id, hari, jam_mulai, jam_selesai]
    );
    if (bentrok.length > 0) {
      return res.status(400).json({
        message: `Jadwal bentrok dengan "${bentrok[0].mata_kuliah}" di hari yang sama!`,
      });
    }

    const [result] = await db.query(
      `INSERT INTO jadwal (user_id, mata_kuliah, jenis, hari, jam_mulai, jam_selesai, ruang)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [req.user.id, mata_kuliah, jenis || 'kuliah', hari, jam_mulai, jam_selesai, ruang || null]
    );
    res.status(201).json({ message: 'Jadwal ditambahkan', id: result.insertId });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// ── PUT edit jadwal ───────────────────────────────────────────
const updateJadwal = async (req, res) => {
  const { id } = req.params;
  const { mata_kuliah, jenis, hari, jam_mulai, jam_selesai, ruang } = req.body;

  if (!mata_kuliah || !hari || !jam_mulai || !jam_selesai) {
    return res.status(400).json({ message: 'Mata kuliah, hari, dan jam wajib diisi.' });
  }
  if (jam_mulai >= jam_selesai) {
    return res.status(400).json({ message: 'Jam mulai harus lebih awal dari jam selesai.' });
  }

  try {
    // Pastikan jadwal milik user ini
    const [owned] = await db.query('SELECT id FROM jadwal WHERE id = ? AND user_id = ?', [id, req.user.id]);
    if (owned.length === 0) {
      return res.status(404).json({ message: 'Jadwal tidak ditemukan.' });
    }

    // Cek bentrok dengan jadwal LAIN di hari yang sama (kecuali diri sendiri)
    const [bentrok] = await db.query(
      `SELECT id, mata_kuliah FROM jadwal
       WHERE user_id = ? AND hari = ? AND id != ?
       AND NOT (jam_selesai <= ? OR jam_mulai >= ?)`,
      [req.user.id, hari, id, jam_mulai, jam_selesai]
    );
    if (bentrok.length > 0) {
      return res.status(400).json({
        message: `Jadwal bentrok dengan "${bentrok[0].mata_kuliah}" di hari yang sama!`,
      });
    }

    await db.query(
      `UPDATE jadwal
       SET mata_kuliah = ?, jenis = ?, hari = ?, jam_mulai = ?, jam_selesai = ?, ruang = ?
       WHERE id = ? AND user_id = ?`,
      [mata_kuliah, jenis || 'kuliah', hari, jam_mulai, jam_selesai, ruang || null, id, req.user.id]
    );

    res.json({ message: 'Jadwal berhasil diperbarui.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// ── DELETE hapus jadwal ───────────────────────────────────────
const deleteJadwal = async (req, res) => {
  try {
    const [result] = await db.query('DELETE FROM jadwal WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Jadwal tidak ditemukan.' });
    }
    res.json({ message: 'Jadwal dihapus.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// ── Export semua fungsi ───────────────────────────────────────
module.exports = { getJadwal, addJadwal, updateJadwal, deleteJadwal };
