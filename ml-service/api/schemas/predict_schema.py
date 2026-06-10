from pydantic import BaseModel, Field
from typing import Dict, Any, List

class PredictRequest(BaseModel):
    problem_type: str = Field(..., description="The type of problem (e.g., acne, hair_fall)")
    image_url: str = Field(..., description="Cloudinary secure URL")
    questionnaire: Dict[str, Any] = Field(..., description="JSON data from the assessment form")

class PredictResponse(BaseModel):
    severity: str
    confidence: float
    report: str
    recommendedProductIds: List[str]
    inferenceTimeMs: int
