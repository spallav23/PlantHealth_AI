# Plant Disease Detection ML Backend

Python backend for plant disease detection using CNN models, optimized for Apple Silicon (M1/M2/M3).

## Quick Setup

### 1. Install Dependencies

```bash
# Activate your conda environment
conda create -n tf-m10 python=3.10
conda activate tf-m10

# Install all dependencies
pip install -r requirements.txt
```

**For Apple Silicon (M1/M2/M3) GPU support:**
```bash
# Install tensorflow-macos + tensorflow-metal for GPU acceleration
pip install tensorflow-macos==2.16.2 tensorflow-metal

```

### 2. Verify GPU (Apple Silicon only)

```bash
python check_mps.py
```

You should see: `✅ GPU devices: 1` if MPS is working.

### 3. Start the Server

```bash
python app.py

```

Server runs on `http://localhost:8000`

## API Endpoints

### Prediction
- **POST** `/predict` - Predict plant disease from uploaded image
  - Body: `multipart/form-data` with image file
  - Response: `{ "status": "success", "data": { "disease": "...", "confidence": 95.5, "isHealthy": false } }`

### Training
- **POST** `/train` - Train or retrain the CNN model
  - Body: `{ "epochs": 10, "batch_size": 16, "learning_rate": 0.001, "validation_split": 0.2 }`
  - Response: Training metrics and model version

- **POST** `/add-training-images` - Add new training images
  - Body: `multipart/form-data` with files and `label` parameter
  - Response: Number of images added

### Model Management
- **GET** `/model/info` - Get current model information
- **GET** `/model/versions` - List all available model versions
- **POST** `/model/switch` - Switch to a different model version
  - Body: `{ "version": "v20241115_175357" }`

## Dataset Structure

Organize your training images like this:

```
dataset/
  train/
    Healthy/
      image1.jpg
      image2.jpg
    Diseased/
      image1.jpg
      image2.jpg
    Tomato_Early_blight/
      image1.jpg
      ...
```

## M1/M2/M3 Optimizations

The training pipeline is automatically optimized for Apple Silicon:

- **GPU Acceleration**: Uses Metal Performance Shaders (MPS) when available
- **Mixed Precision**: Float16 training for 2-4x speedup and 50% less memory
- **Auto Batch Size**: Automatically selects optimal batch size (8-16) for M1's 8GB memory
- **Memory Efficient**: Optimized data loading for unified memory architecture

### Performance
- **With GPU**: 2-4x faster training
- **Memory Usage**: ~2-3GB (with mixed precision)
- **Batch Size**: Auto-detected (typically 8-16 for M1)

## Troubleshooting

### GPU not detected?
1. Install tensorflow-metal: `pip install tensorflow-metal`
2. Restart the server
3. Check: `python check_mps.py`

### Out of memory?
- Reduce batch size in training request
- Close other applications
- The system auto-adjusts batch size for M1

### Training slow?
- Check Activity Monitor → GPU History to verify GPU usage
- Ensure tensorflow-metal is installed
- Verify mixed precision is enabled (check startup logs)

## Example Usage

### Train a model:
```bash
curl -X POST http://localhost:8000/train \
  -H "Content-Type: application/json" \
  -d '{"epochs": 10, "batch_size": 16}'
```

### Predict disease:
```bash
curl -X POST http://localhost:8000/predict \
  -F "file=@plant_image.jpg"
```

### Check model info:
```bash
curl http://localhost:8000/model/info
```
