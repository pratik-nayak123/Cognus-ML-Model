
def manage_recommendations(
    recommendations,
    adaptive_support,
    context_recommendations,
    priority_plan,
    prediction
):

    if prediction not in ["Low", "Medium", "High"]:
        raise ValueError("Risk must be Low, Medium, or High.")

    input_lists = {
        "recommendations": recommendations,
        "adaptive_support": adaptive_support,
        "context_recommendations": context_recommendations,
        "priority_plan": priority_plan
    }

    for name, items in input_lists.items():

        if not isinstance(items, list):
            raise TypeError(f"{name} must be a list.")

        for suggestion in items:

            if not isinstance(suggestion, str):
                raise TypeError(
                    f"Every item in {name} must be a string."
                )

            if not suggestion.strip():
                raise ValueError(
                    f"{name} cannot contain empty suggestions."
                )

    selected = []

    # Add the main risk recommendation
    if recommendations:
        selected.append(recommendations[0])

    # Collect suggestions in priority order
    candidates = []

    candidates.extend(priority_plan)
    candidates.extend(adaptive_support)
    candidates.extend(context_recommendations)

    # Add up to two unique suggestions
    for suggestion in candidates:

        if suggestion not in selected:
            selected.append(suggestion)

        if len(selected) >= 3:
            break

    # Keep recommendations concise
    if prediction == "Low":
        return selected[:2]

    return selected[:3]
