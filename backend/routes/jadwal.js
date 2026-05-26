const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const { getJadwal, addJadwal, updateJadwal, deleteJadwal } = require('../controllers/jadwalController');

router.get('/', auth, getJadwal); // GET semua jadwal
router.post('/', auth, addJadwal); // POST tambah jadwal
router.put('/:id', auth, updateJadwal); // PUT edit jadwal  ← INI YANG SEBELUMNYA HILANG
router.delete('/:id', auth, deleteJadwal); // DELETE hapus jadwal

module.exports = router;
