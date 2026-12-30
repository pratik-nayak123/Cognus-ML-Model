# Cognus AI – Learning Support and Recommendation System

## Overview

Cognus AI is the AI-side component of a Context-Aware Information Overload Risk Assessment and Adaptive Learning Support System for Digital Learning Platforms.

It integrates with the trained Machine Learning model to assess student learning overload risk and provide personalized learning assistance.

## Features

- **Overload Risk Assessment:** Uses the trained ML model to identify Low, Medium, and High overload risk.
- **Smart Content Breakdown:** Divides study material into smaller sections while preserving paragraphs and headings.
- **Skill Classification:** Classifies learning content into Academics, Competitions, and Real-world learning.
- **Adaptive Learning Support:** Generates learning suggestions based on overload risk and student information.
- **Context-Aware Recommendations:** Generates suggestions based on study hours, learning materials, and pending tasks.
- **Priority Engine:** Identifies important areas requiring attention.
- **Recommendation Manager:** Combines suggestions, removes duplicates, and limits final recommendations.
- **Topic-Based Resource Recommendations:** Provides curated learning resources based on student-selected topics such as Python, Java, Machine Learning, and Data Structures.

## Project Structure

```text
Cognus-AI/
│
├── cognus_ai.py
├── adaptive_support.py
├── content_breakdown.py
├── context_recommendations.py
├── next_step.py
├── priority_engine.py
├── recommendation.py
├── recommendation_manager.py
├── skill_tags.py
├── topic_recommender.py
│
├── requirements.txt
├── README.md
│
├── test_adaptive_support.py
├── test_content_breakdown.py
├── test_context_recommendations.py
├── test_next_step.py
├── test_priority_engine.py
├── test_recommendation.py
├── test_recommendation_manager.py
└── test_topic_recommender.py
```

## Requirements

- Python 3.11
- scikit-learn 1.5.2
- pandas 2.2.3
- NumPy 1.26.4
- joblib 1.4.2
- openpyxl

## Installation

Create a virtual environment:

```bash
python -m venv .venv
```

Activate it on Windows:

```powershell
.venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

The trained ML model must be available in the parent `Cognus-ML-Model` directory, together with:

- `overload_model.joblib`
- `feature_ranges.py`

## Run the Application

```bash
python cognus_ai.py
```

Enter the requested student learning information.

You can also:
- Provide study material for smart content breakdown.
- Enter learning topics separated by commas to receive curated learning resources.
- Press Enter to skip optional inputs.

## Run Unit Tests

Run all AI module tests:

```bash
python -m unittest discover -v
```

## Testing Status

Latest verification:

- **72 unit tests passed.**
- ML model integration tested successfully.
- Complete AI pipeline tested successfully.
- Content breakdown tested successfully.
- Topic-based resource recommendations tested successfully.
- Low, Medium, and High risk responses tested successfully.

## Team Responsibility

This folder contains the AI and learning-support logic developed for Cognus.

Backend API development, frontend development, database management, and deployment are handled by the respective team members.

## Important Notes

- Overload probability is an estimated output from the trained ML model.
- Topic-based resources are selected from a curated resource database; they are not dynamically generated or searched.
- Real-world prediction accuracy requires further validation using representative student data.