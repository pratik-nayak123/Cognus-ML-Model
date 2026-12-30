
import unittest
from next_step import next_step


class NextStepTests(unittest.TestCase):

    def test_high_risk(self):
        result = next_step("High")

        self.assertIn(
            "Pause new learning and take a short break.", result
        )
        self.assertIn(
            "Continue with a short, focused study session.", result
        )

    def test_medium_risk(self):
        result = next_step("Medium")

        self.assertIn(
            "Break difficult topics into smaller sections.", result
        )
        self.assertIn(
            "Try simpler explanations before moving ahead.", result
        )

    def test_low_risk(self):
        result = next_step("Low")

        self.assertIn(
            "Continue your regular learning routine.", result
        )

    def test_invalid_risk(self):
        with self.assertRaises(ValueError):
            next_step("Unknown")

    def test_result_is_list(self):
        for risk in ["High", "Medium", "Low"]:
            result = next_step(risk)
            self.assertIsInstance(result, list)


if __name__ == "__main__":
    unittest.main()
