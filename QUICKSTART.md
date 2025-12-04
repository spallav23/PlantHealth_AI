# Quick Start Guide

## Prerequisites
- Node.js (v18+)
- Python (v3.8+)
- MongoDB (running locally or MongoDB Atlas connection string)

## Step 1: Setup MongoDB
Make sure MongoDB is running on your system or have a MongoDB Atlas connection string ready.

## Step 2: Setup Node.js Backend

```bash
cd BackEnd
npm install
cp .env.example .env
# Edit .env and add your MongoDB URI and JWT secret
npm start
```

Backend runs on: `http://localhost:5001`

## Step 3: Setup Python ML Backend

```bash
cd python-demo
pip install -r requirements.txt

# Create dataset structure (optional)
python setup_dataset.py

# Start the server
python app.py
```

ML Backend runs on: `http://localhost:8000`

## Step 4: Setup React Frontend

```bash
cd FrontEnd
npm install
# Create .env file: echo "VITE_API_URL=http://localhost:5001/api" > .env
npm run dev
```

Frontend runs on: `http://localhost:5173`

## Step 5: Train Your First Model

1. Download the Village Plant dataset from Kaggle
2. Organize images:
   ```
   python-demo/
     dataset/
       train/
         Healthy/
           image1.jpg
           image2.jpg
         Diseased/
           image1.jpg
           image2.jpg
   ```

3. Train the model:
   ```bash
   curl -X POST http://localhost:8000/train \
     -H "Content-Type: application/json" \
     -d '{"epochs": 10, "batch_size": 32}'
   ```

   Or use the Node.js API:
   ```bash
   curl -X POST http://localhost:5001/api/model/train \
     -H "Content-Type: application/json" \
     -H "x-auth-token: YOUR_TOKEN" \
     -d '{"epochs": 10, "batch_size": 32}'
   ```

## Step 6: Use the Application

1. Open `http://localhost:5173` in your browser
2. Sign up for an account
3. Upload a plant image
4. Get instant disease detection results!

## Troubleshooting

### MongoDB Connection Error
- Make sure MongoDB is running: `mongod` or check your MongoDB Atlas connection string
- Verify the `MONGODB_URI` in `BackEnd/.env`

### Python Backend Not Starting
- Check if port 8000 is available
- Make sure all dependencies are installed: `pip install -r requirements.txt`

### Model Not Found Error
- Train a model first using the `/train` endpoint
- Make sure dataset is properly organized in `python-demo/dataset/train/`

### Frontend Can't Connect to Backend
- Verify `VITE_API_URL` in `FrontEnd/.env`
- Make sure both backends are running
- Check CORS settings if needed

## Next Steps

- Add more training images to improve accuracy
- Experiment with different model architectures
- Add more disease classes
- Implement chatbot features
- Deploy to production

