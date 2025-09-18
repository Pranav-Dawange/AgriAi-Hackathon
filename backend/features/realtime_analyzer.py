"""
Real-time seed analysis with live updates and streaming
"""

import asyncio
import json
import time
from typing import Dict, List, Any, AsyncGenerator
from datetime import datetime
import numpy as np
from fastapi import WebSocket
import cv2

class RealtimeAnalyzer:
    def __init__(self, seed_classifier, pest_detector, damage_analyzer, image_processor):
        self.seed_classifier = seed_classifier
        self.pest_detector = pest_detector
        self.damage_analyzer = damage_analyzer
        self.image_processor = image_processor
        self.active_sessions = {}
        
    async def start_realtime_analysis(self, websocket: WebSocket, session_id: str):
        """Start real-time analysis session"""
        await websocket.accept()
        self.active_sessions[session_id] = {
            "websocket": websocket,
            "start_time": datetime.now(),
            "processed_count": 0,
            "total_damage_score": 0,
            "total_pests": 0
        }
        
        try:
            while True:
                # Wait for image data
                data = await websocket.receive_bytes()
                
                # Process image
                result = await self._process_realtime_image(data, session_id)
                
                # Send result back
                await websocket.send_text(json.dumps(result))
                
        except Exception as e:
            print(f"Realtime analysis error: {e}")
        finally:
            # Clean up session
            if session_id in self.active_sessions:
                del self.active_sessions[session_id]
    
    async def _process_realtime_image(self, image_data: bytes, session_id: str) -> Dict:
        """Process image in real-time"""
        try:
            # Convert bytes to image
            nparr = np.frombuffer(image_data, np.uint8)
            image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
            
            if image is None:
                return {"error": "Invalid image data"}
            
            # Convert BGR to RGB
            image = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
            
            # Resize for processing
            image = cv2.resize(image, (224, 224))
            
            # Run analysis
            classification = self.seed_classifier.classify(image.reshape(1, 224, 224, 3))
            pest_detection = self.pest_detector.detect_pests(image)
            damage_analysis = self.damage_analyzer.analyze_damage(image)
            
            # Update session stats
            session = self.active_sessions[session_id]
            session["processed_count"] += 1
            session["total_damage_score"] += damage_analysis['severity_score']
            session["total_pests"] += pest_detection['total_pests']
            
            # Calculate running averages
            avg_damage = session["total_damage_score"] / session["processed_count"]
            avg_pests = session["total_pests"] / session["processed_count"]
            
            # Generate real-time insights
            insights = self._generate_realtime_insights(
                classification, pest_detection, damage_analysis, session
            )
            
            return {
                "timestamp": datetime.now().isoformat(),
                "session_id": session_id,
                "processed_count": session["processed_count"],
                "classification": classification,
                "pest_detection": pest_detection,
                "damage_analysis": damage_analysis,
                "running_averages": {
                    "damage_score": avg_damage,
                    "pest_count": avg_pests
                },
                "insights": insights,
                "processing_time": time.time() - session["start_time"].timestamp()
            }
            
        except Exception as e:
            return {"error": f"Processing failed: {str(e)}"}
    
    def _generate_realtime_insights(self, classification: Dict, pest_detection: Dict, 
                                  damage_analysis: Dict, session: Dict) -> List[str]:
        """Generate real-time insights and alerts"""
        insights = []
        
        # Quality trends
        if session["processed_count"] > 5:
            avg_damage = session["total_damage_score"] / session["processed_count"]
            if avg_damage > 2.0:
                insights.append("⚠️ High damage trend detected - consider immediate action")
            elif avg_damage > 1.0:
                insights.append("⚠️ Moderate damage trend - monitor closely")
            else:
                insights.append("✅ Good quality trend maintained")
        
        # Pest alerts
        if pest_detection['total_pests'] > 10:
            insights.append("🚨 High pest activity detected - immediate treatment needed")
        elif pest_detection['total_pests'] > 5:
            insights.append("⚠️ Moderate pest activity - consider preventive measures")
        
        # Classification insights
        if classification['confidence'] < 0.7:
            insights.append("❓ Low confidence classification - manual review recommended")
        
        # Damage severity alerts
        if damage_analysis['severity_level'] == 'Severe':
            insights.append("🚨 Severe damage detected - reject batch")
        elif damage_analysis['severity_level'] == 'Moderate':
            insights.append("⚠️ Moderate damage - separate from premium grade")
        
        return insights
    
    async def get_session_stats(self, session_id: str) -> Dict:
        """Get statistics for a specific session"""
        if session_id not in self.active_sessions:
            return {"error": "Session not found"}
        
        session = self.active_sessions[session_id]
        return {
            "session_id": session_id,
            "start_time": session["start_time"].isoformat(),
            "processed_count": session["processed_count"],
            "average_damage_score": session["total_damage_score"] / max(session["processed_count"], 1),
            "total_pests": session["total_pests"],
            "duration": (datetime.now() - session["start_time"]).total_seconds()
        }
    
    def get_all_sessions(self) -> Dict:
        """Get statistics for all active sessions"""
        return {
            "active_sessions": len(self.active_sessions),
            "sessions": {
                session_id: {
                    "processed_count": session["processed_count"],
                    "start_time": session["start_time"].isoformat()
                }
                for session_id, session in self.active_sessions.items()
            }
        }
