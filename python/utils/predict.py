import tensorflow as tf
import numpy as np
import json
import os
import sys
import platform

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

try:
    from utils.preprocess import preprocess_image
except ImportError:
    from preprocess import preprocess_image

if platform.system() == 'Darwin' and platform.machine() == 'arm64':
    pass

MODEL_DIR = "models"
CURRENT_MODEL_PATH = os.path.join(MODEL_DIR, "current")
LABELS_PATH = os.path.join(MODEL_DIR, "labels.json")

model = None
class_labels = {}

def load_model(model_path=None):
    """Load the CNN model and labels"""
    global model, class_labels
    
    try:
        if model_path is None:
            model_path = os.path.join(CURRENT_MODEL_PATH, "model.h5")
        
        if not os.path.exists(model_path):
            raise FileNotFoundError(f"Model not found at {model_path}")
        
        model = tf.keras.models.load_model(model_path)
        
        if os.path.exists(LABELS_PATH):
            with open(LABELS_PATH, "r") as f:
                class_labels = json.load(f)
        else:
            class_labels = {"0": "Healthy", "1": "Diseased"}
            print("⚠️ Using default labels. Train model to generate proper labels.")
        
        print(f" Model loaded from {model_path}")
        return model, class_labels
        
    except Exception as e:
        print(f"⚠️ Error loading model: {e}")
        model, class_labels = None, {}
        raise

async def predict_disease(file):
    """Predict plant disease from image file"""
    global model, class_labels
    
    if model is None:
        try:
            load_model()
        except Exception as e:
            raise Exception("Model not loaded. Please train a model first.")
    
    try:
        image_array = preprocess_image(file.file)
        
        predictions = model.predict(image_array, verbose=0)
        # print(predictions)
        class_index = int(np.argmax(predictions[0]))
        confidence = float(np.max(predictions[0]))
        
        label = class_labels.get(str(class_index), f"Class_{class_index}")
        
        return {
            "disease": label,
            "confidence": round(confidence * 100, 2),  
            "class_index": class_index,
            "all_predictions": {
                str(i): float(pred) for i, pred in enumerate(predictions[0])
            }
        }
    except Exception as e:
        raise Exception(f"Prediction error: {str(e)}")

def get_model_info():
    """Get information about the current model"""
    global model, class_labels
    
    if model is None:
        try:
            load_model()
        except:
            return {
                "loaded": False,
                "message": "No model loaded"
            }
    
    try:
        current_version = None
        try:
            from utils.train import VERSIONS_DIR
        except ImportError:
            try:
                from train import VERSIONS_DIR
            except ImportError:
                VERSIONS_DIR = os.path.join(MODEL_DIR, "versions")
        
        current_model_path = os.path.join(CURRENT_MODEL_PATH, "model.h5")
        if os.path.exists(current_model_path) and os.path.exists(VERSIONS_DIR):
            current_mtime = os.path.getmtime(current_model_path)
            current_size = os.path.getsize(current_model_path)
            for version_dir in os.listdir(VERSIONS_DIR):
                version_path = os.path.join(VERSIONS_DIR, version_dir)
                if os.path.isdir(version_path):
                    version_model = os.path.join(version_path, "model.h5")
                    if os.path.exists(version_model):
                        version_mtime = os.path.getmtime(version_model)
                        version_size = os.path.getsize(version_model)
  
                        if  current_size == version_size:
                            current_version = version_dir
                            break
        
        return {
            "loaded": True,
            "input_shape": model.input_shape,
            "output_shape": model.output_shape,
            "total_params": model.count_params(),
            "num_classes": len(class_labels),
            "classes": class_labels,
            "model_path": CURRENT_MODEL_PATH,
            "current_version": current_version or "unknown"
        }
    except Exception as e:
        return {
            "loaded": False,
            "error": str(e),
            "current_version": None
        }
