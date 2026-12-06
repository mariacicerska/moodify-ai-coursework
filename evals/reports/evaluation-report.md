# Moodify AI Evaluation Report

## Evaluation Configuration

- Dataset: `evals/dataset.json`
- Evaluation script: `scripts/evaluate.ts`
- Model: `gemini-3.5-flash-lite`
- Evaluation cases: 30

## Results

| Metric | Result |
|---|---:|
| Total cases | 30 |
| Passed cases | 28 |
| Failed cases | 2 |
| Accuracy | 93.33% |
| Target accuracy | 80% |
| Target achieved | Yes |

## Evaluation Method

Each case compares the predicted mood and energy with the expected values in the reference dataset.

Accuracy is calculated as:

`(Passed cases / Total cases) × 100%`

The reported accuracy measures mood and energy classification only. It does not measure music recommendation relevance.

## Conclusion

The system achieved 93.33% classification accuracy on the 30-case reference dataset, exceeding the target of 80% by 13.33 percentage points.

Two cases failed. Their individual causes must be established from the actual evaluation output before assigning error categories.

## Reproducibility

Run from the project root:

`node --env-file=.env.local --import tsx scripts/evaluate.ts`

A valid `GEMINI_API_KEY` must be configured locally. Credentials must not be committed to the repository.

## Measurement Limitations

This report does not include median latency, actual token usage, or per-request cost. Those metrics require provider traces and must not be inferred from the classification accuracy.
