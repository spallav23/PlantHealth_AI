import tensorflow as tf
from tensorflow import keras
from tensorflow.keras import layers
from tensorflow.keras.preprocessing.image import ImageDataGenerator
import numpy as np
import os
import json
import shutil
from datetime import datetime
from pathlib import Path
import platform
import traceback

DATASET_DIR = "dataset"
TRAIN_DIR = os.path.join(DATASET_DIR, "train")
VALIDATION_DIR = os.path.join(DATASET_DIR, "validation")  
MODEL_DIR = "models"
CURRENT_MODEL_PATH = os.path.join(MODEL_DIR, "current")
VERSIONS_DIR = os.path.join(MODEL_DIR, "versions")
LABELS_PATH = os.path.join(MODEL_DIR, "labels.json")

IMG_SIZE = (224, 224)
IMG_SHAPE = IMG_SIZE + (3,)

def create_directories():
    os.makedirs(TRAIN_DIR, exist_ok=True)
    os.makedirs(VALIDATION_DIR, exist_ok=True)
    os.makedirs(CURRENT_MODEL_PATH, exist_ok=True)
    os.makedirs(VERSIONS_DIR, exist_ok=True)

def detect_hardware_and_configure():
    is_apple = platform.system() == "Darwin" and platform.machine() == "arm64"
    physical_gpus = tf.config.list_physical_devices("GPU")
    gpu_available = len(physical_gpus) > 0

    print("==== Hardware check ====")
    print(f"Platform: {platform.system()} {platform.machine()}")
    print(f"TensorFlow version: {getattr(tf, '__version__', 'unknown')}")
    print(f"Physical GPUs detected: {len(physical_gpus)} -> {physical_gpus}")
    print(f"Physical CPUs detected: {len(tf.config.list_physical_devices('CPU'))}")
    print("========================")

    if is_apple and gpu_available:
        try:
            from tensorflow.keras import mixed_precision
            mixed_precision.set_global_policy("mixed_float16")
            print(" Mixed precision enabled (mixed_float16)")
        except Exception as e:
            print("  Failed enabling mixed precision:", e)
            traceback.print_exc()
    else:
        try:
            from tensorflow.keras import mixed_precision
            mixed_precision.set_global_policy("float32")
        except Exception:
            pass

    return is_apple, gpu_available

def get_class_labels():
    if not os.path.exists(TRAIN_DIR):
        return []
    classes = [d for d in os.listdir(TRAIN_DIR) if os.path.isdir(os.path.join(TRAIN_DIR, d))]
    return sorted(classes)

def create_cnn_model(num_classes, learning_rate=0.001):
    import tensorflow as tf
    from tensorflow import keras
    from tensorflow.keras import layers, regularizers

    try:
        policy = tf.keras.mixed_precision.global_policy()
        use_mixed = policy.name == "mixed_float16"
    except Exception:
        use_mixed = False

    model = keras.Sequential([
        layers.Conv2D(32, (3, 3), activation='relu'),
        layers.MaxPooling2D(2, 2),

        layers.Conv2D(64, (3, 3), activation='relu'),
        layers.MaxPooling2D(2, 2),

        layers.Conv2D(128, (3, 3), activation='relu'),
        layers.MaxPooling2D(2, 2),

        layers.Conv2D(128, (3, 3), activation='relu'),
        layers.MaxPooling2D(2, 2),

        layers.Flatten(),
        layers.Dropout(0.5),
        layers.Dense(512, activation='relu'),
        layers.Dense(num_classes, activation='softmax', dtype='float32' if use_mixed else None)
    ])

    optimizer = keras.optimizers.Adam(learning_rate=learning_rate)

    model.compile(
        optimizer=optimizer,
        loss='categorical_crossentropy',
        metrics=['accuracy']
    )

    model.build(input_shape=(None,) + IMG_SHAPE)
    return model

async def train_model(
    epochs=10,
    batch_size=None,
    learning_rate=0.001,
    validation_split=0.2,
    model_version=None
):
    create_directories()
    is_apple, gpu_available = detect_hardware_and_configure()

    classes = get_class_labels()
    if len(classes) == 0:
        raise Exception("No training data found. Please add training images first.")
    num_classes = len(classes)

    labels_dict = {str(i): classes[i] for i in range(num_classes)}
    with open(LABELS_PATH, 'w') as f:
        json.dump(labels_dict, f, indent=2)

    total_images = sum(
        len([f for f in os.listdir(os.path.join(TRAIN_DIR, cls))
             if f.lower().endswith(('.png', '.jpg', '.jpeg'))])
        for cls in classes
    )

    if total_images < num_classes * 10:
        raise Exception(f"Insufficient training data. Need at least {num_classes * 10} images total.")

    if batch_size is None:
        if is_apple:
            batch_size = min(16, max(8, total_images // (num_classes * 20)))
        else:
            batch_size = 32
    print(f"Selected batch size: {batch_size}")

    train_datagen = ImageDataGenerator(
        rescale=1./255,
        rotation_range=20,
        width_shift_range=0.2,
        height_shift_range=0.2,
        horizontal_flip=True,
        zoom_range=0.2,
        validation_split=validation_split,
        fill_mode='nearest'
    )

    train_generator = train_datagen.flow_from_directory(
        TRAIN_DIR,
        target_size=IMG_SIZE,
        batch_size=batch_size,
        class_mode='categorical',
        subset='training',
        shuffle=True,

    )

    validation_generator = train_datagen.flow_from_directory(
        TRAIN_DIR,
        target_size=IMG_SIZE,
        batch_size=batch_size,
        class_mode='categorical',
        subset='validation',
        shuffle=True,
    )

    print("\n Building model (no manual device placement)...")
    model = create_cnn_model(num_classes, learning_rate)

    print("\n Model Architecture:")
    model.summary()

    callbacks = [
        keras.callbacks.EarlyStopping(monitor='val_loss', patience=5, restore_best_weights=True),
        keras.callbacks.ReduceLROnPlateau(monitor='val_loss', factor=0.5, patience=3, min_lr=1e-7)
    ]

    steps_per_epoch = max(1, train_generator.samples // batch_size)
    validation_steps = max(1, validation_generator.samples // batch_size)

    print(f"\n Starting training")
    print(f"   Steps per epoch: {steps_per_epoch}")
    print(f"   Validation steps: {validation_steps}")
    print(f"   Batch size: {batch_size}")
    print(f"   Using GPU (MPS)?: {'Yes' if (is_apple and gpu_available) else 'No'}")

    history = model.fit(
        train_generator,
        epochs=epochs,
        validation_data=validation_generator,
        callbacks=callbacks,
        verbose=1
    )

    if model_version is None:
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        model_version = f"v{timestamp}"

    version_path = os.path.join(VERSIONS_DIR, model_version)
    os.makedirs(version_path, exist_ok=True)

    model_path = os.path.join(version_path, "model.h5")
    model.save(model_path) 
    current_model_path = os.path.join(CURRENT_MODEL_PATH, "model.h5")
    shutil.copy(model_path, current_model_path)
    
    labels_path = os.path.join(version_path, "labels.json")
    if os.path.exists(labels_path):
        shutil.copy(labels_path, LABELS_PATH)

    final_accuracy = float(history.history['accuracy'][-1])
    final_val_accuracy = float(history.history['val_accuracy'][-1])
    final_loss = float(history.history['loss'][-1])
    final_val_loss = float(history.history['val_loss'][-1])

    return {
        "model_version": model_version,
        "num_classes": num_classes,
        "classes": classes,
        "total_images": total_images,
        "epochs_trained": len(history.history['loss']),
        "final_accuracy": round(final_accuracy, 4),
        "final_val_accuracy": round(final_val_accuracy, 4),
        "final_loss": round(final_loss, 4),
        "final_val_loss": round(final_val_loss, 4),
        "model_path": model_path
    }

async def add_training_images(files, label):
    create_directories()
    label_dir = os.path.join(TRAIN_DIR, label)
    os.makedirs(label_dir, exist_ok=True)
    saved_files = []
    for file in files:
        if not getattr(file, "content_type", "").startswith("image/"):
            continue
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S_%f")
        ext = os.path.splitext(getattr(file, "filename", "img.jpg"))[1] or ".jpg"
        filename = f"{timestamp}{ext}"
        filepath = os.path.join(label_dir, filename)
        with open(filepath, "wb") as f:
            content = await file.read()
            f.write(content)
        saved_files.append(filename)
    return {"label": label, "saved_count": len(saved_files), "files": saved_files}

def list_model_versions():
    if not os.path.exists(VERSIONS_DIR):
        return []
    versions = []
    for version_dir in os.listdir(VERSIONS_DIR):
        version_path = os.path.join(VERSIONS_DIR, version_dir)
        if os.path.isdir(version_path):
            model_path = os.path.join(version_path, "model.h5")
            if os.path.exists(model_path):
                mtime = os.path.getmtime(model_path)
                versions.append({"version": version_dir, "created": datetime.fromtimestamp(mtime).isoformat(), "path": version_path})
    return sorted(versions, key=lambda x: x["created"], reverse=True)

def switch_model_version(version):
    version_path = os.path.join(VERSIONS_DIR, version)
    if not os.path.exists(version_path):
        raise Exception(f"Model version {version} not found")
    model_path = os.path.join(version_path, "model.h5")
    if not os.path.exists(model_path):
        raise Exception(f"Model file not found for version {version}")
    current_model_path = os.path.join(CURRENT_MODEL_PATH, "model.h5")
    shutil.copy(model_path, current_model_path)
    try:
        from utils.predict import load_model
    except Exception:
        try:
            from predict import load_model
        except Exception:
            load_model = None
    if load_model:
        load_model()
    return {"version": version, "message": "Model switched successfully"}


def get_model_info():
    from .predict import get_model_info as get_info
    return get_info()