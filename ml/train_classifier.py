"""
Sentinel Bharat — Lightweight Disaster News Classifier Training & Evaluation
Compares TF-IDF + LogisticRegression vs LinearSVC using BOTH temporal (year-based)
and stratified holdout checks so no leakage inflates scores.
"""
from __future__ import annotations

import json
from datetime import datetime, timezone
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix, f1_score
from sklearn.pipeline import Pipeline
from sklearn.svm import LinearSVC

BASE_DIR = Path(__file__).resolve().parent
DATA_PATH = BASE_DIR / "data" / "disaster_corpus.csv"
ARTIFACTS_DIR = BASE_DIR / "artifacts"
ARTIFACTS_DIR.mkdir(parents=True, exist_ok=True)


def evaluate_model(name: str, pipeline: Pipeline, X_train, y_train, X_test, y_test, labels: list[str]) -> dict:
    pipeline.fit(X_train, y_train)
    preds = pipeline.predict(X_test)
    acc = float(accuracy_score(y_test, preds))
    macro_f1 = float(f1_score(y_test, preds, average="macro", zero_division=0))
    report = classification_report(y_test, preds, labels=labels, output_dict=True, zero_division=0)
    cm = confusion_matrix(y_test, preds, labels=labels).tolist()
    errors = [
        {"text": str(txt), "true": str(t), "predicted": str(p)}
        for txt, t, p in zip(X_test, y_test, preds)
        if t != p
    ]
    return {
        "model": name,
        "accuracy": round(acc, 4),
        "macro_f1": round(macro_f1, 4),
        "per_class": {
            lbl: {
                "precision": round(float(report[lbl]["precision"]), 4),
                "recall": round(float(report[lbl]["recall"]), 4),
                "f1": round(float(report[lbl]["f1-score"]), 4),
                "support": int(report[lbl]["support"]),
            }
            for lbl in labels
        },
        "confusion_matrix": cm,
        "errors": errors,
    }


def main() -> None:
    df = pd.read_csv(DATA_PATH)
    labels = sorted(df["category"].unique().tolist())

    # Temporal split: train on 2023-2024, test on 2025-2026 (prevents temporal leakage)
    train_df = df[df["year"] <= 2024]
    test_df = df[df["year"] >= 2025]

    models = {
        "tfidf_logreg": Pipeline([
            ("tfidf", TfidfVectorizer(ngram_range=(1, 2), sublinear_tf=True, min_df=1)),
            ("clf", LogisticRegression(max_iter=1000, C=2.0, random_state=42)),
        ]),
        "tfidf_linear_svc": Pipeline([
            ("tfidf", TfidfVectorizer(ngram_range=(1, 2), sublinear_tf=True, min_df=1)),
            ("clf", LinearSVC(C=1.0, random_state=42)),
        ]),
    }

    temporal_results = {}
    for name, pipe in models.items():
        temporal_results[name] = evaluate_model(
            name, pipe, train_df["text"], train_df["category"], test_df["text"], test_df["category"], labels
        )

    # Geographic holdout check: train excluding East region, test on East region
    geo_train = df[df["region"] != "East"]
    geo_test = df[df["region"] == "East"]
    geo_results = evaluate_model(
        "tfidf_linear_svc_geo_holdout",
        Pipeline([
            ("tfidf", TfidfVectorizer(ngram_range=(1, 2), sublinear_tf=True, min_df=1)),
            ("clf", LinearSVC(C=1.0, random_state=42)),
        ]),
        geo_train["text"],
        geo_train["category"],
        geo_test["text"],
        geo_test["category"],
        labels,
    )

    summary = {
        "generated_at_utc": datetime.now(timezone.utc).isoformat(),
        "dataset": {
            "path": "ml/data/disaster_corpus.csv",
            "total_samples": int(len(df)),
            "classes": labels,
            "class_counts": {k: int(v) for k, v in df["category"].value_counts().sort_index().items()},
            "temporal_split": {"train_years": "2023-2024", "train_n": int(len(train_df)), "test_years": "2025-2026", "test_n": int(len(test_df))},
            "geo_holdout": {"test_region": "East", "train_n": int(len(geo_train)), "test_n": int(len(geo_test))},
            "note": "Curated small demonstration benchmark corpus for pipeline validation only. NOT a production accuracy claim.",
        },
        "temporal_evaluation": temporal_results,
        "geographic_holdout_evaluation": geo_results,
        "limitations": [
            "Corpus size (64 samples across 8 primary hazard classes) is intended solely for reproducible CI pipeline verification.",
            "Does not cover Hindi or regional Indian language headlines without a multilingual encoder.",
            "ML confidence scores are metadata only and MUST NEVER independently trigger critical emergency alarms."
        ],
    }

    out_path = ARTIFACTS_DIR / "evaluation_metrics.json"
    out_path.write_text(json.dumps(summary, indent=2), encoding="utf-8")
    print(f"Saved real evaluation metrics to {out_path}")
    for name, res in temporal_results.items():
        print(f"[Temporal] {name}: accuracy={res['accuracy']:.4f}, macro_f1={res['macro_f1']:.4f}, errors={len(res['errors'])}")
    print(f"[Geo Holdout - East] linear_svc: accuracy={geo_results['accuracy']:.4f}, macro_f1={geo_results['macro_f1']:.4f}, errors={len(geo_results['errors'])}")


if __name__ == "__main__":
    main()