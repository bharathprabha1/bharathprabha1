-- Each row in this view is one task with a fully observed 24-hour window.
-- The Python loader supplies UTC epoch seconds. The same query works with
-- integer epoch-second columns in PostgreSQL or SQLite.
CREATE TEMP VIEW task_results AS
WITH eligible AS (
    SELECT t.task_id, t.country, t.category, t.posted_s, p.window_s
    FROM tasks AS t
    CROSS JOIN parameters AS p
    WHERE t.posted_s + p.window_s <= p.cutoff_s
), ranked AS (
    SELECT e.task_id, o.offer_id, o.sent_s,
           ROW_NUMBER() OVER (
               PARTITION BY e.task_id ORDER BY o.sent_s, o.offer_id
           ) AS offer_number,
           COUNT(*) OVER (PARTITION BY e.task_id) AS offers_in_window
    FROM eligible AS e
    JOIN offers AS o ON o.task_id = e.task_id
    WHERE o.sent_s BETWEEN e.posted_s AND e.posted_s + e.window_s
)
SELECT e.task_id, e.country, e.category,
       COALESCE(r.offers_in_window, 0) AS offers_in_window,
       (r.sent_s - e.posted_s) / 60.0 AS first_minutes,
       CASE WHEN r.offer_id IS NULL THEN 1 ELSE 0 END AS no_offer
FROM eligible AS e
LEFT JOIN ranked AS r ON e.task_id = r.task_id AND r.offer_number = 1;
