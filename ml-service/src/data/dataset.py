import os
import cv2
import torch
import pandas as pd
from torch.utils.data import Dataset, DataLoader
import albumentations as A
from albumentations.pytorch import ToTensorV2
from src.config import IMAGE_SIZE, BATCH_SIZE, PROCESSED_DATA_DIR

class SkinDiseaseDataset(Dataset):
    def __init__(self, problem_type, split="train"):
        self.problem_type = problem_type
        self.split = split
        
        csv_path = os.path.join(PROCESSED_DATA_DIR, "master.csv")
        if os.path.exists(csv_path):
            df = pd.read_csv(csv_path)
            # Filter for this specific model and split
            df = df[(df['problem_type'] == problem_type) & (df['split'] == split)]
            self.image_paths = df['image_path'].tolist()
            self.labels = df['label'].tolist()
        else:
            self.image_paths = []
            self.labels = []
        
        # Define augmentations
        if split == "train":
            self.transform = A.Compose([
                A.Resize(IMAGE_SIZE, IMAGE_SIZE),
                A.HorizontalFlip(p=0.5),
                A.Rotate(limit=20, p=0.5),
                A.ColorJitter(p=0.2),
                A.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
                ToTensorV2(),
            ])
        else:
            self.transform = A.Compose([
                A.Resize(IMAGE_SIZE, IMAGE_SIZE),
                A.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
                ToTensorV2(),
            ])

    def __len__(self):
        return max(1, len(self.image_paths)) # Prevent crash on empty dataset

    def __getitem__(self, idx):
        if len(self.image_paths) == 0:
            # Return dummy tensor if no data exists (e.g. for dry runs)
            return torch.randn(3, IMAGE_SIZE, IMAGE_SIZE), torch.tensor(0, dtype=torch.long)
            
        img_path = self.image_paths[idx]
        image = cv2.imread(img_path)
        if image is None:
            image = torch.zeros((3, IMAGE_SIZE, IMAGE_SIZE)).numpy()
        else:
            image = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
        
        if self.transform:
            augmented = self.transform(image=image)
            image = augmented['image']
            
        label = self.labels[idx]
        return image, torch.tensor(label, dtype=torch.long)

def get_dataloaders(problem_type, batch_size=BATCH_SIZE):
    train_ds = SkinDiseaseDataset(problem_type, split="train")
    val_ds = SkinDiseaseDataset(problem_type, split="val")
    test_ds = SkinDiseaseDataset(problem_type, split="test")
    
    train_loader = DataLoader(train_ds, batch_size=batch_size, shuffle=True)
    val_loader = DataLoader(val_ds, batch_size=batch_size, shuffle=False)
    test_loader = DataLoader(test_ds, batch_size=batch_size, shuffle=False)
    
    return train_loader, val_loader, test_loader
