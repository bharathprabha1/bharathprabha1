-- Preserve tasks with zero offers in the denominator.
SELECT country, category, COUNT(*) AS tasks,
       SUM(offers_in_window) AS offers,
       SUM(no_offer) AS no_offer_tasks,
       100.0 * SUM(no_offer) / COUNT(*) AS no_offer_pct,
       AVG(first_minutes) AS mean_wait_minutes
FROM task_results
GROUP BY country, category
ORDER BY country, category;
