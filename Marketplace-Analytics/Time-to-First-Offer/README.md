# Marketplace Analytics – Time to First Offer

**Which tasks should the team investigate first?** Repairs accounted for one third of posts (160 of 480) and **55% of tasks still waiting for an offer after 24 hours** (49 of 89) in this synthetic marketplace.

[One-page report](Taskly_First_Offer_Analysis.pdf) · [Excel dashboard](FirstOffer.xlsx) · [SQL](first_offers.sql) · [Python](analyse.py) · [Task-level results](results/task_results.csv)

## How long did posters wait?

| Market | Eligible tasks | No offer within 24h | Median wait for first offer |
| --- | ---: | ---: | ---: |
| India | 240 | 53 (22.08%) | 63 min |
| Canada | 240 | 36 (15.00%) | 43.5 min |
| **Combined** | **480** | **89 (18.54%)** | **51 min** |

The median covers the 391 tasks that received an offer within 24 hours. The no-offer rate includes all 480 eligible tasks.

**Did the other 89 tasks ever get an offer?** For 21, the first offer came after 24 hours. The other 68 were still unanswered when the export ended. Their eventual outcome is unknown.

## Why the country comparison reverses

India’s no-offer rate was 7.08 percentage points higher overall, yet lower in [every service category](results/by_category.csv). Repairs had the highest no-offer rate in both markets. They made up half the Indian sample (120 of 240) and one sixth of the Canadian sample (40 of 240).

![After 24 hours, 22.08% of tasks in India and 15.00% in Canada had no offer. With equal category weights, the rates were 16.25% and 18.42%.](results/comparison.png)

Giving cleaning, moving, repairs and tutoring 25% weight each reverses the comparison. India’s rate falls to **16.25%** and Canada’s rises to **18.42%**. This is Simpson’s paradox.

## What to test next

Before changing prices across a country, measure how many qualified local providers see each repair listing. The sample has no data on views or prices.

- **Low visibility.** Test showing listings to more nearby providers. Measure whether the share of repairs receiving an offer within 24 hours improves.
- **Many views, no offers.** Review job descriptions and compare suggested prices with offers on similar repairs.

## How the analysis works

1. **Set a fair window.** Of [488 posts](data/tasks.csv), eight were too recent for a full day of follow-up at 00:00 UTC on 1 November 2026. An offer at exactly 24 hours counts.
2. **Clean the export.** Removing six duplicate rows and 32 out-of-window offers from [891 records](data/offers.csv) left 853 qualifying offers.
3. **Count each task once.** [SQL](first_offers.sql) ranks offers by time and ID with `ROW_NUMBER()`. Keeping the first-offer filter inside the `LEFT JOIN` preserves the 89 unanswered tasks.
4. **Check the results.** A separate [pandas calculation](analyse.py) matched every task’s SQL wait, offer count and no-offer flag. Both methods rely on the same source records.

[SQL summary](summary.sql) · [Country results](results/by_country.csv) · [Service results](results/by_category.csv)

**Excel spot check.** Enter a task ID in [FirstOffer.xlsx](FirstOffer.xlsx) at `Dashboard!C24`. The exact-match `VLOOKUP` returns “No offer” for `T0001`, 1,440 minutes for `T0002` and 111 minutes for `T0003`, which received two offers. Check the **Pivot** sheet for each market’s service mix.

## Reproduce the analysis

If you already have the files, open the folder containing `analyse.py` and run the last two commands.

```sh
git clone https://github.com/bharathprabha1/bharathprabha1.git
cd bharathprabha1/Marketplace-Analytics/Time-to-First-Offer
python -m pip install -r requirements.txt
python analyse.py
```

Python runs the SQL in SQLite, validates the results with pandas and writes three CSVs and a Matplotlib chart to [results](results/). The Excel workbook and PDF are snapshots.

<details>
<summary>Reproduce the split between late offers and tasks still unanswered</summary>

Run `python -i analyse.py` in the project folder, then paste the following into the Python prompt.

```python
missed = detail.loc[detail["no_offer"] == 1, "task_id"]
late_ids = events.loc[events["wait"] > HOURS * 60, "task_id"]
received_later = missed.isin(late_ids)
print(int(received_later.sum()), int((~received_later).sum()))
```

Expected output is `21 68`. Of the 32 late offers, 11 went to tasks that already had an offer within 24 hours. The other 21 were first offers on 21 different tasks.

</details>

**Data source.** This AI-assisted case study uses [synthetic data](make_sample.py). The generator sets the category mix and unanswered counts to demonstrate the reversal. All tasks and offers are fictional. No Taskly customer or business data was used.
