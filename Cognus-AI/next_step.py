def next_step(risk):

    if risk == "High":
        return [
            "Pause new learning and take a short break.",
            "Continue with a short, focused study session."
        ]

    elif risk == "Medium":
        return [
            "Break difficult topics into smaller sections.",
            "Try simpler explanations before moving ahead."
        ]

    elif risk == "Low":
        return [
            "Continue your regular learning routine.",
            "Explore new topics and practise what you learned."
        ]

    else:
        raise ValueError("Risk must be Low, Medium, or High.")