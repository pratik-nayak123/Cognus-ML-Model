from collections.abc import Mapping


FEATURE_RANGES = {
    "STUDY_HOURS": (0, 12),
    "LEARNING_MATERIALS": (0, 20),
    "PENDING_TASKS": (0, 15),
    "LEARNING_DIFFICULTY": (1, 5),
    "MENTAL_EFFORT": (1, 5),
    "DAILY_STRESS": (1, 5),
    "PRIORITIZATION_DIFFICULTY": (1, 5),
}
FEATURES = tuple(FEATURE_RANGES)


def normalize_features(values: Mapping[str, int | float]) -> dict[str, float]:
    if not isinstance(values, Mapping):
        raise TypeError("features must be a mapping")
    missing = [name for name in FEATURES if name not in values]
    unknown = [name for name in values if name not in FEATURE_RANGES]
    if missing or unknown:
        details = []
        if missing:
            details.append(f"missing features: {', '.join(missing)}")
        if unknown:
            details.append(f"unknown features: {', '.join(unknown)}")
        raise ValueError("; ".join(details))

    normalized = {}
    for name in FEATURES:
        value = values[name]
        minimum, maximum = FEATURE_RANGES[name]
        if isinstance(value, bool) or not isinstance(value, (int, float)):
            raise TypeError(f"{name} must be a number")
        if not minimum <= value <= maximum:
            raise ValueError(f"{name} must be between {minimum} and {maximum}")
        normalized[name] = (float(value) - minimum) / (maximum - minimum)
    return normalized
