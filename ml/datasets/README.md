# Datasets

Place your phishing dataset CSV files here.

## Expected format

The training pipeline (`ml/src/training/train.py`) expects a file named:

```
ml/datasets/phishing_dataset.csv
```

### Required columns

| Column  | Type   | Values                  |
|---------|--------|-------------------------|
| `text`  | string | Raw email body / content |
| `label` | string | `phishing` or `legitimate` |

## Recommended public datasets

1. **Nazario Phishing Corpus** — https://monkey.org/~jose/phishing/
2. **SpamAssassin Public Corpus** — https://spamassassin.apache.org/old/publiccorpus/
3. **Enron Email Dataset** — https://www.cs.cmu.edu/~./enron/
4. **UCI Spambase** — https://archive.ics.uci.edu/ml/datasets/spambase
5. **Kaggle Phishing Email Dataset** — https://www.kaggle.com/datasets/naserabdullahalam/phishing-email-dataset

## Minimum recommended size
- ≥ 5,000 samples (balanced: ~50% phishing, ~50% legitimate)
- The pipeline will auto-balance via stratified split
