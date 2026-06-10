import os
import subprocess
from dotenv import load_dotenv
from src.config import RAW_DATA_DIR

load_dotenv(".env.local")

DATASETS = [
    {"user": "shubhamgoel27", "dataset": "dermnet", "folder": "dermnet-10"},
    {"user": "sithukaungset", "dataset": "hairlossdataset", "folder": "hair-loss"}
]

def download_datasets():
    print("📥 Starting dataset downloads from Kaggle...")
    if not os.getenv("KAGGLE_USERNAME") or not os.getenv("KAGGLE_KEY"):
        print("❌ KAGGLE_USERNAME and KAGGLE_KEY are missing from .env. Please set them.")
        return

    for ds in DATASETS:
        target_path = os.path.join(RAW_DATA_DIR, ds['folder'])
        # Check if already downloaded by looking for any files inside
        if os.path.exists(target_path) and any(os.scandir(target_path)):
            print(f"✅ {ds['dataset']} already downloaded at {target_path}. Skipping.")
            continue
            
        print(f"Downloading {ds['user']}/{ds['dataset']}...")
        os.makedirs(target_path, exist_ok=True)
        try:
            subprocess.run([
                "kaggle", "datasets", "download", 
                "-d", f"{ds['user']}/{ds['dataset']}", 
                "-p", target_path, 
                "--unzip"
            ], check=True)
            print(f"✅ Successfully downloaded {ds['dataset']}")
        except subprocess.CalledProcessError as e:
            print(f"❌ Failed to download {ds['dataset']}: {e}")

if __name__ == "__main__":
    download_datasets()
