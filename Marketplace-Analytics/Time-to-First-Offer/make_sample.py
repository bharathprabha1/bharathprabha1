"""Create the fixed teaching example. This file contains no marketplace records."""
import csv
from datetime import datetime, timedelta, timezone
from pathlib import Path
from random import Random

folder = Path(__file__).parent / "data"
folder.mkdir(exist_ok=True)
rng = Random(2027)
cutoff = datetime(2026, 11, 1, tzinfo=timezone.utc)
# For each country and category, choose total tasks and tasks with no offer in 24h.
# These counts deliberately make the aggregate and within-category comparisons reverse.
design = [
    ("India", "Repairs", 120, 36), ("Canada", "Repairs", 40, 13),
    ("India", "Moving", 60, 12), ("Canada", "Moving", 40, 9),
    ("India", "Cleaning", 40, 4), ("Canada", "Cleaning", 60, 7),
    ("India", "Tutoring", 20, 1), ("Canada", "Tutoring", 100, 7),
]
rows = []
for country, category, count, missed in design:
    rows += [(country, category, j >= missed) for j in range(count)]
rng.shuffle(rows)
tasks, offers = [], []
late_added = False
on_boundary = False
for i,(country, category, matched) in enumerate(rows, 1):
    task = f"T{i:04d}"
    posted = cutoff - timedelta(minutes=rng.randint(2881, 31*1440))
    tasks.append([task, country if i%9 else " "+country.lower()+" ", category, posted.isoformat()])
    waits = []
    if matched:
        base = {"Repairs":102,"Moving":76,"Cleaning":53,"Tutoring":31}[category]
        first = min(1290, max(1, round(rng.lognormvariate(0,0.97)*base)))
        if not on_boundary:
            first, on_boundary = 1440, True
        waits = [first]
        for j in range(rng.choice([0,0,1,1,2,3])):
            waits.append(first + rng.randint(1,1100))
    elif i%4 == 0 or not late_added:
        waits, late_added = [rng.randint(1441,2450)], True
    for wait in waits:
        sent = posted + timedelta(minutes=wait)
        offers.append([f"O{len(offers)+1:04d}",task,sent.isoformat()])
# Eight more postings are too recent for a fair 24-hour comparison.
for j in range(8):
    posted = cutoff - timedelta(hours=2*j+1)
    tasks.append([f"T{481+j:04d}", "Canada" if j%2 else "India", "Moving",posted.isoformat()])
# Simulate overlapping exports.
offers.extend([row[:] for row in offers[:6]])
rng.shuffle(offers)
for name, header, data in (("tasks", ["task_id","country","category","posted_utc"], tasks),
                           ("offers",["offer_id","task_id","sent_utc"],offers)):
    with (folder/f"{name}.csv").open("w", newline="", encoding="utf-8") as f:
        writer=csv.writer(f)
        writer.writerow(header)
        writer.writerows(data)
