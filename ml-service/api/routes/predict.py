import time
import requests
import torch
from fastapi import APIRouter, Request, HTTPException, Depends
from fastapi.security.api_key import APIKeyHeader
from api.schemas.predict_schema import PredictRequest, PredictResponse
from api.services.report_builder import map_severity_and_recommendations
from src.models.preprocessing import ImagePreprocessor
from src.config import DEVICE

router = APIRouter()
api_key_header = APIKeyHeader(name="X-API-Key", auto_error=False)

def get_api_key(api_key: str = Depends(api_key_header)):
    return api_key

preprocessor = ImagePreprocessor()

@router.post("/predict", response_model=PredictResponse)
async def predict(payload: PredictRequest, request: Request, api_key: str = Depends(get_api_key)):
    start_time = time.time()
    
    # 1. Download image
    try:
        response = requests.get(payload.image_url, timeout=10)
        response.raise_for_status()
        image_bytes = response.content
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to fetch image: {str(e)}")
        
    # 2. Preprocess
    try:
        tensor = preprocessor.preprocess(image_bytes).to(DEVICE)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Image preprocessing failed: {str(e)}")
        
    # 3. Model Inference
    models = request.app.state.models
    problem_type = payload.problem_type.lower().replace("-", "_")
    
    if problem_type not in models:
        raise HTTPException(status_code=400, detail=f"Model for {problem_type} not loaded or invalid")
        
    model = models[problem_type]
    
    try:
        with torch.no_grad():
            with torch.amp.autocast('cuda' if 'cuda' in DEVICE else 'cpu'):
                outputs = model(tensor)
                probs = torch.nn.functional.softmax(outputs, dim=1)
                confidence, predicted = torch.max(probs, 1)
                
                conf_val = confidence.item()
                pred_val = predicted.item()
    except Exception as e:
        raise HTTPException(status_code=422, detail=f"Model inference failed: {str(e)}")
        
    # 4. Map severity and recommendations
    result = map_severity_and_recommendations(problem_type, pred_val, conf_val)
    
    inference_time = int((time.time() - start_time) * 1000)
    
    return PredictResponse(
        severity=result["severity"],
        confidence=conf_val,
        report=result["report"],
        recommendedProductIds=result["recommendedProductIds"],
        inferenceTimeMs=inference_time
    )
