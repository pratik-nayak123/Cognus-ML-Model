
import joblib

print("===================================")
print(" STUDENT INFORMATION OVERLOAD AI")
print("===================================")

MODEL_PATH = "overload_model.joblib"

# Load trained model
model = joblib.load(MODEL_PATH)

print("\nAI Model Loaded Successfully!")
print("Number of features:", model.n_features_in_)

# Take student input
print("\nEnter student feature values:")

features = []

for i in range(model.n_features_in_):
    value = float(input(f"Feature {i + 1}: "))
    features.append(value)

# Predict
prediction = model.predict([features])

print("\n========== RESULT ==========")

if prediction[0] == 1:
    print("High Information Overload Detected")
else:
    print("Low Information Overload Detected")

print("============================")
