
import unittest
from recommendation_manager import manage_recommendations


class RecommendationManagerTests(unittest.TestCase):

    def setUp(self):
        self.recommendations = [
            "Your learning overload risk is high."
        ]

        self.adaptive_support = [
            "Take a short break.",
            "Use shorter study sessions."
        ]

        self.context_recommendations = [
            "Focus on fewer learning resources."
        ]

        self.priority_plan = [
            "Complete your important pending tasks.",
            "Take a short break."
        ]

    def run_manager(self, prediction="High", **overrides):
        data = {
            "recommendations": self.recommendations,
            "adaptive_support": self.adaptive_support,
            "context_recommendations": self.context_recommendations,
            "priority_plan": self.priority_plan
        }

        data.update(overrides)

        return manage_recommendations(
            data["recommendations"],
            data["adaptive_support"],
            data["context_recommendations"],
            data["priority_plan"],
            prediction
        )

    def test_main_recommendation_first(self):
        result = self.run_manager()

        self.assertEqual(
            result[0],
            "Your learning overload risk is high."
        )

    def test_priority_plan_selected_first(self):
        result = self.run_manager()

        self.assertEqual(
            result[1],
            "Complete your important pending tasks."
        )

    def test_duplicate_suggestions_removed(self):
        result = self.run_manager()

        self.assertEqual(len(result), len(set(result)))

    def test_high_risk_maximum_three(self):
        result = self.run_manager("High")

        self.assertLessEqual(len(result), 3)

    def test_low_risk_maximum_two(self):
        result = self.run_manager("Low")

        self.assertLessEqual(len(result), 2)

    def test_invalid_risk(self):
        with self.assertRaises(ValueError):
            self.run_manager("Unknown")

    def test_invalid_input_type(self):
        with self.assertRaises(TypeError):
            self.run_manager(adaptive_support="invalid")

    def test_non_string_suggestion(self):
        with self.assertRaises(TypeError):
            self.run_manager(
                priority_plan=["Valid suggestion", 123]
            )

    def test_empty_suggestion(self):
        with self.assertRaises(ValueError):
            self.run_manager(
                context_recommendations=[""]
            )

    def test_whitespace_suggestion(self):
        with self.assertRaises(ValueError):
            self.run_manager(
                adaptive_support=["   "]
            )


if __name__ == "__main__":
    unittest.main()
