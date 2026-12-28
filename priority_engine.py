from feature_ranges import FEATURES, normalize_features


def prioritize(student_features: dict[str, int | float]) -> dict[str, object]:
    """Order the supplied model features by normalized value, highest first."""
    normalized = normalize_features(student_features)
    priorities = sorted(
        (
            {"feature": name, "normalized_value": normalized[name]}
            for name in FEATURES
        ),
        key=lambda item: item["normalized_value"],
        reverse=True,
    )
    return {"priority_order": priorities}
