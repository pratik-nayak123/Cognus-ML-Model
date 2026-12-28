from pathlib import Path

import joblib
import pandas as pd
import sklearn
from feature_ranges import FEATURES
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler


BASE_DIR = Path(__file__).resolve().parent
DATASET_PATH = BASE_DIR / "Information_Overload_Synthetic_80_20_Dataset.xlsx"
MODEL_PATH = BASE_DIR / "overload_model.joblib"
TARGET = "INFO_OVERLOAD"


def train_and_evaluate() -> tuple[Pipeline, float, str]:
    train_data = pd.read_excel(DATASET_PATH, sheet_name="Train_80")
    test_data = pd.read_excel(DATASET_PATH, sheet_name="Test_20")

    model = Pipeline(
        [
            ("scaler", StandardScaler()),
            (
                "classifier",
                LogisticRegression(
                    class_weight="balanced",
                    max_iter=1000,
                    random_state=42,
                ),
            ),
        ]
    )
    model.fit(train_data[list(FEATURES)], train_data[TARGET])

    predictions = model.predict(test_data[list(FEATURES)])
    accuracy = accuracy_score(test_data[TARGET], predictions)
    report = classification_report(test_data[TARGET], predictions, zero_division=0)
    joblib.dump(model, MODEL_PATH)

    return model, accuracy, report


def main() -> None:
    _, accuracy, report = train_and_evaluate()
    print(f"Python must be 3.11; scikit-learn version: {sklearn.__version__}")
    print(f"Test accuracy on synthetic data: {accuracy:.3f}")
    print("Synthetic dataset metrics do not establish real-world accuracy.")
    print(report)
    print(f"Model saved to {MODEL_PATH}")


if __name__ == "__main__":
    main()
