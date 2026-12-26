# Model Card — Sentinel Bharat Disaster News Classifier

- **Script:** `ml/train_classifier.py`
- **Artifacts:** `ml/artifacts/evaluation_metrics.json`
- **Corpus:** `ml/data/disaster_corpus.csv` (64 curated samples across 8 hazard classes, years 2023–2026)
- **Models Evaluated:** TF-IDF (1–2 n-grams, sublinear TF) + LogisticRegression vs LinearSVC

## Measured Results (Reproducible, Zero Leakage)

| Model | Evaluation Split | Accuracy | Macro F1 | Errors |
|---|---|---:|---:|---:|
| TF-IDF + LogisticRegression | Temporal (train 2023–2024, test 2025–2026) | `0.7500` | `0.7291` | 8 |
| TF-IDF + LinearSVC | Temporal (train 2023–2024, test 2025–2026) | `0.8438` | `0.8354` | 5 |
| TF-IDF + LinearSVC | Geographic Holdout (unseen East India) | `0.7857` | `0.7197` | 3 |

## Intended Use & Limitations
- Used strictly as a **metadata tagging aid** for incoming news RSS headlines.
- **MUST NEVER** confirm a disaster or trigger a critical emergency alarm without corroboration from Tier 1/2/3 official or scientific sources.
- Does **not** claim to predict earthquakes or exact disaster timings.
- Small validation corpus covers English headlines only; multilingual Indic models are future work.