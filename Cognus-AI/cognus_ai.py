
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
from topic_recommender import recommend


# =====================================
# PATHS AND MODEL CONFIGURATION
# =====================================

BASE_DIR = Path(__file__).resolve().parent
PROJECT_DIR = BASE_DIR.parent

# The ML model and feature_ranges.py are in the repository root.
ML_DIR = PROJECT_DIR

if str(ML_DIR) not in sys.path:
    sys.path.append(str(ML_DIR))

from feature_ranges import FEATURES, FEATURE_RANGES

MODEL_PATH = ML_DIR / "overload_model.joblib"


# =====================================
# LOAD MODEL
# =====================================

_MODEL = None


def load_model():
    global _MODEL

    if _MODEL is None:
        if not MODEL_PATH.exists():
            raise FileNotFoundError(
                f"ML model not found: {MODEL_PATH}"
            )

        _MODEL = joblib.load(MODEL_PATH)

    return _MODEL


# =====================================
# VALIDATE STUDENT DATA
# =====================================

def validate_student_data(student_data):
    if not isinstance(student_data, dict):
        raise TypeError("student_data must be a dictionary.")

    missing = [
        feature for feature in FEATURES
        if feature not in student_data
    ]

    if missing:
        raise ValueError(
            f"Missing student features: {missing}"
        )

    validated_data = {}

    for feature in FEATURES:
        value = student_data[feature]

        if isinstance(value, bool):
            raise ValueError(
                f"{feature} must be numeric."
            )

        try:
            value = float(value)
        except (TypeError, ValueError):
            raise ValueError(
                f"{feature} must be numeric."
            )

        minimum, maximum = FEATURE_RANGES[feature]

        if not minimum <= value <= maximum:
            raise ValueError(
                f"{feature} must be between "
                f"{minimum} and {maximum}."
            )

        validated_data[feature] = value

    return validated_data


# =====================================
# ML RISK PREDICTION
# =====================================

def predict_risk(student_data):
    validated_data = validate_student_data(student_data)

    model = load_model()

    input_data = pd.DataFrame(
        [validated_data],
        columns=FEATURES
    )

    probabilities = model.predict_proba(input_data)[0]

    classes = list(model.classes_)

    if 1 not in classes:
        raise ValueError(
            "The ML model does not contain overload class 1."
        )

    overload_index = classes.index(1)

    overload_probability = float(
        probabilities[overload_index]
    )

    if overload_probability < 0.4:
        risk_level = "Low"
    elif overload_probability <= 0.7:
        risk_level = "Medium"
    else:
        risk_level = "High"

    return {
        "risk_level": risk_level,
        "overload_probability": overload_probability
    }


# =====================================
# COMPLETE STUDENT ANALYSIS
# =====================================

def analyze_student(
    student_data,
    study_material="",
    student_topics=None
):
    validated_data = validate_student_data(student_data)

    if not isinstance(study_material, str):
        raise TypeError(
            "study_material must be a string."
        )

    prediction_result = predict_risk(validated_data)

    risk_level = prediction_result["risk_level"]

    learning_steps = next_step(risk_level)

    recommendations = generate_recommendation(
        risk_level,
        validated_data
    )

    adaptive_support = generate_adaptive_support(
        risk_level,
        validated_data
    )

    context_recommendations = generate_context_recommendations(
        validated_data
    )

    priority_plan = generate_priority_plan(
        risk_level,
        validated_data
    )

    final_recommendations = manage_recommendations(
        recommendations,
        adaptive_support,
        context_recommendations,
        priority_plan,
        risk_level
    )

    content_sections = (
        split_content(study_material)
        if study_material.strip()
        else []
    )

    topic_resources = recommend(
        student_topics if student_topics is not None else []
    )

    return {
        "risk_level": risk_level,
        "overload_probability": prediction_result[
            "overload_probability"
        ],
        "next_steps": learning_steps,
        "recommendations": final_recommendations,
        "sections": content_sections,
        "topic_resources": topic_resources
    }


# =====================================
# COMMAND LINE INTERFACE
# =====================================

def run_cli():
    print("\n========== COGNUS AI ==========")
    print("Student Learning Assessment")
    print("==============================")

    student_data = {}

    for feature in FEATURES:
        minimum, maximum = FEATURE_RANGES[feature]

        while True:
            try:
                value = float(input(
                    f"Enter {feature} ({minimum}-{maximum}): "
                ))

                if minimum <= value <= maximum:
                    student_data[feature] = value
                    break

                print(
                    f"Enter a value between {minimum} and {maximum}."
                )

            except ValueError:
                print("Please enter a valid number.")

    print("\nPaste study material below.")
    print("Type END on a new line to finish.")
    print("Press Enter immediately to skip.")

    lines = []
    first_line = input()

    if first_line.strip() and first_line.strip().upper() != "END":
        lines.append(first_line)

        while True:
            line = input()

            if line.strip().upper() == "END":
                break

            lines.append(line)

    study_material = "\n".join(lines)

    print("\nEnter topics you want to learn.")
    print("Separate multiple topics with commas.")
    print("Press Enter to skip.")

    topic_input = input().strip()

    student_topics = (
        [topic.strip() for topic in topic_input.split(",")]
        if topic_input
        else []
    )

    result = analyze_student(
        student_data,
        study_material,
        student_topics
    )

    print("\n========== COGNUS RESULT ==========")
    print("Risk:", result["risk_level"])
    print(
        "Overload Probability:",
        round(result["overload_probability"] * 100, 2),
        "%"
    )

    print("\nNEXT STEPS")
    for item in result["next_steps"]:
        print("-", item)

    print("\nRECOMMENDATIONS")
    for item in result["recommendations"]:
        print("-", item)

    print("\nCONTENT SECTIONS")
    for section in result["sections"]:
        print("\nHeading:", section["heading"])
        print("Content:", section["content"])
        print("Skill Tags:", section["skill_tags"])

    print("\nTOPIC-BASED LEARNING RESOURCES")

    for topic_result in result["topic_resources"]:
        print("\nTopic:", topic_result["topic"])

        if topic_result["resources"]:
            for resource in topic_result["resources"]:
                print("-", resource["name"])
                print("  URL:", resource["url"])
                print("  Type:", resource["type"])
        else:
            print("- No resources available for this topic yet.")

    print("\nAssessment completed!")


# =====================================
# PROGRAM ENTRY POINT
# =====================================

if __name__ == "__main__":
    run_cli()
