"""
PhishGuard ML Training Pipeline
================================
Usage:
    cd phishguard/ml
    python src/training/train.py

Trains a Random Forest on TF-IDF + hand-crafted features,
saves model artefacts and metrics.json to ml/models/.
"""
from __future__ import annotations

import json
import logging
import os
import sys
import time
from pathlib import Path

import joblib
import nltk
import numpy as np
import pandas as pd
from scipy.sparse import hstack, csr_matrix
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics import (
    accuracy_score, classification_report,
    confusion_matrix, f1_score, precision_score,
    recall_score, roc_auc_score,
)
from sklearn.model_selection import StratifiedKFold, train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import LabelEncoder

# Ensure project root is in path
sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "backend"))

from ml.src.features.engineer import extract_numeric_features

logging.basicConfig(level=logging.INFO, format="%(asctime)s │ %(levelname)s │ %(message)s")
logger = logging.getLogger("phishguard.train")

# ── Paths ─────────────────────────────────────────────────
ROOT        = Path(__file__).resolve().parents[2]
DATA_PATH   = ROOT / "datasets" / "phishing_dataset.csv"
MODELS_DIR  = ROOT / "models"
MODEL_PATH  = MODELS_DIR / "phishing_model.joblib"
VEC_PATH    = MODELS_DIR / "tfidf_vectorizer.joblib"
LE_PATH     = MODELS_DIR / "label_encoder.joblib"
METRICS_PATH = MODELS_DIR / "metrics.json"

MODELS_DIR.mkdir(exist_ok=True)


def download_nltk_resources() -> None:
    for resource in ["stopwords", "punkt", "wordnet"]:
        try:
            nltk.download(resource, quiet=True)
        except Exception:
            pass


def load_dataset(path: Path) -> pd.DataFrame:
    logger.info("Loading dataset from %s", path)
    df = pd.read_csv(path)

    # Normalise column names
    df.columns = df.columns.str.lower().str.strip()
    if "text" not in df.columns:
        # Try common alternatives
        for col in ["email", "body", "content", "message"]:
            if col in df.columns:
                df = df.rename(columns={col: "text"})
                break
    if "label" not in df.columns:
        for col in ["class", "category", "type", "spam"]:
            if col in df.columns:
                df = df.rename(columns={col: "label"})
                break

    # Normalise labels
    df["label"] = df["label"].astype(str).str.lower().str.strip()
    df["label"] = df["label"].replace({
        "spam": "phishing", "1": "phishing", "0": "legitimate",
        "ham": "legitimate", "safe": "legitimate",
    })
    df = df[df["label"].isin(["phishing", "legitimate"])].copy()
    df = df.dropna(subset=["text", "label"]).reset_index(drop=True)

    logger.info(
        "Dataset loaded: %d samples | phishing=%d | legitimate=%d",
        len(df),
        (df["label"] == "phishing").sum(),
        (df["label"] == "legitimate").sum(),
    )
    return df


def build_feature_matrix(texts: pd.Series, vectorizer: TfidfVectorizer, fit: bool = True):
    """Combine TF-IDF sparse matrix with numeric features."""
    if fit:
        tfidf_matrix = vectorizer.fit_transform(texts)
    else:
        tfidf_matrix = vectorizer.transform(texts)

    numeric_df = extract_numeric_features(texts)
    numeric_sparse = csr_matrix(numeric_df.values.astype(float))

    return hstack([tfidf_matrix, numeric_sparse])


def evaluate(model, X_test, y_test, label_encoder: LabelEncoder) -> dict:
    y_pred  = model.predict(X_test)
    y_proba = model.predict_proba(X_test)[:, 1]

    cm = confusion_matrix(y_test, y_pred)
    tn, fp, fn, tp = cm.ravel()

    # Feature importance (top 20 TF-IDF + numeric)
    importances = model.feature_importances_
    top_idx     = np.argsort(importances)[::-1][:20]

    metrics = {
        "accuracy":   round(accuracy_score(y_test, y_pred), 4),
        "precision":  round(precision_score(y_test, y_pred, pos_label=1), 4),
        "recall":     round(recall_score(y_test, y_pred, pos_label=1), 4),
        "f1_score":   round(f1_score(y_test, y_pred, pos_label=1), 4),
        "roc_auc":    round(roc_auc_score(y_test, y_proba), 4),
        "confusion_matrix": {
            "true_negative":  int(tn),
            "false_positive": int(fp),
            "false_negative": int(fn),
            "true_positive":  int(tp),
        },
        "feature_importance": [
            {"feature": f"feature_{i}", "importance": round(float(importances[i]), 6)}
            for i in top_idx
        ],
    }

    logger.info("📊 Accuracy : %.4f", metrics["accuracy"])
    logger.info("📊 Precision: %.4f", metrics["precision"])
    logger.info("📊 Recall   : %.4f", metrics["recall"])
    logger.info("📊 F1 Score : %.4f", metrics["f1_score"])
    logger.info("📊 ROC-AUC  : %.4f", metrics["roc_auc"])
    logger.info("📊 Confusion Matrix: TN=%d FP=%d FN=%d TP=%d", tn, fp, fn, tp)

    return metrics


def train() -> None:
    download_nltk_resources()

    if not DATA_PATH.exists():
        logger.error("❌ Dataset not found at %s", DATA_PATH)
        logger.error("   Please place your CSV at ml/datasets/phishing_dataset.csv")
        logger.error("   See ml/datasets/README.md for dataset instructions.")
        sys.exit(1)

    df = load_dataset(DATA_PATH)

    # Encode labels: legitimate=0, phishing=1
    le = LabelEncoder()
    y  = le.fit_transform(df["label"])

    X_train_text, X_test_text, y_train, y_test = train_test_split(
        df["text"], y, test_size=0.2, random_state=42, stratify=y
    )

    logger.info("Building TF-IDF + numeric feature matrix …")
    vectorizer = TfidfVectorizer(
        max_features  = 15_000,
        ngram_range   = (1, 2),
        sublinear_tf  = True,
        min_df        = 2,
        strip_accents = "unicode",
        analyzer      = "word",
    )

    X_train = build_feature_matrix(X_train_text, vectorizer, fit=True)
    X_test  = build_feature_matrix(X_test_text,  vectorizer, fit=False)

    logger.info("Training RandomForestClassifier …")
    t0 = time.perf_counter()
    model = RandomForestClassifier(
        n_estimators     = 300,
        max_depth        = 25,
        min_samples_leaf = 2,
        class_weight     = "balanced",
        n_jobs           = -1,
        random_state     = 42,
    )
    model.fit(X_train, y_train)
    logger.info("Training completed in %.1fs", time.perf_counter() - t0)

    metrics = evaluate(model, X_test, y_test, le)
    metrics["training_samples"] = int(len(y_train))
    metrics["test_samples"]     = int(len(y_test))

    # ── Save artefacts ────────────────────────────────────
    joblib.dump(model,      MODEL_PATH)
    joblib.dump(vectorizer, VEC_PATH)
    joblib.dump(le,         LE_PATH)

    with open(METRICS_PATH, "w") as f:
        json.dump(metrics, f, indent=2)

    logger.info("✅ Model saved to       %s", MODEL_PATH)
    logger.info("✅ Vectorizer saved to  %s", VEC_PATH)
    logger.info("✅ Metrics saved to     %s", METRICS_PATH)


if __name__ == "__main__":
    train()
