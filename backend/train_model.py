"""
=============================================================
  STUDENT PERFORMANCE PREDICTOR — ML MODEL TRAINING SCRIPT
=============================================================
  This script loads the student performance dataset, selects
  the relevant features, trains two models (Linear Regression
  and Random Forest), evaluates them, and saves the best one.
=============================================================
"""

import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LinearRegression
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_squared_error, r2_score
import pickle
import os
import json

# ───────────────────────────────────────────────────────────
# 1. LOAD THE DATASET
# ───────────────────────────────────────────────────────────
# The dataset uses comma as delimiter
# We try student-mat.csv first, then fall back to student-por.csv

dataset_path = os.path.join(os.path.dirname(__file__), '..', 'student-por.csv')
if os.path.exists(os.path.join(os.path.dirname(__file__), '..', 'student-mat.csv')):
    dataset_path = os.path.join(os.path.dirname(__file__), '..', 'student-mat.csv')

print(f"📂 Loading dataset from: {dataset_path}")
df = pd.read_csv(dataset_path)
print(f"✅ Dataset loaded: {df.shape[0]} rows, {df.shape[1]} columns\n")

# ───────────────────────────────────────────────────────────
# 2. SELECT FEATURES AND TARGET
# ───────────────────────────────────────────────────────────
# Extended features for better predictions:
#   - studytime: weekly study time (1-4)
#   - failures: past class failures (0-4)
#   - absences: school absences (0-93)
#   - G1: first period grade (0-20)
#   - G2: second period grade (0-20)
#   - age: student age (15-22)
#   - Medu: mother's education (0=none, 1=primary, 2=5th-9th, 3=secondary, 4=higher)
#   - Fedu: father's education (0-4, same scale)
#   - traveltime: home to school travel time (1=<15min, 2=15-30min, 3=30min-1h, 4=>1h)
#   - freetime: free time after school (1=very low to 5=very high)
#   - goout: going out with friends (1=very low to 5=very high)
#   - health: current health status (1=very bad to 5=very good)
#   - higher: wants to take higher education (binary: 0=no, 1=yes)
# Target: G3 (final grade)

features = ['studytime', 'failures', 'absences', 'G1', 'G2',
            'age', 'Medu', 'Fedu', 'traveltime', 'freetime',
            'goout', 'health', 'higher']
target = 'G3'

# Encode binary 'higher' column (yes/no → 1/0)
if 'higher' in df.columns:
    df['higher'] = df['higher'].map({'yes': 1, 'no': 0})
    # Handle any unmapped values
    df['higher'] = pd.to_numeric(df['higher'], errors='coerce')

# Convert all feature columns and target to numeric
for col in features + [target]:
    df[col] = pd.to_numeric(df[col], errors='coerce')

X = df[features]
y = df[target]

print("📊 Feature columns:", features)
print(f"🎯 Target column: {target}")
print(f"   Feature shape: {X.shape}")
print(f"   Target shape:  {y.shape}\n")

# ───────────────────────────────────────────────────────────
# 3. HANDLE MISSING VALUES
# ───────────────────────────────────────────────────────────
# Fill any missing values with the column median
print("🔧 Handling missing values...")
missing_before = X.isnull().sum().sum() + y.isnull().sum()
X = X.fillna(X.median())
y = y.fillna(y.median())
print(f"   Missing values found and filled: {missing_before}\n")

# ───────────────────────────────────────────────────────────
# 4. SPLIT INTO TRAIN AND TEST SETS
# ───────────────────────────────────────────────────────────
# 80% training, 20% testing
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

print(f"📐 Train/Test Split:")
print(f"   Training samples: {X_train.shape[0]}")
print(f"   Testing samples:  {X_test.shape[0]}\n")

# ───────────────────────────────────────────────────────────
# 5. TRAIN MODELS
# ───────────────────────────────────────────────────────────
print("=" * 50)
print("🤖 TRAINING MODELS")
print("=" * 50)

# --- Model 1: Linear Regression ---
print("\n📈 Model 1: Linear Regression")
lr_model = LinearRegression()
lr_model.fit(X_train, y_train)
lr_predictions = lr_model.predict(X_test)

lr_mse = mean_squared_error(y_test, lr_predictions)
lr_r2 = r2_score(y_test, lr_predictions)

print(f"   Mean Squared Error: {lr_mse:.4f}")
print(f"   R² Score:           {lr_r2:.4f}")

# --- Model 2: Random Forest Regressor ---
print("\n🌲 Model 2: Random Forest Regressor")
rf_model = RandomForestRegressor(
    n_estimators=100,     # Number of trees
    max_depth=10,         # Maximum depth of each tree
    random_state=42,      # For reproducibility
    n_jobs=-1             # Use all CPU cores
)
rf_model.fit(X_train, y_train)
rf_predictions = rf_model.predict(X_test)

rf_mse = mean_squared_error(y_test, rf_predictions)
rf_r2 = r2_score(y_test, rf_predictions)

print(f"   Mean Squared Error: {rf_mse:.4f}")
print(f"   R² Score:           {rf_r2:.4f}")

# ───────────────────────────────────────────────────────────
# 6. SELECT THE BEST MODEL
# ───────────────────────────────────────────────────────────
print("\n" + "=" * 50)
print("🏆 MODEL COMPARISON")
print("=" * 50)
print(f"\n{'Model':<25} {'MSE':<12} {'R² Score':<12}")
print("-" * 50)
print(f"{'Linear Regression':<25} {lr_mse:<12.4f} {lr_r2:<12.4f}")
print(f"{'Random Forest':<25} {rf_mse:<12.4f} {rf_r2:<12.4f}")

# Choose the model with the higher R² score
if rf_r2 >= lr_r2:
    best_model = rf_model
    best_name = "Random Forest Regressor"
    best_mse = rf_mse
    best_r2 = rf_r2
    # Get feature importance from Random Forest
    feature_importance = dict(zip(features, rf_model.feature_importances_.tolist()))
else:
    best_model = lr_model
    best_name = "Linear Regression"
    best_mse = lr_mse
    best_r2 = lr_r2
    # Get coefficients as feature importance for Linear Regression
    importance = np.abs(lr_model.coef_)
    importance = importance / importance.sum()  # Normalize
    feature_importance = dict(zip(features, importance.tolist()))

print(f"\n✅ Best Model: {best_name}")
print(f"   MSE:  {best_mse:.4f}")
print(f"   R²:   {best_r2:.4f}")

# ───────────────────────────────────────────────────────────
# 7. SAVE THE BEST MODEL
# ───────────────────────────────────────────────────────────
model_path = os.path.join(os.path.dirname(__file__), 'ml_model.pkl')

# Save the model using pickle
with open(model_path, 'wb') as f:
    pickle.dump(best_model, f)

print(f"\n💾 Model saved to: {model_path}")

# Also save model metadata (feature importance, metrics, etc.)
metadata = {
    "model_name": best_name,
    "features": features,
    "target": target,
    "mse": best_mse,
    "r2_score": best_r2,
    "feature_importance": feature_importance,
    "comparison": {
        "linear_regression": {"mse": lr_mse, "r2": lr_r2},
        "random_forest": {"mse": rf_mse, "r2": rf_r2}
    }
}

metadata_path = os.path.join(os.path.dirname(__file__), 'model_metadata.json')
with open(metadata_path, 'w') as f:
    json.dump(metadata, f, indent=2)

print(f"📄 Metadata saved to: {metadata_path}")

# ───────────────────────────────────────────────────────────
# 8. FEATURE IMPORTANCE
# ───────────────────────────────────────────────────────────
print("\n" + "=" * 50)
print("📊 FEATURE IMPORTANCE")
print("=" * 50)
sorted_importance = sorted(feature_importance.items(), key=lambda x: x[1], reverse=True)
for feat, imp in sorted_importance:
    bar = "█" * int(imp * 40)
    print(f"   {feat:<12} {imp:.4f} {bar}")

print("\n✅ Training complete! Model is ready for predictions.\n")
