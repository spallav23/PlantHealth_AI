const express = require('express');
const { getProfile, updateProfile, getHistory } = require('../../controllers/userController');
const authMiddleware = require('../../middleware/authMiddleware');

const router = express.Router();


router.get('/profile', authMiddleware, getProfile);
router.put('/profile', authMiddleware, updateProfile);
router.get('/history', authMiddleware, getHistory);

module.exports = router;
