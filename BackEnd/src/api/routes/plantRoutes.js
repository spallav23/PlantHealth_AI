const express = require('express');
const { analyzePlant, getHistory, getAnalysisById } = require('../../controllers/plantController');
const upload = require('../../middleware/uploadMiddleware');
const auth = require('../../middleware/authMiddleware');

const router = express.Router();
router.post('/analyze', auth, upload.single('file'), analyzePlant);
router.get('/history', auth, getHistory);
router.get('/analysis/:id', auth, getAnalysisById);
module.exports = router;
