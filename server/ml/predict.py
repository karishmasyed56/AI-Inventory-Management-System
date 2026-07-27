import os
import sys
import json
import joblib
import pandas as pd
import numpy as np

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODELS_DIR = os.path.join(BASE_DIR, 'models')
DATASET_DIR = os.path.join(BASE_DIR, 'dataset')

RESTOCK_MODEL_PATH = os.path.join(MODELS_DIR, 'restock_model.joblib')
ENCODERS_PATH = os.path.join(MODELS_DIR, 'encoders.joblib')

CATEGORICAL_COLS = ['Store ID', 'Product ID', 'Category', 'Region', 'Weather Condition', 'Holiday Promotion', 'Seasonality']
FEATURE_COLS = [
    'Store ID', 'Product ID', 'Category', 'Region', 
    'Inventory Level', 'Units Sold', 'Units Ordered', 'Demand Forecast', 
    'Price', 'Discount', 'Weather Condition', 'Holiday Promotion', 
    'Competitor Pricing', 'Seasonality'
]

def load_resources():
    if not os.path.exists(RESTOCK_MODEL_PATH) or not os.path.exists(ENCODERS_PATH):
        # Auto-train if missing
        from train_model import train_all_models
        train_all_models()
        
    model = joblib.load(RESTOCK_MODEL_PATH)
    encoders = joblib.load(ENCODERS_PATH)
    return model, encoders

def safe_transform_categorical(le, value):
    val_str = str(value)
    if val_str in le.classes_:
        return int(le.transform([val_str])[0])
    else:
        # Fallback for unseen categorical value
        return 0

def predict_single(data):
    model, encoders = load_resources()
    
    row = {
        'Store ID': safe_transform_categorical(encoders['Store ID'], data.get('Store ID', 'ST-101')),
        'Product ID': safe_transform_categorical(encoders['Product ID'], data.get('Product ID', 'PRD-1001')),
        'Category': safe_transform_categorical(encoders['Category'], data.get('Category', 'Electronics')),
        'Region': safe_transform_categorical(encoders['Region'], data.get('Region', 'North')),
        'Inventory Level': float(data.get('Inventory Level', data.get('current_stock', 20))),
        'Units Sold': float(data.get('Units Sold', 50)),
        'Units Ordered': float(data.get('Units Ordered', 10)),
        'Demand Forecast': float(data.get('Demand Forecast', 60)),
        'Price': float(data.get('Price', 99.99)),
        'Discount': float(data.get('Discount', 0.05)),
        'Weather Condition': safe_transform_categorical(encoders['Weather Condition'], data.get('Weather Condition', 'Sunny')),
        'Holiday Promotion': safe_transform_categorical(encoders['Holiday Promotion'], data.get('Holiday Promotion', 'No')),
        'Competitor Pricing': float(data.get('Competitor Pricing', 95.00)),
        'Seasonality': safe_transform_categorical(encoders['Seasonality'], data.get('Seasonality', 'Summer'))
    }
    
    df_feat = pd.DataFrame([row])[FEATURE_COLS]
    
    pred_class = int(model.predict(df_feat)[0])
    prob = model.predict_proba(df_feat)[0]
    confidence_score = round(float(np.max(prob)) * 100, 1)
    
    restock_required = (pred_class == 1)
    prediction_label = "Restock Required" if restock_required else "Stock Sufficient"
    
    current_inv = float(data.get('Inventory Level', data.get('current_stock', 20)))
    min_stock = float(data.get('Minimum Stock', data.get('minimum_stock', 30)))
    demand = float(data.get('Demand Forecast', 60))
    suggested_order = int(max(30, (demand + min_stock) - current_inv)) if restock_required else 0
    
    if restock_required:
        recommendations = [
            f"Order {suggested_order} units immediately.",
            "Contact primary supplier to avoid stockouts.",
            "Demand expected to surge in coming cycle.",
            "Review inventory metrics tomorrow morning."
        ]
    else:
        recommendations = [
            "No immediate action required.",
            "Current stock is healthy and covers projected demand.",
            "Monitor stock levels after one week."
        ]
        
    return {
        'prediction': prediction_label,
        'restock_required': restock_required,
        'confidence_score': f"{confidence_score}%",
        'confidence': confidence_score,
        'recommendation': recommendations[0],
        'recommendations': recommendations,
        'suggested_reorder_quantity': suggested_order
    }

if __name__ == '__main__':
    if len(sys.argv) > 1:
        try:
            input_json = json.loads(sys.argv[1])
            res = predict_single(input_json)
            print(json.dumps(res))
        except Exception as e:
            print(json.dumps({'error': str(e)}))
    else:
        # Sample test prediction
        sample = {
            'Store ID': 'ST-101',
            'Product ID': 'PRD-1001',
            'Category': 'Electronics',
            'Region': 'North',
            'Inventory Level': 12,
            'Units Sold': 85,
            'Units Ordered': 0,
            'Demand Forecast': 110,
            'Price': 999.99,
            'Discount': 0.10,
            'Weather Condition': 'Sunny',
            'Holiday Promotion': 'Yes',
            'Competitor Pricing': 950.00,
            'Seasonality': 'Summer'
        }
        res = predict_single(sample)
        print(json.dumps(res, indent=2))
