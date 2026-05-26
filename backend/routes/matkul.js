const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const { getMatkul, addMatkul, deleteMatkul } = require('../controllers/matkulController');

router.get('/', auth, getMatkul);
router.post('/', auth, addMatkul);
router.delete('/:id', auth, deleteMatkul);

module.exports = router;
