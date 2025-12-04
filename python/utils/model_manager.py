import os
import json
from datetime import datetime

MODEL_DIR = "models"
VERSIONS_DIR = os.path.join(MODEL_DIR, "versions")
CURRENT_MODEL_PATH = os.path.join(MODEL_DIR, "current")
LABELS_PATH = os.path.join(MODEL_DIR, "labels.json")

class ModelManager:
    """Manages model versions and configurations"""
    
    def __init__(self):
        self.ensure_directories()
    
    def ensure_directories(self):
        """Ensure all necessary directories exist"""
        os.makedirs(MODEL_DIR, exist_ok=True)
        os.makedirs(VERSIONS_DIR, exist_ok=True)
        os.makedirs(CURRENT_MODEL_PATH, exist_ok=True)
    
    def get_current_model_path(self):
        """Get path to current model"""
        return os.path.join(CURRENT_MODEL_PATH, "model.h5")
    
    def model_exists(self, version=None):
        """Check if model exists"""
        if version:
            model_path = os.path.join(VERSIONS_DIR, version, "model.h5")
        else:
            model_path = self.get_current_model_path()
        return os.path.exists(model_path)
    
    def get_model_metadata(self, version=None):
        """Get metadata for a model version"""
        if version:
            metadata_path = os.path.join(VERSIONS_DIR, version, "metadata.json")
        else:
            metadata_path = os.path.join(CURRENT_MODEL_PATH, "metadata.json")
        
        if os.path.exists(metadata_path):
            with open(metadata_path, 'r') as f:
                return json.load(f)
        return None
    
    def save_model_metadata(self, metadata, version=None):
        """Save metadata for a model"""
        if version:
            metadata_path = os.path.join(VERSIONS_DIR, version, "metadata.json")
            os.makedirs(os.path.dirname(metadata_path), exist_ok=True)
        else:
            metadata_path = os.path.join(CURRENT_MODEL_PATH, "metadata.json")
        
        metadata['updated_at'] = datetime.now().isoformat()
        with open(metadata_path, 'w') as f:
            json.dump(metadata, f, indent=2)

