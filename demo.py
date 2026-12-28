from cognus_ai import predict_risk


STUDENTS = {
    "LOW RISK STUDENT": {
        "STUDY_HOURS": 4,
        "LEARNING_MATERIALS": 11,
        "PENDING_TASKS": 5,
        "LEARNING_DIFFICULTY": 2,
        "MENTAL_EFFORT": 3,
        "DAILY_STRESS": 3,
        "PRIORITIZATION_DIFFICULTY": 3,
    },
    "MEDIUM RISK STUDENT": {
        "STUDY_HOURS": 5,
        "LEARNING_MATERIALS": 4,
        "PENDING_TASKS": 8,
        "LEARNING_DIFFICULTY": 5,
        "MENTAL_EFFORT": 2,
        "DAILY_STRESS": 4,
        "PRIORITIZATION_DIFFICULTY": 3,
    },
    "HIGH RISK STUDENT": {
        "STUDY_HOURS": 7,
        "LEARNING_MATERIALS": 5,
        "PENDING_TASKS": 7,
        "LEARNING_DIFFICULTY": 4,
        "MENTAL_EFFORT": 4,
        "DAILY_STRESS": 4,
        "PRIORITIZATION_DIFFICULTY": 3,
    },
}


def main() -> None:
    for name, student in STUDENTS.items():
        result = predict_risk(student)
        print(f"\n{name}")
        print("Predicted risk:", result["risk_level"])
        print(f"Overload probability: {result['overload_probability']:.1%}")
        print("-" * 24)


if __name__ == "__main__":
    main()
