
def generate_recommendation(prediction, student_data):

    if prediction not in ["Low", "Medium", "High"]:
        raise ValueError("Risk must be Low, Medium, or High.")

    if not isinstance(student_data, dict):
        raise TypeError("Student data must be a dictionary.")

    feature_ranges = {
        "STUDY_HOURS": (0, 12),
        "LEARNING_MATERIALS": (0, 20),
        "PENDING_TASKS": (0, 15),
        "LEARNING_DIFFICULTY": (1, 5),
        "MENTAL_EFFORT": (1, 5),
        "DAILY_STRESS": (1, 5),
        "PRIORITIZATION_DIFFICULTY": (1, 5)
    }

    for feature, limits in feature_ranges.items():

        if feature not in student_data:
            raise ValueError(f"Missing student feature: {feature}")

        value = student_data[feature]

        if not isinstance(value, (int, float)) or isinstance(value, bool):
            raise ValueError(f"{feature} must be numeric.")

        minimum, maximum = limits

        if not minimum <= value <= maximum:
            raise ValueError(
                f"{feature} must be between {minimum} and {maximum}."
            )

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

    # Personalised recommendations

    recommendation_map = {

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

    # Identify areas that need attention

    priority_factors = []

    for feature, value in student_data.items():

        if feature in ["STUDY_HOURS", "LEARNING_MATERIALS", "PENDING_TASKS"]:

            if value >= 0.7 * {
                "STUDY_HOURS": 12,
                "LEARNING_MATERIALS": 20,
                "PENDING_TASKS": 15
            }[feature]:

                priority_factors.append(feature)

        elif feature in recommendation_map:

            if value >= 4:
                priority_factors.append(feature)

    # Add only two personalised suggestions

    if prediction in ["Medium", "High"]:

        for factor in priority_factors[:2]:

            recommendations.append(
                recommendation_map[factor]
            )

    return recommendations
