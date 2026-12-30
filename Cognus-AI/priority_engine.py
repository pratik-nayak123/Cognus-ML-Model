
from pathlib import Path
import sys

PROJECT_DIR = Path(__file__).resolve().parent.parent

if str(PROJECT_DIR) not in sys.path:
    sys.path.append(str(PROJECT_DIR))

from feature_ranges import FEATURES, normalize_features


PRIORITY_MESSAGES = {
    "STUDY_HOURS": "Balance study hours with regular breaks.",
    "LEARNING_MATERIALS": "Focus on fewer learning resources.",
    "PENDING_TASKS": "Complete your most important pending tasks.",
    "LEARNING_DIFFICULTY": "Break difficult topics into smaller concepts.",
    "MENTAL_EFFORT": "Use shorter, focused study sessions.",
    "DAILY_STRESS": "Reduce stress and maintain a balanced routine.",
    "PRIORITIZATION_DIFFICULTY": "Organise tasks by importance."
}


def generate_priority_plan(prediction, student_data):

    if prediction not in ["Low", "Medium", "High"]:
        raise ValueError("Risk must be Low, Medium, or High.")

    if not isinstance(student_data, dict):
        raise TypeError("Student data must be a dictionary.")

    if prediction == "Low":
        return []

    # Validate and normalize using shared feature definitions
    try:
        normalized_data = normalize_features(student_data)
    except TypeError as error:
        raise ValueError(str(error)) from error

    scores = {
        feature: normalized_data[feature]
        for feature in FEATURES
    }

    ranked_factors = sorted(
        scores,
        key=scores.get,
        reverse=True
    )

    plan = []

    for factor in ranked_factors[:2]:
        if scores[factor] > 0:
            plan.append(PRIORITY_MESSAGES[factor])

    return plan
