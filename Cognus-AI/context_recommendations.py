
from pathlib import Path
import sys

PROJECT_DIR = Path(__file__).resolve().parent.parent

if str(PROJECT_DIR) not in sys.path:
    sys.path.append(str(PROJECT_DIR))

from feature_ranges import FEATURE_RANGES


def generate_context_recommendations(student_data):

    if not isinstance(student_data, dict):
        raise TypeError("Student data must be a dictionary.")

    features = [
        "STUDY_HOURS",
        "LEARNING_MATERIALS",
        "PENDING_TASKS"
    ]

    for feature in features:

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

    recommendations = []

    study_hours = student_data["STUDY_HOURS"]
    learning_materials = student_data["LEARNING_MATERIALS"]
    pending_tasks = student_data["PENDING_TASKS"]

    # Study time analysis

    if study_hours >= 9:
        recommendations.append(
            "Balance study hours with regular breaks."
        )

    elif study_hours <= 3:
        recommendations.append(
            "Create a consistent daily study routine."
        )

    # Learning material analysis

    if learning_materials >= 15:
        recommendations.append(
            "Focus on fewer learning resources at a time."
        )

    # Pending task analysis

    if pending_tasks >= 10:
        recommendations.append(
            "Divide pending tasks into smaller activities."
        )

    elif pending_tasks >= 5:
        recommendations.append(
            "Prepare a plan to complete pending tasks."
        )

    # Default suggestion

    if not recommendations:
        recommendations.append(
            "Your learning workload appears manageable."
        )

    return recommendations
