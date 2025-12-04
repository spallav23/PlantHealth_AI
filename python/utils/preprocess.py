from PIL import Image
import numpy as np

def preprocess_image(image_file, target_size=(224, 224)):
    try:
        if hasattr(image_file, 'read'):
            image = Image.open(image_file).convert("RGB")
        else:
            image = Image.open(image_file).convert("RGB")
        
        image = image.resize(target_size)
        
        image_array = np.array(image) / 255.0
        
        image_array = np.expand_dims(image_array, axis=0)
        
        return image_array
    except Exception as e:
        raise Exception(f"Image preprocessing error: {str(e)}")
