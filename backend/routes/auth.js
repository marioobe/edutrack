const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const { register, login, getProfile, updateProfile, changePassword } = require('../controllers/authController');

// Public — tidak perlu token
router.post('/register', register);
router.post('/login', login);

// Protected — butuh token
router.get('/profile', auth, getProfile);
router.put('/profile', auth, updateProfile);
router.put('/password', auth, changePassword);

module.exports = router;
