import importlib
import unittest
from unittest.mock import patch

import cognus_ai
from content_breakdown import split_content
from priority_engine import prioritize
from recommendation import recommend


class AIFeatureTests(unittest.TestCase):
    def test_split_content_separates_paragraphs_and_adds_skill_tags(self) -> None:
        result = split_content(
            "Review the exam chapter.\n\nJoin the hackathon.\n\n"
            "Present the work to a client."
        )

        self.assertEqual(len(result), 3)
        self.assertEqual(result[0]["skill_tags"], ["academics"])
        self.assertEqual(result[1]["skill_tags"], ["competitions"])
        self.assertEqual(result[2]["skill_tags"], ["real-world"])

    def test_recommend_selects_topic_with_lowest_mastery(self) -> None:
        result = recommend(
            {
                "topics": [
                    {"name": "Algebra", "mastery": 0.8},
                    {"name": "Biology", "mastery": 0.3},
                ]
            }
        )

        self.assertEqual(result["recommended_topic"], "Biology")
        self.assertEqual(result["mastery"], 0.3)

    def test_priority_uses_shared_feature_ranges(self) -> None:
        student_features = {
            "STUDY_HOURS": 12,
            "LEARNING_MATERIALS": 10,
            "PENDING_TASKS": 15,
            "LEARNING_DIFFICULTY": 1,
            "MENTAL_EFFORT": 1,
            "DAILY_STRESS": 1,
            "PRIORITIZATION_DIFFICULTY": 1,
        }

        result = prioritize(student_features)

        self.assertEqual(result["priority_order"][0]["feature"], "STUDY_HOURS")
        self.assertAlmostEqual(
            result["priority_order"][0]["normalized_value"], 1.0
        )
        student_features["STUDY_HOURS"] = 13
        with self.assertRaises(ValueError):
            prioritize(student_features)

    def test_risk_function_maps_probability_to_three_bands(self) -> None:
        class FakeModel:
            classes_ = [0, 1]

            def __init__(self, probability: float) -> None:
                self.probability = probability

            def predict_proba(self, frame: object) -> list[list[float]]:
                if frame is None:
                    raise AssertionError("prediction input must not be None")
                return [[1 - self.probability, self.probability]]

        student = {name: 1 for name in cognus_ai.FEATURES}
        for probability, expected in (
            (0.39, "Low"),
            (0.4, "Medium"),
            (0.7, "Medium"),
            (0.71, "High"),
        ):
            with self.subTest(probability=probability):
                with patch.object(
                    cognus_ai,
                    "_load_model",
                    return_value=FakeModel(probability),
                ):
                    self.assertEqual(
                        cognus_ai.predict_risk(student)["risk_level"],
                        expected,
                    )

    def test_real_model_predicts_binary_overload_risk(self) -> None:
        model = cognus_ai._load_model()
        self.assertEqual(set(model.classes_), {0, 1})

        student = {name: 1 for name in cognus_ai.FEATURES}
        result = cognus_ai.predict_risk(student)

        self.assertIn(result["risk_level"], {"Low", "Medium", "High"})
        self.assertGreaterEqual(result["overload_probability"], 0.0)
        self.assertLessEqual(result["overload_probability"], 1.0)

    def test_import_does_not_load_model(self) -> None:
        with patch("joblib.load", side_effect=AssertionError("loaded at import")):
            importlib.reload(cognus_ai)


if __name__ == "__main__":
    unittest.main()
