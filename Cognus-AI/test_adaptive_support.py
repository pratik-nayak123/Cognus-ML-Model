

import unittest
from adaptive_support import generate_adaptive_support


class AdaptiveSupportTests(unittest.TestCase):

    def setUp(self):
        self.student_data = {
            "MENTAL_EFFORT": 4,
            "LEARNING_DIFFICULTY": 3,
            "DAILY_STRESS": 5,
            "PRIORITIZATION_DIFFICULTY": 4
        }

    def test_high_risk_support(self):
        result = generate_adaptive_support("High", self.student_data)
        self.assertIn("Reduce new learning material for now.", result)
        self.assertIn("Take a short break before continuing.", result)

    def test_medium_risk_support(self):
        result = generate_adaptive_support("Medium", self.student_data)
        self.assertIn("Divide study material into smaller sections.", result)

    def test_low_risk_support(self):
        result = generate_adaptive_support("Low", self.student_data)
        self.assertIn("Continue your current learning routine.", result)

    def test_invalid_risk(self):
        with self.assertRaises(ValueError):
            generate_adaptive_support("Unknown", self.student_data)

    def test_personalized_support(self):
        result = generate_adaptive_support("High", self.student_data)
        self.assertIn("Include relaxation time in your study routine.", result)
        self.assertIn("Prepare a priority list for your pending tasks.", result)

    def test_invalid_data_type(self):
        with self.assertRaises(TypeError):
            generate_adaptive_support("High", "invalid data")

    def test_missing_feature(self):
        incomplete_data = self.student_data.copy()
        del incomplete_data["MENTAL_EFFORT"]

        with self.assertRaises(ValueError):
            generate_adaptive_support("High", incomplete_data)

    def test_non_numeric_value(self):
        invalid_data = self.student_data.copy()
        invalid_data["MENTAL_EFFORT"] = "high"

        with self.assertRaises(ValueError):
            generate_adaptive_support("High", invalid_data)

    def test_out_of_range_value(self):
        invalid_data = self.student_data.copy()
        invalid_data["DAILY_STRESS"] = 8

        with self.assertRaises(ValueError):
            generate_adaptive_support("High", invalid_data)

    def test_boolean_value(self):
        invalid_data = self.student_data.copy()
        invalid_data["MENTAL_EFFORT"] = True

        with self.assertRaises(ValueError):
            generate_adaptive_support("High", invalid_data)


if __name__ == "__main__":
    unittest.main()
