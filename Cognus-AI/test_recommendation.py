
import unittest
from recommendation import generate_recommendation


class RecommendationTests(unittest.TestCase):

    def setUp(self):
        self.student_data = {
            "STUDY_HOURS": 6,
            "LEARNING_MATERIALS": 16,
            "PENDING_TASKS": 12,
            "LEARNING_DIFFICULTY": 4,
            "MENTAL_EFFORT": 5,
            "DAILY_STRESS": 4,
            "PRIORITIZATION_DIFFICULTY": 5
        }

    def test_high_risk_recommendation(self):
        result = generate_recommendation("High", self.student_data)
        self.assertIn(
            "Your learning overload risk is high.", result
        )

    def test_medium_risk_recommendation(self):
        result = generate_recommendation("Medium", self.student_data)
        self.assertIn(
            "Your learning overload risk is moderate.", result
        )

    def test_low_risk_recommendation(self):
        result = generate_recommendation("Low", self.student_data)
        self.assertIn(
            "Your learning overload risk is low.", result
        )

    def test_invalid_risk(self):
        with self.assertRaises(ValueError):
            generate_recommendation("Unknown", self.student_data)

    def test_recommendation_limit(self):
        result = generate_recommendation("High", self.student_data)
        self.assertLessEqual(len(result), 4)

    def test_invalid_data_type(self):
        with self.assertRaises(TypeError):
            generate_recommendation("High", "invalid data")

    def test_missing_feature(self):
        data = self.student_data.copy()
        del data["STUDY_HOURS"]

        with self.assertRaises(ValueError):
            generate_recommendation("High", data)

    def test_non_numeric_value(self):
        data = self.student_data.copy()
        data["MENTAL_EFFORT"] = "high"

        with self.assertRaises(ValueError):
            generate_recommendation("High", data)

    def test_out_of_range_value(self):
        data = self.student_data.copy()
        data["STUDY_HOURS"] = 20

        with self.assertRaises(ValueError):
            generate_recommendation("High", data)

    def test_boolean_value(self):
        data = self.student_data.copy()
        data["DAILY_STRESS"] = True

        with self.assertRaises(ValueError):
            generate_recommendation("High", data)


if __name__ == "__main__":
    unittest.main()
