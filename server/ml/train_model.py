import os
import sys
import json
import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LinearRegression
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATASET_DIR = os.path.join(BASE_DIR, 'dataset')
MODELS_DIR = os.path.join(BASE_DIR, 'models')

os.makedirs(DATASET_DIR, exist_ok=True)
os.makedirs(MODELS_DIR, exist_ok=True)

CSV_PATH = os.path.join(DATASET_DIR, 'inventory_dataset.csv')
OVERLAY_PATH = os.path.join(DATASET_DIR, 'inventory_overlay.json')

CATEGORICAL_COLS = ['Store ID', 'Product ID', 'Category', 'Region', 'Weather Condition', 'Holiday Promotion', 'Seasonality']
FEATURE_COLS = [
    'Store ID', 'Product ID', 'Category', 'Region', 
    'Inventory Level', 'Units Sold', 'Units Ordered', 'Demand Forecast', 
    'Price', 'Discount', 'Weather Condition', 'Holiday Promotion', 
    'Competitor Pricing', 'Seasonality'
]

def generate_synthetic_dataset(num_records=300):
    np.random.seed(42)
    
    categories = ['Electronics', 'Office Supplies', 'Groceries', 'Apparel', 'Furniture', 'Healthcare', 'Hardware']
    regions = ['North', 'South', 'East', 'West', 'Central']
    weather_conds = ['Sunny', 'Rainy', 'Cloudy', 'Snowy', 'Stormy']
    promotions = ['Yes', 'No']
    seasonalities = ['Spring', 'Summer', 'Autumn', 'Winter']
    
    products_pool = [
        ("MacBook Pro 16", "Electronics", 1999.99, 1499.99, "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400"),
        ("Dell XPS 15", "Electronics", 1499.99, 1199.99, "https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=400"),
        ("Logitech MX Master 3S", "Electronics", 99.99, 65.00, "https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=400"),
        ("Mechanical Keyboard RGB", "Electronics", 129.99, 75.00, "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400"),
        ("Ergonomic Mesh Chair", "Furniture", 249.99, 150.00, "https://images.unsplash.com/photo-1580481072645-022f9a6d1270?w=400"),
        ("Standing Desk Dual Motor", "Furniture", 399.99, 250.00, "https://images.unsplash.com/photo-1595515106969-1ce29566ff1c?w=400"),
        ("Gel Ink Pen Pack 10x", "Office Supplies", 14.99, 5.00, "https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?w=400"),
        ("A4 Printing Paper Rim 500", "Office Supplies", 19.99, 9.00, "https://images.unsplash.com/photo-1586075010923-2dd4570fb338?w=400"),
        ("Executive Leather Journal", "Office Supplies", 24.99, 10.00, "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400"),
        ("Organic Arabica Coffee Beans 1kg", "Groceries", 29.99, 14.00, "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=400"),
        ("Premium Green Tea Box 100s", "Groceries", 18.50, 8.00, "https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=400"),
        ("Dark Chocolate Almond Bar 200g", "Groceries", 6.99, 2.50, "https://images.unsplash.com/photo-1549007994-cb92caebd54b?w=400"),
        ("Cotton Slim Fit Hoodie", "Apparel", 49.99, 20.00, "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=400"),
        ("Performance Running Shoes", "Apparel", 89.99, 45.00, "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400"),
        ("Digital Pulse Oximeter", "Healthcare", 34.99, 12.00, "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400"),
        ("Infrared Forehead Thermometer", "Healthcare", 45.00, 18.00, "https://images.unsplash.com/photo-1584017911766-d451b3d0e843?w=400"),
        ("Cordless Power Drill Kit 20V", "Hardware", 119.99, 65.00, "https://images.unsplash.com/photo-1504148455328-c376907d081c?w=400"),
        ("Heavy Duty Tool Box Set", "Hardware", 79.99, 40.00, "https://images.unsplash.com/photo-1581147036324-c17ac41dfa6c?w=400")
    ]
    
    rows = []
    for i in range(1, num_records + 1):
        prod_info = products_pool[i % len(products_pool)]
        p_name, p_cat, p_price, p_cost, p_img = prod_info
        
        store_id = f"ST-{100 + (i % 8)}"
        prod_id = f"PRD-{1000 + i}"
        sku = f"SKU-{p_cat[:3].upper()}-{1000 + i}"
        barcode = f"890123{100000 + i}"
        region = np.random.choice(regions)
        
        inv_level = np.random.randint(2, 220)
        units_sold = np.random.randint(15, 300)
        units_ordered = np.random.randint(0, 120)
        demand_forecast = int(units_sold * np.random.uniform(0.85, 1.4))
        
        price = p_price
        discount = round(float(np.random.choice([0.0, 0.05, 0.10, 0.15, 0.20])), 2)
        weather = np.random.choice(weather_conds)
        promo = np.random.choice(promotions)
        comp_pricing = round(price * np.random.uniform(0.9, 1.1), 2)
        seasonality = np.random.choice(seasonalities)
        min_stock = np.random.randint(15, 45)
        
        # Restock Required rule for ground truth label:
        restock_needed = (inv_level <= min_stock) or (demand_forecast > (inv_level + units_ordered))
        restock_status = "Restock Required" if restock_needed else "Stock Sufficient"
        
        rows.append({
            'Store ID': store_id,
            'Product ID': prod_id,
            'Product Name': p_name,
            'SKU': sku,
            'Barcode': barcode,
            'Category': p_cat,
            'Region': region,
            'Inventory Level': inv_level,
            'Minimum Stock': min_stock,
            'Purchase Price': p_cost,
            'Price': price,
            'Units Sold': units_sold,
            'Units Ordered': units_ordered,
            'Demand Forecast': demand_forecast,
            'Discount': discount,
            'Weather Condition': weather,
            'Holiday Promotion': promo,
            'Competitor Pricing': comp_pricing,
            'Seasonality': seasonality,
            'Image URL': p_img,
            'Restock Required': restock_status
        })
        
    df = pd.DataFrame(rows)
    df.to_csv(CSV_PATH, index=False)
    print(f"[AI-TRAIN] Generated dataset with {len(df)} records at {CSV_PATH}")
    return df

def train_all_models():
    if not os.path.exists(CSV_PATH):
        df = generate_synthetic_dataset(300)
    else:
        df = pd.read_csv(CSV_PATH)
        print(f"[AI-TRAIN] Loaded existing dataset with {len(df)} records.")
        
    # Prepare Encoders
    encoders = {}
    X = df[FEATURE_COLS].copy()
    
    for col in CATEGORICAL_COLS:
        le = LabelEncoder()
        X[col] = X[col].astype(str)
        le.fit(X[col])
        encoders[col] = le
        X[col] = le.transform(X[col])
        
    y = (df['Restock Required'] == 'Restock Required').astype(int)
    
    # Train Random Forest Classifier
    clf = RandomForestClassifier(n_estimators=120, max_depth=12, random_state=42)
    clf.fit(X, y)
    
    y_pred = clf.predict(X)
    acc = accuracy_score(y, y_pred)
    prec = precision_score(y, y_pred, zero_division=0)
    rec = recall_score(y, y_pred, zero_division=0)
    f1 = f1_score(y, y_pred, zero_division=0)
    
    joblib.dump(clf, os.path.join(MODELS_DIR, 'restock_model.joblib'))
    joblib.dump(encoders, os.path.join(MODELS_DIR, 'encoders.joblib'))
    
    # Train Sales Forecaster (Linear Regression)
    months = np.arange(1, 13).reshape(-1, 1)
    base_sales = df['Units Sold'].mean()
    monthly_sales = base_sales * (1 + 0.05 * months.flatten() + np.random.normal(0, 0.03, 12))
    
    reg = LinearRegression()
    reg.fit(months, monthly_sales)
    joblib.dump(reg, os.path.join(MODELS_DIR, 'forecast_model.joblib'))
    
    res = {
        'status': 'SUCCESS',
        'accuracy': round(float(acc) * 100, 2),
        'precision': round(float(prec) * 100, 2),
        'recall': round(float(rec) * 100, 2),
        'f1_score': round(float(f1) * 100, 2),
        'records_trained': len(df)
    }
    
    print("[AI-TRAIN] Models and Encoders Trained Successfully!")
    print(json.dumps(res, indent=2))
    return res

if __name__ == '__main__':
    train_all_models()
