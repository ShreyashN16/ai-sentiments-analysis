from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import joblib
import pandas as pd
import numpy as np
try:
    import shap
except ImportError as e:
    print(f"⚠️ SHAP import failed: {e}")
    shap = None
except Exception as e:
    print(f"⚠️ SHAP import failed with unexpected error: {e}")
    shap = None
import os
import uvicorn

app = FastAPI(
    title="Why Are You Still Single? AI API",
    description="3D AI Personality Experience Backend",
    version="1.0.0"
)

# CORS - Allow frontend to communicate
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify your frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load Artifacts
MODEL_PATH = "models/best_model.pkl"
SCALER_PATH = "models/scaler.pkl"
ENCODER_PATH = "models/label_encoder.pkl"
FEATURES_PATH = "models/feature_names.pkl"

model = None
scaler = None
label_encoder = None
feature_names = None
explainer = None

@app.on_event("startup")
def load_models():
    global model, scaler, label_encoder, feature_names, explainer
    try:
        model = joblib.load(MODEL_PATH)
        scaler = joblib.load(SCALER_PATH)
        label_encoder = joblib.load(ENCODER_PATH)
        feature_names = joblib.load(FEATURES_PATH)
        
        # Initialize SHAP explainer (using TreeExplainer as we likely picked RF/XGB)
        # We need a small background dataset for SHAP if using KernelExplainer, 
        # but TreeExplainer works directly with the model for tree-based models.
        if shap:
            try:
                 explainer = shap.TreeExplainer(model)
            except:
                 # Fallback or generic explainer if model isn't tree-based
                 print("⚠️ Could not initialize TreeExplainer. SHAP might be limited.")
        else:
            print("⚠️ SHAP is not available. Skipping explainer initialization.")
             
        print("✅ Models loaded successfully.")
    except Exception as e:
        print(f"❌ Error loading models: {e}")
        print("⚠️ Ensure you have run 'python backend/train.py' first!")

class UserInput(BaseModel):
    reply_speed: int
    career_focus: int
    trust_issues: int
    pickiness: int
    romantic_level: int
    social_energy: int
    texting_frequency: int
    jealousy_level: int
    self_growth_focus: int
    emotional_availability: int

class PredictionOutput(BaseModel):
    personality_type: str
    confidence: float
    description: str
    advice: str
    shap_values: dict  # Feature importance for this specific prediction

# Personality Content (Hardcoded creative logic)
PERSONALITY_CONTENT = {
    "Too Picky": {
        "desc": "You have a checklist longer than a CVS receipt. You want perfection, but perfection doesn't text back.",
        "advice": "Try saying 'yes' to a coffee date even if they have weird shoes."
    },
    "Emotionally Unavailable": {
        "desc": "You're a master of the Irish exit in relationships. Vulnerability is your kryptonite.",
        "advice": "Text them back within the same business day. Start there."
    },
    "Career Obsessed": {
        "desc": "Your LinkedIn profile is hotter than your dating profile. You're married to the grind.",
        "advice": "Schedule a date like a meeting. Put it on the calendar. Don't cancel."
    },
    "Overthinker": {
        "desc": "You've analyzed their last text 47 times. You think a period means they hate you.",
        "advice": "Put the phone down. Go for a walk. They probably just fell asleep."
    },
    "Hopeless Romantic": {
        "desc": "You're planning the wedding before the second date. You love love, but maybe too much.",
        "advice": "Slow down. Let them reveal who they are before you write the vows."
    },
    "Main Character Energy": {
        "desc": "It's your movie, everyone else is an extra. You need a co-star, not a fan.",
        "advice": "Ask them a question about themselves. And listen to the answer."
    },
    "Situationship Survivor": {
        "desc": "You're stuck in the grey area. You're loyal to people who haven't committed to you.",
        "advice": "Ask 'What are we?'. If the answer is vague, run."
    }
}

@app.post("/predict", response_model=PredictionOutput)
async def predict_personality(input_data: UserInput):
    if model is None:
        raise HTTPException(status_code=503, detail="Model not loaded")

    # 1. Prepare Data
    data = pd.DataFrame([input_data.dict()])
    
    # Ensure correct column order
    data = data[feature_names]
    
    # Scale
    data_scaled = scaler.transform(data)
    
    # 2. Predict
    prediction_idx = model.predict(data_scaled)[0]
    prediction_label = label_encoder.inverse_transform([prediction_idx])[0]
    
    # Confidence
    probabilities = model.predict_proba(data_scaled)[0]
    confidence = float(np.max(probabilities))
    
    # 3. Explainability (SHAP)
    # This is a simplified SHAP retrieval for the single instance
    shap_vals = {}
    if explainer:
        try:
            # TreeExplainer returns values for each class. 
            # We take the values corresponding to the predicted class.
            shap_values = explainer.shap_values(data_scaled)
            
            # Handling multi-class SHAP output is tricky as it returns a list of arrays
            if isinstance(shap_values, list):
                # Class specific SHAP
                class_shap = shap_values[prediction_idx]
                # Map to feature names
                shap_vals = dict(zip(feature_names, class_shap[0]))
            else:
                 # Binary case or other format
                 pass
        except Exception as e:
            print(f"SHAP Error: {e}")

    # Sort SHAP values by absolute impact to find top drivers
    # This is handled by frontend usually, but we send raw values map
    
    content = PERSONALITY_CONTENT.get(prediction_label, {
        "desc": "You are a mystery.", 
        "advice": "Keep being you."
    })

    return {
        "personality_type": prediction_label,
        "confidence": confidence,
        "description": content["desc"],
        "advice": content["advice"],
        "shap_values": shap_vals
    }

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
