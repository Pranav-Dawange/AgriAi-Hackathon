from fastapi import FastAPI, File, UploadFile, HTTPException, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import uvicorn
import os
import tempfile
from typing import List, Dict, Any
import asyncio
from concurrent.futures import ThreadPoolExecutor
import json

from models.seed_classifier import SeedClassifier
from models.pest_detector import PestDetector
from models.damage_analyzer import DamageAnalyzer
from utils.image_processor import ImageProcessor
from utils.batch_processor import BatchProcessor
from features.realtime_analyzer import RealtimeAnalyzer
from features.visualization_3d import Visualization3D
from features.predictive_analytics import PredictiveAnalytics

app = FastAPI(title="Seed Analysis API", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize models
seed_classifier = None
pest_detector = None
damage_analyzer = None
image_processor = None
batch_processor = None
realtime_analyzer = None
viz3d = None
predictive = None

@app.on_event("startup")
async def startup_event():
    """Initialize ML models on startup"""
    global seed_classifier, pest_detector, damage_analyzer, image_processor, batch_processor, realtime_analyzer, viz3d, predictive
    
    print("Loading ML models...")
    try:
        # Initialize models
        seed_classifier = SeedClassifier()
        pest_detector = PestDetector()
        damage_analyzer = DamageAnalyzer()
        image_processor = ImageProcessor()
        batch_processor = BatchProcessor(seed_classifier, pest_detector, damage_analyzer, image_processor)
        realtime_analyzer = RealtimeAnalyzer(seed_classifier, pest_detector, damage_analyzer, image_processor)
        viz3d = Visualization3D()
        predictive = PredictiveAnalytics()
        
        # Load pre-trained models
        await asyncio.get_event_loop().run_in_executor(
            None, seed_classifier.load_model
        )
        await asyncio.get_event_loop().run_in_executor(
            None, pest_detector.load_model
        )
        await asyncio.get_event_loop().run_in_executor(
            None, damage_analyzer.load_model
        )
        
        print("All models loaded successfully!")
    except Exception as e:
        print(f"Error loading models: {e}")
        raise e

@app.get("/")
async def root():
    return {"message": "Seed Analysis API is running!"}

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "models_loaded": all([
            seed_classifier is not None,
            pest_detector is not None,
            damage_analyzer is not None
        ])
    }

@app.post("/analyze-single")
async def analyze_single_image(file: UploadFile = File(...)):
    """Analyze a single seed image"""
    if not file.content_type.startswith('image/'):
        raise HTTPException(status_code=400, detail="File must be an image")
    
    try:
        # Save uploaded file temporarily
        with tempfile.NamedTemporaryFile(delete=False, suffix=f".{file.filename.split('.')[-1]}") as tmp_file:
            content = await file.read()
            tmp_file.write(content)
            tmp_file_path = tmp_file.name
        
        # Process image
        processed_image = await asyncio.get_event_loop().run_in_executor(
            None, image_processor.preprocess_image, tmp_file_path
        )
        
        # Run analysis
        classification_result = await asyncio.get_event_loop().run_in_executor(
            None, seed_classifier.classify, processed_image
        )
        
        pest_result = await asyncio.get_event_loop().run_in_executor(
            None, pest_detector.detect_pests, processed_image
        )
        
        damage_result = await asyncio.get_event_loop().run_in_executor(
            None, damage_analyzer.analyze_damage, processed_image
        )
        
        # Combine results
        analysis_result = {
            "filename": file.filename,
            "classification": classification_result,
            "pest_detection": pest_result,
            "damage_analysis": damage_result,
            "overall_quality": _calculate_overall_quality(classification_result, damage_result, pest_result)
        }
        
        # Clean up temp file
        os.unlink(tmp_file_path)
        
        return analysis_result
        
    except Exception as e:
        # Clean up temp file if it exists
        if 'tmp_file_path' in locals():
            try:
                os.unlink(tmp_file_path)
            except:
                pass
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")

@app.post("/analyze-batch")
async def analyze_batch_images(files: List[UploadFile] = File(...)):
    """Analyze multiple seed images in batch"""
    if len(files) > 50:  # Limit batch size
        raise HTTPException(status_code=400, detail="Maximum 50 images per batch")
    
    try:
        # Process all images in parallel
        results = await batch_processor.process_batch(files)
        response = {
            "total_images": len(files),
            "results": results,
            "summary": _generate_batch_summary(results)
        }
        # Add QC recommendations and short forecast-ready payload
        response["recommendations"] = predictive.qc_recommendations(response["summary"]) if predictive else []
        response["timeline_stub"] = [
            {
                "upload_time": r.get("upload_time"),
                "damage_score": r.get("avg_damage_score", 0),
                "pest_count": r.get("egg_count", 0) + r.get("hole_count", 0)
            }
            for r in results if isinstance(r, dict)
        ]
        return response
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Batch analysis failed: {str(e)}")

@app.post("/analyze-dataset")
async def analyze_dataset():
    """Analyze the entire dataset and generate comprehensive report"""
    try:
        dataset_path = "../Dataset"
        if not os.path.exists(dataset_path):
            raise HTTPException(status_code=404, detail="Dataset not found")
        
        # Process entire dataset
        dataset_results = await batch_processor.process_dataset(dataset_path)
        
        return {
            "dataset_analysis": dataset_results,
            "insights": _generate_dataset_insights(dataset_results)
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Dataset analysis failed: {str(e)}")

@app.websocket("/ws/realtime/{session_id}")
async def websocket_realtime(websocket: WebSocket, session_id: str):
    """Realtime analysis over WebSocket. Send binary image frames to receive JSON results."""
    try:
        await realtime_analyzer.start_realtime_analysis(websocket, session_id)
    except WebSocketDisconnect:
        pass

@app.get("/viz/3d")
async def viz_3d():
    """Return 3D visualization HTML from most recent batch dataset run (mock when empty)."""
    try:
        # This endpoint expects that client posts recent results; for demo we return empty-friendly response
        sample = [
            {
                "classification": {"predicted_class": "Intact"},
                "damage_analysis": {"severity_score": 0.3},
                "pest_detection": {"total_pests": 0},
                "features": {
                    "color": {"R_mean": 0.5, "G_mean": 0.6, "B_mean": 0.4, "H_mean": 0.2, "S_mean": 0.3, "V_mean": 0.7},
                    "texture": {"gradient_mean": 0.1, "gradient_std": 0.05, "entropy": 5.1},
                    "shape": {"circularity": 0.8, "total_area": 1200, "total_perimeter": 220}
                }
            }
        ]
        return viz3d.create_3d_scatter(sample)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Visualization failed: {str(e)}")

def _calculate_overall_quality(classification: Dict, damage: Dict, pest: Dict) -> str:
    """Calculate overall quality based on all analysis results"""
    damage_score = damage.get('severity_score', 0)
    pest_count = pest.get('total_pests', 0)
    
    if damage_score < 0.5 and pest_count == 0:
        return "Excellent"
    elif damage_score < 1.0 and pest_count < 5:
        return "Good"
    elif damage_score < 2.0 and pest_count < 15:
        return "Fair"
    else:
        return "Poor"

def _generate_batch_summary(results: List[Dict]) -> Dict:
    """Generate summary statistics for batch results"""
    total_seeds = sum(r.get('total_seeds', 0) for r in results)
    total_healthy = sum(r.get('healthy_seeds', 0) for r in results)
    total_damaged = sum(r.get('damaged_seeds', 0) for r in results)
    total_pests = sum(r.get('pest_count', 0) for r in results)
    
    return {
        "total_seeds": total_seeds,
        "healthy_seeds": total_healthy,
        "damaged_seeds": total_damaged,
        "health_percentage": (total_healthy / total_seeds * 100) if total_seeds > 0 else 0,
        "damage_percentage": (total_damaged / total_seeds * 100) if total_seeds > 0 else 0,
        "total_pests": total_pests,
        "average_damage_score": sum(r.get('avg_damage_score', 0) for r in results) / len(results) if results else 0
    }

def _generate_dataset_insights(results: Dict) -> Dict:
    """Generate insights from dataset analysis"""
    return {
        "class_distribution": results.get('class_distribution', {}),
        "damage_patterns": results.get('damage_patterns', {}),
        "pest_analysis": results.get('pest_analysis', {}),
        "quality_trends": results.get('quality_trends', {}),
        "recommendations": results.get('recommendations', [])
    }

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
