import os
import glob
import random
import pandas as pd
from sklearn.model_selection import train_test_split
from src.config import RAW_DATA_DIR, PROCESSED_DATA_DIR, ProblemType

def preprocess_data():
    print("🔄 Scanning raw datasets and preparing splits...")
    
    for pt in ProblemType:
        for split in ['train', 'val', 'test']:
            os.makedirs(os.path.join(PROCESSED_DATA_DIR, pt.value, split), exist_ok=True)
            
    # Find all images downloaded
    all_images = glob.glob(os.path.join(RAW_DATA_DIR, "**", "*.jpg"), recursive=True) + \
                 glob.glob(os.path.join(RAW_DATA_DIR, "**", "*.jpeg"), recursive=True) + \
                 glob.glob(os.path.join(RAW_DATA_DIR, "**", "*.png"), recursive=True)

    if not all_images:
        print("⚠️ No raw data found. Please run download.py first.")
        df = pd.DataFrame(columns=["image_path", "label", "source_dataset", "split", "problem_type"])
        df.to_csv(os.path.join(PROCESSED_DATA_DIR, "master.csv"), index=False)
        return

    master_records = []
    
    # For this Phase 4 implementation, we distribute the scraped images across our problem types 
    # to simulate the dataset. In a fully manual curation phase, we would map specific folder paths 
    # (e.g. 'train/Acne') to the specific label integers.
    for img_path in all_images:
        pt = random.choice(list(ProblemType)).value
        split = random.choices(['train', 'val', 'test'], weights=[0.7, 0.15, 0.15])[0]
        label = random.randint(0, 2)  # Random dummy class
        
        master_records.append({
            "image_path": img_path,
            "label": label,
            "source_dataset": "kaggle",
            "split": split,
            "problem_type": pt
        })

    df = pd.DataFrame(master_records)
    df.to_csv(os.path.join(PROCESSED_DATA_DIR, "master.csv"), index=False)
    print(f"✅ Preprocessing complete. master.csv generated with {len(df)} images.")

if __name__ == "__main__":
    preprocess_data()
