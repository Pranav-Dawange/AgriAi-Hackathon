import cv2
import numpy as np
from typing import Dict, List, Tuple
import os
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler
import json

class DamageAnalyzer:
    def __init__(self):
        self.model = None
        self.model_path = "models/damage_analyzer.h5"
        self.input_size = (224, 224, 3)
        
    def load_model(self):
        """Load damage analysis model"""
        # For now, we'll use computer vision techniques
        # In production, this would load a trained CNN model
        print("Damage analyzer initialized with computer vision methods")
    
    def preprocess_image(self, image_path: str) -> np.ndarray:
        """Preprocess image for damage analysis"""
        image = cv2.imread(image_path)
        if image is None:
            raise ValueError(f"Could not load image: {image_path}")
        
        return image
    
    def analyze_damage(self, image: np.ndarray) -> Dict:
        """Analyze damage in the image using computer vision"""
        # Convert to different color spaces
        hsv = cv2.cvtColor(image, cv2.COLOR_BGR2HSV)
        lab = cv2.cvtColor(image, cv2.COLOR_BGR2LAB)
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        
        # Detect different types of damage
        crack_damage = self._detect_cracks(gray)
        discoloration = self._detect_discoloration(hsv, lab)
        mold_damage = self._detect_mold(hsv, lab)
        structural_damage = self._detect_structural_damage(gray)
        
        # Calculate overall damage score
        damage_score = self._calculate_damage_score(
            crack_damage, discoloration, mold_damage, structural_damage
        )
        
        # Determine severity level
        severity = self._determine_severity(damage_score)
        
        return {
            "crack_damage": crack_damage,
            "discoloration": discoloration,
            "mold_damage": mold_damage,
            "structural_damage": structural_damage,
            "severity_score": damage_score,
            "severity_level": severity,
            "damage_percentage": self._calculate_damage_percentage(image, damage_score),
            "recommendations": self._generate_recommendations(damage_score, severity)
        }
    
    def _detect_cracks(self, gray_image: np.ndarray) -> Dict:
        """Detect cracks in the image"""
        # Apply edge detection
        edges = cv2.Canny(gray_image, 50, 150)
        
        # Apply morphological operations to connect crack lines
        kernel = np.ones((3, 3), np.uint8)
        edges = cv2.morphologyEx(edges, cv2.MORPH_CLOSE, kernel)
        
        # Find contours
        contours, _ = cv2.findContours(edges, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        
        # Filter contours by area and aspect ratio (cracks are typically long and thin)
        crack_contours = []
        for contour in contours:
            area = cv2.contourArea(contour)
            if area > 100:  # Minimum area threshold
                x, y, w, h = cv2.boundingRect(contour)
                aspect_ratio = max(w, h) / min(w, h) if min(w, h) > 0 else 0
                if aspect_ratio > 3:  # Cracks are typically long and thin
                    crack_contours.append(contour)
        
        crack_area = sum(cv2.contourArea(contour) for contour in crack_contours)
        total_area = gray_image.shape[0] * gray_image.shape[1]
        crack_percentage = (crack_area / total_area) * 100
        
        return {
            "crack_count": len(crack_contours),
            "crack_area": int(crack_area),
            "crack_percentage": round(crack_percentage, 2),
            "severity": "High" if crack_percentage > 5 else "Medium" if crack_percentage > 1 else "Low"
        }
    
    def _detect_discoloration(self, hsv: np.ndarray, lab: np.ndarray) -> Dict:
        """Detect discoloration in the image"""
        # Define color ranges for different types of discoloration
        # Brown discoloration (common in damaged seeds)
        brown_lower = np.array([10, 50, 50])
        brown_upper = np.array([20, 255, 255])
        brown_mask = cv2.inRange(hsv, brown_lower, brown_upper)
        
        # Dark spots
        dark_lower = np.array([0, 0, 0])
        dark_upper = np.array([180, 255, 100])
        dark_mask = cv2.inRange(hsv, dark_lower, dark_upper)
        
        # Yellow discoloration
        yellow_lower = np.array([20, 100, 100])
        yellow_upper = np.array([30, 255, 255])
        yellow_mask = cv2.inRange(hsv, yellow_lower, yellow_upper)
        
        # Combine masks
        discoloration_mask = cv2.bitwise_or(brown_mask, cv2.bitwise_or(dark_mask, yellow_mask))
        
        # Calculate discoloration percentage
        discolored_pixels = cv2.countNonZero(discoloration_mask)
        total_pixels = hsv.shape[0] * hsv.shape[1]
        discoloration_percentage = (discolored_pixels / total_pixels) * 100
        
        return {
            "discolored_pixels": int(discolored_pixels),
            "discoloration_percentage": round(discoloration_percentage, 2),
            "severity": "High" if discoloration_percentage > 15 else "Medium" if discoloration_percentage > 5 else "Low"
        }
    
    def _detect_mold(self, hsv: np.ndarray, lab: np.ndarray) -> Dict:
        """Detect mold in the image"""
        # Mold typically appears as fuzzy, irregular patches
        # Use L*a*b* color space for better mold detection
        
        # Extract L channel (lightness)
        l_channel = lab[:, :, 0]
        
        # Apply threshold to find dark, fuzzy areas
        _, mold_mask = cv2.threshold(l_channel, 80, 255, cv2.THRESH_BINARY_INV)
        
        # Apply morphological operations to clean up the mask
        kernel = np.ones((5, 5), np.uint8)
        mold_mask = cv2.morphologyEx(mold_mask, cv2.MORPH_OPEN, kernel)
        mold_mask = cv2.morphologyEx(mold_mask, cv2.MORPH_CLOSE, kernel)
        
        # Find contours
        contours, _ = cv2.findContours(mold_mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        
        # Filter contours by area and circularity (mold patches are typically irregular)
        mold_contours = []
        for contour in contours:
            area = cv2.contourArea(contour)
            if area > 200:  # Minimum area threshold
                perimeter = cv2.arcLength(contour, True)
                if perimeter > 0:
                    circularity = 4 * np.pi * area / (perimeter * perimeter)
                    if circularity < 0.7:  # Mold patches are typically irregular
                        mold_contours.append(contour)
        
        mold_area = sum(cv2.contourArea(contour) for contour in mold_contours)
        total_area = hsv.shape[0] * hsv.shape[1]
        mold_percentage = (mold_area / total_area) * 100
        
        return {
            "mold_patches": len(mold_contours),
            "mold_area": int(mold_area),
            "mold_percentage": round(mold_percentage, 2),
            "severity": "High" if mold_percentage > 3 else "Medium" if mold_percentage > 1 else "Low"
        }
    
    def _detect_structural_damage(self, gray_image: np.ndarray) -> Dict:
        """Detect structural damage (missing parts, deformities)"""
        # Apply adaptive threshold
        thresh = cv2.adaptiveThreshold(gray_image, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, 
                                     cv2.THRESH_BINARY, 11, 2)
        
        # Find contours
        contours, _ = cv2.findContours(thresh, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        
        # Analyze contour properties
        if not contours:
            return {"structural_issues": 0, "severity": "Low"}
        
        # Find the largest contour (assuming it's the main seed)
        largest_contour = max(contours, key=cv2.contourArea)
        largest_area = cv2.contourArea(largest_contour)
        
        # Calculate contour properties
        perimeter = cv2.arcLength(largest_contour, True)
        if perimeter > 0:
            circularity = 4 * np.pi * largest_area / (perimeter * perimeter)
        else:
            circularity = 0
        
        # Calculate solidity (area / convex hull area)
        hull = cv2.convexHull(largest_contour)
        hull_area = cv2.contourArea(hull)
        solidity = largest_area / hull_area if hull_area > 0 else 0
        
        # Determine structural issues
        structural_issues = 0
        if circularity < 0.7:  # Not circular enough
            structural_issues += 1
        if solidity < 0.8:  # Not solid enough (indentations)
            structural_issues += 1
        
        return {
            "structural_issues": structural_issues,
            "circularity": round(circularity, 3),
            "solidity": round(solidity, 3),
            "severity": "High" if structural_issues >= 2 else "Medium" if structural_issues == 1 else "Low"
        }
    
    def _calculate_damage_score(self, crack: Dict, discoloration: Dict, mold: Dict, structural: Dict) -> float:
        """Calculate overall damage score (0-3 scale)"""
        score = 0.0
        
        # Crack damage (0-1)
        crack_score = min(crack['crack_percentage'] / 10, 1.0)
        score += crack_score * 0.3
        
        # Discoloration (0-1)
        disc_score = min(discoloration['discoloration_percentage'] / 20, 1.0)
        score += disc_score * 0.25
        
        # Mold damage (0-1)
        mold_score = min(mold['mold_percentage'] / 5, 1.0)
        score += mold_score * 0.3
        
        # Structural damage (0-1)
        struct_score = min(structural['structural_issues'] / 2, 1.0)
        score += struct_score * 0.15
        
        return min(score, 3.0)
    
    def _determine_severity(self, damage_score: float) -> str:
        """Determine severity level based on damage score"""
        if damage_score < 0.5:
            return "No Damage"
        elif damage_score < 1.0:
            return "Mild"
        elif damage_score < 2.0:
            return "Moderate"
        else:
            return "Severe"
    
    def _calculate_damage_percentage(self, image: np.ndarray, damage_score: float) -> float:
        """Calculate percentage of image area that appears damaged"""
        # This is a simplified calculation
        # In practice, you'd analyze the actual damaged regions
        return min(damage_score / 3.0 * 100, 100.0)
    
    def _generate_recommendations(self, damage_score: float, severity: str) -> List[str]:
        """Generate recommendations based on damage analysis"""
        recommendations = []
        
        if severity == "No Damage":
            recommendations.append("Seeds are in excellent condition")
            recommendations.append("Suitable for premium applications")
        elif severity == "Mild":
            recommendations.append("Monitor seeds for further deterioration")
            recommendations.append("Consider enhanced storage conditions")
        elif severity == "Moderate":
            recommendations.append("Implement immediate quality control measures")
            recommendations.append("Separate from premium grade seeds")
            recommendations.append("Consider additional treatment before use")
        else:
            recommendations.append("Immediate action required")
            recommendations.append("Not recommended for critical applications")
            recommendations.append("Investigate storage and handling practices")
        
        return recommendations
