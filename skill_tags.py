import re


SKILL_TAGS = ("academics", "competitions", "real-world")

_TAG_PATTERNS = {
    "academics": re.compile(
        r"\b(?:academic|assignment|class|course|exam|homework|lecture|lesson|"
        r"quiz|research|study|syllabus|textbook)\b",
        re.IGNORECASE,
    ),
    "competitions": re.compile(
        r"\b(?:challenge|competition|contest|hackathon|olympiad|tournament)\b",
        re.IGNORECASE,
    ),
    "real-world": re.compile(
        r"\b(?:client|industry|internship|real[- ]world|workplace|"
        r"production|professional)\b",
        re.IGNORECASE,
    ),
}


def classify_skill_tags(text: str) -> list[str]:
    if not isinstance(text, str):
        raise TypeError("text must be a string")
    return [tag for tag, pattern in _TAG_PATTERNS.items() if pattern.search(text)]
