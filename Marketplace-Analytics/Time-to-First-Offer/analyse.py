"""Reproduce the analysis using local CSV files. No accounts or network required."""
from pathlib import Path
import sqlite3
import pandas as pd
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

ROOT = Path(__file__).resolve().parent
OUT = ROOT / "results"
OUT.mkdir(exist_ok=True)
CUTOFF = pd.Timestamp("2026-11-01", tz="UTC")
HOURS = 24
tasks = pd.read_csv(ROOT / "data/tasks.csv")
raw = pd.read_csv(ROOT / "data/offers.csv")
tasks["country"] = tasks["country"].str.strip().str.title()
offers = raw.drop_duplicates().copy()
assert not tasks.isna().any().any() and not offers.isna().any().any()
assert tasks.task_id.is_unique and offers.offer_id.is_unique, "Inspect conflicting IDs"
assert set(offers.task_id) <= set(tasks.task_id), "Unlinked offers"
assert set(tasks.country) == {"India","Canada"}
for df, field, output in [(tasks, "posted_utc", "posted_s"), (offers, "sent_utc", "sent_s")]:
    dates = pd.to_datetime(df[field], utc=True, errors="raise")
    assert dates.max() <= CUTOFF
    df[output] = (dates - pd.Timestamp("1970-01-01",tz="UTC")) // pd.Timedelta(seconds=1)

params = pd.DataFrame({"cutoff_s":[int(CUTOFF.timestamp())], "window_s":[HOURS*3600]})
with sqlite3.connect(":memory:") as db:
    for key, df in [("tasks",tasks), ("offers",offers), ("parameters",params)]:
        df.to_sql(key, db, index=False)
    db.executescript((ROOT/"first_offers.sql").read_text(encoding="utf-8"))
    detail = pd.read_sql_query("SELECT * FROM task_results ORDER BY task_id",db)
    segments = pd.read_sql_query((ROOT/"summary.sql").read_text(encoding="utf-8"),db)

# Independent check with pandas. A missing wait must remain missing, never zero.
mature = tasks[tasks.posted_s + HOURS*3600 <= CUTOFF.timestamp()]
events = offers.merge(mature, on="task_id",validate="many_to_one")
events["wait"] = (events.sent_s - events.posted_s)/60
observed = events[events.wait.between(0,HOURS*60)]
check = observed.groupby("task_id").wait.agg(["size","min"]).reindex(mature.task_id)
sql = detail.set_index("task_id").sort_index()
check = check.sort_index()
assert sql.index.is_unique and sql.index.equals(check.index)
assert sql.offers_in_window.eq(check["size"].fillna(0)).all()
pd.testing.assert_series_equal(sql.first_minutes, check["min"], check_names=False, check_dtype=False)
assert sql.no_offer.eq(check["min"].isna().astype(int)).all()
assert segments.tasks.sum() == len(mature) and segments.offers.sum()==len(observed)
assert segments.no_offer_tasks.sum()==sql.no_offer.sum()
assert len(check) and set(segments.groupby("country").size())=={4}

countries = detail.groupby("country").agg(
    tasks=("task_id","size"), offers=("offers_in_window","sum"),
    no_offer_tasks=("no_offer","sum"), median_wait_minutes=("first_minutes","median"))
countries["no_offer_pct"] = 100*countries.no_offer_tasks/countries.tasks
rates = segments.pivot(index="category",columns="country",values="no_offer_pct")
assert not rates.isna().any().any()
countries["equal_mix_pct"] = rates.mean()
for key, frame in [("task_results",detail),("by_category",segments),("by_country",countries.reset_index())]:
    frame.to_csv(OUT/f"{key}.csv",index=False,float_format="%.5f")
print(f"{len(raw)} raw offers, {len(raw)-len(offers)} duplicate exports removed, "
      f"{len(offers)-len(observed)} offers outside the window.")
print(f"{len(tasks)} posted, {len(tasks)-len(mature)} too recent, {len(mature)} eligible.")
print(countries.round(2).to_string())
print(rates.round(2).to_string())
print("Per-task waits, flags and offer counts agree between SQL and pandas.")

fig, ax = plt.subplots(figsize=(8,4.6))
countries.loc[["India","Canada"],["no_offer_pct","equal_mix_pct"]].T.rename(
    index={"no_offer_pct":"Observed mix","equal_mix_pct":"Equal category weights"}
).plot.bar(ax=ax,rot=0,color=["#13455A","#198878"],width=.64,zorder=3)
for bars in ax.containers:
    ax.bar_label(bars,fmt="%.2f%%",padding=4)
ax.set_ylim(0,max(countries.no_offer_pct.max(),countries.equal_mix_pct.max())*1.35)
ax.set_ylabel("Share of tasks (%)")
ax.grid(axis="y",color="#E6EAEF")
ax.spines[["top","right","left","bottom"]].set_visible(False)
ax.set_title(f"Tasks without an offer in {HOURS} hours",loc="left",fontsize=16,weight="bold")
ax.legend(title=None,ncol=2,frameon=False,loc="upper right")
fig.text(.1,.02,"Synthetic exercise. The equal mix assigns 25% to each of four categories.",fontsize=9)
fig.tight_layout(rect=(0,.06,1,1))
fig.savefig(OUT/"comparison.png",dpi=160)
