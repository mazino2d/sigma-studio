# Roadmap: Data science (`ds`)

Each episode covers one idea in about a minute of 9:16 video, for YouTube Shorts and Facebook Reels. Episodes are produced in order.

Each episode follows the same arc:

1. A hook question.
2. One situation at [Sigma Bank](../universe.md), with one character.
3. The idea, shown with a visual.
4. A one-line takeaway.
5. The series outro.

The tone is gentle sharing for people who do not work with data. Use few terms and keep the pace slow. Add a "common trap" beat only when the episode needs one.

The takeaway sums up this episode only; it does not tease the next one. Short-form viewers watch episodes alone and out of order, and a teaser for a specific episode reads as a jump. Every episode ends with the same outro:

> Mỗi tập, một câu hỏi thật ở Sigma Bank, và cách dữ liệu trả lời nó. Theo dõi để xem tiếp nhé.

On screen: an outro card, "Data Science ở Sigma Bank" with "Theo dõi để xem tiếp", and Sigma waving.

Episodes marked *(Manim)* need a math animation. Manim is not wired into the pipeline yet.

## Season 1: Thinking with data

| Id | Episode |
| --- | --- |
| `ds-s01e01` | What does a data scientist at a bank do all day? |
| `ds-s01e02` | How "average balance" lies: mean vs median |
| `ds-s01e03` | Standard deviation: why An and Bình spend so differently |
| `ds-s01e04` | Skewed distributions: income, balances, loan amounts |
| `ds-s01e05` | Outliers: VIP customer, system bug, or fraud? |
| `ds-s01e06` | Correlation vs causation: do card users churn less? |
| `ds-s01e07` | Simpson's paradox in loan approval rates |
| `ds-s01e08` | Survivorship bias: looking only at approved loans |
| `ds-s01e09` | Ask the right question before opening SQL |

## Season 2: Probability and statistics

| Id | Episode |
| --- | --- |
| `ds-s02e01` | What is a probability of default? |
| `ds-s02e02` | Conditional probability: one missed payment, then what? |
| `ds-s02e03` | Bayes: a fraud alert fired, is it really fraud? |
| `ds-s02e04` | The law of large numbers: why a bank can carry risk |
| `ds-s02e05` | The central limit theorem *(Manim)* |
| `ds-s02e06` | Compound interest *(Manim)* |
| `ds-s02e07` | Confidence intervals |
| `ds-s02e08` | What a p-value really means |
| `ds-s02e09` | Type I and type II errors: blocking good customers vs letting fraud through |
| `ds-s02e10` | A/B testing the account-opening screen |
| `ds-s02e11` | The peeking trap in A/B tests |

## Season 3: Data and funnels

| Id | Episode |
| --- | --- |
| `ds-s03e01` | The funnel from app open to disbursement |
| `ds-s03e02` | Missing values: the empty income field |
| `ds-s03e03` | Duplicates: one person, three accounts |
| `ds-s03e04` | EDA on transaction data |
| `ds-s03e05` | Dashboards and charts that lie |
| `ds-s03e06` | Categorical features: occupation, province |
| `ds-s03e07` | Features from transactions: payday, frequency, recency |
| `ds-s03e08` | Data leakage: predicting late payment with late-payment data |
| `ds-s03e09` | Cohort analysis: where are January's new customers today? |

## Season 4: Machine learning and credit scoring

| Id | Episode |
| --- | --- |
| `ds-s04e01` | How a machine "scores" a customer |
| `ds-s04e02` | Linear regression: predicting income |
| `ds-s04e03` | Loss functions |
| `ds-s04e04` | Gradient descent *(Manim)* |
| `ds-s04e05` | Logistic regression: the first credit score |
| `ds-s04e06` | Train, validation, test, and splitting by time |
| `ds-s04e07` | Overfitting |
| `ds-s04e08` | Bias and variance |
| `ds-s04e09` | Regularization |
| `ds-s04e10` | Cross-validation |
| `ds-s04e11` | WoE and scorecards: the classic way banks score |
| `ds-s04e12` | Reject inference: we never see how rejected applicants would have repaid |

## Season 5: Evaluating models

| Id | Episode |
| --- | --- |
| `ds-s05e01` | 99.9% accuracy and useless: imbalanced fraud data |
| `ds-s05e02` | The confusion matrix |
| `ds-s05e03` | Precision and recall |
| `ds-s05e04` | ROC, AUC and Gini |
| `ds-s05e05` | The KS statistic |
| `ds-s05e06` | Choosing the approval cut-off: approvals vs bad debt |
| `ds-s05e07` | Calibration: does a 5% predicted default rate mean 5%? |
| `ds-s05e08` | PSI: has our customer population shifted? |
| `ds-s05e09` | From model to money: expected profit |

## Season 6: Algorithms

| Id | Episode |
| --- | --- |
| `ds-s06e01` | Decision trees: approval rules a human can read |
| `ds-s06e02` | Random forests |
| `ds-s06e03` | Gradient boosting |
| `ds-s06e04` | K-means: customer segments |
| `ds-s06e05` | PCA *(Manim)* |
| `ds-s06e06` | Anomaly detection: a strange transaction at 3 a.m. |
| `ds-s06e07` | Transaction graphs: catching money-mule rings |
| `ds-s06e08` | Recommendations: who should be offered a credit card? |
| `ds-s06e09` | Survival analysis: when will a customer churn or default? |

## Season 7: Time series

| Id | Episode |
| --- | --- |
| `ds-s07e01` | Trend, seasonality, paydays and Tết |
| `ds-s07e02` | Forecasting transaction volume |
| `ds-s07e03` | Forecasting cash and liquidity needs |
| `ds-s07e04` | Spotting incidents in a time series: a sudden drop in transactions |
| `ds-s07e05` | The random-split trap |

## Season 8: Modern AI

| Id | Episode |
| --- | --- |
| `ds-s08e01` | Neural networks *(Manim)* |
| `ds-s08e02` | eKYC: matching a face to an ID card |
| `ds-s08e03` | OCR on documents |
| `ds-s08e04` | Deepfakes and liveness checks |
| `ds-s08e05` | Embeddings |
| `ds-s08e06` | LLMs and customer-service chatbots |
| `ds-s08e07` | RAG over product terms and conditions |
| `ds-s08e08` | AI agents in a bank: risks and limits |

## Season 9: Data science in the real world

| Id | Episode |
| --- | --- |
| `ds-s09e01` | Putting a scoring model into production |
| `ds-s09e02` | Model drift |
| `ds-s09e03` | Explaining a rejection: SHAP, and the customer's right to a reason |
| `ds-s09e04` | Fairness: is the model biased by region or gender? |
| `ds-s09e05` | Monitoring and champion–challenger |
| `ds-s09e06` | Customer data privacy |
| `ds-s09e07` | Telling a data story to the executive team |

## Side series

Short episodes slotted between seasons.

| Series | Idea |
| --- | --- |
| Scam of the week | X tries a trick, Sigma exposes it (about 30 seconds) |
| Bank DS interview | One common interview question and how to answer it |
| Product in a minute | Real interest rates, credit cards, instalments |
