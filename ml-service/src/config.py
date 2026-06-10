import os
import torch
from enum import Enum

# Directories
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODELS_DIR = os.path.join(BASE_DIR, "models", "checkpoints")
DATA_DIR = os.path.join(BASE_DIR, "data")
RAW_DATA_DIR = os.path.join(DATA_DIR, "raw")
PROCESSED_DATA_DIR = os.path.join(DATA_DIR, "processed")

# Ensure directories exist
os.makedirs(MODELS_DIR, exist_ok=True)
os.makedirs(RAW_DATA_DIR, exist_ok=True)
os.makedirs(PROCESSED_DATA_DIR, exist_ok=True)

# Training Config
IMAGE_SIZE = 224
BATCH_SIZE = 16
EPOCHS = 30
LEARNING_RATE = 1e-4
DEVICE = "cuda" if torch.cuda.is_available() else "cpu"

NUM_CLASSES = {
    "acne": 4,
    "hair_fall": 5,
    "dark_circles": 4,
    "dull_face": 3,
    "yellow_teeth": 3
}

class ProblemType(str, Enum):
    ACNE = "acne"
    HAIR_FALL = "hair_fall"
    DARK_CIRCLES = "dark_circles"
    DULL_FACE = "dull_face"
    YELLOW_TEETH = "yellow_teeth"

CLASS_NAMES = {
    "acne": ["none", "mild", "moderate", "severe"],
    "hair_fall": ["stage1", "stage2", "stage3", "stage4", "stage5"],
    "dark_circles": ["none", "mild", "moderate", "severe"],
    "dull_face": ["none", "mild", "severe"],
    "yellow_teeth": ["normal", "slightly_yellow", "extremely_yellow"]
}
