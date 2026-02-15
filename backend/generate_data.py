import pandas as pd
import numpy as np
import os

# Ensure data directory exists
os.makedirs("data", exist_ok=True)

# Set random seed for reproducibility
np.random.seed(42)

# Define Personality Types
PERSONALITIES = [
    "Too Picky",
    "Emotionally Unavailable",
    "Career Obsessed",
    "Overthinker",
    "Hopeless Romantic",
    "Main Character Energy",
    "Situationship Survivor"
]

# Number of samples
N_SAMPLES = 2000

# Features (1-10 scale)
features = [
    "reply_speed",
    "career_focus",
    "trust_issues",
    "pickiness",
    "romantic_level",
    "social_energy",
    "texting_frequency",
    "jealousy_level",
    "self_growth_focus",
    "emotional_availability"
]

def generate_personality(row):
    # Logic to assign ground truth based on feature profiles
    # This creates the "signal" for the ML model to learn
    
    scores = {p: 0 for p in PERSONALITIES}
    
    # 1. Too Picky
    if row["pickiness"] > 7 and row["self_growth_focus"] > 6:
        scores["Too Picky"] += 5
    
    # 2. Emotionally Unavailable
    if row["emotional_availability"] < 4 and row["trust_issues"] > 6:
        scores["Emotionally Unavailable"] += 5
    if row["texting_frequency"] < 4:
         scores["Emotionally Unavailable"] += 2

    # 3. Career Obsessed
    if row["career_focus"] > 8 and row["reply_speed"] < 5:
        scores["Career Obsessed"] += 6
    
    # 4. Overthinker
    if row["jealousy_level"] > 6 and row["texting_frequency"] > 7:
        scores["Overthinker"] += 4
    if row["trust_issues"] > 5:
        scores["Overthinker"] += 2

    # 5. Hopeless Romantic
    if row["romantic_level"] > 8 and row["social_energy"] > 5:
        scores["Hopeless Romantic"] += 6
    
    # 6. Main Character Energy
    if row["social_energy"] > 8 and row["self_growth_focus"] > 5:
        scores["Main Character Energy"] += 5
    if row["pickiness"] > 6:
        scores["Main Character Energy"] += 2

    # 7. Situationship Survivor
    if row["trust_issues"] > 4 and row["emotional_availability"] > 4 and row["romantic_level"] < 6:
        scores["Situationship Survivor"] += 4
        
    # Add random noise to scores to make it less deterministic
    for p in scores:
        scores[p] += np.random.normal(0, 1.5)
        
    return max(scores, key=scores.get)

# fast generation with numpy
df = pd.DataFrame(np.random.randint(1, 11, size=(N_SAMPLES, len(features))), columns=features)

# Apply logic
df["personality_type"] = df.apply(generate_personality, axis=1)

# Save
output_path = os.path.join("data", "singles_dataset.csv")
df.to_csv(output_path, index=False)

print(f"✅ Generated {N_SAMPLES} samples at {output_path}")
print(df["personality_type"].value_counts())
