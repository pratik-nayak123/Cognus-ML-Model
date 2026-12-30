
# =====================================
# COGNUS TOPIC-BASED RESOURCE RECOMMENDER
# =====================================

RESOURCE_DATABASE = {
    "python": [
        {
            "name": "Official Python Tutorial",
            "url": "https://docs.python.org/3/tutorial/",
            "type": "Documentation"
        }
    ],

    "machine learning": [
        {
            "name": "Scikit-learn User Guide",
            "url": "https://scikit-learn.org/stable/user_guide.html",
            "type": "Documentation"
        },
        {
            "name": "Google Machine Learning Crash Course",
            "url": "https://developers.google.com/machine-learning/crash-course",
            "type": "Course"
        }
    ],

    "data structures": [
        {
            "name": "VisuAlgo",
            "url": "https://visualgo.net/en",
            "type": "Interactive Learning"
        }
    ],

    "java": [
        {
            "name": "Official Java Learning Resources",
            "url": "https://dev.java/learn/",
            "type": "Documentation"
        }
    ],

    "c programming": [
        {
            "name": "C Language Reference",
            "url": "https://en.cppreference.com/w/c",
            "type": "Documentation"
        }
    ],

    "sql": [
        {
            "name": "SQLBolt",
            "url": "https://sqlbolt.com/",
            "type": "Interactive Course"
        }
    ],

    "numpy": [
        {
            "name": "NumPy Official Documentation",
            "url": "https://numpy.org/doc/",
            "type": "Documentation"
        }
    ],

    "pandas": [
        {
            "name": "Pandas Official Documentation",
            "url": "https://pandas.pydata.org/docs/",
            "type": "Documentation"
        }
    ],

    "artificial intelligence": [
        {
            "name": "Google Machine Learning Crash Course",
            "url": "https://developers.google.com/machine-learning/crash-course",
            "type": "Course"
        }
    ]
}


# =====================================
# TOPIC-BASED RECOMMENDATION FUNCTION
# =====================================

def recommend(student_topics):

    if isinstance(student_topics, str):
        student_topics = [student_topics]

    if not isinstance(student_topics, list):
        raise TypeError(
            "student_topics must be a string or a list."
        )

    recommendations = []
    processed_topics = set()

    for topic in student_topics:

        if not isinstance(topic, str):
            raise TypeError(
                "Every topic must be a string."
            )

        topic = topic.strip()

        if not topic:
            continue

        normalized_topic = topic.lower()

        if normalized_topic in processed_topics:
            continue

        processed_topics.add(normalized_topic)

        resources = RESOURCE_DATABASE.get(
            normalized_topic,
            []
        )

        recommendations.append({
            "topic": topic,
            "resources": resources
        })

    return recommendations
