#!/usr/bin/env python3
"""
Startup script for the Seed Analysis API backend
"""

import os
import sys
import subprocess
import time
import requests
from pathlib import Path

def check_dependencies():
    """Check if all required dependencies are installed"""
    try:
        import fastapi
        import uvicorn
        import tensorflow
        import cv2
        import numpy
        import sklearn
        import ultralytics
        print("✓ All dependencies are installed")
        return True
    except ImportError as e:
        print(f"✗ Missing dependency: {e}")
        print("Please install dependencies with: pip install -r requirements.txt")
        return False

def create_directories():
    """Create necessary directories"""
    directories = [
        "models",
        "data/processed",
        "data/temp",
        "logs"
    ]
    
    for directory in directories:
        os.makedirs(directory, exist_ok=True)
        print(f"✓ Created directory: {directory}")

def check_dataset():
    """Check if dataset is available"""
    dataset_path = "../Dataset"
    if os.path.exists(dataset_path):
        print(f"✓ Dataset found at {dataset_path}")
        return True
    else:
        print(f"⚠ Dataset not found at {dataset_path}")
        print("The API will work with mock data until the dataset is available")
        return False

def start_api_server():
    """Start the FastAPI server"""
    print("Starting Seed Analysis API server...")
    print("API will be available at: http://localhost:8000")
    print("API documentation at: http://localhost:8000/docs")
    print("Press Ctrl+C to stop the server")
    print("-" * 50)
    
    try:
        import uvicorn
        uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
    except KeyboardInterrupt:
        print("\nServer stopped by user")
    except Exception as e:
        print(f"Error starting server: {e}")

def main():
    print("Seed Analysis API Backend")
    print("=" * 30)
    
    # Check dependencies
    if not check_dependencies():
        sys.exit(1)
    
    # Create directories
    create_directories()
    
    # Check dataset
    check_dataset()
    
    # Start server
    start_api_server()

if __name__ == "__main__":
    main()
