import pandas as pd
import numpy as np
import joblib
import os
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.preprocessing import StandardScaler
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from xgboost import XGBClassifier
from sklearn.metrics import accuracy_score, classification_report

# Ensure directories exist
os.makedirs("models", exist_ok=True)
os.makedirs("data", exist_ok=True)

# 1. Load Data
data_path = os.path.join("data", "singles_dataset.csv")
if not os.path.exists(data_path):
    print("❌ Data file not found! Please run generate_data.py first.")
    exit()

df = pd.read_csv(data_path)

X = df.drop("personality_type", axis=1)
y = df["personality_type"]

# 2. Preprocessing
scaler = StandardScaler()
X_scaled = scaler.fit_transform(X)

# Encode labels for XGBoost if necessary (it handles strings effectively in newer versions but LabelEncoder is safer)
from sklearn.preprocessing import LabelEncoder
le = LabelEncoder()
y_encoded = le.fit_transform(y)

# 3. Train/Test Split
X_train, X_test, y_train, y_test = train_test_split(X_scaled, y_encoded, test_size=0.2, random_state=42)

# 4. Model Definition & Comparison
models = {
    "Logistic Regression": LogisticRegression(max_iter=1000),
    "Random Forest": RandomForestClassifier(n_estimators=100, random_state=42),
    "XGBoost": XGBClassifier(use_label_encoder=False, eval_metric='mlogloss', random_state=42)
}

best_model = None
best_score = 0
best_name = ""

print("🔹 Comparing Models with 5-Fold Cross Validation:\n")

for name, model in models.items():
    cv_scores = cross_val_score(model, X_train, y_train, cv=5, scoring='accuracy')
    mean_score = cv_scores.mean()
    print(f"   {name}: {mean_score:.4f}")
    
    if mean_score > best_score:
        best_score = mean_score
        best_model = model
        best_name = name

# 5. Final Training of Best Model
print(f"\n🏆 Best Model: {best_name} (CV: {best_score:.4f})")
best_model.fit(X_train, y_train)

# 6. Evaluation
y_pred = best_model.predict(X_test)
print("\n📊 Test Set Performance:")
print(classification_report(le.inverse_transform(y_test), le.inverse_transform(y_pred)))

# 7. Save Artifacts
print("💾 Saving artifacts...")
joblib.dump(best_model, "models/best_model.pkl")
joblib.dump(scaler, "models/scaler.pkl")
joblib.dump(le, "models/label_encoder.pkl")
joblib.dump(X.columns.tolist(), "models/feature_names.pkl")

print("✅ Training complete!")
