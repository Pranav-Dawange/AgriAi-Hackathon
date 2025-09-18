import tensorflow as tf
from tensorflow import keras
from tensorflow.keras import layers
import numpy as np
import cv2
from typing import Dict, List, Tuple
import os
import json

class SeedClassifier:
    def __init__(self):
        self.model = None
        self.class_names = ['Intact', 'Broken', 'Skin-damaged', 'Spotted', 'Immature']
        self.input_size = (224, 224, 3)
        self.model_path = "models/seed_classifier.h5"
        
    def build_model(self):
        """Build the CNN model for seed classification"""
        model = keras.Sequential([
            # Data augmentation
            layers.RandomFlip("horizontal"),
            layers.RandomRotation(0.1),
            layers.RandomZoom(0.1),
            
            # Convolutional layers
            layers.Conv2D(32, (3, 3), activation='relu', input_shape=self.input_size),
            layers.BatchNormalization(),
            layers.MaxPooling2D((2, 2)),
            
            layers.Conv2D(64, (3, 3), activation='relu'),
            layers.BatchNormalization(),
            layers.MaxPooling2D((2, 2)),
            
            layers.Conv2D(128, (3, 3), activation='relu'),
            layers.BatchNormalization(),
            layers.MaxPooling2D((2, 2)),
            
            layers.Conv2D(256, (3, 3), activation='relu'),
            layers.BatchNormalization(),
            layers.MaxPooling2D((2, 2)),
            
            # Global average pooling instead of flatten
            layers.GlobalAveragePooling2D(),
            
            # Dense layers
            layers.Dense(512, activation='relu'),
            layers.Dropout(0.5),
            layers.Dense(256, activation='relu'),
            layers.Dropout(0.3),
            layers.Dense(len(self.class_names), activation='softmax')
        ])
        
        model.compile(
            optimizer=keras.optimizers.Adam(learning_rate=0.001),
            loss='categorical_crossentropy',
            metrics=['accuracy', 'top_3_accuracy']
        )
        
        return model
    
    def load_model(self):
        """Load pre-trained model or create new one"""
        if os.path.exists(self.model_path):
            try:
                self.model = keras.models.load_model(self.model_path)
                print(f"Loaded pre-trained model from {self.model_path}")
            except Exception as e:
                print(f"Error loading model: {e}. Creating new model.")
                self.model = self.build_model()
        else:
            print("No pre-trained model found. Creating new model.")
            self.model = self.build_model()
    
    def preprocess_image(self, image_path: str) -> np.ndarray:
        """Preprocess image for classification"""
        # Load image
        image = cv2.imread(image_path)
        if image is None:
            raise ValueError(f"Could not load image: {image_path}")
        
        # Convert BGR to RGB
        image = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
        
        # Resize to model input size
        image = cv2.resize(image, (self.input_size[0], self.input_size[1]))
        
        # Normalize pixel values
        image = image.astype(np.float32) / 255.0
        
        # Add batch dimension
        image = np.expand_dims(image, axis=0)
        
        return image
    
    def classify(self, processed_image: np.ndarray) -> Dict:
        """Classify the processed image"""
        if self.model is None:
            raise ValueError("Model not loaded")
        
        # Get predictions
        predictions = self.model.predict(processed_image, verbose=0)
        predicted_class_idx = np.argmax(predictions[0])
        confidence = float(predictions[0][predicted_class_idx])
        
        # Get top 3 predictions
        top_3_indices = np.argsort(predictions[0])[-3:][::-1]
        top_3_predictions = [
            {
                "class": self.class_names[idx],
                "confidence": float(predictions[0][idx])
            }
            for idx in top_3_indices
        ]
        
        return {
            "predicted_class": self.class_names[predicted_class_idx],
            "confidence": confidence,
            "top_3_predictions": top_3_predictions,
            "all_probabilities": {
                self.class_names[i]: float(predictions[0][i])
                for i in range(len(self.class_names))
            }
        }
    
    def train_model(self, dataset_path: str, epochs: int = 50, batch_size: int = 32):
        """Train the model on the dataset"""
        if self.model is None:
            self.model = self.build_model()
        
        # Create data generators
        train_datagen = keras.preprocessing.image.ImageDataGenerator(
            rescale=1./255,
            rotation_range=20,
            width_shift_range=0.2,
            height_shift_range=0.2,
            horizontal_flip=True,
            zoom_range=0.2,
            validation_split=0.2
        )
        
        train_generator = train_datagen.flow_from_directory(
            dataset_path,
            target_size=(self.input_size[0], self.input_size[1]),
            batch_size=batch_size,
            class_mode='categorical',
            subset='training'
        )
        
        validation_generator = train_datagen.flow_from_directory(
            dataset_path,
            target_size=(self.input_size[0], self.input_size[1]),
            batch_size=batch_size,
            class_mode='categorical',
            subset='validation'
        )
        
        # Callbacks
        callbacks = [
            keras.callbacks.EarlyStopping(patience=10, restore_best_weights=True),
            keras.callbacks.ReduceLROnPlateau(factor=0.5, patience=5),
            keras.callbacks.ModelCheckpoint(
                self.model_path,
                save_best_only=True,
                monitor='val_accuracy'
            )
        ]
        
        # Train model
        history = self.model.fit(
            train_generator,
            epochs=epochs,
            validation_data=validation_generator,
            callbacks=callbacks,
            verbose=1
        )
        
        return history
    
    def predict_batch(self, image_paths: List[str]) -> List[Dict]:
        """Classify multiple images"""
        results = []
        for image_path in image_paths:
            try:
                processed_image = self.preprocess_image(image_path)
                classification = self.classify(processed_image)
                results.append({
                    "image_path": image_path,
                    "classification": classification
                })
            except Exception as e:
                results.append({
                    "image_path": image_path,
                    "error": str(e)
                })
        
        return results
