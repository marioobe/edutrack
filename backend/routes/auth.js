const express = require('express');
const router = express.Router();

const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// AUTH
router.post('/register', authController.register);
router.post('/login', authController.login);

// PROFILE
router.get('/profile', authMiddleware, authController.getProfile);

router.put('/profile', authMiddleware, authController.updateProfile);

// PASSWORD
router.put('/password', authMiddleware, authController.changePassword);

// UPLOAD FOTO
router.post('/upload-photo', authMiddleware, upload.single('foto'), authController.uploadPhoto);

module.exports = router;
