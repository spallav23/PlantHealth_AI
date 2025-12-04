const express = require('express');
const { 
  getDashboardStats, 
  getAllUsers, 
  getAllAnalyses,
  getModelAnalytics,
  updateDefaultModel,
  getSystemSettings
} = require('../../controllers/adminController');
const auth = require('../../middleware/authMiddleware');
const adminAuth = require('../../middleware/adminMiddleware');

const router = express.Router();

router.use(auth);
router.use(adminAuth);

router.get('/dashboard/stats', getDashboardStats);
router.get('/users', getAllUsers);
router.get('/analyses', getAllAnalyses);
router.get('/models/analytics', getModelAnalytics);
router.post('/models/default', updateDefaultModel);
router.get('/settings', getSystemSettings);

module.exports = router;

