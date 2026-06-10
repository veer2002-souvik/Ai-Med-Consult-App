from src.config import CLASS_NAMES

def map_severity_and_recommendations(problem_type: str, predicted_class_idx: int, confidence: float):
    # Get string label
    class_names = CLASS_NAMES.get(problem_type, [])
    if predicted_class_idx >= len(class_names):
        severity = "unknown"
    else:
        severity = class_names[predicted_class_idx]
        
    # Generate generic report based on the spec
    report = f"Based on the computer vision analysis, the condition aligns with {severity} presentation (Confidence: {confidence*100:.1f}%). " \
             f"This assessment takes into account visual features and the questionnaire provided."
    
    # In a full production system, we would query the database for product UUIDs matching this severity.
    # For now, we return an empty array to safely integrate with Prisma's `connect` structure.
    
    return {
        "severity": severity,
        "report": report,
        "recommendedProductIds": []
    }
