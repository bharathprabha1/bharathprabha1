# Marketplace Analytics – Time to First Offer

**How long do people wait for a first offer, and which tasks go unanswered?** In this synthetic marketplace, 89 of 480 tasks received no offer within 24 hours. Repairs accounted for 49 of those 89 tasks.

[One-page analysis](Taskly_First_Offer_Analysis.pdf) · [Excel dashboard](FirstOffer.xlsx) · [SQL query](first_offers.sql) · [Python analysis](analyse.py)

## Why the country comparison flips

India had a higher overall share of unanswered tasks than Canada, even though its rate was lower in [every service category](results/by_category.csv). The reason is the mix of work. Repairs had the highest rate of unanswered tasks in both samples. They made up half of all posts in India and only one sixth in Canada.

![The share of tasks without an offer was 22.08% in India and 15.00% in Canada. At equal category weights, it was 16.25% in India and 18.42% in Canada.](results/comparison.png)

| Sample | Eligible tasks | No offer in 24h | Median wait for a first offer¹ | No offer with equal category weights² |
| --- | ---: | ---: | ---: | ---: |
| India | 240 | 53 (22.08%) | 63 min | 16.25% |
| Canada | 240 | 36 (15.00%) | 43.5 min | 18.42% |

¹ The median includes only tasks that received an offer within the window. A task with no offer has no observed wait time.

² Each of the four categories receives 25% of the weight in both samples. This reversal is an example of Simpson’s paradox.

**What to check next.** Before changing prices across a country, count how many qualified local providers saw each repair task. If few saw it, test wider distribution. For posts with many views and no offers, review the work description and suggested price. The sample has no provider views or prices, so these are hypotheses to test.

## How the numbers were checked

1. Clean country labels in [tasks.csv](data/tasks.csv) and remove six duplicate rows from [offers.csv](data/offers.csv). Check that IDs are unique and every offer belongs to a task.
2. Keep 480 of 488 posts with a full day of follow-up as of 1 November 2026 at 00:00 UTC. Of 885 distinct offers, 853 arrived between posting and the 24-hour mark, inclusive.
3. Rank offers with `ROW_NUMBER()` by time and offer ID within each task. Keep the first offer in the `LEFT JOIN` condition so posts without offers stay in the denominator.
4. Compare the [SQL summary](summary.sql) with a separate pandas calculation. The script checks every task ID, offer count, first wait and no-offer flag. Both calculations share the same input, so neither can detect a missing export.

[Task-level results](results/task_results.csv) · [Country totals](results/by_country.csv) · [Service breakdown](results/by_category.csv)

## Explore the workbook

Download [FirstOffer.xlsx](FirstOffer.xlsx) and enter a task ID in cell **C24** on **Dashboard**. Try `T0001` for a task with no qualifying offer, `T0002` for one exactly at 24 hours and `T0003` for two offers with a first wait of 111 minutes. The **Pivot** sheet shows how each country’s category mix differs.

## Reproduce the analysis

Run these commands in the folder containing `analyse.py` with Python installed.

```sh
python -m pip install -r requirements.txt
python analyse.py
```

The script runs SQL in an in-memory SQLite database, checks the output with pandas and writes three CSVs and a Matplotlib chart to `results/`. The workbook and PDF are snapshots of the original run.

**Data source.** This AI-assisted case study uses a [seeded generator](make_sample.py) that deliberately varies the category mix to illustrate the reversal. Running `python make_sample.py` replaces both sample CSVs. All tasks and offers are fictional. No Taskly customer or business data was used.
