import cv2
import numpy as np
from typing import Tuple, List, Dict
import os
from PIL import Image
import random

class ImageProcessor:
    def __init__(self):
        self.target_size = (224, 224)
    
    def _apply_random_augmentation(self, image):
        """Apply random augmentations using OpenCV instead of albumentations"""
        # Create a copy of the image to avoid modifying the original
        augmented = image.copy()
        
        # Random horizontal flip (50% chance)
        if random.random() > 0.5:
            augmented = cv2.flip(augmented, 1)
            
        # Random rotation (50% chance)
        if random.random() > 0.5:
            # Get random rotation angle (0, 90, 180, or 270 degrees)
            angle = random.choice([0, 90, 180, 270])
            if angle > 0:
                # Get image center
                h, w = augmented.shape[:2]
                center = (w // 2, h // 2)
                # Get rotation matrix
                M = cv2.getRotationMatrix2D(center, angle, 1.0)
                # Apply rotation
                augmented = cv2.warpAffine(augmented, M, (w, h))
        
        # Random brightness and contrast (50% chance)
        if random.random() > 0.5:
            # Adjust brightness
            brightness = random.uniform(0.8, 1.2)
            augmented = cv2.convertScaleAbs(augmented, alpha=brightness, beta=0)
            
            # Adjust contrast
            contrast = random.uniform(0.8, 1.2)
            augmented = cv2.convertScaleAbs(augmented, alpha=contrast, beta=0)
        
        # Random blur (30% chance)
        if random.random() > 0.7:
            blur_size = random.choice([3, 5])
            augmented = cv2.GaussianBlur(augmented, (blur_size, blur_size), 0)
            
        return augmented
    
    def preprocess_image(self, image_path: str) -> np.ndarray:
        """Preprocess image for analysis"""
        # Load image
        image = cv2.imread(image_path)
        if image is None:
            raise ValueError(f"Could not load image: {image_path}")
        
        # Convert BGR to RGB
        image = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
        
        # Resize image
        image = cv2.resize(image, self.target_size)
        
        # Normalize pixel values
        image = image.astype(np.float32) / 255.0
        
        return image
    
    def enhance_image(self, image: np.ndarray) -> np.ndarray:
        """Enhance image quality for better analysis"""
        # Convert to uint8 for processing
        if image.dtype == np.float32:
            image = (image * 255).astype(np.uint8)
        
        # Apply CLAHE (Contrast Limited Adaptive Histogram Equalization)
        lab = cv2.cvtColor(image, cv2.COLOR_RGB2LAB)
        l, a, b = cv2.split(lab)
        
        clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
        l = clahe.apply(l)
        
        lab = cv2.merge([l, a, b])
        enhanced = cv2.cvtColor(lab, cv2.COLOR_LAB2RGB)
        
        # Apply Gaussian blur to reduce noise
        enhanced = cv2.GaussianBlur(enhanced, (3, 3), 0)
        
        # Convert back to float32
        enhanced = enhanced.astype(np.float32) / 255.0
        
        return enhanced
    
    def segment_seeds(self, image: np.ndarray) -> Dict:
        """Segment individual seeds from the image"""
        # Convert to grayscale
        gray = cv2.cvtColor(image, cv2.COLOR_RGB2GRAY)
        
        # Apply Gaussian blur
        blurred = cv2.GaussianBlur(gray, (5, 5), 0)
        
        # Apply adaptive threshold
        thresh = cv2.adaptiveThreshold(
            blurred, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY_INV, 11, 2
        )
        
        # Apply morphological operations
        kernel = np.ones((3, 3), np.uint8)
        thresh = cv2.morphologyEx(thresh, cv2.MORPH_CLOSE, kernel)
        thresh = cv2.morphologyEx(thresh, cv2.MORPH_OPEN, kernel)
        
        # Find contours
        contours, _ = cv2.findContours(thresh, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        
        # Filter contours by area
        min_area = 500  # Minimum seed area
        max_area = 50000  # Maximum seed area
        
        seed_contours = []
        for contour in contours:
            area = cv2.contourArea(contour)
            if min_area < area < max_area:
                seed_contours.append(contour)
        
        # Create mask for each seed
        seed_masks = []
        for i, contour in enumerate(seed_contours):
            mask = np.zeros(gray.shape, dtype=np.uint8)
            cv2.fillPoly(mask, [contour], 255)
            seed_masks.append(mask)
        
        return {
            "seed_count": len(seed_contours),
            "seed_contours": seed_contours,
            "seed_masks": seed_masks,
            "total_area": sum(cv2.contourArea(contour) for contour in seed_contours)
        }
    
    def extract_features(self, image: np.ndarray) -> Dict:
        """Extract features from the image"""
        # Color features
        color_features = self._extract_color_features(image)
        
        # Texture features
        texture_features = self._extract_texture_features(image)
        
        # Shape features
        shape_features = self._extract_shape_features(image)
        
        return {
            "color": color_features,
            "texture": texture_features,
            "shape": shape_features
        }
    
    def _extract_color_features(self, image: np.ndarray) -> Dict:
        """Extract color-based features"""
        # Convert to different color spaces
        hsv = cv2.cvtColor(image, cv2.COLOR_RGB2HSV)
        lab = cv2.cvtColor(image, cv2.COLOR_RGB2LAB)
        
        # Calculate mean and std for each channel
        features = {}
        for i, channel_name in enumerate(['R', 'G', 'B']):
            features[f'{channel_name}_mean'] = float(np.mean(image[:, :, i]))
            features[f'{channel_name}_std'] = float(np.std(image[:, :, i]))
        
        for i, channel_name in enumerate(['H', 'S', 'V']):
            features[f'{channel_name}_mean'] = float(np.mean(hsv[:, :, i]))
            features[f'{channel_name}_std'] = float(np.std(hsv[:, :, i]))
        
        for i, channel_name in enumerate(['L', 'A', 'B']):
            features[f'{channel_name}_mean'] = float(np.mean(lab[:, :, i]))
            features[f'{channel_name}_std'] = float(np.std(lab[:, :, i]))
        
        return features
    
    def _extract_texture_features(self, image: np.ndarray) -> Dict:
        """Extract texture-based features using Local Binary Patterns"""
        gray = cv2.cvtColor(image, cv2.COLOR_RGB2GRAY)
        
        # Calculate gradient magnitude
        grad_x = cv2.Sobel(gray, cv2.CV_64F, 1, 0, ksize=3)
        grad_y = cv2.Sobel(gray, cv2.CV_64F, 0, 1, ksize=3)
        gradient_magnitude = np.sqrt(grad_x**2 + grad_y**2)
        
        # Calculate texture features
        features = {
            'gradient_mean': float(np.mean(gradient_magnitude)),
            'gradient_std': float(np.std(gradient_magnitude)),
            'gradient_max': float(np.max(gradient_magnitude)),
            'gradient_min': float(np.min(gradient_magnitude))
        }
        
        # Calculate entropy
        hist, _ = np.histogram(gray.ravel(), 256, [0, 256])
        hist = hist / hist.sum()
        entropy = -np.sum(hist * np.log2(hist + 1e-10))
        features['entropy'] = float(entropy)
        
        return features
    
    def _extract_shape_features(self, image: np.ndarray) -> Dict:
        """Extract shape-based features"""
        gray = cv2.cvtColor(image, cv2.COLOR_RGB2GRAY)
        
        # Apply edge detection
        edges = cv2.Canny(gray, 50, 150)
        
        # Find contours
        contours, _ = cv2.findContours(edges, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        
        if not contours:
            return {'contour_count': 0, 'total_perimeter': 0, 'total_area': 0}
        
        # Calculate shape features
        total_area = sum(cv2.contourArea(contour) for contour in contours)
        total_perimeter = sum(cv2.arcLength(contour, True) for contour in contours)
        
        # Calculate circularity for the largest contour
        largest_contour = max(contours, key=cv2.contourArea)
        area = cv2.contourArea(largest_contour)
        perimeter = cv2.arcLength(largest_contour, True)
        circularity = 4 * np.pi * area / (perimeter * perimeter) if perimeter > 0 else 0
        
        return {
            'contour_count': len(contours),
            'total_perimeter': float(total_perimeter),
            'total_area': float(total_area),
            'circularity': float(circularity)
        }
    
    def create_thumbnail(self, image: np.ndarray, size: Tuple[int, int] = (150, 150)) -> np.ndarray:
        """Create thumbnail of the image"""
        return cv2.resize(image, size)
    
    def save_processed_image(self, image: np.ndarray, output_path: str) -> str:
        """Save processed image to file"""
        # Convert from float32 to uint8 if needed
        if image.dtype == np.float32:
            image = (image * 255).astype(np.uint8)
        
        # Convert RGB to BGR for OpenCV
        if len(image.shape) == 3 and image.shape[2] == 3:
            image = cv2.cvtColor(image, cv2.COLOR_RGB2BGR)
        
        cv2.imwrite(output_path, image)
        return output_path
