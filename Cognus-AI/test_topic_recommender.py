
import unittest

from topic_recommender import recommend


class TopicRecommenderTests(unittest.TestCase):

    def test_python_recommendation(self):
        result = recommend(["Python"])

        self.assertEqual(result[0]["topic"], "Python")
        self.assertTrue(len(result[0]["resources"]) > 0)

    def test_multiple_topics(self):
        result = recommend([
            "Python",
            "Machine Learning",
            "Data Structures"
        ])

        self.assertEqual(len(result), 3)

    def test_single_string_topic(self):
        result = recommend("Python")

        self.assertEqual(len(result), 1)

    def test_unknown_topic(self):
        result = recommend(["Blockchain"])

        self.assertEqual(result[0]["resources"], [])

    def test_duplicate_topics(self):
        result = recommend(["Python", "Python"])

        self.assertEqual(len(result), 1)

    def test_empty_topic(self):
        result = recommend([""])

        self.assertEqual(result, [])

    def test_invalid_input(self):
        with self.assertRaises(TypeError):
            recommend(123)

    def test_non_string_topic(self):
        with self.assertRaises(TypeError):
            recommend(["Python", 123])


if __name__ == "__main__":
    unittest.main()
