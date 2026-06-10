from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from api.routes import predict
from src.config import ProblemType, NUM_CLASSES, MODELS_DIR, DEVICE
from src.models.efficientnet import EfficientNetClassifier
import torch
import os
import gc
from contextlib import asynccontextmanager

models_cache = {}

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    print(f"[STARTUP] Initializing ML Service on {DEVICE}...")
    for pt in ProblemType:
        problem = pt.value
        num_classes = NUM_CLASSES[problem]
        model = EfficientNetClassifier(num_classes=num_classes).to(DEVICE)
        
        best_path = os.path.join(MODELS_DIR, f"{problem}_best.pth")
        if os.path.exists(best_path):
            model.load_state_dict(torch.load(best_path, map_location=DEVICE, weights_only=True))
            model.eval()
            models_cache[problem] = model
            print(f"[OK] Loaded model: {problem}")
        else:
            print(f"[WARN] Model weights not found for {problem} (will fail if requested)")
            
    yield
    
    # Shutdown
    print("[SHUTDOWN] Shutting down ML Service, clearing memory...")
    models_cache.clear()
    if torch.cuda.is_available():
        torch.cuda.empty_cache()
    gc.collect()

app = FastAPI(title="MedConsult ML Service", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
async def health_check():
    return {
        "status": "online",
        "models_loaded": list(models_cache.keys()),
        "device": DEVICE
    }

app.state.models = models_cache
app.include_router(predict.router, prefix="/api/v1")
