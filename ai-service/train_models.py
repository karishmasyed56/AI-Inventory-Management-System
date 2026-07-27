import os
import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LinearRegression
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score

MODELS_DIR = os.path.join(os.path.dirname(__file__), 'models')
os.makedirs(MODELS_DIR, exist_ok=True)

def train_restock_classifier():
    print("[AI-TRAIN] Training Random Forest Stock Restock Classifier...")
    np.random.seed(42)
    n_samples = 1000

    current_stock = np.random.randint(0, 100, n_samples)
    minimum_stock = np.random.randint(5, 30, n_samples)
    avg_daily_sales = np.random.uniform(0.5, 15.0, n_samples)
    lead_time_days = np.random.randint(2, 14, n_samples)

    restock_required = (current_stock <= minimum_stock) | (current_stock < (avg_daily_sales * lead_time_days))
    target = restock_required.astype(int)

    X = pd.DataFrame({
        'current_stock': current_stock,
        'minimum_stock': minimum_stock,
        'avg_daily_sales': avg_daily_sales,
        'lead_time_days': lead_time_days
    })

    clf = RandomForestClassifier(n_estimators=100, random_state=42)
    clf.fit(X, target)

    preds = clf.predict(X)
    acc = accuracy_score(target, preds)
    prec = precision_score(target, preds)
    rec = recall_score(target, preds)
    f1 = f1_score(target, preds)

    print(f"[AI-TRAIN] Random Forest Model Trained. Accuracy: {acc*100:.1f}%, Precision: {prec*100:.1f}%, Recall: {rec*100:.1f}%, F1: {f1*100:.1f}%")

    model_path = os.path.join(MODELS_DIR, 'restock_model.joblib')
    joblib.dump(clf, model_path)
    print(f"[AI-TRAIN] Model saved to {model_path}")


def train_sales_forecaster():
    print("[AI-TRAIN] Training Linear Regression Sales Forecaster...")
    month_index = np.arange(1, 25).reshape(-1, 1)
    sales_units = 100 + (month_index.flatten() * 8.5) + np.random.normal(0, 5, 24)

    reg = LinearRegression()
    reg.fit(month_index, sales_units)

    model_path = os.path.join(MODELS_DIR, 'forecast_model.joblib')
    joblib.dump(reg, model_path)
    print(f"[AI-TRAIN] Sales Forecast model saved to {model_path}")

if __name__ == '__main__':
    train_restock_classifier()
    train_sales_forecaster()
    print("[AI-TRAIN] All AI Models Trained and Serialized Successfully!")
