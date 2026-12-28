from functools import lru_cache
from pathlib import Path
from typing import Any

import joblib
import pandas as pd
from content_breakdown import split_content
from feature_ranges import FEATURES
from priority_engine import prioritize
from recommendation import recommend


MODEL_PATH = Path(__file__).resolve().with_name("overload_model.joblib")
__all__ = ["predict_risk", "prioritize", "recommend", "split_content"]


@lru_cache(maxsize=1)
def _load_model() -> Any:
    return joblib.load(MODEL_PATH)


def predict_risk(student_data: dict[str, int | float]) -> dict[str, float | str]:
    """Return the overload risk band and positive-class probability."""
    missing_features = [name for name in FEATURES if name not in student_data]
    if missing_features:
        raise ValueError(f"Missing required features: {', '.join(missing_features)}")

    input_data = pd.DataFrame(
        [{name: student_data[name] for name in FEATURES}],
        columns=FEATURES,
    )
    model = _load_model()
    overload_index = list(model.classes_).index(1)
    overload_probability = float(model.predict_proba(input_data)[0][overload_index])

    if overload_probability < 0.4:
        risk_level = "Low"
    elif overload_probability <= 0.7:
        risk_level = "Medium"
    else:
        risk_level = "High"

    return {
        "risk_level": risk_level,
        "overload_probability": overload_probability,
    }
