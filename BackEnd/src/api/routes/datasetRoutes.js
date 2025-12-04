const express = require('express');
const {
  getDatasetImages,
  addImageToDataset,
  deleteImageFromDataset,
  getCategories,
  trainNewModel,
  getTrainingStatus,
} = require('../../controllers/datasetController');
const auth = require('../../middleware/authMiddleware');
const adminAuth = require('../../middleware/adminMiddleware');
const upload = require('../../middleware/uploadMiddleware');

const router = express.Router();

router.use(auth);
router.use(adminAuth);

router.get('/images', getDatasetImages);
router.post('/images', upload.single('file'), addImageToDataset);
router.delete('/images/:id', deleteImageFromDataset);
router.get('/categories', getCategories);
router.post('/train', trainNewModel);
router.get('/train/status', getTrainingStatus);

module.exports = router;

