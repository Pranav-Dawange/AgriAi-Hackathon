"""
Predictive analytics: batch-level forecasts, trend detection, and QC thresholds
"""

from typing import Dict, List
from datetime import datetime, timedelta
import numpy as np


class PredictiveAnalytics:
    def __init__(self):
        # Default thresholds; could be made configurable
        self.damage_alert_threshold = 2.0  # >= Severe
        self.pest_alert_threshold = 10

    def forecast_quality(self, timeline: List[Dict]) -> Dict:
        """Simple forecast for next N batches using linear extrapolation.
        timeline: list of items with keys: upload_time (iso), damage_score, pest_count
        """
        if not timeline:
            return {"message": "No data"}

        # Use last 20 points
        data = timeline[-20:]
        t = np.arange(len(data))
        damage = np.array([item.get("damage_score", 0.0) for item in data])
        pests = np.array([item.get("pest_count", 0.0) for item in data])

        # Fit simple linear trends
        damage_coef = np.polyfit(t, damage, 1)
        pest_coef = np.polyfit(t, pests, 1)

        # Forecast next 5 batches
        future_t = np.arange(len(data), len(data) + 5)
        damage_forecast = np.polyval(damage_coef, future_t).tolist()
        pest_forecast = np.polyval(pest_coef, future_t).tolist()

        return {
            "damage_forecast": damage_forecast,
            "pest_forecast": pest_forecast,
            "trend": {
                "damage_trend": "increasing" if damage_coef[0] > 0 else "decreasing",
                "pest_trend": "increasing" if pest_coef[0] > 0 else "decreasing",
                "damage_slope": float(damage_coef[0]),
                "pest_slope": float(pest_coef[0])
            }
        }

    def qc_recommendations(self, batch_summary: Dict) -> List[str]:
        """Provide quality control recommendations based on batch summary."""
        recs: List[str] = []
        damage_percentage = batch_summary.get("damage_percentage", 0)
        health_percentage = batch_summary.get("health_percentage", 0)
        avg_damage = batch_summary.get("average_damage_score", 0)
        total_pests = batch_summary.get("total_pests", 0)

        if avg_damage >= self.damage_alert_threshold:
            recs.append("High damage severity detected; isolate batch and investigate root causes.")
        if total_pests >= self.pest_alert_threshold:
            recs.append("Pest threshold exceeded; initiate immediate fumigation/quarantine protocols.")
        if health_percentage < 70:
            recs.append("Healthy seed ratio < 70%; downgrade batch grade or reprocess.")
        if damage_percentage > 20:
            recs.append(">20% damage; sample additional lots to assess systemic issues.")
        if not recs:
            recs.append("Batch within acceptable limits; proceed with standard processing.")
        return recs


