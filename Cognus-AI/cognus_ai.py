
from pathlib import Path
import sys

import joblib
import pandas as pd

from adaptive_support import generate_adaptive_support
from context_recommendations import generate_context_recommendations
from priority_engine import generate_priority_plan
from recommendation import generate_recommendation
from recommendation_manager import manage_recommendations
from next_step import next_step
from content_breakdown import split_content


# =====================================
# CONNECT TO ML MODEL
# =====================================

BASE_DIR = Path(__file__).resolve().parent
ML_DIR = BASE_DIR.parent / "Cognus-ML-Model"

sys.path.insert(0, str(ML_DIR))

from feature_ranges import FEATURES, FEATURE_RANGES

MODEL_PATH = ML_DIR / "overload_model.joblib"

model = joblib.load(MODEL_PATH)


# =====================================
# INPUT VALIDATION
# =====================================

def get_valid_input(prompt, minimum, maximum):

    while True:

        try:
            value = float(input(prompt))

            if minimum <= value <= maximum:
                return value

            print(f"Enter a value between {minimum} and {maximum}.")

        except ValueError:
            print("Please enter a valid number.")


# =====================================
# COLLECT STUDENT DATA
# =====================================

print("\n========== COGNUS AI ==========")
print("Student Learning Assessment")
print("==============================")

student_data = {}

for feature in FEATURES:

    minimum, maximum = FEATURE_RANGES[feature]

    student_data[feature] = get_valid_input(
        f"Enter {feature} ({minimum}-{maximum}): ",
        minimum,
        maximum
    )

# =====================================
# SMART CONTENT BREAKDOWN
# =====================================

print("\nSMART CONTENT BREAKDOWN")
print("------------------------------")

print("\nPaste your study material below.")
print("Type END on a new line when finished.")
print("Press Enter immediately to skip.")

lines = []

while True:

    line = input()

    if line.strip() == "END":
        break

    lines.append(line)

study_material = "\n".join(lines)


if study_material.strip():

    content_sections = split_content(study_material)

    for i, section in enumerate(content_sections, start=1):

        print(f"\nSection {i}: {section['heading']}")
        print("Content:", section["content"])
        print("Skill Tags:", section["skill_tags"])

else:
    print("Content breakdown skipped.")


# =====================================
# PREPARE MODEL INPUT
# =====================================

input_data = pd.DataFrame(
    [student_data],
    columns=FEATURES
)


# =====================================
# ML RISK PREDICTION
# =====================================

probabilities = model.predict_proba(input_data)[0]

overload_index = list(model.classes_).index(1)

overload_probability = float(
    probabilities[overload_index]
)


if overload_probability < 0.4:
    prediction = "Low"

elif overload_probability <= 0.7:
    prediction = "Medium"

else:
    prediction = "High"


# =====================================
# DISPLAY PREDICTION
# =====================================

print("\nCOGNUS AI RESULT")
print("------------------------------")

print("Overload Risk:", prediction)

print(
    "Overload Probability:",
    round(overload_probability * 100, 2),
    "%"
)

# =====================================
# CONTEXT-AWARE LEARNING ASSISTANCE
# =====================================

learning_steps = next_step(prediction)


# =====================================
# GENERATE RECOMMENDATIONS
# =====================================

recommendations = generate_recommendation(
    prediction,
    student_data
)

adaptive_support = generate_adaptive_support(
    prediction,
    student_data
)

context_recommendations = generate_context_recommendations(
    student_data
)

priority_plan = generate_priority_plan(
    prediction,
    student_data
)


# =====================================
# MANAGE FINAL RECOMMENDATIONS
# =====================================

final_recommendations = manage_recommendations(
    recommendations,
    adaptive_support,
    context_recommendations,
    priority_plan,
    prediction
)


# =====================================
# DISPLAY FINAL RESULT
# =====================================

print("\nCONTEXT-AWARE LEARNING ASSISTANCE")
print("------------------------------")

for item in learning_steps:
    print("-", item)

print("\nFINAL COGNUS RECOMMENDATIONS")
print("------------------------------")

for item in final_recommendations:
    print("-", item)

print("\nAssessment completed!")