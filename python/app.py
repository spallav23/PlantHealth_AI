from fastapi import FastAPI, UploadFile, File, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import uvicorn
from utils.predict import predict_disease, load_model
from utils.train import train_model, add_training_images, get_model_info, list_model_versions, switch_model_version
from utils.model_manager import ModelManager
from pydantic import BaseModel
from typing import List, Optional
import os
import platform
import asyncio
from concurrent.futures import ThreadPoolExecutor
import threading

if platform.system() == 'Darwin' and platform.machine() == 'arm64':
    import tensorflow as tf
    print(" Apple Silicon detected - configuring TensorFlow for M1/M2/M3")
    print(f"   TensorFlow version: {tf.__version__}")
    print(f"   Built with MPS: {'Yes' if hasattr(tf.config, 'list_physical_devices') else 'Checking...'}")

app = FastAPI(title="Plant Disease Detection ML API", version="1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

model_manager = ModelManager()

executor = ThreadPoolExecutor(max_workers=2)

training_status = {
    "is_training": False,
    "progress": None,
    "error": None,
    "result": None
}
training_lock = threading.Lock()

@app.on_event("startup")
async def startup_event():
    """Load the default model on startup"""
    try:
        from utils.predict import load_model
        load_model()
        print("✅ Model loaded successfully on startup")
    except Exception as e:
        print(f"⚠️ Warning: Could not load model on startup: {e}")
        print("   This is normal if you haven't trained a model yet.")

@app.get("/")
def home():
    return {
        "message": "Plant Disease Detection ML API is running 🚀",
        "endpoints": {
            "predict": "/predict",
            "train": "/train",
            "add_images": "/add-training-images",
            "model_info": "/model/info",
            "model_versions": "/model/versions",
            "switch_model": "/model/switch"
        }
    }

@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    """Predict plant disease from uploaded image"""
    try:
        if not file.content_type.startswith('image/'):
            raise HTTPException(status_code=400, detail="File must be an image")
        
        result = await predict_disease(file)
        
        is_healthy = result.get("disease", "").lower().endswith("___healthy")
        return {
            "status": "success",
            "data": {
                "disease": result.get("disease", "Unknown"),
                "confidence": result.get("confidence", 0.0),
                "isHealthy": is_healthy,
                "class_index": result.get("class_index", -1)
            }
        }
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"status": "error", "message": str(e)}
        )

class TrainRequest(BaseModel):
    epochs: Optional[int] = 10
    batch_size: Optional[int] = 32
    learning_rate: Optional[float] = 0.001
    validation_split: Optional[float] = 0.2
    model_version: Optional[str] = None

def run_training(
    epochs,
    batch_size,
    learning_rate,
    validation_split,
    model_version
):
    """Run training in a separate thread"""
    try:
        with training_lock:
            training_status["is_training"] = True
            training_status["progress"] = "Starting training..."
            training_status["error"] = None
            training_status["result"] = None
        
        loop = asyncio.new_event_loop()
        asyncio.set_event_loop(loop)
        result = loop.run_until_complete(train_model(
            epochs=epochs,
            batch_size=batch_size,
            learning_rate=learning_rate,
            validation_split=validation_split,
            model_version=model_version
        ))
        loop.close()
        
        with training_lock:
            training_status["is_training"] = False
            training_status["progress"] = "Training completed"
            training_status["result"] = result
            training_status["error"] = None
    except Exception as e:
        with training_lock:
            training_status["is_training"] = False
            training_status["progress"] = "Training failed"
            training_status["error"] = str(e)
            training_status["result"] = None
        print(f"Training error: {e}")

@app.post("/train")
async def train(request: TrainRequest):
    """Train or retrain the CNN model (runs in background)"""
    try:
        with training_lock:
            if training_status["is_training"]:
                return JSONResponse(
                    status_code=409,
                    content={
                        "status": "error",
                        "message": "Training is already in progress. Please wait for it to complete."
                    }
                )
        
        executor.submit(
            run_training,
            request.epochs,
            request.batch_size,
            request.learning_rate,
            request.validation_split,
            request.model_version
        )
        
        return {
            "status": "success",
            "message": "Training started in background. Use /train/status to check progress.",
            "data": {
                "training_started": True
            }
        }
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"status": "error", "message": str(e)}
        )

@app.get("/train/status")
async def get_training_status():
    """Get current training status"""
    with training_lock:
        return {
            "status": "success",
            "data": {
                "is_training": training_status["is_training"],
                "progress": training_status["progress"],
                "error": training_status["error"],
                "result": training_status["result"]
            }
        }

@app.post("/add-training-images")
async def add_images(
    files: List[UploadFile] = File(...),
    label: str = None
):
    """Add new training images to the dataset"""
    try:
        if not label:
            raise HTTPException(status_code=400, detail="Label is required")
        
        result = await add_training_images(files, label)
        return {
            "status": "success",
            "message": f"Added {len(files)} images for label '{label}'",
            "data": result
        }
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"status": "error", "message": str(e)}
        )

@app.get("/model/info")
async def model_info():
    """Get information about the current model"""
    try:
        info = get_model_info()
        return {
            "status": "success",
            "data": info
        }
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"status": "error", "message": str(e)}
        )

@app.get("/model/versions")
async def model_versions():
    """List all available model versions"""
    try:
        versions = list_model_versions()
        return {
            "status": "success",
            "data": versions
        }
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"status": "error", "message": str(e)}
        )

class SwitchModelRequest(BaseModel):
    version: str

@app.post("/model/switch")
async def switch_model(request: SwitchModelRequest):
    """Switch to a different model version"""
    try:
        result = switch_model_version(request.version)
        return {
            "status": "success",
            "message": f"Switched to model version {request.version}",
            "data": result
        }
    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={"status": "error", "message": str(e)}
        )

if __name__ == "__main__":
    uvicorn.run("app:app", host="0.0.0.0", port=8000, reload=True)
