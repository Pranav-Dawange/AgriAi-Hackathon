import asyncio
import os
import tempfile
from typing import List, Dict, Any
from concurrent.futures import ThreadPoolExecutor
import json
from datetime import datetime

class BatchProcessor:
    def __init__(self, seed_classifier, pest_detector, damage_analyzer, image_processor):
        self.seed_classifier = seed_classifier
        self.pest_detector = pest_detector
        self.damage_analyzer = damage_analyzer
        self.image_processor = image_processor
        self.max_workers = 4  # Limit concurrent processing
    
    async def process_batch(self, files: List) -> List[Dict]:
        """Process a batch of uploaded files"""
        results = []
        
        # Create temporary directory for processing
        with tempfile.TemporaryDirectory() as temp_dir:
            # Save uploaded files temporarily
            temp_files = []
            for file in files:
                temp_path = os.path.join(temp_dir, file.filename)
                with open(temp_path, "wb") as f:
                    content = await file.read()
                    f.write(content)
                temp_files.append(temp_path)
            
            # Process files in parallel
            with ThreadPoolExecutor(max_workers=self.max_workers) as executor:
                tasks = []
                for temp_path in temp_files:
                    task = asyncio.get_event_loop().run_in_executor(
                        executor, self._process_single_file, temp_path
                    )
                    tasks.append(task)
                
                results = await asyncio.gather(*tasks, return_exceptions=True)
        
        # Filter out exceptions and format results
        processed_results = []
        for i, result in enumerate(results):
            if isinstance(result, Exception):
                processed_results.append({
                    "filename": files[i].filename,
                    "error": str(result),
                    "status": "failed"
                })
            else:
                processed_results.append(result)
        
        return processed_results
    
    def _process_single_file(self, image_path: str) -> Dict:
        """Process a single image file"""
        try:
            filename = os.path.basename(image_path)
            
            # Preprocess image
            processed_image = self.image_processor.preprocess_image(image_path)
            
            # Run all analyses
            classification = self.seed_classifier.classify(processed_image)
            pest_detection = self.pest_detector.detect_pests(processed_image)
            damage_analysis = self.damage_analyzer.analyze_damage(processed_image)
            
            # Segment seeds
            segmentation = self.image_processor.segment_seeds(processed_image)
            
            # Extract features
            features = self.image_processor.extract_features(processed_image)
            
            # Calculate overall metrics
            total_seeds = segmentation['seed_count']
            healthy_seeds = self._count_healthy_seeds(classification, damage_analysis)
            damaged_seeds = total_seeds - healthy_seeds
            
            # Calculate overall quality
            overall_quality = self._calculate_overall_quality(
                classification, damage_analysis, pest_detection
            )
            
            return {
                "filename": filename,
                "upload_time": datetime.now().isoformat(),
                "total_seeds": total_seeds,
                "healthy_seeds": healthy_seeds,
                "damaged_seeds": damaged_seeds,
                "cracked_seeds": self._estimate_cracked_seeds(damage_analysis, total_seeds),
                "discolored_seeds": self._estimate_discolored_seeds(damage_analysis, total_seeds),
                "mold_seeds": self._estimate_mold_seeds(damage_analysis, total_seeds),
                "avg_damage_score": damage_analysis['severity_score'],
                "egg_count": pest_detection['egg_count'],
                "hole_count": pest_detection['hole_count'],
                "overall_quality": overall_quality,
                "classification": classification,
                "pest_detection": pest_detection,
                "damage_analysis": damage_analysis,
                "segmentation": segmentation,
                "features": features,
                "status": "completed"
            }
            
        except Exception as e:
            return {
                "filename": os.path.basename(image_path),
                "error": str(e),
                "status": "failed"
            }
    
    async def process_dataset(self, dataset_path: str) -> Dict:
        """Process the entire dataset for comprehensive analysis"""
        results = {
            "class_distribution": {},
            "damage_patterns": {},
            "pest_analysis": {},
            "quality_trends": {},
            "recommendations": []
        }
        
        # Get all image files from dataset
        image_files = []
        for class_name in os.listdir(dataset_path):
            class_path = os.path.join(dataset_path, class_name)
            if os.path.isdir(class_path):
                for filename in os.listdir(class_path):
                    if filename.lower().endswith(('.jpg', '.jpeg', '.png', '.bmp')):
                        image_files.append((os.path.join(class_path, filename), class_name))
        
        # Process images in batches
        batch_size = 50
        all_results = []
        
        for i in range(0, len(image_files), batch_size):
            batch = image_files[i:i + batch_size]
            
            # Process batch
            with ThreadPoolExecutor(max_workers=self.max_workers) as executor:
                tasks = []
                for image_path, class_name in batch:
                    task = asyncio.get_event_loop().run_in_executor(
                        executor, self._process_dataset_image, image_path, class_name
                    )
                    tasks.append(task)
                
                batch_results = await asyncio.gather(*tasks, return_exceptions=True)
                all_results.extend(batch_results)
        
        # Analyze results
        results = self._analyze_dataset_results(all_results)
        
        return results
    
    def _process_dataset_image(self, image_path: str, class_name: str) -> Dict:
        """Process a single dataset image"""
        try:
            # Preprocess image
            processed_image = self.image_processor.preprocess_image(image_path)
            
            # Run analyses
            classification = self.seed_classifier.classify(processed_image)
            pest_detection = self.pest_detector.detect_pests(processed_image)
            damage_analysis = self.damage_analyzer.analyze_damage(processed_image)
            
            return {
                "image_path": image_path,
                "true_class": class_name,
                "predicted_class": classification['predicted_class'],
                "confidence": classification['confidence'],
                "damage_score": damage_analysis['severity_score'],
                "pest_count": pest_detection['total_pests'],
                "status": "completed"
            }
            
        except Exception as e:
            return {
                "image_path": image_path,
                "true_class": class_name,
                "error": str(e),
                "status": "failed"
            }
    
    def _analyze_dataset_results(self, results: List[Dict]) -> Dict:
        """Analyze results from dataset processing"""
        # Filter successful results
        successful_results = [r for r in results if r.get('status') == 'completed']
        
        if not successful_results:
            return {"error": "No successful results to analyze"}
        
        # Class distribution
        class_distribution = {}
        for result in successful_results:
            true_class = result['true_class']
            class_distribution[true_class] = class_distribution.get(true_class, 0) + 1
        
        # Accuracy analysis
        correct_predictions = sum(1 for r in successful_results 
                                if r['predicted_class'] == r['true_class'])
        accuracy = correct_predictions / len(successful_results)
        
        # Damage patterns
        damage_scores = [r['damage_score'] for r in successful_results]
        avg_damage_score = sum(damage_scores) / len(damage_scores)
        
        # Pest analysis
        pest_counts = [r['pest_count'] for r in successful_results]
        avg_pest_count = sum(pest_counts) / len(pest_counts)
        
        # Quality trends
        quality_distribution = {}
        for result in successful_results:
            damage_score = result['damage_score']
            if damage_score < 0.5:
                quality = "Excellent"
            elif damage_score < 1.0:
                quality = "Good"
            elif damage_score < 2.0:
                quality = "Fair"
            else:
                quality = "Poor"
            
            quality_distribution[quality] = quality_distribution.get(quality, 0) + 1
        
        # Generate recommendations
        recommendations = self._generate_dataset_recommendations(
            accuracy, avg_damage_score, avg_pest_count, quality_distribution
        )
        
        return {
            "total_images": len(successful_results),
            "class_distribution": class_distribution,
            "accuracy": accuracy,
            "damage_patterns": {
                "average_damage_score": avg_damage_score,
                "damage_distribution": self._categorize_damage_scores(damage_scores)
            },
            "pest_analysis": {
                "average_pest_count": avg_pest_count,
                "pest_distribution": self._categorize_pest_counts(pest_counts)
            },
            "quality_trends": quality_distribution,
            "recommendations": recommendations
        }
    
    def _count_healthy_seeds(self, classification: Dict, damage_analysis: Dict) -> int:
        """Estimate number of healthy seeds"""
        # This is a simplified estimation
        # In practice, you'd use more sophisticated methods
        if classification['predicted_class'] == 'Intact' and damage_analysis['severity_score'] < 0.5:
            return 1  # Assuming one seed per image for now
        return 0
    
    def _estimate_cracked_seeds(self, damage_analysis: Dict, total_seeds: int) -> int:
        """Estimate number of cracked seeds"""
        crack_percentage = damage_analysis['crack_damage']['crack_percentage']
        return int(total_seeds * crack_percentage / 100)
    
    def _estimate_discolored_seeds(self, damage_analysis: Dict, total_seeds: int) -> int:
        """Estimate number of discolored seeds"""
        disc_percentage = damage_analysis['discoloration']['discoloration_percentage']
        return int(total_seeds * disc_percentage / 100)
    
    def _estimate_mold_seeds(self, damage_analysis: Dict, total_seeds: int) -> int:
        """Estimate number of mold-infected seeds"""
        mold_percentage = damage_analysis['mold_damage']['mold_percentage']
        return int(total_seeds * mold_percentage / 100)
    
    def _calculate_overall_quality(self, classification: Dict, damage_analysis: Dict, pest_detection: Dict) -> str:
        """Calculate overall quality based on all analyses"""
        damage_score = damage_analysis['severity_score']
        pest_count = pest_detection['total_pests']
        
        if damage_score < 0.5 and pest_count == 0:
            return "Excellent"
        elif damage_score < 1.0 and pest_count < 5:
            return "Good"
        elif damage_score < 2.0 and pest_count < 15:
            return "Fair"
        else:
            return "Poor"
    
    def _categorize_damage_scores(self, damage_scores: List[float]) -> Dict:
        """Categorize damage scores"""
        categories = {"No Damage": 0, "Mild": 0, "Moderate": 0, "Severe": 0}
        
        for score in damage_scores:
            if score < 0.5:
                categories["No Damage"] += 1
            elif score < 1.0:
                categories["Mild"] += 1
            elif score < 2.0:
                categories["Moderate"] += 1
            else:
                categories["Severe"] += 1
        
        return categories
    
    def _categorize_pest_counts(self, pest_counts: List[int]) -> Dict:
        """Categorize pest counts"""
        categories = {"None": 0, "Low": 0, "Medium": 0, "High": 0}
        
        for count in pest_counts:
            if count == 0:
                categories["None"] += 1
            elif count < 5:
                categories["Low"] += 1
            elif count < 15:
                categories["Medium"] += 1
            else:
                categories["High"] += 1
        
        return categories
    
    def _generate_dataset_recommendations(self, accuracy: float, avg_damage: float, 
                                        avg_pests: float, quality_dist: Dict) -> List[str]:
        """Generate recommendations based on dataset analysis"""
        recommendations = []
        
        if accuracy < 0.8:
            recommendations.append("Model accuracy is below 80%. Consider retraining with more data.")
        
        if avg_damage > 1.5:
            recommendations.append("High average damage detected. Review storage and handling practices.")
        
        if avg_pests > 10:
            recommendations.append("Significant pest activity detected. Implement pest control measures.")
        
        poor_quality_percentage = quality_dist.get("Poor", 0) / sum(quality_dist.values()) * 100
        if poor_quality_percentage > 20:
            recommendations.append("High percentage of poor quality seeds. Investigate quality control processes.")
        
        return recommendations
