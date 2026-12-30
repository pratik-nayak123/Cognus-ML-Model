
import unittest
from context_recommendations import generate_context_recommendations


class ContextRecommendationTests(unittest.TestCase):

    def setUp(self):
        self.data = {
            "STUDY_HOURS": 6,
            "LEARNING_MATERIALS": 5,
            "PENDING_TASKS": 2
        }

    def test_high_study_hours(self):
        data = self.data.copy()
        data["STUDY_HOURS"] = 10

        result = generate_context_recommendations(data)

        self.assertIn(
            "Balance study hours with regular breaks.", result
        )

    def test_low_study_hours(self):
        data = self.data.copy()
        data["STUDY_HOURS"] = 2

        result = generate_context_recommendations(data)

        self.assertIn(
            "Create a consistent daily study routine.", result
        )

    def test_high_learning_materials(self):
        data = self.data.copy()
        data["LEARNING_MATERIALS"] = 16

        result = generate_context_recommendations(data)

        self.assertIn(
            "Focus on fewer learning resources at a time.", result
        )

    def test_high_pending_tasks(self):
        data = self.data.copy()
        data["PENDING_TASKS"] = 12

        result = generate_context_recommendations(data)

        self.assertIn(
            "Divide pending tasks into smaller activities.", result
        )

    def test_manageable_workload(self):
        result = generate_context_recommendations(self.data)

        self.assertEqual(
            result,
            ["Your learning workload appears manageable."]
        )

    def test_invalid_data_type(self):
        with self.assertRaises(TypeError):
            generate_context_recommendations("invalid data")

    def test_missing_feature(self):
        data = self.data.copy()
        del data["STUDY_HOURS"]

        with self.assertRaises(ValueError):
            generate_context_recommendations(data)

    def test_non_numeric_value(self):
        data = self.data.copy()
        data["STUDY_HOURS"] = "six"

        with self.assertRaises(ValueError):
            generate_context_recommendations(data)

    def test_out_of_range_value(self):
        data = self.data.copy()
        data["PENDING_TASKS"] = 20

        with self.assertRaises(ValueError):
            generate_context_recommendations(data)

    def test_boolean_value(self):
        data = self.data.copy()
        data["STUDY_HOURS"] = True

        with self.assertRaises(ValueError):
            generate_context_recommendations(data)


if __name__ == "__main__":
    unittest.main()
