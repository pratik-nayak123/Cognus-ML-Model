
import re

SKILL_TAGS = ("academics", "competitions", "real-world")

_TAG_PATTERNS = {
    "academics": re.compile(
        r"\b(?:academic|assignment|class|course|exam|examination|"
        r"homework|lecture|lesson|quiz|research|study|syllabus|"
        r"textbook)\w*\b",
        re.IGNORECASE,
    ),

    "competitions": re.compile(
        r"\b(?:challenge|competition|contest|hackathon|"
        r"olympiad|tournament)\w*\b",
        re.IGNORECASE,
    ),

    "real-world": re.compile(
        r"\b(?:client|industry|internship|real[- ]world|"
        r"workplace|production|professional)\w*\b",
        re.IGNORECASE,
    ),
}


def classify_skill_tags(text: str) -> list[str]:
    if not isinstance(text, str):
        raise TypeError("text must be a string")

    return [
        tag
        for tag, pattern in _TAG_PATTERNS.items()
        if pattern.search(text)
    ]
