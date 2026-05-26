const db = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

// ── REGISTER ──────────────────────────────────────────────────
const register = async (req, res) => {
  const { name, email, password } = req.body;

  try {
    const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email]);

    if (existing.length > 0) {
      return res.status(400).json({
        message: 'Email sudah terdaftar',
      });
    }

    const hashed = await bcrypt.hash(password, 10);

    await db.query('INSERT INTO users (name, email, password) VALUES (?, ?, ?)', [name, email, hashed]);

    res.status(201).json({
      message: 'Registrasi berhasil',
    });
  } catch (err) {
    res.status(500).json({
      message: 'Server error',
      error: err.message,
    });
  }
};

// ── LOGIN ─────────────────────────────────────────────────────
const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);

    if (rows.length === 0) {
      return res.status(400).json({
        message: 'Email atau password salah',
      });
    }

    const user = rows[0];

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({
        message: 'Email atau password salah',
      });
    }

    const token = jwt.sign(
      {
        id: user.id,
        name: user.name,
        email: user.email,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: '7d',
      }
    );

    res.json({
      message: 'Login berhasil',
      token,
      name: user.name,
    });
  } catch (err) {
    res.status(500).json({
      message: 'Server error',
      error: err.message,
    });
  }
};

// ── GET PROFILE ───────────────────────────────────────────────
const getProfile = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT 
        id,
        name,
        email,
        nim,
        prodi,
        foto,
        created_at
      FROM users
      WHERE id = ?`,
      [req.user.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        message: 'User tidak ditemukan.',
      });
    }

    const user = rows[0];

    // Tambahkan URL lengkap foto
    if (user.foto) {
      user.foto = `http://localhost:3000/uploads/${user.foto}`;
    }

    res.json(user);
  } catch (err) {
    res.status(500).json({
      message: 'Server error',
      error: err.message,
    });
  }
};

// ── UPDATE PROFILE ────────────────────────────────────────────
const updateProfile = async (req, res) => {
  const { name, email, nim, prodi } = req.body;

  const userId = req.user.id;

  if (!name || !email) {
    return res.status(400).json({
      message: 'Nama dan email wajib diisi.',
    });
  }

  try {
    // cek email dipakai user lain
    const [existing] = await db.query('SELECT id FROM users WHERE email = ? AND id != ?', [email, userId]);

    if (existing.length > 0) {
      return res.status(409).json({
        message: 'Email sudah dipakai akun lain.',
      });
    }

    await db.query(
      `UPDATE users 
       SET name = ?, email = ?, nim = ?, prodi = ?
       WHERE id = ?`,
      [name, email, nim || null, prodi || null, userId]
    );

    // token baru supaya navbar update
    const token = jwt.sign(
      {
        id: userId,
        name,
        email,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: '7d',
      }
    );

    res.json({
      message: 'Profil berhasil diperbarui.',
      token,
      name,
      email,
    });
  } catch (err) {
    res.status(500).json({
      message: 'Server error',
      error: err.message,
    });
  }
};

// ── CHANGE PASSWORD ───────────────────────────────────────────
const changePassword = async (req, res) => {
  const { oldPassword, newPassword } = req.body;

  const userId = req.user.id;

  if (!oldPassword || !newPassword) {
    return res.status(400).json({
      message: 'Password lama dan baru wajib diisi.',
    });
  }

  if (newPassword.length < 8) {
    return res.status(400).json({
      message: 'Password baru minimal 8 karakter.',
    });
  }

  try {
    const [rows] = await db.query('SELECT password FROM users WHERE id = ?', [userId]);

    if (rows.length === 0) {
      return res.status(404).json({
        message: 'User tidak ditemukan.',
      });
    }

    const isMatch = await bcrypt.compare(oldPassword, rows[0].password);

    if (!isMatch) {
      return res.status(401).json({
        message: 'Password lama tidak benar.',
      });
    }

    const hashed = await bcrypt.hash(newPassword, 10);

    await db.query('UPDATE users SET password = ? WHERE id = ?', [hashed, userId]);

    res.json({
      message: 'Password berhasil diubah.',
    });
  } catch (err) {
    res.status(500).json({
      message: 'Server error',
      error: err.message,
    });
  }
};

// ── UPLOAD PHOTO ──────────────────────────────────────────────
const uploadPhoto = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: 'File foto tidak ditemukan.',
      });
    }

    const foto = req.file.filename;

    await db.query('UPDATE users SET foto = ? WHERE id = ?', [foto, req.user.id]);

    res.json({
      success: true,
      message: 'Foto berhasil diupload.',
      foto: `/uploads/${foto}`,
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: 'Upload foto gagal.',
      error: err.message,
    });
  }
};

// ── EXPORT ────────────────────────────────────────────────────
module.exports = {
  register,
  login,
  getProfile,
  updateProfile,
  changePassword,
  uploadPhoto,
};
