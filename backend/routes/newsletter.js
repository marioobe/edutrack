const express = require('express');
const router = express.Router();
const db = require('../config/db');

router.post('/subscribe', async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ message: 'Email wajib diisi' });
  try {
    await db.query('INSERT INTO subscribers (email) VALUES (?)', [email]);
    res.status(201).json({ message: 'Berhasil subscribe!' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ message: 'Email sudah terdaftar' });
    }
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
