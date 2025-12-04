const express = require('express');
const {
  getAllModelNames,
  getModelNameByVersion,
  getModelByName,
  createOrUpdateModelName,
  deleteModelName,
} = require('../../controllers/modelNameController');
const auth = require('../../middleware/authMiddleware');
const adminAuth = require('../../middleware/adminMiddleware');

const router = express.Router();

router.get('/names', getAllModelNames);
router.get('/names/version/:version', getModelNameByVersion);
router.get('/names/name/:name', getModelByName);
router.post('/names', auth, adminAuth, createOrUpdateModelName);
router.delete('/names/:id', auth, adminAuth, deleteModelName);

module.exports = router;

