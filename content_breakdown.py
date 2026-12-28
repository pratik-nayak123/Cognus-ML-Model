import re

from skill_tags import classify_skill_tags


def split_content(text: str) -> list[dict[str, str | list[str]]]:
    """Split text into paragraphs and attach inferred skill tags to each."""
    if not isinstance(text, str):
        raise TypeError("text must be a string")
    paragraphs = [
        paragraph.strip()
        for paragraph in re.split(r"\n\s*\n", text.strip())
        if paragraph.strip()
    ]
    return [
        {"content": paragraph, "skill_tags": classify_skill_tags(paragraph)}
        for paragraph in paragraphs
    ]
