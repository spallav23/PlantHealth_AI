const DatasetImage = require('../models/datasetImageModel');
const fs = require('fs');
const path = require('path');
const { trainModel, getTrainingStatus } = require('../services/predictionService');


const getDatasetImages = async (req, res) => {
  try {
    const { category, page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;

    const query = {};
    if (category) {
      query.category = category;
    }

    const images = await DatasetImage.find(query)
      .populate('uploadedBy', 'name email')
      .sort({ date: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await DatasetImage.countDocuments(query);

    res.status(200).json({
      status: 'success',
      data: {
        images,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    console.error('Error getting dataset images:', error);
    res.status(500).json({
      status: 'error',
      error: 'Failed to get dataset images',
      details: error.message,
    });
  }
};

const addImageToDataset = async (req, res) => {
  try {
    const { category, source = 'manual' } = req.body;
    const file = req.file;
    const userId = req.user.id;

    if (!file) {
      return res.status(400).json({ error: 'No image file provided' });
    }

    if (!category) {
      return res.status(400).json({ error: 'Category is required' });
    }
    const datasetDir = path.join(__dirname, '../../../python/dataset/train', category);
    if (!fs.existsSync(datasetDir)) {
      fs.mkdirSync(datasetDir, { recursive: true });
    }

    const timestamp = Date.now();
    const ext = path.extname(file.originalname) || '.jpg';
    const filename = `${timestamp}_${file.originalname}`;
    const filepath = path.join(datasetDir, filename);

    fs.writeFileSync(filepath, file.buffer);

    const datasetImage = new DatasetImage({
      filename,
      filepath: path.relative(path.join(__dirname, '../../../python'), filepath),
      category,
      uploadedBy: userId,
      source,
    });

    await datasetImage.save();

    res.status(200).json({
      status: 'success',
      message: 'Image added to dataset',
      data: datasetImage,
    });
  } catch (error) {
    console.error('Error adding image to dataset:', error);
    res.status(500).json({
      status: 'error',
      error: 'Failed to add image to dataset',
      details: error.message,
    });
  }
};

const deleteImageFromDataset = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const image = await DatasetImage.findById(id);
    if (!image) {
      return res.status(404).json({ error: 'Image not found' });
    }

    const fullPath = path.join(__dirname, '../../../python', image.filepath);
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
    }

    await DatasetImage.findByIdAndDelete(id);

    res.status(200).json({
      status: 'success',
      message: 'Image deleted from dataset',
    });
  } catch (error) {
    console.error('Error deleting image from dataset:', error);
    res.status(500).json({
      status: 'error',
      error: 'Failed to delete image from dataset',
      details: error.message,
    });
  }
};

const getCategories = async (req, res) => {
  try {
    const categories = await DatasetImage.distinct('category');
    const categoryCounts = await DatasetImage.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.status(200).json({
      status: 'success',
      data: {
        categories,
        counts: categoryCounts,
      },
    });
  } catch (error) {
    console.error('Error getting categories:', error);
    res.status(500).json({
      status: 'error',
      error: 'Failed to get categories',
      details: error.message,
    });
  }
};

const trainNewModel = async (req, res) => {
  try {
    const {
      epochs = 10,
      batch_size = 32,
      learning_rate = 0.001,
      validation_split = 0.2,
      model_version = null,
    } = req.body;

    const result = await trainModel({
      epochs,
      batch_size,
      learning_rate,
      validation_split,
      model_version,
    });

    res.status(200).json({
      status: 'success',
      message: 'Model training started in background',
      data: result,
    });
  } catch (error) {
    console.error('Error starting training:', error);
    res.status(500).json({
      status: 'error',
      error: 'Failed to start training',
      details: error.message,
    });
  }
};

const getTrainingStatusController = async(req,res)=>{
  try {

    const result = await getTrainingStatus();

    res.status(200).json({
      status: 'success',
      message: 'Model training started in background',
      data: result,
    });
  } catch (error) {
    console.error('Error starting training:', error);
    res.status(500).json({
      status: 'error',
      error: 'Failed to start training',
      details: error.message,
    });
  }

}



module.exports = {
  getDatasetImages,
  addImageToDataset,
  deleteImageFromDataset,
  getCategories,
  trainNewModel,
  getTrainingStatus: getTrainingStatusController,
};

