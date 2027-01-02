import re

from skill_tags import classify_skill_tags

# "# Heading" (markdown style)
MARKDOWN_HEADING = re.compile(r"^#{1,6}\s+")
# "Chapter 1", "Unit II", "Lesson 3", "Section 2", "Topic 4", "Part 1"
LABEL_HEADING = re.compile(
    r"^(chapter|unit|lesson|section|topic|part)\s+(\d+|[ivxlc]+)\b",
    re.IGNORECASE,
)
SENTENCE_END = (".", "!", "?", ";", ",")
MAX_HEADING_LENGTH = 80
CHUNK_LIMIT = 300
FALLBACK_WORDS = 6


def _is_heading(line, is_first, followed_by_blank):
    if MARKDOWN_HEADING.match(line):
        return True
    if len(line) > MAX_HEADING_LENGTH:
        return False
    if LABEL_HEADING.match(line):
        return True
    if line.endswith(":"):
        return True
    if line.endswith(SENTENCE_END):
        return False
    # A short line with no full stop, at the top or above a blank line, is a title.
    return is_first or followed_by_blank


def _clean_heading(line):
    line = MARKDOWN_HEADING.sub("", line).strip()
    return line.rstrip(":").strip()


def _fallback_heading(text):
    # Used when the text has no title: the first few words of the section.
    words = text.split()
    heading = " ".join(words[:FALLBACK_WORDS])
    if len(words) > FALLBACK_WORDS or len(heading) > 60:
        heading = heading[:60].rstrip() + "..."
    return heading


def _chunk(text):
    # Splits a paragraph into pieces of at most 300 characters, keeping sentences together.
    sentences = [s.strip() for s in re.split(r"(?<=[.!?])\s+", text) if s.strip()]
    chunks = []
    current = ""

    for sentence in sentences:
        while len(sentence) > CHUNK_LIMIT:
            if current:
                chunks.append(current)
                current = ""
            cut = sentence.rfind(" ", 0, CHUNK_LIMIT + 1)
            if cut <= 0:
                cut = CHUNK_LIMIT
            chunks.append(sentence[:cut].strip())
            sentence = sentence[cut:].strip()

        if not current:
            current = sentence
        elif len(current) + 1 + len(sentence) <= CHUNK_LIMIT:
            current += " " + sentence
        else:
            chunks.append(current)
            current = sentence

    if current:
        chunks.append(current)
    return [chunk for chunk in chunks if chunk]


def split_content(text):
    if not isinstance(text, str):
        raise TypeError("Content must be a string.")

    if not text.strip():
        raise ValueError("Content cannot be empty.")

    lines = [line.strip() for line in text.strip().splitlines()]
    blocks = []
    heading = None
    paragraph = []

    def close_paragraph():
        if paragraph:
            blocks.append({"heading": heading, "text": " ".join(paragraph)})
            paragraph.clear()

    for index, line in enumerate(lines):
        if not line:
            close_paragraph()
            continue

        followed_by_blank = index + 1 >= len(lines) or not lines[index + 1]
        starts_new_section = MARKDOWN_HEADING.match(line) or not paragraph

        if starts_new_section and _is_heading(line, index == 0, followed_by_blank):
            close_paragraph()
            heading = _clean_heading(line)
            continue

        paragraph.append(line)

    close_paragraph()

    if not blocks:
        return []

    sections = []
    for block in blocks:
        section_heading = block["heading"] or _fallback_heading(block["text"])
        for chunk in _chunk(block["text"]):
            sections.append({
                "heading": section_heading,
                "content": chunk,
                # Tags come from the paragraph text only, not the heading.
                "skill_tags": classify_skill_tags(chunk),
            })

    return sections