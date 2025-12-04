const express = require('express');
const { chat } = require('../../controllers/chatbotController');
const auth = require('../../middleware/authMiddleware');

const router = express.Router();

router.post('/chat', auth, chat);

module.exports = router;

