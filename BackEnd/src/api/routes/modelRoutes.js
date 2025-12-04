const express = require('express');
const { train, getInfo, getVersions, switchVersion, getUserModelPreference } = require('../../controllers/modelController');
const auth = require('../../middleware/authMiddleware');

const router = express.Router();


router.post('/train', auth, train);
router.get('/info', getInfo);
router.get('/versions', getVersions);
router.post('/switch', auth, switchVersion);
router.get('/preference', auth, getUserModelPreference);

module.exports = router;

