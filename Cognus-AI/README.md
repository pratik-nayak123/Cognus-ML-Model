# Cognus AI – Learning Support and Recommendation System

## Overview

Cognus AI is the AI-side component of a Context-Aware Information Overload Risk Assessment and Adaptive Learning Support System for Digital Learning Platforms.

It works with the trained Machine Learning model to assess student learning overload risk and provide personalized learning assistance.

## Features

- **Overload Risk Assessment:** Integrates with the trained ML model to identify Low, Medium, and High overload risk.
- **Smart Content Breakdown:** Divides study material into smaller sections while preserving headings and paragraphs.
- **Skill Classification:** Classifies learning content into Academics, Competitions, and Real-world learning.
- **Adaptive Learning Support:** Provides learning suggestions based on overload risk and student input.
- **Context-Aware Recommendations:** Generates suggestions based on study hours, learning materials, and pending tasks.
- **Priority Engine:** Identifies important areas that require attention.
- **Recommendation Manager:** Combines suggestions, removes duplicates, and limits the final recommendations.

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
├── requirements.txt
│
├── test_adaptive_support.py
├── test_content_breakdown.py
├── test_context_recommendations.py
├── test_next_step.py
├── test_priority_engine.py
├── test_recommendation.py
└── test_recommendation_manager.py
```

## Requirements

- Python 3.11
- scikit-learn 1.5.2
- pandas 2.2.3
- NumPy 1.26.4
- joblib 1.4.2

## Installation

Create and activate a virtual environment:

```bash
python -m venv .venv
```

Install dependencies:

```bash
pip install -r requirements.txt
```

The trained ML model must also be available in the sibling `Cognus-ML-Model` directory, with its `overload_model.joblib` and `feature_ranges.py` files.

## Run the Application

```bash
python cognus_ai.py
```

Enter the requested student learning information. You can also provide study material for content breakdown.

## Run Unit Tests

Run all tests:

```bash
python -m unittest discover -v
```

## Current Testing Status

- 64 unit tests passed in the latest full regression test.
- ML model integration tested successfully.
- End-to-end application execution tested successfully.

## Team Responsibility

This folder contains the AI and learning-support logic developed for Cognus. Backend API development, frontend development, database management, and deployment are handled by the respective team members.

## Important Note

The reported overload probability is a model output. Real-world prediction accuracy requires further validation using representative student data.