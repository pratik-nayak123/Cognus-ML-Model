
from pathlib import Path
import sys

PROJECT_DIR = Path(__file__).resolve().parent.parent

if str(PROJECT_DIR) not in sys.path:
    sys.path.append(str(PROJECT_DIR))

from feature_ranges import normalize_features


RECOMMENDATION_MAP = {
    "STUDY_HOURS":
        "Balance your study hours with regular breaks.",

    "LEARNING_MATERIALS":
        "Focus on fewer learning resources at a time.",

    "PENDING_TASKS":
        "Break pending tasks into smaller activities.",

    "LEARNING_DIFFICULTY":
        "Use simpler explanations and practical examples.",

    "MENTAL_EFFORT":
        "Try shorter, focused study sessions.",

    "DAILY_STRESS":
        "Include relaxation time in your daily routine.",

    "PRIORITIZATION_DIFFICULTY":
        "Arrange your tasks by importance and urgency."
}


def generate_recommendation(prediction, student_data):

    if prediction not in ["Low", "Medium", "High"]:
        raise ValueError("Risk must be Low, Medium, or High.")

    if not isinstance(student_data, dict):
        raise TypeError("Student data must be a dictionary.")

    # Validate using shared feature definitions
    try:
        normalized_data = normalize_features(student_data)
    except TypeError as error:
        raise ValueError(str(error)) from error

    recommendations = []

    # General recommendations based on overload risk
    if prediction == "High":
        recommendations.append(
            "Your learning overload risk is high."
        )
        recommendations.append(
            "Reduce new learning material and take regular breaks."
        )

    elif prediction == "Medium":
        recommendations.append(
            "Your learning overload risk is moderate."
        )
        recommendations.append(
            "Divide difficult topics into smaller sections."
        )

    elif prediction == "Low":
        recommendations.append(
            "Your learning overload risk is low."
        )
        recommendations.append(
            "Continue your current learning routine."
        )

    # Identify areas that need attention
    priority_factors = []

    for feature, value in normalized_data.items():

        if feature in [
            "STUDY_HOURS",
            "LEARNING_MATERIALS",
            "PENDING_TASKS"
        ]:
            if value >= 0.7:
                priority_factors.append(feature)

        elif value >= 0.75:
            priority_factors.append(feature)

    # Add only two personalised suggestions
    if prediction in ["Medium", "High"]:

        for factor in priority_factors[:2]:
            recommendations.append(
                RECOMMENDATION_MAP[factor]
            )

    return recommendations
