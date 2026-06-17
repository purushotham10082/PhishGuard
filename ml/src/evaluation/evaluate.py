"""
Evaluate a saved PhishGuard model against a test CSV.

Usage:
    cd phishguard/ml
    python src/evaluation/evaluate.py --data datasets/phishing_dataset.csv
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from scipy.sparse import hstack, csr_matrix
from sklearn.metrics import (
    accuracy_score, classification_report,
    confusion_matrix, roc_auc_score,
)

ROOT       = Path(__file__).resolve().parents[2]
MODELS_DIR = ROOT / "models"

sys.path.insert(0, str(ROOT.parent / "backend"))
from ml.src.features.engineer import extract_numeric_features


def load_artefacts():
    model      = joblib.load(MODELS_DIR / "phishing_model.joblib")
    vectorizer = joblib.load(MODELS_DIR / "tfidf_vectorizer.joblib")
    le         = joblib.load(MODELS_DIR / "label_encoder.joblib")
    return model, vectorizer, le


def evaluate(data_path: str) -> None:
    model, vectorizer, le = load_artefacts()

    df = pd.read_csv(data_path)
    df.columns = df.columns.str.lower()
    df["label"] = df["label"].str.lower().replace({
        "spam": "phishing", "1": "phishing", "0": "legitimate", "ham": "legitimate",
    })
    df = df[df["label"].isin(["phishing", "legitimate"])].dropna(subset=["text", "label"])

    y_true = le.transform(df["label"])

    tfidf   = vectorizer.transform(df["text"])
    numeric = csr_matrix(extract_numeric_features(df["text"]).values.astype(float))
    X       = hstack([tfidf, numeric])

    y_pred  = model.predict(X)
    y_proba = model.predict_proba(X)[:, 1]

    print("\n" + "═" * 60)
    print("  PhishGuard Model Evaluation Report")
    print("═" * 60)
    print(f"  Samples : {len(y_true)}")
    print(f"  Accuracy: {accuracy_score(y_true, y_pred):.4f}")
    print(f"  ROC-AUC : {roc_auc_score(y_true, y_proba):.4f}")
    print("\n" + classification_report(y_true, y_pred, target_names=le.classes_))

    cm = confusion_matrix(y_true, y_pred)
    tn, fp, fn, tp = cm.ravel()
    print(f"  Confusion Matrix:")
    print(f"    TN={tn}  FP={fp}")
    print(f"    FN={fn}  TP={tp}")
    print("═" * 60 + "\n")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Evaluate PhishGuard model")
    parser.add_argument("--data", default="datasets/phishing_dataset.csv")
    args = parser.parse_args()
    evaluate(args.data)
