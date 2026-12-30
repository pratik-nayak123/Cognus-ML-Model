
def generate_priority_plan(prediction, student_data):

    if prediction not in ["Low", "Medium", "High"]:
        raise ValueError("Risk must be Low, Medium, or High.")

    if not isinstance(student_data, dict):
        raise TypeError("Student data must be a dictionary.")

    priority_messages = {
        "STUDY_HOURS": "Balance study hours with regular breaks.",
        "LEARNING_MATERIALS": "Focus on fewer learning resources.",
        "PENDING_TASKS": "Complete your most important pending tasks.",
        "LEARNING_DIFFICULTY": "Break difficult topics into smaller concepts.",
        "MENTAL_EFFORT": "Use shorter, focused study sessions.",
        "DAILY_STRESS": "Reduce stress and maintain a balanced routine.",
        "PRIORITIZATION_DIFFICULTY": "Organise tasks by importance."
    }

    feature_max = {
        "STUDY_HOURS": 12,
        "LEARNING_MATERIALS": 20,
        "PENDING_TASKS": 15,
        "LEARNING_DIFFICULTY": 5,
        "MENTAL_EFFORT": 5,
        "DAILY_STRESS": 5,
        "PRIORITIZATION_DIFFICULTY": 5
    }

    minimum_values = {
        "STUDY_HOURS": 0,
        "LEARNING_MATERIALS": 0,
        "PENDING_TASKS": 0,
        "LEARNING_DIFFICULTY": 1,
        "MENTAL_EFFORT": 1,
        "DAILY_STRESS": 1,
        "PRIORITIZATION_DIFFICULTY": 1
    }

    if prediction == "Low":
        return []

    scores = {}

    for feature in priority_messages:

        if feature not in student_data:
            raise ValueError(f"Missing student feature: {feature}")

        value = student_data[feature]

        if not isinstance(value, (int, float)) or isinstance(value, bool):
            raise ValueError(f"{feature} must be numeric.")

        minimum = minimum_values[feature]
        maximum = feature_max[feature]

        if not minimum <= value <= maximum:
            raise ValueError(f"{feature} must be between {minimum} and {maximum}.")

        scores[feature] = (
            (value - minimum) /
            (maximum - minimum)
        )

    ranked_factors = sorted(
        scores,
        key=scores.get,
        reverse=True
    )

    plan = []

    for factor in ranked_factors[:2]:

        if scores[factor] > 0:
            plan.append(priority_messages[factor])

    return plan
