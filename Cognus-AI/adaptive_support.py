
from pathlib import Path
import sys

PROJECT_DIR = Path(__file__).resolve().parent.parent

if str(PROJECT_DIR) not in sys.path:
    sys.path.append(str(PROJECT_DIR))

from feature_ranges import FEATURE_RANGES


def generate_adaptive_support(prediction, student_data):

    if prediction not in ["Low", "Medium", "High"]:
        raise ValueError("Risk must be Low, Medium, or High.")

    if not isinstance(student_data, dict):
        raise TypeError("Student data must be a dictionary.")

    required_features = [
        "MENTAL_EFFORT",
        "LEARNING_DIFFICULTY",
        "DAILY_STRESS",
        "PRIORITIZATION_DIFFICULTY"
    ]

    for feature in required_features:

        if feature not in student_data:
            raise ValueError(f"Missing student feature: {feature}")

        value = student_data[feature]

        if not isinstance(value, (int, float)) or isinstance(value, bool):
            raise ValueError(f"{feature} must be numeric.")

        minimum, maximum = FEATURE_RANGES[feature]

        if not minimum <= value <= maximum:
            raise ValueError(
                f"{feature} must be between {minimum} and {maximum}."
            )

    support = []

    if prediction == "High":
        support.append("Reduce new learning material for now.")
        support.append("Take a short break before continuing.")

    elif prediction == "Medium":
        support.append("Divide study material into smaller sections.")
        support.append("Revise previous topics before starting new ones.")

    elif prediction == "Low":
        support.append("Continue your current learning routine.")
        support.append("Maintain regular revision and practice.")

    if student_data["MENTAL_EFFORT"] >= 4:
        support.append("Try shorter, focused study sessions.")

    if student_data["LEARNING_DIFFICULTY"] >= 4:
        support.append("Use simpler explanations and practical examples.")

    if student_data["DAILY_STRESS"] >= 4:
        support.append("Include relaxation time in your study routine.")

    if student_data["PRIORITIZATION_DIFFICULTY"] >= 4:
        support.append("Prepare a priority list for your pending tasks.")

    return support
