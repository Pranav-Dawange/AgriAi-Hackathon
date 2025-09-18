import cv2
import numpy as np
from ultralytics import YOLO
from typing import Dict, List, Tuple
import os
import json

class PestDetector:
    def __init__(self):
        self.model = None
        self.model_path = "models/pest_detector.pt"
        self.confidence_threshold = 0.5
        self.class_names = ['insect_egg', 'hole', 'larva', 'damage_spot']
        
    def load_model(self):
        """Load YOLO model for pest detection"""
        if os.path.exists(self.model_path):
            try:
                self.model = YOLO(self.model_path)
                print(f"Loaded pre-trained pest detection model from {self.model_path}")
            except Exception as e:
                print(f"Error loading pest model: {e}. Using default YOLOv8 model.")
                self.model = YOLO('yolov8n.pt')  # Fallback to default model
        else:
            print("No pre-trained pest model found. Using default YOLOv8 model.")
            self.model = YOLO('yolov8n.pt')
    
    def preprocess_image(self, image_path: str) -> np.ndarray:
        """Preprocess image for pest detection"""
        image = cv2.imread(image_path)
        if image is None:
            raise ValueError(f"Could not load image: {image_path}")
        
        return image
    
    def detect_pests(self, image: np.ndarray) -> Dict:
        """Detect pests, eggs, and holes in the image"""
        if self.model is None:
            raise ValueError("Model not loaded")
        
        # Run YOLO detection
        results = self.model(image, conf=self.confidence_threshold, verbose=False)
        
        detections = []
        pest_count = 0
        egg_count = 0
        hole_count = 0
        larva_count = 0
        damage_spots = 0
        
        for result in results:
            boxes = result.boxes
            if boxes is not None:
                for box in boxes:
                    # Get box coordinates and confidence
                    x1, y1, x2, y2 = box.xyxy[0].cpu().numpy()
                    confidence = box.conf[0].cpu().numpy()
                    class_id = int(box.cls[0].cpu().numpy())
                    
                    # Map YOLO classes to our pest classes
                    class_name = self._map_yolo_class(class_id)
                    
                    detection = {
                        "class": class_name,
                        "confidence": float(confidence),
                        "bbox": [float(x1), float(y1), float(x2), float(y2)],
                        "area": float((x2 - x1) * (y2 - y1))
                    }
                    detections.append(detection)
                    
                    # Count different types
                    if class_name == 'insect_egg':
                        egg_count += 1
                    elif class_name == 'hole':
                        hole_count += 1
                    elif class_name == 'larva':
                        larva_count += 1
                    elif class_name == 'damage_spot':
                        damage_spots += 1
                    
                    pest_count += 1
        
        # Calculate risk level
        risk_level = self._calculate_risk_level(egg_count, hole_count, larva_count, damage_spots)
        
        return {
            "total_pests": pest_count,
            "egg_count": egg_count,
            "hole_count": hole_count,
            "larva_count": larva_count,
            "damage_spots": damage_spots,
            "risk_level": risk_level,
            "detections": detections,
            "pest_density": pest_count / (image.shape[0] * image.shape[1]) * 1000000  # pests per megapixel
        }
    
    def _map_yolo_class(self, class_id: int) -> str:
        """Map YOLO class IDs to our pest classes"""
        # This is a simplified mapping - in practice, you'd train a custom model
        # For now, we'll use some heuristics based on YOLO's COCO classes
        
        # YOLO COCO class mapping (simplified)
        coco_classes = [
            'person', 'bicycle', 'car', 'motorcycle', 'airplane', 'bus', 'train', 'truck', 'boat',
            'traffic light', 'fire hydrant', 'stop sign', 'parking meter', 'bench', 'bird', 'cat',
            'dog', 'horse', 'sheep', 'cow', 'elephant', 'bear', 'zebra', 'giraffe', 'backpack',
            'umbrella', 'handbag', 'tie', 'suitcase', 'frisbee', 'skis', 'snowboard', 'sports ball',
            'kite', 'baseball bat', 'baseball glove', 'skateboard', 'surfboard', 'tennis racket',
            'bottle', 'wine glass', 'cup', 'fork', 'knife', 'spoon', 'bowl', 'banana', 'apple',
            'sandwich', 'orange', 'broccoli', 'carrot', 'hot dog', 'pizza', 'donut', 'cake',
            'chair', 'couch', 'potted plant', 'bed', 'dining table', 'toilet', 'tv', 'laptop',
            'mouse', 'remote', 'keyboard', 'cell phone', 'microwave', 'oven', 'toaster', 'sink',
            'refrigerator', 'book', 'clock', 'vase', 'scissors', 'teddy bear', 'hair drier', 'toothbrush'
        ]
        
        if class_id < len(coco_classes):
            class_name = coco_classes[class_id]
            
            # Map to our pest classes based on similarity
            if 'apple' in class_name or 'orange' in class_name or 'banana' in class_name:
                return 'insect_egg'
            elif 'bottle' in class_name or 'cup' in class_name:
                return 'hole'
            elif 'mouse' in class_name or 'cat' in class_name or 'dog' in class_name:
                return 'larva'
            else:
                return 'damage_spot'
        
        return 'damage_spot'
    
    def _calculate_risk_level(self, eggs: int, holes: int, larvae: int, damage: int) -> str:
        """Calculate pest risk level based on counts"""
        total_indicators = eggs + holes + larvae + damage
        
        if total_indicators == 0:
            return "None"
        elif total_indicators < 5:
            return "Low"
        elif total_indicators < 15:
            return "Medium"
        else:
            return "High"
    
    def detect_pests_in_batch(self, image_paths: List[str]) -> List[Dict]:
        """Detect pests in multiple images"""
        results = []
        for image_path in image_paths:
            try:
                image = self.preprocess_image(image_path)
                pest_result = self.detect_pests(image)
                results.append({
                    "image_path": image_path,
                    "pest_detection": pest_result
                })
            except Exception as e:
                results.append({
                    "image_path": image_path,
                    "error": str(e)
                })
        
        return results
    
    def create_annotated_image(self, image_path: str, output_path: str) -> str:
        """Create annotated image with pest detections"""
        image = self.preprocess_image(image_path)
        pest_result = self.detect_pests(image)
        
        # Draw bounding boxes
        annotated_image = image.copy()
        for detection in pest_result['detections']:
            x1, y1, x2, y2 = detection['bbox']
            class_name = detection['class']
            confidence = detection['confidence']
            
            # Draw rectangle
            cv2.rectangle(annotated_image, (int(x1), int(y1)), (int(x2), int(y2)), (0, 255, 0), 2)
            
            # Draw label
            label = f"{class_name}: {confidence:.2f}"
            cv2.putText(annotated_image, label, (int(x1), int(y1) - 10), 
                       cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 255, 0), 2)
        
        # Save annotated image
        cv2.imwrite(output_path, annotated_image)
        return output_path
