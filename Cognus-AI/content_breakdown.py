
import re
from skill_tags import classify_skill_tags


def split_content(text):

    if not isinstance(text, str):
        raise TypeError("Content must be a string.")

    if not text.strip():
        raise ValueError("Content cannot be empty.")

    sections = []
    current_heading = "General"
    current_paragraph = []

    def save_paragraph():

        nonlocal current_paragraph

        if current_paragraph:
            sections.append({
                "heading": current_heading,
                "content": " ".join(current_paragraph)
            })

            current_paragraph = []

    for line in text.strip().splitlines():

        line = line.strip()

        if re.match(r'^#{1,6}\s+', line):

            save_paragraph()

            current_heading = re.sub(
                r'^#{1,6}\s+',
                '',
                line
            )

        elif not line:
            save_paragraph()

        else:
            current_paragraph.append(line)

    save_paragraph()

    result = []

    for section in sections:

        sentences = re.split(
            r'(?<=[.!?])\s+',
            section["content"]
        )

        current_part = ""

        for sentence in sentences:

            sentence = sentence.strip()

            while len(sentence) > 300:

                if current_part:
                    result.append({
                        "heading": section["heading"],
                        "content": current_part.strip(),
                        "skill_tags": classify_skill_tags(
                            section["heading"] + " " + current_part
                        )
                    })

                    current_part = ""

                split_position = 300

                if " " in sentence[:300]:
                    split_position = sentence[:300].rfind(" ")

                if split_position == 0:
                    split_position = 300

                chunk = sentence[:split_position].strip()

                result.append({
                    "heading": section["heading"],
                    "content": chunk,
                    "skill_tags": classify_skill_tags(
                        section["heading"] + " " + chunk
                    )
                })

                sentence = sentence[split_position:].strip()

            if len(current_part) + len(sentence) + (1 if current_part else 0) > 300:

                if current_part:
                    result.append({
                        "heading": section["heading"],
                        "content": current_part.strip(),
                        "skill_tags": classify_skill_tags(
                            section["heading"] + " " + current_part
                        )
                    })

                current_part = sentence

            else:

                if current_part:
                    current_part += " " + sentence
                else:
                    current_part = sentence

        if current_part:
            result.append({
                "heading": section["heading"],
                "content": current_part.strip(),
                "skill_tags": classify_skill_tags(
                    section["heading"] + " " + current_part
                )
            })

    return result
