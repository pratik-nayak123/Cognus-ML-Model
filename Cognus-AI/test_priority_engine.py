
import unittest
from priority_engine import generate_priority_plan


class PriorityEngineTests(unittest.TestCase):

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

    def test_low_risk_returns_empty_list(self):
        result = generate_priority_plan("Low", self.student_data)
        self.assertEqual(result, [])

    def test_high_risk_returns_maximum_two_suggestions(self):
        result = generate_priority_plan("High", self.student_data)
        self.assertLessEqual(len(result), 2)

    def test_medium_risk_returns_list(self):
        result = generate_priority_plan("Medium", self.student_data)
        self.assertIsInstance(result, list)

    def test_highest_priority_is_selected(self):
        result = generate_priority_plan("High", self.student_data)
        self.assertIn("Use shorter, focused study sessions.", result)

    def test_zero_values_do_not_generate_suggestions(self):
        zero_data = {
            "STUDY_HOURS": 0,
            "LEARNING_MATERIALS": 0,
            "PENDING_TASKS": 0,
            "LEARNING_DIFFICULTY": 1,
            "MENTAL_EFFORT": 1,
            "DAILY_STRESS": 1,
            "PRIORITIZATION_DIFFICULTY": 1
        }

        result = generate_priority_plan("High", zero_data)
        self.assertEqual(result, [])

    def test_invalid_risk(self):
        with self.assertRaises(ValueError):
            generate_priority_plan("Unknown", self.student_data)

    def test_missing_feature(self):
        incomplete_data = self.student_data.copy()
        del incomplete_data["STUDY_HOURS"]

        with self.assertRaises(ValueError):
            generate_priority_plan("High", incomplete_data)

    def test_invalid_data_type(self):
        with self.assertRaises(TypeError):
            generate_priority_plan("High", "invalid data")

    def test_out_of_range_value(self):
        invalid_data = self.student_data.copy()
        invalid_data["STUDY_HOURS"] = 20

        with self.assertRaises(ValueError):
            generate_priority_plan("High", invalid_data)

    def test_non_numeric_value(self):
        invalid_data = self.student_data.copy()
        invalid_data["MENTAL_EFFORT"] = "high"

        with self.assertRaises(ValueError):
            generate_priority_plan("High", invalid_data)


if __name__ == "__main__":
    unittest.main()
