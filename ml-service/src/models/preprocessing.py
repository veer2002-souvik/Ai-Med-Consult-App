import cv2
import torch
import albumentations as A
from albumentations.pytorch import ToTensorV2
from src.config import IMAGE_SIZE

class ImagePreprocessor:
    def __init__(self):
        self.transform = A.Compose([
            A.Resize(IMAGE_SIZE, IMAGE_SIZE),
            A.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
            ToTensorV2(),
        ])

    def preprocess(self, image_bytes: bytes) -> torch.Tensor:
        import numpy as np
        
        # Decode image
        nparr = np.frombuffer(image_bytes, np.uint8)
        image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        if image is None:
            raise ValueError("Invalid image bytes")
            
        image = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
        
        # Apply transforms
        augmented = self.transform(image=image)
        tensor = augmented['image']
        
        # Add batch dimension (1, C, H, W)
        return tensor.unsqueeze(0)
