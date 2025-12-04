"""
Script to help set up the dataset structure for training.
This script creates the necessary directory structure and provides instructions.
"""

import os
from pathlib import Path

def create_dataset_structure():
    """Create the dataset directory structure"""
    base_dir = Path("dataset")
    train_dir = base_dir / "train"
    
    train_dir.mkdir(parents=True, exist_ok=True)
    
    healthy_dir = train_dir / "Healthy"
    diseased_dir = train_dir / "Diseased"
    
    healthy_dir.mkdir(exist_ok=True)
    diseased_dir.mkdir(exist_ok=True)
    
    print("✅ Dataset structure created!")
    print(f"\n📁 Directory structure:")
    print(f"   {base_dir}/")
    print(f"   └── train/")
    print(f"       ├── Healthy/")
    print(f"       └── Diseased/")
    print(f"\n📝 Next steps:")
    print(f"   1. Download the Village Plant dataset from Kaggle")
    print(f"   2. Organize images into the class folders:")
    print(f"      - Healthy images → dataset/train/Healthy/")
    print(f"      - Diseased images → dataset/train/Diseased/")
    print(f"   3. You can add more classes by creating new folders")
    print(f"   4. Once you have images, train the model using:")
    print(f"      POST http://localhost:8000/train")
    print(f"\n💡 Tip: Aim for at least 50-100 images per class for good results")

if __name__ == "__main__":
    create_dataset_structure()

