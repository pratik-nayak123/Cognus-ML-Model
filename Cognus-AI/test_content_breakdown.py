
import unittest
from content_breakdown import split_content


class ContentBreakdownTests(unittest.TestCase):

    def setUp(self):
        self.study_material = """
# Python Fundamentals

Python is a programming language.
Complete your programming assignments and study for exams.

# Hackathon Preparation

Participate in a coding hackathon.
Build a project and prepare for programming competitions.

# Industry Projects

Work on real-world projects.
Learn about industry requirements and professional internships.
"""

    def test_section_count(self):
        result = split_content(self.study_material)
        self.assertEqual(len(result), 3)

    def test_heading_detection(self):
        result = split_content(self.study_material)

        self.assertEqual(
            result[0]["heading"], "Python Fundamentals"
        )
        self.assertEqual(
            result[1]["heading"], "Hackathon Preparation"
        )
        self.assertEqual(
            result[2]["heading"], "Industry Projects"
        )

    def test_skill_tags(self):
        result = split_content(self.study_material)

        self.assertEqual(result[0]["skill_tags"], ["academics"])
        self.assertEqual(result[1]["skill_tags"], ["competitions"])
        self.assertEqual(result[2]["skill_tags"], ["real-world"])

    def test_empty_content(self):
        with self.assertRaises(ValueError):
            split_content("")

    def test_invalid_input(self):
        with self.assertRaises(TypeError):
            split_content(123)

    def test_paragraphs_are_separate(self):
        text = (
            "First paragraph about Python.\n\n"
            "Second paragraph about Java.\n\n"
            "Third paragraph about C++."
        )

        result = split_content(text)

        self.assertEqual(len(result), 3)
        self.assertEqual(
            result[0]["content"],
            "First paragraph about Python."
        )
        self.assertEqual(
            result[1]["content"],
            "Second paragraph about Java."
        )
        self.assertEqual(
            result[2]["content"],
            "Third paragraph about C++."
        )

    def test_long_sentence_is_split(self):
        text = "A" * 700

        result = split_content(text)

        self.assertEqual(len(result), 3)
        self.assertEqual(
            [len(item["content"]) for item in result],
            [300, 300, 100]
        )

    def test_no_chunk_exceeds_300_characters(self):
        text = "A" * 1000

        result = split_content(text)

        for item in result:
            self.assertLessEqual(len(item["content"]), 300)

    def test_paragraphs_keep_their_heading(self):
        text = (
            "# Python Fundamentals\n"
            "Learn Python variables.\n\n"
            "Study Python loops."
        )

        result = split_content(text)

        self.assertEqual(len(result), 2)

        for item in result:
            self.assertEqual(
                item["heading"],
                "Python Fundamentals"
            )


if __name__ == "__main__":
    unittest.main()
