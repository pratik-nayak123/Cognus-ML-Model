from feature_ranges import normalize_features
from skill_tags import SKILL_TAGS, classify_skill_tags


def recommend(student_topics: dict[str, object]) -> dict[str, object]:
    """Recommend the least-mastered topic from topics with 0-to-1 mastery scores."""
    if not isinstance(student_topics, dict):
        raise TypeError("student_topics must be a dictionary")

    topics = student_topics.get("topics")
    if not isinstance(topics, list) or not topics:
        raise ValueError("student_topics['topics'] must be a non-empty list")

    validated_topics = []
    for index, topic in enumerate(topics):
        if not isinstance(topic, dict):
            raise TypeError(f"topics[{index}] must be a dictionary")
        name = topic.get("name")
        mastery = topic.get("mastery")
        if not isinstance(name, str) or not name.strip():
            raise ValueError(f"topics[{index}]['name'] must be a non-empty string")
        if isinstance(mastery, bool) or not isinstance(mastery, (int, float)):
            raise TypeError(f"topics[{index}]['mastery'] must be a number")
        if not 0 <= mastery <= 1:
            raise ValueError(f"topics[{index}]['mastery'] must be between 0 and 1")

        tags = topic.get("skill_tags")
        if tags is None:
            tags = classify_skill_tags(name)
        if not isinstance(tags, list) or any(
            tag not in SKILL_TAGS for tag in tags
        ):
            raise ValueError(
                f"topics[{index}]['skill_tags'] must contain only {SKILL_TAGS}"
            )
        validated_topics.append(
            {
                "name": name.strip(),
                "mastery": float(mastery),
                "skill_tags": tags,
            }
        )

    next_topic = min(validated_topics, key=lambda topic: topic["mastery"])
    result: dict[str, object] = {
        "recommended_topic": next_topic["name"],
        "mastery": next_topic["mastery"],
        "skill_tags": next_topic["skill_tags"],
        "reason": "Selected the topic with the lowest reported mastery.",
    }

    student_features = student_topics.get("student_features")
    if student_features is not None:
        if not isinstance(student_features, dict):
            raise TypeError("student_topics['student_features'] must be a dictionary")
        normalized = normalize_features(student_features)
        result["normalized_student_features"] = normalized

    return result
