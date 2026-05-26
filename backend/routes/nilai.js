const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const { getNilai, addNilai, updateNilai, deleteNilai } = require('../controllers/nilaiController');

router.get('/', auth, getNilai);
router.post('/', auth, addNilai);
router.put('/:id', auth, updateNilai);
router.delete('/:id', auth, deleteNilai);

module.exports = router;
