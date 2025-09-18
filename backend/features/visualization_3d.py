"""
3D visualization and interactive analysis features
"""

import numpy as np
import json
from typing import Dict, List, Any, Tuple
import matplotlib.pyplot as plt
from mpl_toolkits.mplot3d import Axes3D
import seaborn as sns
from sklearn.decomposition import PCA
from sklearn.manifold import TSNE
import plotly.graph_objects as go
import plotly.express as px
from plotly.subplots import make_subplots

class Visualization3D:
    def __init__(self):
        self.color_map = {
            'Intact': '#2E8B57',      # Sea Green
            'Broken': '#FF6347',      # Tomato
            'Skin-damaged': '#FFD700', # Gold
            'Spotted': '#8A2BE2',     # Blue Violet
            'Immature': '#FF69B4'      # Hot Pink
        }
        
        self.damage_colors = {
            'No Damage': '#00FF00',    # Green
            'Mild': '#FFFF00',         # Yellow
            'Moderate': '#FF8C00',     # Dark Orange
            'Severe': '#FF0000'        # Red
        }
    
    def create_3d_scatter(self, analysis_data: List[Dict]) -> Dict:
        """Create 3D scatter plot of seed analysis data"""
        # Extract features for 3D visualization
        features = []
        labels = []
        damage_scores = []
        pest_counts = []
        
        for data in analysis_data:
            if 'features' in data:
                feature_vector = self._extract_feature_vector(data['features'])
                features.append(feature_vector)
                labels.append(data.get('classification', {}).get('predicted_class', 'Unknown'))
                damage_scores.append(data.get('damage_analysis', {}).get('severity_score', 0))
                pest_counts.append(data.get('pest_detection', {}).get('total_pests', 0))
        
        if not features:
            return {"error": "No valid data for 3D visualization"}
        
        features = np.array(features)
        
        # Apply PCA for dimensionality reduction
        pca = PCA(n_components=3)
        features_3d = pca.fit_transform(features)
        
        # Create 3D scatter plot
        fig = go.Figure()
        
        # Add traces for each class
        for class_name in set(labels):
            if class_name == 'Unknown':
                continue
                
            mask = np.array(labels) == class_name
            class_features = features_3d[mask]
            class_damage = np.array(damage_scores)[mask]
            class_pests = np.array(pest_counts)[mask]
            
            # Size based on damage score, color based on pest count
            fig.add_trace(go.Scatter3d(
                x=class_features[:, 0],
                y=class_features[:, 1],
                z=class_features[:, 2],
                mode='markers',
                marker=dict(
                    size=class_damage * 10 + 5,  # Size based on damage
                    color=class_pests,           # Color based on pest count
                    colorscale='Viridis',
                    opacity=0.7,
                    line=dict(width=1, color='white')
                ),
                name=class_name,
                text=[f"Damage: {d:.2f}<br>Pests: {p}" for d, p in zip(class_damage, class_pests)],
                hovertemplate='<b>%{text}</b><br>X: %{x}<br>Y: %{y}<br>Z: %{z}<extra></extra>'
            ))
        
        fig.update_layout(
            title='3D Seed Analysis Visualization',
            scene=dict(
                xaxis_title='PC1',
                yaxis_title='PC2',
                zaxis_title='PC3',
                camera=dict(eye=dict(x=1.5, y=1.5, z=1.5))
            ),
            width=800,
            height=600
        )
        
        return {
            "plot_html": fig.to_html(include_plotlyjs='cdn'),
            "explained_variance": pca.explained_variance_ratio_.tolist(),
            "feature_importance": pca.components_.tolist()
        }
    
    def create_damage_heatmap(self, analysis_data: List[Dict]) -> Dict:
        """Create 3D heatmap of damage patterns"""
        # Organize data by class and damage type
        damage_matrix = {}
        
        for data in analysis_data:
            class_name = data.get('classification', {}).get('predicted_class', 'Unknown')
            damage_analysis = data.get('damage_analysis', {})
            
            if class_name not in damage_matrix:
                damage_matrix[class_name] = {
                    'crack': 0, 'discoloration': 0, 'mold': 0, 'structural': 0
                }
            
            damage_matrix[class_name]['crack'] += damage_analysis.get('crack_damage', {}).get('crack_percentage', 0)
            damage_matrix[class_name]['discoloration'] += damage_analysis.get('discoloration', {}).get('discoloration_percentage', 0)
            damage_matrix[class_name]['mold'] += damage_analysis.get('mold_damage', {}).get('mold_percentage', 0)
            damage_matrix[class_name]['structural'] += damage_analysis.get('structural_damage', {}).get('structural_issues', 0)
        
        # Create 3D heatmap
        classes = list(damage_matrix.keys())
        damage_types = ['crack', 'discoloration', 'mold', 'structural']
        
        fig = go.Figure(data=go.Heatmap(
            z=[[damage_matrix[cls][dt] for dt in damage_types] for cls in classes],
            x=damage_types,
            y=classes,
            colorscale='Reds',
            hoverongaps=False
        ))
        
        fig.update_layout(
            title='Damage Pattern Heatmap',
            xaxis_title='Damage Type',
            yaxis_title='Seed Class',
            width=800,
            height=400
        )
        
        return {
            "plot_html": fig.to_html(include_plotlyjs='cdn'),
            "damage_matrix": damage_matrix
        }
    
    def create_interactive_timeline(self, analysis_data: List[Dict]) -> Dict:
        """Create interactive timeline of analysis results"""
        # Sort data by timestamp
        sorted_data = sorted(analysis_data, key=lambda x: x.get('upload_time', ''))
        
        timestamps = []
        damage_scores = []
        pest_counts = []
        quality_scores = []
        
        for data in sorted_data:
            timestamps.append(data.get('upload_time', ''))
            damage_scores.append(data.get('damage_analysis', {}).get('severity_score', 0))
            pest_counts.append(data.get('pest_detection', {}).get('total_pests', 0))
            
            # Calculate quality score (inverse of damage)
            quality = max(0, 3 - data.get('damage_analysis', {}).get('severity_score', 0))
            quality_scores.append(quality)
        
        # Create subplots
        fig = make_subplots(
            rows=3, cols=1,
            subplot_titles=('Damage Score Over Time', 'Pest Count Over Time', 'Quality Score Over Time'),
            vertical_spacing=0.1
        )
        
        # Damage score timeline
        fig.add_trace(
            go.Scatter(x=timestamps, y=damage_scores, mode='lines+markers', name='Damage Score'),
            row=1, col=1
        )
        
        # Pest count timeline
        fig.add_trace(
            go.Scatter(x=timestamps, y=pest_counts, mode='lines+markers', name='Pest Count'),
            row=2, col=1
        )
        
        # Quality score timeline
        fig.add_trace(
            go.Scatter(x=timestamps, y=quality_scores, mode='lines+markers', name='Quality Score'),
            row=3, col=1
        )
        
        fig.update_layout(
            title='Analysis Timeline',
            height=800,
            showlegend=True
        )
        
        return {
            "plot_html": fig.to_html(include_plotlyjs='cdn'),
            "timeline_data": {
                "timestamps": timestamps,
                "damage_scores": damage_scores,
                "pest_counts": pest_counts,
                "quality_scores": quality_scores
            }
        }
    
    def create_pest_detection_visualization(self, analysis_data: List[Dict]) -> Dict:
        """Create visualization of pest detection patterns"""
        pest_data = []
        
        for data in analysis_data:
            pest_detection = data.get('pest_detection', {})
            classification = data.get('classification', {}).get('predicted_class', 'Unknown')
            
            pest_data.append({
                'class': classification,
                'eggs': pest_detection.get('egg_count', 0),
                'holes': pest_detection.get('hole_count', 0),
                'larvae': pest_detection.get('larva_count', 0),
                'damage_spots': pest_detection.get('damage_spots', 0),
                'total_pests': pest_detection.get('total_pests', 0)
            })
        
        # Create grouped bar chart
        classes = list(set([d['class'] for d in pest_data]))
        pest_types = ['eggs', 'holes', 'larvae', 'damage_spots']
        
        fig = go.Figure()
        
        for pest_type in pest_types:
            values = []
            for cls in classes:
                class_data = [d for d in pest_data if d['class'] == cls]
                avg_value = sum(d[pest_type] for d in class_data) / len(class_data) if class_data else 0
                values.append(avg_value)
            
            fig.add_trace(go.Bar(
                name=pest_type.replace('_', ' ').title(),
                x=classes,
                y=values
            ))
        
        fig.update_layout(
            title='Pest Detection by Seed Class',
            xaxis_title='Seed Class',
            yaxis_title='Average Count',
            barmode='group',
            width=800,
            height=500
        )
        
        return {
            "plot_html": fig.to_html(include_plotlyjs='cdn'),
            "pest_summary": self._calculate_pest_summary(pest_data)
        }
    
    def _extract_feature_vector(self, features: Dict) -> List[float]:
        """Extract feature vector from analysis features"""
        feature_vector = []
        
        # Color features
        color_features = features.get('color', {})
        for key in ['R_mean', 'G_mean', 'B_mean', 'H_mean', 'S_mean', 'V_mean']:
            feature_vector.append(color_features.get(key, 0))
        
        # Texture features
        texture_features = features.get('texture', {})
        for key in ['gradient_mean', 'gradient_std', 'entropy']:
            feature_vector.append(texture_features.get(key, 0))
        
        # Shape features
        shape_features = features.get('shape', {})
        for key in ['circularity', 'total_area', 'total_perimeter']:
            feature_vector.append(shape_features.get(key, 0))
        
        return feature_vector
    
    def _calculate_pest_summary(self, pest_data: List[Dict]) -> Dict:
        """Calculate summary statistics for pest data"""
        total_eggs = sum(d['eggs'] for d in pest_data)
        total_holes = sum(d['holes'] for d in pest_data)
        total_larvae = sum(d['larvae'] for d in pest_data)
        total_damage_spots = sum(d['damage_spots'] for d in pest_data)
        
        return {
            "total_eggs": total_eggs,
            "total_holes": total_holes,
            "total_larvae": total_larvae,
            "total_damage_spots": total_damage_spots,
            "average_pests_per_image": sum(d['total_pests'] for d in pest_data) / len(pest_data),
            "most_affected_class": max(set(d['class'] for d in pest_data), 
                                     key=lambda x: sum(d['total_pests'] for d in pest_data if d['class'] == x))
        }
