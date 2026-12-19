import { tpl, mod, tp, st } from './helpers.js';

export const DATA_AND_AI_TEMPLATES = [
  tpl({
    id: 'data-analyst',
    category: 'Data & AI',
    title: 'Data Analyst',
    shortTitle: 'Data Analyst',
    description: 'Complete Data Analyst roadmap divided into 3 priority tiers covering spreadsheets, SQL analytics, descriptive statistics, Python/Pandas, BI dashboards, A/B testing, and storytelling.',
    difficulty: 'beginner',
    tags: ['analytics', 'sql', 'bi', 'statistics', 'excel', 'pandas', 'tableau', 'powerbi'],
    version: 4,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority analyst core: spreadsheets, SQL querying & joins, window functions, data cleaning, descriptive statistics, KPI definition, and BI dashboards.', [
        tp('1. Spreadsheets Mastery (Excel / Google Sheets)', 'Lookups (XLOOKUP, INDEX/MATCH), Pivot Tables, conditional aggregations (SUMIFS, COUNTIFS), and clean sheet modeling.', { difficulty: 'beginner', hours: 2.5, badge: 'recommended' }, 'SPREADSHEETS', [
          st('XLOOKUP, INDEX/MATCH & VLOOKUP Caveats', 'Joining tables cleanly without brittle column-index breaks.', 'left', 'SPREADSHEETS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('SUMIFS, COUNTIFS & Conditional Logic', 'Multi-criteria aggregations and clean IFERROR handling.', 'left', 'SPREADSHEETS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Pivot Tables & Calculated Fields', 'Rapid multi-dimensional slicing and cohort summaries.', 'left', 'SPREADSHEETS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Power Query & Clean Sheet Modeling', 'Repeatable CSV imports and separating raw data from formulas.', 'left', 'SPREADSHEETS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Build a Monthly Revenue & Cohort Sheet', 'Use Pivot Tables, XLOOKUP, and dynamic charts.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('2. SQL Querying, Joins & Aggregations', 'SELECT, WHERE, GROUP BY, HAVING, INNER/LEFT joins, CASE WHEN, and COALESCE.', { difficulty: 'beginner', hours: 3.5, badge: 'recommended' }, 'SQL CORE', [
          st('Filtering, Grouping & HAVING', 'WHERE row filters vs HAVING group filters and execution order.', 'left', 'SQL CORE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Conditional Aggregation (CASE WHEN)', 'Pivoting counts and conversion rates in one scan.', 'left', 'SQL CORE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('INNER, LEFT & Anti-Joins', 'Preserving unmatched rows and handling NULLs with COALESCE.', 'left', 'SQL CORE', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
          st('Grain Awareness & Fan-Out Prevention', 'Verifying row counts before and after joining 1:N tables.', 'left', 'SQL CORE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Answer 10 Business Questions from an Orders DB', 'Verify row counts before and after every join.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
        ]),
        tp('3. SQL CTEs & Window Functions for Analytics', 'WITH pipelines, ROW_NUMBER, RANK, LAG/LEAD, running totals, and cohort retention SQL.', { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' }, 'SQL ANALYTICS', [
          st('Multi-Step CTE Pipelines (WITH)', 'Structuring funnel, deduplication, and retention queries cleanly.', 'left', 'SQL ANALYTICS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('ROW_NUMBER, RANK & DENSE_RANK', 'Deduplicating latest events and computing top-N per segment.', 'left', 'SQL ANALYTICS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('LAG & LEAD Period Comparisons', 'Computing MoM/WoW growth and session-to-session gaps.', 'left', 'SQL ANALYTICS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Running Totals & Rolling Windows', 'SUM/AVG OVER (ROWS BETWEEN 6 PRECEDING AND CURRENT ROW).', 'left', 'SQL ANALYTICS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Write a Monthly Cohort Retention & Funnel Query', 'Compute Day-1/7/30 retention percentages in SQL.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
        ]),
        tp('4. Data Cleaning & Quality Auditing', 'Missing values, duplicates, inconsistent dates/timezones, outliers, and sanity checks.', { difficulty: 'beginner', hours: 2.5, badge: 'recommended' }, 'DATA CLEANING', [
          st('Primary-Key Uniqueness & Duplicates', 'Detecting duplicate event IDs and fan-out bugs early.', 'left', 'DATA CLEANING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Null Spikes, Outliers & Sentinel Values', 'Spotting -1, 1970-01-01, and missing tracking events.', 'left', 'DATA CLEANING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Dates, Timezones & Currency Normalization', 'Aligning UTC timestamps and FX rates before aggregating.', 'left', 'DATA CLEANING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Reconciliation Against Source of Truth', 'Cross-checking dashboard revenue against Stripe/billing totals.', 'left', 'DATA CLEANING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Audit & Clean a Messy E-Commerce CSV', 'Document every anomaly, duplicate, and imputation rule.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('5. Descriptive Statistics & Distributions', 'Mean vs median (skewness), percentiles (p50, p90, p99), variance/IQR, and Simpson’s Paradox.', { difficulty: 'beginner', hours: 2.5, badge: 'recommended' }, 'STATISTICS', [
          st('Mean vs Median & Skewed Data', 'Why averages mislead on revenue/latency vs median + IQR.', 'left', 'STATISTICS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Percentiles (p50, p90, p95, p99)', 'Measuring tail behavior and customer experience accurately.', 'left', 'STATISTICS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Correlation vs Causation', 'Avoiding spurious trends and omitted-variable traps.', 'left', 'STATISTICS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Simpson’s Paradox & Confounders', 'Checking segment breakdowns before trusting aggregate trends.', 'left', 'STATISTICS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Analyze Skewed Order Values & Segment Trends', 'Check for Simpson’s Paradox across mobile vs desktop.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('6. Business Metrics, KPIs & Funnel Thinking', 'North Star metrics, AARRR funnel (Acquisition, Activation, Retention, Revenue, Referral), LTV, CAC, and churn.', { difficulty: 'beginner', hours: 2.5, badge: 'recommended' }, 'METRICS & KPIS', [
          st('Defining Unambiguous KPIs', 'Exact numerator, denominator, time window, and exclusion rules.', 'left', 'METRICS & KPIS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('AARRR Funnel & Conversion Rates', 'Measuring step-by-step drop-off from visit to retained user.', 'left', 'METRICS & KPIS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('SaaS Unit Economics (LTV, CAC, NRR, Churn)', 'Logo churn vs revenue churn and payback period.', 'left', 'METRICS & KPIS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Guardrail Metrics', 'Pairing conversion rate with refund, latency, and support-ticket guardrails.', 'left', 'METRICS & KPIS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Define a KPI Dictionary for a SaaS Product', 'Write exact SQL definitions for DAU, Churn, and Net Revenue Retention.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('7. Data Visualization & BI Dashboards (Tableau / Power BI / Looker)', 'Choosing the right chart, pre-attentive attributes, avoiding pie-chart/dual-axis clutter, and interactive filters.', { difficulty: 'beginner', hours: 3, badge: 'recommended' }, 'BI & VIZ', [
          st('Chart Selection & Visual Honesty', 'Bar vs line vs scatter vs heatmap; zero-baseline rules and colorblind-safe palettes.', 'left', 'BI & VIZ', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Eliminating Chartjunk & Clutter', 'Avoiding 3D charts, overloaded pie slices, and misleading dual axes.', 'left', 'BI & VIZ', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Executive Dashboard Hierarchy', 'Top-line KPIs -> trend -> breakdown -> actionable drill-down.', 'left', 'BI & VIZ', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Interactive Filters & Semantic Models', 'Cross-filtering, date granularity toggles, and clean DAX/LookML.', 'left', 'BI & VIZ', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Build an Interactive KPI Executive Dashboard', 'Include date range, segment filters, and clear annotations.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
        ]),
      ]),
      mod('Tier 2 · Should Master', 'Analytical depth: Python/Pandas EDA, A/B testing & inference, DuckDB/Polars, storytelling memos, and warehousing.', [
        tp('8. Python & Pandas for Exploratory Analysis (EDA)', 'DataFrames, groupby/agg, merge, pivot_table, handling datetimes, and Matplotlib/Seaborn/Plotly.', { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' }, 'PYTHON & PANDAS', [
          st('DataFrames, Filtering & Method Chaining', 'Vectorized column ops, .loc/.iloc, and avoiding slow .iterrows().', 'left', 'PYTHON & PANDAS', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
          st('GroupBy, Merge & Pivot Tables', 'Reshaping datasets and verifying merge cardinality (validate="many_to_one").', 'left', 'PYTHON & PANDAS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Datetime & String Vectorized Ops', '.dt accessors, resampling time series, and .str cleaning.', 'left', 'PYTHON & PANDAS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('EDA Plots (Seaborn / Plotly)', 'Histograms, box plots, scatter plots, and faceted comparisons.', 'left', 'PYTHON & PANDAS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Run a Full EDA Notebook on Public Sales/Churn Data', 'Surface top 3 drivers of churn with charts.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
        ]),
        tp('9. A/B Testing & Hypothesis Testing Basics', 'Null/alternative hypotheses, p-values, confidence intervals, sample size/power, and avoiding peeking.', { difficulty: 'intermediate', hours: 3, badge: 'recommended' }, 'EXPERIMENTATION', [
          st('Null Hypotheses, p-Values & Confidence Intervals', 'Practical significance vs statistical significance.', 'left', 'EXPERIMENTATION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Sample Size, MDE & Statistical Power', 'Estimating test duration before launching.', 'left', 'EXPERIMENTATION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('t-Test vs Chi-Square vs Mann-Whitney', 'Choosing the right test for conversion rates vs skewed revenue.', 'left', 'EXPERIMENTATION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Common Traps (Peeking, Novelty, SRM)', 'Sample Ratio Mismatch checks and fixed-horizon discipline.', 'left', 'EXPERIMENTATION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Analyze an A/B Test Dataset & Write Readout', 'Check SRM, compute lift + 95% CI, and recommend ship/no-ship.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
        ]),
        tp('10. Modern Local Analytics (DuckDB & Parquet)', 'Querying multi-GB Parquet/CSV files directly on your laptop with DuckDB SQL in milliseconds.', { difficulty: 'intermediate', hours: 2, badge: null }, 'DUCKDB', [
          st('Columnar Parquet vs CSV', 'Why Parquet + DuckDB crushes Pandas on multi-GB analytical scans.', 'left', 'DUCKDB', { difficulty: 'intermediate', hours: 0.5 }),
          st('DuckDB SQL + Python Integration', 'Querying Pandas/Polars DataFrames and S3 Parquet directly with SQL.', 'left', 'DUCKDB', { difficulty: 'intermediate', hours: 0.5 }),
          st('Friendly DuckDB SQL Extensions', 'EXCLUDE, REPLACE, PIVOT, and ASOF joins.', 'left', 'DUCKDB', { difficulty: 'beginner', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Query 10M+ Parquet Rows with DuckDB', 'Run window functions and export summary tables.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
        tp('11. Data Storytelling & Decision Memos', 'Pyramid Principle (Answer First), framing recommendations, quantifying impact, and presenting to executives.', { difficulty: 'beginner', hours: 2, badge: 'recommended' }, 'STORYTELLING', [
          st('BLUF (Bottom Line Up Front)', 'Leading with the decision and evidence rather than a diary of queries.', 'left', 'STORYTELLING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Quantifying Business Impact', 'Translating percentages into dollars, hours saved, or retained users.', 'left', 'STORYTELLING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Honest Caveats & Limitations', 'Stating sample bias, missing tracking, and confidence bounds upfront.', 'left', 'STORYTELLING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Write a 1-Page Decision Memo from an Analysis', 'Include headline takeaway, supporting chart, caveats, and next step.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('12. Data Warehouses, dbt & Semantic Layers', 'Understanding star schemas, fact vs dimension tables, and how BI connects to Snowflake/BigQuery/dbt.', { difficulty: 'intermediate', hours: 2.5, badge: null }, 'WAREHOUSING', [
          st('Fact & Dimension Tables (Star Schema)', 'Navigating company data warehouses confidently without breaking BI.', 'left', 'WAREHOUSING', { difficulty: 'intermediate', hours: 0.5 }),
          st('dbt Models & Lineage', 'Reading dbt docs to verify metric definitions and upstream freshness.', 'left', 'WAREHOUSING', { difficulty: 'intermediate', hours: 0.5 }),
          st('Semantic Layers (MetricFlow / LookML)', 'Single source of truth for company-wide KPI definitions.', 'left', 'WAREHOUSING', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Build a Clean mart_orders Model in SQL/dbt', 'Join facts and dimensions with uniqueness/not-null tests.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1 }),
        ]),
        tp('13. Product & Marketing Analytics (Funnels, Attribution)', 'Event tracking schemas, user-journey funnels, retention curves, and multi-touch attribution caveats.', { difficulty: 'intermediate', hours: 2.5, badge: null }, 'PRODUCT ANALYTICS', [
          st('Event Instrumentation (user_id, anonymous_id, timestamp)', 'Designing clean event names and properties.', 'left', 'PRODUCT ANALYTICS', { difficulty: 'beginner', hours: 0.5 }),
          st('Funnel & Path Analysis', 'Identifying high-friction drop-off steps across segments.', 'left', 'PRODUCT ANALYTICS', { difficulty: 'intermediate', hours: 0.5 }),
          st('Cohort Retention Curves & Flattening', 'Reading D1/D7/D30 retention for product-market fit signals.', 'left', 'PRODUCT ANALYTICS', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Diagnose a Signup Funnel Drop-Off', 'Break down conversion by device, country, and traffic source.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1 }),
        ]),
      ]),
      mod('Tier 3 · Good to Know / Advanced', 'Differentiators: forecasting/time series, segmentation, automated reporting, ethics/privacy, and capstone.', [
        tp('14. Time-Series Trends, Seasonality & Forecasting Basics', 'Decomposing trend/seasonality, YoY comparisons, moving averages, and simple Prophet/ETS baselines.', { difficulty: 'intermediate', hours: 2, badge: 'optional' }, 'TIME SERIES', [
          st('Trend, Seasonality & Holiday Effects', 'Avoiding false alarms from weekday/holiday cycles.', 'left', 'TIME SERIES', { difficulty: 'intermediate', hours: 0.5 }),
          st('YoY / WoW & Rolling Baselines', 'Smoothing noisy daily metrics with 7-day/28-day windows.', 'left', 'TIME SERIES', { difficulty: 'beginner', hours: 0.5 }),
          st('Simple Forecasting (ETS / Prophet)', 'Generating baseline forecasts with uncertainty intervals.', 'left', 'TIME SERIES', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Forecast Monthly Revenue with Confidence Bands', 'Compare naive seasonal baseline vs Prophet/Holt-Winters.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
        tp('15. Customer Segmentation (RFM & Clustering)', 'Recency-Frequency-Monetary (RFM) scoring and simple K-Means segmentation for marketing/CRM.', { difficulty: 'intermediate', hours: 2, badge: 'optional' }, 'SEGMENTATION', [
          st('RFM Quintile Scoring in SQL', 'Using NTILE(5) to score Recency, Frequency, and Monetary value.', 'left', 'SEGMENTATION', { difficulty: 'intermediate', hours: 0.5 }),
          st('Actionable Segments (Champions, At-Risk, Hibernating)', 'Mapping segments to retention/win-back campaigns.', 'left', 'SEGMENTATION', { difficulty: 'beginner', hours: 0.5 }),
          st('Behavioral Clustering Basics', 'Grouping users by feature adoption patterns.', 'left', 'SEGMENTATION', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Build an RFM Segmentation Table in SQL', 'Recommend targeted actions per segment.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
        tp('16. Automated Reporting & Reproducibility', 'Scheduled SQL/Python reports, Quarto/Jupyter parameterized reports, and version-controlling SQL in Git.', { difficulty: 'beginner', hours: 2, badge: 'optional' }, 'AUTOMATION', [
          st('Reproducible Notebooks & Git for Analysts', 'Avoiding analysis_final_v7.xlsx chaos.', 'left', 'AUTOMATION', { difficulty: 'beginner', hours: 0.5 }),
          st('Parameterized Reports (Quarto / Papermill)', 'Generating clean HTML/PDF stakeholder reports on a schedule.', 'left', 'AUTOMATION', { difficulty: 'intermediate', hours: 0.5 }),
          st('Automated Anomaly Alerts', 'Flagging sudden KPI drops via Slack/email.', 'left', 'AUTOMATION', { difficulty: 'beginner', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Automate a Weekly Slack/Email KPI Digest Script', 'Run a SQL query and format clean summary metrics.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
        tp('17. Data Privacy, PII & Governance', 'Handling PII safely, anonymization, GDPR/CCPA basics, and never pasting sensitive customer data into public tools.', { difficulty: 'beginner', hours: 1.5, badge: 'optional' }, 'GOVERNANCE', [
          st('PII Masking & Hashing', 'Keeping emails, phones, and IDs out of BI exports and screenshots.', 'left', 'GOVERNANCE', { difficulty: 'beginner', hours: 0.5 }),
          st('Small-Cell Suppression', 'Preventing re-identification in tiny dashboard slices.', 'left', 'GOVERNANCE', { difficulty: 'beginner', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Audit a Dataset & Dashboard for PII Exposure', 'Hash/mask emails and enforce minimum group counts.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
        ]),
        tp('18. Survey Design & Qualitative + Quantitative Synthesis', 'Avoiding leading questions, sampling bias, NPS caveats, and pairing user interviews with funnel metrics.', { difficulty: 'beginner', hours: 1.5, badge: 'optional' }, 'MIXED METHODS', [
          st('Sampling & Survivorship Bias', 'Why feedback from active users misses churned-user root causes.', 'left', 'MIXED METHODS', { difficulty: 'beginner', hours: 0.5 }),
          st('Combining Tickets/Interviews with Quantitative Data', 'Quantifying qualitative themes by revenue/churn impact.', 'left', 'MIXED METHODS', { difficulty: 'beginner', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Combine Support Ticket Tags with Churn Metrics', 'Quantify top product pain points by revenue impact.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
        ]),
        tp('19. Stakeholder Scoping & Prioritization', 'Translating vague "can you pull some data?" requests into clear decisions, timelines, and self-serve dashboards.', { difficulty: 'beginner', hours: 1.5, badge: 'optional' }, 'STAKEHOLDERS', [
          st('Intake Questions Before Writing SQL', 'Clarifying "what decision will this change?" before building.', 'left', 'STAKEHOLDERS', { difficulty: 'beginner', hours: 0.5 }),
          st('Ad-Hoc Pull vs Self-Serve Dashboard', 'Deciding when to answer once vs build reusable BI.', 'left', 'STAKEHOLDERS', { difficulty: 'beginner', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Turn 3 Vague Requests into Scoped Analysis Briefs', 'Define metric, slices, and decision threshold.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
        ]),
        tp('20. End-to-End Analytics Portfolio Capstone', 'Deliver a complete SQL + Python/BI case study: cleaned dataset, cohort/funnel SQL, interactive dashboard, and 1-page executive memo.', { difficulty: 'intermediate', hours: 4, badge: 'recommended' }, 'CAPSTONE', [
          st('SQL + Python Data Audit & Metrics', 'Reproducible queries, cohort retention, and statistical sanity checks.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
          st('Interactive BI Dashboard', 'Clean layout, filters, and zero visual clutter.', 'left', 'CAPSTONE', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
          st('Executive Decision Memo', 'Clear BLUF memo with quantified recommendations.', 'left', 'CAPSTONE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Publish a Full Business Case Study (SQL + BI + Memo)', 'Host repo with SQL scripts, screenshots, and findings.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
        ]),
      ]),
    ],
  }),
  tpl({
    id: 'data-scientist',
    category: 'Data & AI',
    title: 'Data Scientist',
    shortTitle: 'Data Scientist',
    description: 'Complete Data Scientist roadmap divided into 3 priority tiers covering probability & inference, A/B experimentation, causal inference, feature engineering, predictive modeling, and explainability.',
    difficulty: 'intermediate',
    tags: ['data-science', 'statistics', 'python', 'ml', 'experimentation', 'causal-inference'],
    version: 4,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority data science core: Python scientific stack, probability & distributions, statistical inference, A/B testing, EDA & leakage prevention, regression/classification, and evaluation.', [
        tp('1. Scientific Python Stack (NumPy, Pandas/Polars, Visualization)', 'Vectorized NumPy arrays, DataFrame pipelines, Polars speed, and publication-grade Matplotlib/Seaborn/Plotly.', { difficulty: 'beginner', hours: 3, badge: 'recommended' }, 'PYTHON STACK', [
          st('NumPy Vectorization & Broadcasting', 'Matrix ops, dot products, and avoiding Python loops on arrays.', 'left', 'PYTHON STACK', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Pandas & Polars DataFrames', 'Method chaining, lazy Polars execution, and memory-efficient dtypes.', 'left', 'PYTHON STACK', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
          st('Statistical Visualization (Seaborn / Plotly)', 'Distributions, pairplots, residual plots, and uncertainty bars.', 'left', 'PYTHON STACK', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Reproducible Environments (uv / pyproject.toml)', 'Pinning dependencies and random seeds cleanly.', 'left', 'PYTHON STACK', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Build a Clean EDA & Visualization Pipeline', 'Summarize distributions, correlations, and missingness.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('2. Probability, Distributions & Bayes’ Theorem', 'Conditional probability, Bayes’ rule, Normal, Binomial, Poisson, Exponential, and Central Limit Theorem.', { difficulty: 'intermediate', hours: 3, badge: 'recommended' }, 'PROBABILITY', [
          st('Random Variables, Expectation & Variance', 'PMFs, PDFs, CDFs, and linearity of expectation.', 'left', 'PROBABILITY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Core Distributions (Binomial, Poisson, Normal, Beta)', 'Matching data-generating processes to distributions.', 'left', 'PROBABILITY', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('Central Limit Theorem (CLT) & Law of Large Numbers', 'Why sample means become Normal and sizing error bars.', 'left', 'PROBABILITY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Bayes’ Theorem & Base-Rate Neglect', 'Updating priors with likelihoods accurately.', 'left', 'PROBABILITY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Simulate CLT & Monte Carlo Estimations in Python', 'Verify convergence empirically with NumPy.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('3. Statistical Inference & Hypothesis Testing', 'Confidence intervals, t-test, chi-square, Mann-Whitney U, bootstrap resampling, and multiple-testing correction.', { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' }, 'INFERENCE', [
          st('Confidence Intervals & p-Values', 'Interpreting 95% CIs properly and avoiding p-hacking.', 'left', 'INFERENCE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Parametric vs Non-Parametric Tests', 'Welch t-test, Chi-square, and Mann-Whitney U for skewed metrics.', 'left', 'INFERENCE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Bootstrap & Permutation Resampling', 'Distribution-free CIs for medians, ratios, and p95s.', 'left', 'INFERENCE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('Multiple Testing (Bonferroni & Benjamini-Hochberg FDR)', 'Controlling false discoveries across 20+ metric slices.', 'left', 'INFERENCE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Compute Bootstrap CIs for Skewed Revenue', 'Compare against naive t-test.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
        ]),
        tp('4. Experimental Design & A/B Testing', 'Randomization units, power analysis (MDE), CUPED variance reduction, sequential testing, and novelty effects.', { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' }, 'EXPERIMENTATION', [
          st('Randomization Units & Interference', 'User vs session vs cluster randomization when network effects exist.', 'left', 'EXPERIMENTATION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Power Analysis & Minimum Detectable Effect (MDE)', 'Calculating required sample size before launch.', 'left', 'EXPERIMENTATION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Variance Reduction (CUPED)', 'Using pre-experiment covariates to shrink CIs and run faster tests.', 'left', 'EXPERIMENTATION', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
          st('SRM Checks, Sequential Testing & Guardrails', 'Detecting broken splits and using always-valid p-values.', 'left', 'EXPERIMENTATION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Design & Analyze a Full A/B Test Readout', 'Include power calc, SRM check, CUPED, and guardrail metrics.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
        ]),
        tp('5. Data Splitting, Leakage Prevention & Cross-Validation', 'Train/val/test splits, k-fold, stratified/group/time-series CV, and eliminating target/preprocessing leakage.', { difficulty: 'intermediate', hours: 3, badge: 'recommended' }, 'VALIDATION', [
          st('Target & Preprocessing Data Leakage', 'Never fitting scalers/imputers before CV or leaking future columns.', 'left', 'VALIDATION', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('Stratified, Group & TimeSeriesSplit CV', 'Preventing same-user or future-to-past leaks.', 'left', 'VALIDATION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Encapsulating Transforms in sklearn Pipelines', 'ColumnTransformer + Pipeline inside cross_validate.', 'left', 'VALIDATION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Build a Leak-Free scikit-learn Pipeline + ColumnTransformer', 'Encapsulate preprocessing inside CV folds.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
        ]),
        tp('6. Supervised Modeling (Linear, Logistic, Trees & Boosting)', 'OLS/Ridge/Lasso, Logistic Regression, Decision Trees, Random Forests, and XGBoost/LightGBM.', { difficulty: 'intermediate', hours: 4, badge: 'recommended' }, 'MODELING', [
          st('Linear & Generalized Linear Models (GLMs)', 'Interpretable coefficients, L1/L2 regularization, and odds ratios.', 'left', 'MODELING', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
          st('Decision Trees & Random Forests', 'Non-linear splits, feature interactions, and variance reduction.', 'left', 'MODELING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Gradient Boosted Trees (XGBoost / LightGBM / CatBoost)', 'Why GBDTs dominate tabular data and early-stopping tuning.', 'left', 'MODELING', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Benchmark Logistic Regression Baseline vs LightGBM', 'Compare CV ROC-AUC, calibration, and inference speed.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
        ]),
        tp('7. Evaluation Metrics & Calibration', 'Precision/Recall/F1, PR-AUC vs ROC-AUC (imbalanced data), RMSE/MAE/MAPE, and probability calibration.', { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' }, 'EVALUATION', [
          st('PR-AUC vs ROC-AUC on Imbalanced Data', 'Why accuracy fails on 1% fraud and when PR-AUC tells the truth.', 'left', 'EVALUATION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Regression Metrics & Residual Plots', 'RMSE vs MAE vs MAPE/SMAPE and checking heteroscedasticity.', 'left', 'EVALUATION', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Probability Calibration (Platt / Isotonic)', 'Making predicted probabilities match real observed frequencies.', 'left', 'EVALUATION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Cost-Optimal Decision Thresholds', 'Choosing thresholds by expected profit/cost matrix.', 'left', 'EVALUATION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Tune Classification Threshold for Expected Profit', 'Plot precision-recall and calibration curves.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ]),
      ]),
      mod('Tier 2 · Should Master', 'Applied DS differentiators: feature engineering, explainability (SHAP), causal inference, time-series forecasting, and Bayesian methods.', [
        tp('8. Feature Engineering & Selection', 'Target encoding, cyclical time features, lag/rolling features, interaction terms, and permutation importance.', { difficulty: 'intermediate', hours: 3, badge: 'recommended' }, 'FEATURE ENG', [
          st('Out-of-Fold Target & Frequency Encoding', 'Encoding high-cardinality categories without overfitting.', 'left', 'FEATURE ENG', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Temporal, Lag & Rolling Window Features', 'Capturing recency, frequency, and trend velocity cleanly.', 'left', 'FEATURE ENG', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('Missingness Indicators & Non-Linear Transforms', 'Log transforms on skewed money/counts and MissingIndicator.', 'left', 'FEATURE ENG', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Permutation Importance & Feature Pruning', 'Dropping noisy/collinear features systematically.', 'left', 'FEATURE ENG', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Engineer Time-Window & Ratio Features for Churn', 'Verify lift via cross-validation.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('9. Model Explainability & Error Analysis (SHAP)', 'Global vs local SHAP values, partial dependence plots, slice-based error analysis, and fairness checks.', { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' }, 'EXPLAINABILITY', [
          st('Global & Local SHAP Attributions', 'Explaining individual predictions and feature interactions.', 'left', 'EXPLAINABILITY', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('Partial Dependence & ICE Plots', 'Visualizing marginal feature effects.', 'left', 'EXPLAINABILITY', { difficulty: 'intermediate', hours: 0.5 }),
          st('Slice-Based Error & Fairness Audits', 'Uncovering weak performance across regions, devices, or cohorts.', 'left', 'EXPLAINABILITY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Generate a SHAP Summary & Error Breakdown Report', 'Identify top features and worst-performing segments.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('10. Causal Inference (DAGs, DiD, Propensity Scores)', 'When A/B tests are impossible: causal DAGs, confounders vs colliders, Difference-in-Differences, and PSM.', { difficulty: 'advanced', hours: 3, badge: 'recommended' }, 'CAUSAL INFERENCE', [
          st('Causal DAGs (Confounders, Mediators, Colliders)', 'Knowing which variables to control for—and which NOT to control for.', 'left', 'CAUSAL INFERENCE', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
          st('Difference-in-Differences (DiD)', 'Estimating policy/launch effects with parallel-trends verification.', 'left', 'CAUSAL INFERENCE', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
          st('Propensity Score Matching & IPW', 'Balancing observational treatment and control covariates.', 'left', 'CAUSAL INFERENCE', { difficulty: 'advanced', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Run a DiD Analysis on a Regional Policy Rollout', 'Verify parallel-trends assumption.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
        ]),
        tp('11. Time-Series Forecasting & Anomaly Detection', 'Walk-forward backtesting, ARIMA/SARIMAX, Prophet, LightGBM lag models, and seasonality.', { difficulty: 'intermediate', hours: 2.5, badge: null }, 'FORECASTING', [
          st('Walk-Forward Backtesting', 'Evaluating multi-horizon forecasts without future leakage.', 'left', 'FORECASTING', { difficulty: 'intermediate', hours: 0.5 }),
          st('Classical (ETS / SARIMAX) vs Global ML (LightGBM)', 'When simple seasonal baselines beat complex deep models.', 'left', 'FORECASTING', { difficulty: 'intermediate', hours: 0.5 }),
          st('Prediction Intervals & Anomaly Thresholds', 'Quantifying forecast uncertainty and detecting residual spikes.', 'left', 'FORECASTING', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Forecast Weekly Demand with Walk-Forward Backtest', 'Compare seasonal naive vs LightGBM lag model.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1 }),
        ]),
        tp('12. Unsupervised Learning (Clustering & Dimensionality Reduction)', 'K-Means, HDBSCAN, PCA, UMAP, and evaluating cluster stability.', { difficulty: 'intermediate', hours: 2.5, badge: null }, 'UNSUPERVISED', [
          st('K-Means vs GMM vs HDBSCAN', 'Scaling features, silhouette scores, and handling noise/outliers.', 'left', 'UNSUPERVISED', { difficulty: 'intermediate', hours: 0.5 }),
          st('PCA & SVD', 'Explained variance ratio and orthogonal compression.', 'left', 'UNSUPERVISED', { difficulty: 'intermediate', hours: 0.5 }),
          st('UMAP / t-SNE Visualization Caveats', 'Why global distances in t-SNE/UMAP plots can mislead.', 'left', 'UNSUPERVISED', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Segment Users with PCA + HDBSCAN/K-Means', 'Profile clusters and validate business utility.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1 }),
        ]),
        tp('13. Experiment Tracking & Reproducible Pipelines (MLflow)', 'Tracking params/metrics/artifacts with MLflow or W&B, pinning seeds, and packaging inference code.', { difficulty: 'intermediate', hours: 2, badge: 'recommended' }, 'REPRODUCIBILITY', [
          st('Experiment Lineage (Params, Metrics, Artifacts)', 'Comparing runs systematically instead of overwriting notebooks.', 'left', 'REPRODUCIBILITY', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Model Registry & Signatures', 'Recording input/output schemas alongside serialized pipelines.', 'left', 'REPRODUCIBILITY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Log 5 Model Runs & Artifacts to MLflow', 'Compare metrics and promote best model.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
        ]),
      ]),
      mod('Tier 3 · Good to Know / Advanced', 'Senior DS specialization: Bayesian modeling, uplift/multi-armed bandits, NLP/embeddings, production scoring, and capstone.', [
        tp('14. Bayesian Statistics & Hierarchical Modeling', 'Priors, posteriors, MCMC/PyMC intuition, credible intervals, and partial pooling for sparse groups.', { difficulty: 'advanced', hours: 2.5, badge: 'optional' }, 'BAYESIAN', [
          st('Conjugate Priors & Credible Intervals', 'Interpreting P(B > A) and expected loss directly.', 'left', 'BAYESIAN', { difficulty: 'advanced', hours: 1 }),
          st('Hierarchical Partial Pooling (PyMC)', 'Borrowing strength across low-sample segments cleanly.', 'left', 'BAYESIAN', { difficulty: 'advanced', hours: 1 }),
        ], 'PRACTICE', [
          st('Build a Bayesian Conversion Rate Comparison', 'Compute P(B > A) and expected loss.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
        ]),
        tp('15. Multi-Armed Bandits & Uplift Modeling', 'Thompson Sampling, UCB, contextual bandits, and targeting persuadables (CATE / EconML).', { difficulty: 'advanced', hours: 2.5, badge: 'optional' }, 'BANDITS & UPLIFT', [
          st('Thompson Sampling & UCB', 'Balancing exploration vs exploitation in dynamic content/ads.', 'left', 'BANDITS & UPLIFT', { difficulty: 'advanced', hours: 1 }),
          st('Uplift Modeling (CATE / T-Learner / Causal Forests)', 'Targeting persuadable users instead of sure-things or sleeping dogs.', 'left', 'BANDITS & UPLIFT', { difficulty: 'advanced', hours: 1 }),
        ], 'PRACTICE', [
          st('Simulate Thompson Sampling vs Fixed A/B Test', 'Measure cumulative regret over 10k impressions.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
        tp('16. Text Embeddings & Tabular + LLM Hybrids', 'Using pretrained text embeddings alongside tabular features and LLM-assisted labeling.', { difficulty: 'intermediate', hours: 2, badge: 'optional' }, 'NLP & EMBEDDINGS', [
          st('Embeddings + SVD/PCA in Tabular ML', 'Extracting signal from reviews/tickets without overfitting.', 'left', 'NLP & EMBEDDINGS', { difficulty: 'intermediate', hours: 0.5 }),
          st('LLM Zero-Shot Feature Extraction', 'Deriving structured signals from messy text columns.', 'left', 'NLP & EMBEDDINGS', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Combine Text Embeddings + Tabular Features in LightGBM', 'Measure CV lift over tabular-only baseline.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1 }),
        ]),
        tp('17. Model Deployment, Drift Monitoring & Shadow Scoring', 'Batch vs real-time FastAPI scoring, feature parity, data/concept drift (PSI), and shadow testing.', { difficulty: 'intermediate', hours: 2.5, badge: 'optional' }, 'PRODUCTION DS', [
          st('Online/Offline Feature Parity', 'Preventing training-serving skew by sharing feature transforms.', 'left', 'PRODUCTION DS', { difficulty: 'intermediate', hours: 0.5 }),
          st('Drift Detection (PSI & KS Tests)', 'Monitoring input feature shifts and delayed accuracy.', 'left', 'PRODUCTION DS', { difficulty: 'intermediate', hours: 0.5 }),
          st('FastAPI Scoring Service', 'Serving validated predictions with Pydantic schemas.', 'left', 'PRODUCTION DS', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Wrap a Trained Pipeline in a FastAPI /predict Service', 'Validate inputs with Pydantic and log predictions.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1 }),
        ]),
        tp('18. Optimization & Operations Research Basics', 'Linear programming (scipy.optimize / OR-Tools) for pricing, routing, and budget allocation.', { difficulty: 'intermediate', hours: 2, badge: 'optional' }, 'OPTIMIZATION', [
          st('LP & MILP Formulations', 'Decision variables, objective functions, and linear constraints.', 'left', 'OPTIMIZATION', { difficulty: 'intermediate', hours: 0.5 }),
          st('Prescriptive ML (Predict-Then-Optimize)', 'Feeding ML demand/ROI estimates into OR-Tools solvers.', 'left', 'OPTIMIZATION', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Solve a Marketing Budget Allocation LP', 'Maximize predicted ROI subject to channel caps.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1 }),
        ]),
        tp('19. Communicating Uncertainty & Stakeholder Alignment', 'Translating AUC/RMSE into dollars, presenting confidence intervals clearly, and scoping ML vs simple rules.', { difficulty: 'beginner', hours: 1.5, badge: 'optional' }, 'COMMUNICATION', [
          st('When NOT to Use ML', 'Comparing simple SQL/heuristic baselines before complex models.', 'left', 'COMMUNICATION', { difficulty: 'beginner', hours: 0.5 }),
          st('Model Cards & ROI Framing', 'Documenting assumptions, limitations, and expected business lift.', 'left', 'COMMUNICATION', { difficulty: 'beginner', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Write an ML Model Card & ROI Summary', 'Document assumptions, limitations, and expected business lift.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
        ]),
        tp('20. End-to-End Data Science Capstone', 'Build a leak-free predictive or causal DS project: EDA, CV pipeline, LightGBM + SHAP, MLflow tracking, FastAPI endpoint, and ROI memo.', { difficulty: 'intermediate', hours: 4.5, badge: 'recommended' }, 'CAPSTONE', [
          st('Rigorous Modeling & Validation', 'Leak-free sklearn pipeline, calibration, SHAP, and slice analysis.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 2, badge: 'recommended' }),
          st('Reproducibility & Serving', 'MLflow runs, FastAPI scoring demo, and unit tests for transforms.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Ship a Churn / Credit-Risk / Demand Forecasting Project', 'Include reproducible training script, model card, and ROI memo.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
        ]),
      ]),
    ],
  }),
  tpl({
    id: 'data-engineer',
    category: 'Data & AI',
    title: 'Data Engineer',
    shortTitle: 'Data Engineer',
    description: 'Complete Data Engineer roadmap divided into 3 priority tiers covering SQL/Python, dimensional modeling, ETL/ELT, dbt, Spark, Kafka, Airflow, data lakes, and data quality.',
    difficulty: 'intermediate',
    tags: ['etl', 'warehouse', 'spark', 'dbt', 'kafka', 'airflow', 'iceberg'],
    version: 4,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority data engineering core: SQL & Python for data, OLTP vs OLAP, dimensional modeling, ETL vs ELT, dbt transformations, file formats (Parquet), and orchestration.', [
        tp('1. Data Engineering SQL & Python Foundations', 'Advanced SQL (CTEs, window functions, MERGE), Python + DuckDB/Polars, and CLI/Linux tooling.', { difficulty: 'beginner', hours: 3, badge: 'recommended' }, 'CORE LANGUAGES', [
          st('Analytical & Idempotent SQL (MERGE / UPSERT)', 'Writing deterministic, re-runnable SQL transformations.', 'left', 'CORE LANGUAGES', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('Window Functions for Dedup (ROW_NUMBER)', 'Deduplicating CDC/event streams cleanly in SQL.', 'left', 'CORE LANGUAGES', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Python Ingestion & Polars/DuckDB', 'Streaming APIs/files into Parquet without OOMing.', 'left', 'CORE LANGUAGES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Linux CLI & Shell Pipelines', 'jq, curl, awk, and inspecting large files safely.', 'left', 'CORE LANGUAGES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Write an Idempotent MERGE Ingestion Script', 'Re-run twice on overlapping batches and verify zero duplicates.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('2. OLTP vs OLAP & Cloud Data Warehouses', 'Row-oriented transactional DBs (Postgres) vs columnar analytical warehouses (Snowflake, BigQuery, Redshift, ClickHouse).', { difficulty: 'beginner', hours: 2.5, badge: 'recommended' }, 'WAREHOUSES', [
          st('Row Store (OLTP) vs Columnar (OLAP)', 'Why columnar compression + vectorized scans crush analytical aggregations.', 'left', 'WAREHOUSES', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
          st('Partitioning & Clustering Keys', 'Pruning terabytes of data via date partitioning and clustering.', 'left', 'WAREHOUSES', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Compute-Storage Separation', 'Auto-scaling virtual warehouses and concurrency scaling.', 'left', 'WAREHOUSES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Benchmark Row CSV vs Partitioned Parquet in DuckDB', 'Compare scan time and file size.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('3. Dimensional Modeling (Star Schema & SCDs)', 'Fact vs Dimension tables, grain definition, surrogate keys, and Slowly Changing Dimensions (SCD Type 1 & Type 2).', { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' }, 'DATA MODELING', [
          st('Facts, Dimensions & Grain Declaration', 'Declaring exact grain per fact table and conforming shared dimensions.', 'left', 'DATA MODELING', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('Surrogate Keys & Degenerate Dimensions', 'Decoupling warehouse keys from mutable source-system IDs.', 'left', 'DATA MODELING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Slowly Changing Dimensions (SCD Type 1 & 2)', 'Tracking historical attribute changes with valid_from / valid_to.', 'left', 'DATA MODELING', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('Star vs Snowflake vs One Big Table (OBT)', 'Tradeoffs between normalization, BI joins, and query speed.', 'left', 'DATA MODELING', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Design a Star Schema + SCD Type 2 Customer Dim', 'Model orders, line items, products, and historical customer tiers.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('4. ETL vs ELT & Medallion Architecture (Bronze/Silver/Gold)', 'Raw immutable landing (Bronze), cleaned/conformed (Silver), and business-ready marts (Gold).', { difficulty: 'beginner', hours: 2.5, badge: 'recommended' }, 'PIPELINES', [
          st('ETL vs ELT Tradeoffs', 'Loading raw data first and transforming inside scalable SQL engines.', 'left', 'PIPELINES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Bronze, Silver & Gold Layers', 'Preserving raw replayability while isolating schema cleanup.', 'left', 'PIPELINES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Incremental Loads & Lookback Watermarks', 'Processing only new/updated records safely for late arrivals.', 'left', 'PIPELINES', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Build a Bronze -> Silver -> Gold Pipeline', 'Ingest raw JSON events into clean dimensional tables.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
        ]),
        tp('5. Transformations with dbt (Models, Tests & Docs)', 'Modular SQL models (ref(), source()), incremental materializations, dbt test, snapshots, and lineage.', { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' }, 'DBT', [
          st('dbt Models, ref() & source()', 'Automatic DAG ordering and environment-agnostic schemas.', 'left', 'DBT', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Materializations (View, Table, Incremental, Ephemeral)', 'Choosing incremental merge/delete+insert for large fact tables.', 'left', 'DBT', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('Schema Tests & Custom Singular Tests', 'unique, not_null, accepted_values, relationships, and business assertions.', 'left', 'DBT', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('dbt Snapshots & Lineage Docs', 'Automated SCD Type 2 tracking and searchable data catalogs.', 'left', 'DBT', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Build a dbt Project with Staging + Marts + Tests', 'Generate lineage docs and pass dbt build.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
        ]),
        tp('6. Columnar File Formats & Object Storage (Parquet, S3)', 'Parquet row groups, column chunks, dictionary/RLE encoding, Avro/JSONL, and S3 partitioning.', { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' }, 'STORAGE FORMATS', [
          st('Parquet Internals (Row Groups & Min/Max Stats)', 'Skipping entire row groups via predicate pushdown.', 'left', 'STORAGE FORMATS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Avro vs Parquet vs JSONL', 'Row-oriented streaming/schema-evolution (Avro) vs analytical Parquet.', 'left', 'STORAGE FORMATS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Hive Partitioning & The Small-File Problem', 'Why 100k tiny 5KB files kill query speed vs 128MB–512MB compacted files.', 'left', 'STORAGE FORMATS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Compact Small JSONL Files into Partitioned Parquet', 'Inspect Parquet metadata and row-group stats.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
        ]),
        tp('7. Workflow Orchestration (Airflow / Dagster / Prefect)', 'DAGs, task dependencies, idempotency, retries, backfills, sensors, and asset-based orchestration.', { difficulty: 'intermediate', hours: 3, badge: 'recommended' }, 'ORCHESTRATION', [
          st('Idempotent Tasks & Logical Dates (ds)', 'Using partition dates instead of datetime.now() for safe reruns.', 'left', 'ORCHESTRATION', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('Retries, Backfills & Sensors', 'Waiting for upstream S3 files and backfilling historical partitions.', 'left', 'ORCHESTRATION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Task-Based (Airflow) vs Asset-Centric (Dagster)', 'Modeling data assets and freshness SLAs directly.', 'left', 'ORCHESTRATION', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Build a Daily Partitioned DAG with Retries & Backfill', 'Run a 7-day backfill cleanly without duplicating rows.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
        ]),
      ]),
      mod('Tier 2 · Should Master', 'Distributed & streaming scale: Lakehouse tables (Iceberg/Delta), Spark, Kafka, CDC (Debezium), and Data Quality.', [
        tp('8. Open Table Formats & Lakehouses (Apache Iceberg / Delta Lake)', 'ACID transactions on S3, time travel, schema evolution, partition evolution, and compaction.', { difficulty: 'intermediate', hours: 3, badge: 'recommended' }, 'LAKEHOUSE', [
          st('Metadata Manifests & ACID on Object Storage', 'Snapshot isolation enabling concurrent readers and writers on S3.', 'left', 'LAKEHOUSE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('Time Travel & Rollbacks', 'Querying historical snapshots and reverting bad pipeline writes instantly.', 'left', 'LAKEHOUSE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Hidden Partitioning & Compaction', 'Evolving partition layouts without rewriting historical data.', 'left', 'LAKEHOUSE', { difficulty: 'advanced', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Run Time-Travel & Schema Evolution on Iceberg/Delta', 'Query an older snapshot and safely add columns.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
        ]),
        tp('9. Distributed Processing with Apache Spark', 'Driver vs Executors, DAG/stages/tasks, narrow vs wide transformations (shuffles), broadcast joins, and skew.', { difficulty: 'advanced', hours: 3.5, badge: 'recommended' }, 'SPARK', [
          st('Driver, Executors, Stages & Shuffles', 'Narrow ops (filter/map) vs wide shuffle ops (groupBy/join).', 'left', 'SPARK', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
          st('Broadcast Joins & Adaptive Query Execution (AQE)', 'Eliminating shuffles on small dimension tables.', 'left', 'SPARK', { difficulty: 'advanced', hours: 0.5, badge: 'recommended' }),
          st('Fixing Data Skew (Salting & AQE)', 'Spotting straggler tasks in Spark UI.', 'left', 'SPARK', { difficulty: 'advanced', hours: 0.5 }),
          st('PySpark DataFrames Over Python UDFs', 'Using built-in Catalyst SQL functions instead of slow row UDFs.', 'left', 'SPARK', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Optimize a Skewed PySpark Join', 'Inspect Spark UI stages and apply broadcast/salting.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
        ]),
        tp('10. Event Streaming with Apache Kafka', 'Topics, partitions, consumer groups, offsets, delivery semantics (at-least-once vs exactly-once), and Schema Registry.', { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' }, 'KAFKA', [
          st('Topics, Partitions & Key Ordering', 'Key-based partitioning for per-entity ordering and horizontal scale.', 'left', 'KAFKA', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('Consumer Groups & Offset Commits', 'Rebalancing, lag monitoring, and at-least-once idempotent consumers.', 'left', 'KAFKA', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Schema Registry (Avro / Protobuf)', 'Enforcing backward/forward-compatible event contracts.', 'left', 'KAFKA', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Dead-Letter Topics (DLQ)', 'Isolating malformed poison-pill events without stalling partitions.', 'left', 'KAFKA', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Run Kafka Producer + Consumer Group Locally', 'Commit offsets safely and handle poison-pill messages via DLQ.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
        ]),
        tp('11. Change Data Capture (CDC) & Debezium', 'Streaming Postgres/MySQL WAL changes into Kafka/Iceberg without polling SELECT * on production DBs.', { difficulty: 'advanced', hours: 2.5, badge: null }, 'CDC', [
          st('Log-Based CDC vs Query Polling', 'Reading WAL/binlog inserts, updates, and deletes with minimal DB load.', 'left', 'CDC', { difficulty: 'advanced', hours: 0.5 }),
          st('Snapshot + Streaming Transition', 'Initial consistent table snapshot followed by continuous WAL stream.', 'left', 'CDC', { difficulty: 'advanced', hours: 0.5 }),
          st('Handling Deletes (Tombstones) & Schema Changes', 'Materializing current state cleanly in Iceberg/Warehouse.', 'left', 'CDC', { difficulty: 'advanced', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Stream Postgres Changes via Debezium to Kafka', 'Materialize latest state in a downstream table.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 1 }),
        ]),
        tp('12. Data Quality, Contracts & Observability', 'Freshness/volume/schema checks (Great Expectations / Soda / dbt tests), circuit breakers, and data lineage.', { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' }, 'DATA QUALITY', [
          st('Freshness, Volume & Anomaly Checks', 'Catching silent upstream drops or 10x duplicate spikes.', 'left', 'DATA QUALITY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Write-Audit-Publish (WAP) Pattern', 'Validating staged data before swapping/publishing to production marts.', 'left', 'DATA QUALITY', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('Column-Level Lineage & Impact Analysis', 'Knowing which dashboards break before altering a column.', 'left', 'DATA QUALITY', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Implement WAP Quality Gates + Slack Alerting', 'Block bad upstream schemas before corrupting dashboards.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('13. Data Platform Security, PII & Cost Governance', 'Row/column-level masking, RBAC, warehouse compute auto-suspend, and FinOps cost attribution.', { difficulty: 'intermediate', hours: 2, badge: null }, 'GOVERNANCE & FINOPS', [
          st('PII Tokenization & Column Masking', 'Restricting raw PII to isolated zones while sharing anonymized marts.', 'left', 'GOVERNANCE & FINOPS', { difficulty: 'intermediate', hours: 0.5 }),
          st('Warehouse FinOps & Auto-Suspend', 'Tagging queries by team/pipeline and capping runaway warehouse sizes.', 'left', 'GOVERNANCE & FINOPS', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Audit Warehouse Query Costs & Tagging', 'Identify top 5 expensive queries and optimize clustering/partitions.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1 }),
        ]),
      ]),
      mod('Tier 3 · Good to Know / Advanced', 'Modern & real-time data engineering: Flink/stream processing, ingestion/reverse ETL, AI pipelines, IaC, and capstone.', [
        tp('14. Stateful Stream Processing (Apache Flink)', 'Event time vs processing time, watermarks, late-arriving data, and tumbling/sliding windows.', { difficulty: 'advanced', hours: 2.5, badge: 'optional' }, 'FLINK', [
          st('Event Time vs Processing Time', 'Why network delays require event-time watermarks for accurate windows.', 'left', 'FLINK', { difficulty: 'advanced', hours: 0.5 }),
          st('Tumbling, Sliding & Session Windows', 'Aggregating real-time clickstreams and fraud signals.', 'left', 'FLINK', { difficulty: 'advanced', hours: 0.5 }),
          st('State Backends & Checkpointing', 'RocksDB state and exactly-once recovery on failure.', 'left', 'FLINK', { difficulty: 'advanced', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Compute 5-Minute Tumbling Window Counts with Late Data', 'Configure allowed lateness and side outputs.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 1 }),
        ]),
        tp('15. Data Ingestion Connectors (Airbyte / dlt) & Reverse ETL', 'Building/configuring SaaS -> Warehouse connectors (dlt) and syncing Gold segments back to CRM/apps.', { difficulty: 'intermediate', hours: 2, badge: 'optional' }, 'INGESTION', [
          st('Declarative Ingestion (dlt / Airbyte)', 'Schema inference, incremental cursors, and rate-limit handling.', 'left', 'INGESTION', { difficulty: 'intermediate', hours: 0.5 }),
          st('Reverse ETL (Warehouse -> CRM/Ads)', 'Syncing curated customer health scores back to operational tools.', 'left', 'INGESTION', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Build an Incremental API -> Parquet/DuckDB Pipeline with dlt', 'Handle pagination and state checkpoints.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1 }),
        ]),
        tp('16. AI/ML Data Pipelines (Feature Stores & Vector Ingestion)', 'Point-in-time feature joins (no future leakage), chunking/embedding pipelines, and vector DB indexing.', { difficulty: 'intermediate', hours: 2, badge: 'optional' }, 'AI DATA PIPELINES', [
          st('Point-in-Time Feature Joins (ASOF)', 'Preventing future-data leakage in ML training datasets.', 'left', 'AI DATA PIPELINES', { difficulty: 'intermediate', hours: 0.5 }),
          st('Incremental Document Chunking & Embedding', 'Deduplicating unchanged docs via content hashes before embedding.', 'left', 'AI DATA PIPELINES', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Build an Incremental Document -> Embedding Pipeline', 'Deduplicate unchanged docs via content hashes.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1 }),
        ]),
        tp('17. Infrastructure as Code for Data Platforms (Terraform)', 'Provisioning S3 buckets, IAM roles, Kafka topics, and Snowflake/BigQuery roles declaratively.', { difficulty: 'intermediate', hours: 2, badge: 'optional' }, 'IAC', [
          st('Declarative Buckets, IAM & Warehouse Roles', 'Managing data infra permissions cleanly via Git PRs.', 'left', 'IAC', { difficulty: 'intermediate', hours: 0.5 }),
          st('S3 Lifecycle & Retention Policies', 'Auto-transitioning old Bronze partitions to Glacier/archive.', 'left', 'IAC', { difficulty: 'beginner', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Define Bronze/Silver/Gold Buckets & Policies in Terraform', 'Enforce lifecycle rules to archive old raw data.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1 }),
        ]),
        tp('18. CI/CD for Data (Slim CI in dbt & SQLFluff)', 'Running dbt tests only on modified models (state:modified+) in PRs with isolated schemas.', { difficulty: 'intermediate', hours: 2, badge: 'optional' }, 'DATA CI/CD', [
          st('SQLFluff Linting & Formatting', 'Enforcing consistent SQL style in PRs automatically.', 'left', 'DATA CI/CD', { difficulty: 'beginner', hours: 0.5 }),
          st('Slim CI (state:modified+) & Ephemeral Schemas', 'Testing only changed dbt models and downstream children in PRs.', 'left', 'DATA CI/CD', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Add sqlfluff + dbt build GitHub Action', 'Lint SQL and run unit/schema tests on PR.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1 }),
        ]),
        tp('19. Data Contracts & Mesh Principles', 'Producer-consumer SLAs, federated domain ownership, and preventing upstream schema surprises.', { difficulty: 'intermediate', hours: 1.5, badge: 'optional' }, 'DATA CONTRACTS', [
          st('YAML Data Contracts & SLAs', 'Versioning event/table schemas, owners, and freshness SLOs.', 'left', 'DATA CONTRACTS', { difficulty: 'intermediate', hours: 0.5 }),
          st('Data Mesh Domain Ownership', 'Treating analytical datasets as reliable products.', 'left', 'DATA CONTRACTS', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Write a YAML Data Contract for an Orders Stream', 'Include owner, SLA freshness, and schema checks.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
        ]),
        tp('20. End-to-End Data Platform Capstone', 'Build a complete local/cloud data pipeline: streaming/batch ingestion -> Parquet/Iceberg -> dbt Bronze/Silver/Gold -> data quality gates -> orchestrator.', { difficulty: 'intermediate', hours: 5, badge: 'recommended' }, 'CAPSTONE', [
          st('Medallion Lakehouse + dbt Modeling', 'Idempotent incremental loads, SCD Type 2, and dimensional marts.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 2, badge: 'recommended' }),
          st('WAP Quality Gates & Orchestration', 'Automated dbt/Soda tests, backfill verification, and alerts.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Ship an End-to-End Streaming + Batch Lakehouse Project', 'Demo ingestion, transformations, quality alerts, and BI query.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 2, badge: 'recommended' }),
        ]),
      ]),
    ],
  }),
  tpl({
    id: 'machine-learning',
    category: 'Data & AI',
    title: 'Machine Learning',
    shortTitle: 'Machine Learning',
    description: 'Complete Machine Learning roadmap divided into 3 priority tiers covering math foundations, linear models, trees & ensembles, clustering, feature engineering, evaluation, and production pipelines.',
    difficulty: 'intermediate',
    tags: ['ml', 'scikit-learn', 'xgboost', 'lightgbm', 'pipelines', 'ensembles'],
    version: 4,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority ML core: ML problem framing, math intuition, bias-variance tradeoff, linear/logistic regression, decision trees, ensembles, metrics, and leak-free scikit-learn pipelines.', [
        tp(
          '1. ML Problem Framing & Math Intuition',
          'Supervised vs unsupervised vs RL, vectors/matrices, dot products, gradients, and loss functions.',
          { difficulty: 'beginner', hours: 3, badge: 'recommended' },
          'FOUNDATIONS',
          [
            st('Framing Business Problems as ML Tasks', 'Classification, regression, ranking, anomaly detection, and when simple heuristics win.', 'left', 'FOUNDATIONS', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Vectors, Matrices & Dot Products', 'Feature spaces, norms, projections, and cosine similarity in NumPy.', 'left', 'FOUNDATIONS', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Derivatives, Gradients & Chain Rule', 'Partial derivatives, gradient vectors, and steepest descent intuition.', 'left', 'FOUNDATIONS', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Loss Functions & Empirical Risk', 'Squared error, log loss, hinge loss, and minimizing expected risk.', 'left', 'FOUNDATIONS', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Implement Batch Gradient Descent in NumPy', 'Minimize MSE on synthetic linear data and plot convergence curves.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Write a Problem-Framing Spec', 'Define target variable, prediction timing, offline metric, and baseline heuristic.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '2. Bias-Variance Tradeoff & Cross-Validation',
          'Underfitting vs overfitting, learning curves, k-fold/stratified/group/time CV, and leakage prevention.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'GENERALIZATION',
          [
            st('Bias-Variance Decomposition', 'Diagnosing high bias vs high variance from train and validation learning curves.', 'left', 'GENERALIZATION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Train / Validation / Holdout Discipline', 'Preventing test-set peeking and keeping an untouched final evaluation split.', 'left', 'GENERALIZATION', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Stratified, Group & Time-Series Splits', 'StratifiedKFold, GroupKFold for entity leaks, and TimeSeriesSplit for temporal order.', 'left', 'GENERALIZATION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Common Data Leakage Traps', 'Target leakage, future features, and fitting scalers/imputers before splitting.', 'left', 'GENERALIZATION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Plot Learning & Validation Curves', 'Diagnose underfitting vs overfitting on polynomial degree sweep.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Audit & Fix a Leaky Pipeline', 'Refactor global preprocessing into fold-scoped cross-validation.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '3. Linear & Ridge/Lasso Regression',
          'OLS assumptions, normal equation vs SGD, L1/L2/ElasticNet regularization, and residual diagnostics.',
          { difficulty: 'beginner', hours: 3, badge: 'recommended' },
          'REGRESSION',
          [
            st('Ordinary Least Squares & Assumptions', 'Linearity, homoscedasticity, independence, and multicollinearity (VIF).', 'left', 'REGRESSION', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Normal Equation vs Gradient Descent', 'Closed-form QR/SVD solution vs iterative SGD/mini-batch scaling.', 'left', 'REGRESSION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('L1 (Lasso), L2 (Ridge) & ElasticNet', 'Weight shrinkage, sparsity for feature selection, and tuning alpha.', 'left', 'REGRESSION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Residual Diagnostics & Transformations', 'Residual-vs-fitted plots, Q-Q plots, and log-target transforms.', 'left', 'REGRESSION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build Regularized Housing Price Model', 'Compare Ridge, Lasso, and ElasticNet with nested CV.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Diagnose Multicollinearity & Residuals', 'Compute VIF, inspect residual plots, and fix skewed targets.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '4. Logistic Regression & Classification Boundaries',
          'Sigmoid, log-loss, odds ratios, multiclass softmax, decision thresholds, and probability calibration.',
          { difficulty: 'beginner', hours: 3, badge: 'recommended' },
          'CLASSIFICATION',
          [
            st('Sigmoid, Log-Odds & Cross-Entropy', 'Mapping linear scores to probabilities and deriving binary log-loss.', 'left', 'CLASSIFICATION', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Multiclass Softmax & One-vs-Rest', 'Cross-entropy over K classes and interpreting class-wise coefficients.', 'left', 'CLASSIFICATION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Decision Thresholds & Class Imbalance', 'Moving away from 0.5 threshold using cost matrices and class_weight.', 'left', 'CLASSIFICATION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Probability Calibration', 'Platt scaling, isotonic regression, Brier score, and reliability diagrams.', 'left', 'CLASSIFICATION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Train & Interpret Churn Classifier', 'Extract top positive/negative odds ratios from regularized logistic regression.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Calibrate Classifier Probabilities', 'Plot reliability curves before and after CalibratedClassifierCV.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '5. Decision Trees & Splitting Criteria',
          'Gini impurity, entropy/information gain, variance reduction, pruning, and tree depth control.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'TREES',
          [
            st('Gini Impurity, Entropy & MSE Splits', 'How CART greedily chooses thresholds to maximize node purity.', 'left', 'TREES', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Pre-Pruning Hyperparameters', 'max_depth, min_samples_leaf, min_samples_split, and max_features.', 'left', 'TREES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Cost-Complexity Post-Pruning', 'Using ccp_alpha pruning path to trim overfitted branches.', 'left', 'TREES', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Tree Strengths & Axis-Aligned Limits', 'Scale invariance, missing/categorical handling, and instability to small data shifts.', 'left', 'TREES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Implement a CART Split Finder', 'Compute Gini gain across candidate thresholds in pure NumPy.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Tune ccp_alpha Pruning Path', 'Plot train vs validation accuracy across alpha values and pick optimal tree.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '6. Bagging & Random Forests',
          'Bootstrap aggregation, feature subsampling, out-of-bag error, and permutation importance.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'ENSEMBLES',
          [
            st('Bootstrap Aggregation (Bagging)', 'Reducing variance by averaging decorrelated models trained on bootstrap samples.', 'left', 'ENSEMBLES', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Random Feature Subsampling & ExtraTrees', 'Why max_features decorrelates trees and how ExtraTrees randomizes thresholds.', 'left', 'ENSEMBLES', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Out-of-Bag (OOB) Estimation', 'Free internal validation using the ~36.8% unsampled rows per tree.', 'left', 'ENSEMBLES', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('MDI vs Permutation Importance', 'Why impurity importance biases high-cardinality features vs permutation tests.', 'left', 'ENSEMBLES', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Benchmark RandomForest vs ExtraTrees', 'Compare OOB score, CV F1, and inference latency on tabular data.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Compute Permutation Importance', 'Identify true predictive features on held-out validation folds.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '7. Gradient Boosting (XGBoost, LightGBM, CatBoost)',
          'Additive residual fitting, learning rate, leaf-wise vs depth-wise growth, early stopping, and native categoricals.',
          { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
          'BOOSTING',
          [
            st('Gradient Boosting Mechanics', 'Fitting sequential weak trees to negative gradients of differentiable losses.', 'left', 'BOOSTING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Shrinkage, Subsampling & Regularization', 'learning_rate, subsample, colsample_bytree, reg_alpha, and reg_lambda.', 'left', 'BOOSTING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('XGBoost vs LightGBM vs CatBoost', 'Histogram binning, GOSS/leaf-wise growth, and ordered target encoding.', 'left', 'BOOSTING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Early Stopping & Monotonic Constraints', 'Stopping on validation patience and enforcing domain monotonicity.', 'left', 'BOOSTING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Train LightGBM & CatBoost with Early Stopping', 'Compare convergence speed and ROC-AUC on mixed categorical/numeric data.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Apply Monotonic & Interaction Constraints', 'Enforce credit-risk monotonic rules and verify predictions.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '8. Model Evaluation Metrics & Error Analysis',
          'Confusion matrix, precision/recall/F1, ROC-AUC vs PR-AUC, MAE/RMSE/R², and slice-based error analysis.',
          { difficulty: 'beginner', hours: 3, badge: 'recommended' },
          'EVALUATION',
          [
            st('Precision, Recall, F1 & F-beta', 'Selecting F1 vs F2/F0.5 based on false-positive vs false-negative costs.', 'left', 'EVALUATION', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('ROC-AUC vs PR-AUC on Imbalanced Data', 'Why ROC-AUC looks misleadingly optimistic under severe class skew.', 'left', 'EVALUATION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Regression Metrics: MAE, RMSE, MAPE, R²', 'Sensitivity to outliers, log-RMSE, and quantile pinball loss.', 'left', 'EVALUATION', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Slice-Based Error Analysis', 'Inspecting worst residuals and confusion errors across user/segment slices.', 'left', 'EVALUATION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build Threshold Cost-Benefit Curve', 'Optimize decision threshold against explicit business dollar costs.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Perform Systematic Error Analysis', 'Inspect top 30 misclassified examples and categorize failure modes.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '9. Feature Engineering & Preprocessing Pipelines',
          'Imputation, scaling, encoding, ColumnTransformer, Pipeline, and custom scikit-learn transformers.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'PIPELINES',
          [
            st('Missing Data Imputation Strategies', 'Mean/median/mode, KNN/IterativeImputer, and missingness indicator flags.', 'left', 'PIPELINES', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Scaling & Power Transformations', 'StandardScaler, RobustScaler, QuantileTransformer, and Yeo-Johnson.', 'left', 'PIPELINES', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Categorical & Target Encoding', 'OneHotEncoder, OrdinalEncoder, TargetEncoder with cross-fitting.', 'left', 'PIPELINES', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('ColumnTransformer & Custom Transformers', 'Composing leak-free end-to-end Pipeline objects with BaseEstimator.', 'left', 'PIPELINES', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build End-to-End ColumnTransformer Pipeline', 'Chain numeric, categorical, and custom date/ratio transformers.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Write a Custom Sklearn Transformer', 'Implement fit/transform with get_feature_names_out support.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 2 · Should Master', 'Important ML breadth: kNN, SVMs, Naive Bayes, clustering, dimensionality reduction, hyperparameter tuning, and explainability.', [
        tp(
          '10. k-Nearest Neighbors & Support Vector Machines',
          'Distance metrics, curse of dimensionality, margin maximization, kernel trick, and C/gamma tuning.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'CLASSICAL ML',
          [
            st('Distance Metrics & Curse of Dimensionality', 'Euclidean, Manhattan, cosine, KD-trees, and why high-D distances concentrate.', 'left', 'CLASSICAL ML', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Hard vs Soft Margin SVM', 'Support vectors, hinge loss, and slack penalty C.', 'left', 'CLASSICAL ML', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('RBF, Polynomial & Kernel Trick', 'Implicit high-dimensional feature maps and tuning gamma.', 'left', 'CLASSICAL ML', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Visualize SVM Margin & Support Vectors', 'Sweep C and gamma on non-linear 2D moons dataset.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Benchmark kNN Scaling & ANN Lookup', 'Measure feature scaling impact and latency on 50k rows.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '11. Naive Bayes & Probabilistic Models',
          'Bayes theorem, Gaussian/Multinomial/Complement Naive Bayes, Laplace smoothing, and generative vs discriminative.',
          { difficulty: 'beginner', hours: 2, badge: 'learn_anytime' },
          'PROBABILISTIC',
          [
            st('Generative vs Discriminative Classifiers', 'Modeling P(X|Y)P(Y) vs directly modeling P(Y|X).', 'left', 'PROBABILISTIC', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Gaussian, Multinomial & Bernoulli NB', 'Choosing the right likelihood family for continuous vs count/TF-IDF features.', 'left', 'PROBABILISTIC', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Laplace Smoothing & Log-Sum-Exp', 'Preventing zero-probability collapse and numerical underflow.', 'left', 'PROBABILISTIC', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Build Fast TF-IDF + Naive Bayes Baseline', 'Train spam/topic classifier in milliseconds as a strong benchmark.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Compare Calibration Against Logistic Regression', 'Evaluate Brier score and log-loss on text classification.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
        tp(
          '12. Unsupervised Clustering (K-Means, DBSCAN, GMM)',
          'Centroids, elbow/silhouette, hierarchical clustering, density-based DBSCAN/HDBSCAN, and Gaussian Mixture Models.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'CLUSTERING',
          [
            st('K-Means, K-Means++ & MiniBatch', 'Inertia objective, initialization sensitivity, and silhouette/Calinski-Harabasz.', 'left', 'CLUSTERING', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Hierarchical Agglomerative Clustering', 'Linkage criteria (Ward, complete, single) and dendrogram cutting.', 'left', 'CLUSTERING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('DBSCAN & HDBSCAN Density Clustering', 'eps, min_samples, noise points, and non-spherical cluster shapes.', 'left', 'CLUSTERING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Gaussian Mixture Models & EM', 'Soft cluster probabilities, covariance types, and BIC/AIC selection.', 'left', 'CLUSTERING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Segment Customers with K-Means vs GMM', 'Profile clusters using RFM features and silhouette analysis.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Detect Arbitrary Shapes with HDBSCAN', 'Compare K-Means vs HDBSCAN on noisy geospatial/embedding points.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '13. Dimensionality Reduction (PCA, SVD, UMAP)',
          'Variance maximization, eigenvalues, explained variance ratio, t-SNE vs UMAP pitfalls, and reconstruction error.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'DIMENSIONALITY',
          [
            st('PCA & Singular Value Decomposition', 'Orthogonal principal axes, covariance eigenvectors, and explained variance.', 'left', 'DIMENSIONALITY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('TruncatedSVD for Sparse Matrices', 'Dimensionality reduction on TF-IDF / one-hot matrices without centering.', 'left', 'DIMENSIONALITY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('t-SNE & UMAP Visualization Discipline', 'Perplexity, n_neighbors, and why cluster distances in 2D can mislead.', 'left', 'DIMENSIONALITY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Compress Features with PCA Inside Pipeline', 'Keep 95% variance and test downstream classifier accuracy.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Visualize High-D Embeddings with UMAP', 'Plot class separation and check sensitivity to n_neighbors.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
        tp(
          '14. Hyperparameter Optimization & AutoML',
          'Grid vs random search, Bayesian optimization with Optuna, pruning trials, and nested CV.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'TUNING',
          [
            st('Grid Search vs Random Search vs Halving', 'Why random search explores important dimensions better than grids.', 'left', 'TUNING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Bayesian Optimization & TPE (Optuna)', 'Surrogate modeling, acquisition functions, and conditional search spaces.', 'left', 'TUNING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Multi-Fidelity Pruning & Nested CV', 'MedianPruner/Hyperband and unbiased outer-loop performance estimation.', 'left', 'TUNING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Run an Optuna Study with Pruning', 'Tune LightGBM learning rate, depth, and regularization with CV.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Log & Inspect Optimization History', 'Plot hyperparameter importances and parallel coordinate plots.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '15. Model Explainability (SHAP & PDP)',
          'Global vs local explanations, Shapley values, TreeSHAP, Partial Dependence, and ICE plots.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'EXPLAINABILITY',
          [
            st('Global vs Local Interpretability', 'Dataset-level feature effects vs per-prediction reason codes.', 'left', 'EXPLAINABILITY', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Shapley Values & TreeSHAP', 'Game-theoretic fair attribution, summary beeswarm, and waterfall plots.', 'left', 'EXPLAINABILITY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Partial Dependence (PDP) & ICE Plots', 'Marginal feature response curves and spotting heterogeneous interactions.', 'left', 'EXPLAINABILITY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Generate SHAP Beeswarm & Waterfall Plots', 'Explain global drivers and individual high-risk predictions.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Audit Model for Proxy Bias with PDP', 'Check sensitive/correlated feature behavior across cohorts.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '16. Stacking, Blending & Ensembling',
          'Out-of-fold meta-features, VotingClassifier, StackingClassifier, and diversity vs correlation.',
          { difficulty: 'intermediate', hours: 2, badge: 'learn_anytime' },
          'ENSEMBLING',
          [
            st('Why Model Diversity Matters', 'Combining linear, tree, and neural models with low error correlation.', 'left', 'ENSEMBLING', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
            st('Soft Voting & Weighted Blending', 'Optimizing rank/probability weights on out-of-fold validation predictions.', 'left', 'ENSEMBLING', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
            st('Leak-Free Stacking with Out-of-Fold Meta-Features', 'Training a regularized meta-learner on K-fold OOF predictions.', 'left', 'ENSEMBLING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a 3-Model StackingClassifier', 'Combine LogisticRegression, RandomForest, and LightGBM cleanly.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Measure OOF Correlation Matrix', 'Verify diversity before blending candidate models.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 3 · Good to Know / Advanced', 'Specialized and production ML topics: anomaly detection, time-series forecasting, recommender systems, and deployment.', [
        tp(
          '17. Anomaly & Outlier Detection',
          'Isolation Forest, Local Outlier Factor, One-Class SVM, Mahalanobis distance, and precision@k evaluation.',
          { difficulty: 'advanced', hours: 2.5, badge: 'alternative' },
          'ANOMALY',
          [
            st('Point, Contextual & Collective Anomalies', 'Distinguishing rare fraud events from seasonal spikes and sensor drift.', 'left', 'ANOMALY', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Isolation Forest & LOF', 'Random path-length isolation vs local density ratio scoring.', 'left', 'ANOMALY', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('One-Class SVM & Elliptic Envelope', 'Boundary-based novelty detection and robust covariance estimation.', 'left', 'ANOMALY', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Detect Fraud Anomalies with Isolation Forest', 'Evaluate precision@k and recall under extreme <1% contamination.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Compare LOF vs Isolation Forest', 'Benchmark sensitivity to high-dimensional noisy features.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '18. Tabular Time-Series Forecasting with ML',
          'Lag/rolling features, calendar encodings, recursive vs direct forecasting, and backtesting.',
          { difficulty: 'advanced', hours: 2.5, badge: 'alternative' },
          'FORECASTING',
          [
            st('Lag, Rolling & Expanding Window Features', 'Shifted targets and safe rolling aggregations without future leakage.', 'left', 'FORECASTING', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Cyclical Calendar & Holiday Encodings', 'Sine/cosine time features, day-of-week, and event indicators.', 'left', 'FORECASTING', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Recursive vs Direct Multi-Horizon Forecasting', 'Error accumulation in recursive rollouts vs per-horizon models.', 'left', 'FORECASTING', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Build LightGBM Demand Forecaster', 'Backtest across 5 expanding-window origins and beat seasonal naive.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Compute Prediction Intervals', 'Train quantile LightGBM models (P10, P50, P90).', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '19. Recommender Systems & Ranking Basics',
          'Collaborative filtering, matrix factorization, implicit feedback ALS, and NDCG/MAP@k.',
          { difficulty: 'advanced', hours: 2.5, badge: 'alternative' },
          'RECOMMENDERS',
          [
            st('Explicit vs Implicit Feedback', 'Clicks/watches/purchases vs ratings and confidence weighting.', 'left', 'RECOMMENDERS', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Matrix Factorization & ALS', 'Latent user/item factors and alternating least squares for implicit data.', 'left', 'RECOMMENDERS', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Ranking Metrics: Recall@K, MAP@K, NDCG@K', 'Evaluating top-K slate quality and cold-start handling.', 'left', 'RECOMMENDERS', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Train Implicit ALS Recommender', 'Generate top-10 item recommendations and measure NDCG@10.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Build Hybrid Cold-Start Fallback', 'Combine popularity/content similarity for new items.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '20. Serving, Monitoring & Drift Detection',
          'Artifact serialization, FastAPI inference, feature skew, PSI/KS drift, and retraining triggers.',
          { difficulty: 'advanced', hours: 3, badge: 'recommended' },
          'PRODUCTION',
          [
            st('Model Serialization & Reproducibility', 'joblib/ONNX export, pinned dependencies, and schema contracts.', 'left', 'PRODUCTION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Batch vs Real-Time Inference Patterns', 'Precomputed score tables vs low-latency FastAPI/Pydantic endpoints.', 'left', 'PRODUCTION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Data Drift, Concept Drift & Training-Serving Skew', 'PSI, KS test, delayed label feedback, and shadow deployments.', 'left', 'PRODUCTION', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Serve Sklearn Pipeline via FastAPI', 'Validate inputs with Pydantic and return predictions + latency.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Build a Feature Drift Report', 'Compute PSI between training baseline and simulated shifted batch.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'alternative' }),
    ],
  }),
  tpl({
    id: 'deep-learning',
    category: 'Data & AI',
    title: 'Deep Learning',
    shortTitle: 'Deep Learning',
    description: 'Complete Deep Learning roadmap divided into 3 priority tiers covering tensors, autograd, MLPs, CNNs, RNNs, Transformers, PyTorch training mastery, and optimization.',
    difficulty: 'intermediate',
    tags: ['pytorch', 'neural-networks', 'cnn', 'transformers', 'autograd', 'gpu'],
    version: 4,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority DL core: tensors, backpropagation/autograd, activations, regularization, CNNs, sequence models, attention/Transformers, and PyTorch training loops.', [
        tp(
          '1. Tensors, Broadcasting & GPU Memory',
          'Shapes, strides, contiguous views, broadcasting rules, float32/fp16/bf16, and CUDA transfers.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'TENSORS',
          [
            st('Tensor Shapes, Strides & Views', 'reshape vs view, transpose, permute, and contiguous memory layouts.', 'left', 'TENSORS', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Broadcasting & Vectorized Ops', 'Aligning trailing dimensions and avoiding Python loops over batch items.', 'left', 'TENSORS', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Precision Formats: FP32, FP16 & BF16', 'Dynamic range vs mantissa precision and why BF16 stabilizes training.', 'left', 'TENSORS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('CPU-GPU Transfers & Device Hygiene', 'to(device), pinned memory, and avoiding hidden host-device syncs.', 'left', 'TENSORS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Implement Vectorized Pairwise Distance', 'Compute L2 matrix using broadcasting without any Python loops.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Profile CPU vs CUDA Matmul Speedup', 'Benchmark tensor throughput across FP32 and BF16/FP16.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '2. Backpropagation & Autograd Internals',
          'Computational graphs, chain rule, Jacobian-vector products, gradient accumulation, and no_grad.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'AUTOGRAD',
          [
            st('Dynamic Computational Graphs', 'How PyTorch records forward ops into a DAG for reverse-mode autodiff.', 'left', 'AUTOGRAD', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Chain Rule & Local Gradients', 'Computing upstream * local gradients through linear, ReLU, and softmax.', 'left', 'AUTOGRAD', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Gradient Accumulation & zero_grad()', 'Why PyTorch accumulates .grad and how to simulate larger batch sizes.', 'left', 'AUTOGRAD', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('torch.no_grad() vs detach()', 'Disabling graph tracking for inference and stopping gradients in losses.', 'left', 'AUTOGRAD', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a Tiny Scalar Autograd Engine', 'Implement Value class with backward() for add, mul, and tanh.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Verify Custom Backward with gradcheck', 'Write a custom torch.autograd.Function and test finite differences.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '3. Multilayer Perceptrons & Activations',
          'Universal approximation, ReLU/GELU/SiLU, dead ReLUs, Xavier/Kaiming init, and vanishing gradients.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'ARCHITECTURES',
          [
            st('Linear Layers & Non-Linearity', 'Why stacked linear layers collapse without non-linear activations.', 'left', 'ARCHITECTURES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('ReLU, LeakyReLU, GELU & SiLU', 'Comparing gradient flow, dying ReLU, and smooth transformer activations.', 'left', 'ARCHITECTURES', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Xavier (Glorot) & Kaiming (He) Init', 'Preserving activation and gradient variance across deep layers.', 'left', 'ARCHITECTURES', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Vanishing & Exploding Gradients', 'Diagnosing dead layers and saturated sigmoids via grad norm logging.', 'left', 'ARCHITECTURES', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build an MLP Classifier from Scratch', 'Train on Fashion-MNIST using nn.Module and log layer grad norms.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Compare Init & Activation Stability', 'Train a 12-layer MLP with naive vs Kaiming initialization.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '4. Optimizers & Learning Rate Schedules',
          'SGD+momentum, Adam/AdamW decoupled weight decay, cosine annealing, warmup, and grad clipping.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'OPTIMIZATION',
          [
            st('SGD with Momentum & Nesterov', 'Accelerating across ravines and dampening high-curvature oscillations.', 'left', 'OPTIMIZATION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Adam vs AdamW Decoupled Weight Decay', 'Adaptive first/second moments and why L2 penalty differs from AdamW.', 'left', 'OPTIMIZATION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Warmup & Cosine / OneCycle Schedules', 'Stabilizing early large-LR steps and annealing smoothly to minima.', 'left', 'OPTIMIZATION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Gradient Clipping by Norm', 'Preventing loss spikes in RNNs and Transformers with clip_grad_norm_.', 'left', 'OPTIMIZATION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Compare SGD+Momentum vs AdamW', 'Plot train/val convergence and generalization gap on CIFAR-10.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Wire Linear Warmup + Cosine Decay', 'Implement SequentialLR or custom LambdaLR in PyTorch.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '5. Regularization & Normalization Layers',
          'Dropout, BatchNorm vs LayerNorm vs RMSNorm, weight decay, label smoothing, and data augmentation.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'REGULARIZATION',
          [
            st('BatchNorm vs LayerNorm vs RMSNorm', 'Normalization axes, running stats in eval(), and why Transformers prefer LN/RMSNorm.', 'left', 'REGULARIZATION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Dropout & Stochastic Depth', 'Inverted dropout scaling at train time and eval() mode pitfalls.', 'left', 'REGULARIZATION', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Label Smoothing & Mixup / CutMix', 'Softening one-hot targets to reduce overconfidence and improve calibration.', 'left', 'REGULARIZATION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Early Stopping & Weight Decay Hygiene', 'Excluding biases and norm parameters from weight decay.', 'left', 'REGULARIZATION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Audit model.train() vs model.eval() Bugs', 'Observe BatchNorm/Dropout behavior differences during inference.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Apply Label Smoothing + Mixup', 'Measure calibration (ECE) and accuracy improvement on image classification.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '6. Convolutional Neural Networks & Residual Blocks',
          '2D convolutions, stride/padding/dilation, receptive field, ResNet skip connections, and depthwise separable convs.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'CNN',
          [
            st('Conv2d Mechanics & Output Shapes', 'Kernel size, stride, padding, channels, and parameter sharing.', 'left', 'CNN', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Pooling, Strided Convs & Receptive Field', 'Spatial downsampling, global average pooling, and dilated convolutions.', 'left', 'CNN', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Residual Connections (ResNet)', 'Identity skip paths enabling gradient flow in 50+ layer networks.', 'left', 'CNN', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Depthwise Separable & Inverted Bottlenecks', 'MobileNet/ConvNeXt efficiency tricks for edge inference.', 'left', 'CNN', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Implement a ResNet BasicBlock', 'Build a small ResNet-18 style network and train on CIFAR-10.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Compute Receptive Field & FLOPs', 'Count parameters and MACs across standard vs depthwise convs.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '7. Sequence Modeling (RNN, LSTM, GRU)',
          'Recurrent hidden states, BPTT, vanishing gradients in sequences, LSTM/GRU gates, and packed sequences.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'SEQUENCES',
          [
            st('Recurrent Cells & BPTT', 'Unrolling hidden state across time and why long-range gradients vanish.', 'left', 'SEQUENCES', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('LSTM & GRU Gating Mechanisms', 'Forget, input, and output gates preserving long-term memory.', 'left', 'SEQUENCES', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Bidirectional RNNs & Variable Lengths', 'Padding masks, pack_padded_sequence, and pooling hidden states.', 'left', 'SEQUENCES', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a Character-Level LSTM Generator', 'Train next-character prediction with temperature sampling.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Train Bidirectional GRU Classifier', 'Handle padded variable-length text batches cleanly.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '8. Self-Attention & Transformer Architecture',
          'Scaled dot-product attention, multi-head attention, positional encodings/RoPE, causal masks, and FFN blocks.',
          { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
          'TRANSFORMERS',
          [
            st('Queries, Keys, Values & Scaled Dot-Product', 'Why dividing by sqrt(d_k) prevents softmax saturation.', 'left', 'TRANSFORMERS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Multi-Head Attention & Projections', 'Splitting d_model into heads to attend to distinct subspaces.', 'left', 'TRANSFORMERS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Causal vs Padding Masks & KV Cache', 'Autoregressive triangular masking and caching K/V at inference.', 'left', 'TRANSFORMERS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Positional Encodings (Sinusoidal, Learned, RoPE)', 'Injecting token order into permutation-equivariant attention.', 'left', 'TRANSFORMERS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Implement MultiHeadAttention in PyTorch', 'Verify output shapes and causal mask zeroing with unit tests.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Build a Mini Decoder-Only Transformer', 'Train a 4-layer GPT block on tiny text and generate samples.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ]
        ),
        tp(
          '9. PyTorch DataLoader & Production Training Loops',
          'Dataset/DataLoader, num_workers, AMP mixed precision, torch.compile, checkpointing, and TensorBoard/W&B.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'PYTORCH OPS',
          [
            st('Dataset, DataLoader & Custom Collate', 'Map-style vs iterable datasets, pin_memory, and dynamic batch padding.', 'left', 'PYTORCH OPS', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Automatic Mixed Precision (AMP)', 'torch.amp.autocast and GradScaler for faster FP16/BF16 training.', 'left', 'PYTORCH OPS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Checkpointing & Resumable Training', 'Saving model, optimizer, scheduler, scaler, and RNG states cleanly.', 'left', 'PYTORCH OPS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Experiment Tracking & Profiling', 'Logging loss/grad norms/LR and spotting DataLoader bottlenecks.', 'left', 'PYTORCH OPS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Write a Clean Reusable Trainer Loop', 'Include AMP, grad clipping, best-val checkpointing, and resume.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Profile & Fix a Slow DataLoader', 'Benchmark num_workers, pin_memory, and persistent_workers.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 2 · Should Master', 'Important DL breadth: transfer learning, modern vision/text backbones, metric learning, VAEs, and debugging.', [
        tp(
          '10. Transfer Learning & Fine-Tuning Strategies',
          'Feature extraction vs full fine-tuning, discriminative learning rates, gradual unfreezing, and timm/HF.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'TRANSFER',
          [
            st('Linear Probing vs Full Fine-Tuning', 'When to freeze the backbone vs adapt all weights to domain shift.', 'left', 'TRANSFER', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Differential Learning Rates & Warmup', 'Smaller LR for pretrained layers and larger LR for new task heads.', 'left', 'TRANSFER', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Handling Input Resolution & Channel Mismatch', 'Adapting grayscale/4-channel inputs and resizing positional embeddings.', 'left', 'TRANSFER', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Fine-Tune a timm ConvNeXt / ViT', 'Compare linear probe vs full fine-tuning on a small custom dataset.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Implement Discriminative LR Groups', 'Assign 10x lower LR to backbone than classification head.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '11. Vision Transformers (ViT) & Modern Backbones',
          'Patch embeddings, CLS token vs GAP, Swin hierarchical windows, ConvNeXt, and inductive bias tradeoffs.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'BACKBONES',
          [
            st('Patchification & ViT Architecture', 'Splitting images into linear patch tokens + positional embeddings.', 'left', 'BACKBONES', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Inductive Bias: CNNs vs ViTs', 'Why ViTs need more data/augmentation without translation equivariance.', 'left', 'BACKBONES', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('ConvNeXt & Hierarchical Vision Backbones', 'Modernized depthwise 7x7 convs and shifted-window attention (Swin).', 'left', 'BACKBONES', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Implement a ViT PatchEmbed + Encoder', 'Verify token sequence dimensions from 224x224 images.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Benchmark ResNet50 vs ViT-Small', 'Compare accuracy, throughput, and VRAM at batch size 64.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '12. Embeddings, Contrastive & Metric Learning',
          'Cosine similarity, triplet loss, InfoNCE, SimCLR/CLIP intuition, and hard negative mining.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'REPRESENTATIONS',
          [
            st('Embedding Spaces & L2 Normalization', 'Why hypersphere normalization and temperature scaling stabilize similarity.', 'left', 'REPRESENTATIONS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Triplet Loss & Margin Ranking', 'Anchor-positive-negative triplets and semi-hard negative mining.', 'left', 'REPRESENTATIONS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('InfoNCE & Contrastive Learning (CLIP/SimCLR)', 'In-batch negatives and aligning image/text dual encoders.', 'left', 'REPRESENTATIONS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Implement InfoNCE Contrastive Loss', 'Train a dual-encoder retrieval model with temperature parameter.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Evaluate Recall@1 / Recall@5 Retrieval', 'Index embeddings and measure nearest-neighbor accuracy.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '13. Autoencoders, VAEs & Representation Learning',
          'Bottleneck reconstruction, latent regularization, ELBO, KL divergence, and reparameterization trick.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'learn_anytime' },
          'GENERATIVE',
          [
            st('Undercomplete & Denoising Autoencoders', 'Learning compressed manifolds and reconstructing corrupted inputs.', 'left', 'GENERATIVE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Variational Autoencoders & ELBO', 'Balancing reconstruction likelihood against KL prior regularization.', 'left', 'GENERATIVE', { difficulty: 'intermediate', hours: 0.75, badge: 'learn_anytime' }),
            st('The Reparameterization Trick', 'Writing z = mu + sigma * eps so gradients flow through sampling.', 'left', 'GENERATIVE', { difficulty: 'intermediate', hours: 0.75, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Train a Convolutional VAE on MNIST/Fashion', 'Interpolate smoothly between two digits in latent space.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Use Reconstruction Error for Anomalies', 'Score out-of-distribution samples via per-sample MSE.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
        tp(
          '14. Systematic Deep Learning Debugging',
          'Overfit one batch, NaN hunting, gradient checks, learning rate finder, and baseline discipline.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'DEBUGGING',
          [
            st('The Overfit-One-Batch Sanity Check', 'Confirming loss hits near-zero on 16 samples before scaling up.', 'left', 'DEBUGGING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Hunting NaNs & Inf Losses', 'detect_anomaly(), log(0) guards, and mixed-precision overflow checks.', 'left', 'DEBUGGING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('LR Range Test & Activation Histograms', 'Spotting dead neurons, saturated softmax, and bad label mappings.', 'left', 'DEBUGGING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Debug a Broken Training Script', 'Fix intentional shape broadcast, missing zero_grad, and eval bug.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Run an LR Range Test', 'Plot loss vs log-LR to pick max learning rate cleanly.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '15. Multi-Task & Multimodal Architectures',
          'Shared backbones, task-head weighting, cross-attention fusion, and gradient conflict.',
          { difficulty: 'intermediate', hours: 2, badge: 'learn_anytime' },
          'MULTIMODAL',
          [
            st('Hard Parameter Sharing & Task Heads', 'Training one backbone jointly on classification + regression/boxes.', 'left', 'MULTIMODAL', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
            st('Balancing Multi-Task Losses', 'Loss scale normalization and uncertainty weighting.', 'left', 'MULTIMODAL', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
            st('Early, Late & Cross-Attention Fusion', 'Fusing tabular, text, and image embeddings cleanly.', 'left', 'MULTIMODAL', { difficulty: 'intermediate', hours: 0.75, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Build a Multimodal Image + Tabular Model', 'Fuse ResNet features with an MLP via gated/cross-attention.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Balance Dual-Loss Scales', 'Compare naive sum vs normalized multi-task loss weights.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 3 · Good to Know / Advanced', 'Advanced DL systems: distributed training, diffusion models, quantization/export, and custom kernels.', [
        tp(
          '16. Diffusion Models & Flow Matching',
          'Forward noising schedules, epsilon/v-prediction UNet/DiT, DDIM sampling, and classifier-free guidance.',
          { difficulty: 'advanced', hours: 3, badge: 'alternative' },
          'DIFFUSION',
          [
            st('Forward Diffusion & Noise Schedules', 'Adding Gaussian noise over T steps and closed-form x_t sampling.', 'left', 'DIFFUSION', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Denoising UNet & Diffusion Transformers (DiT)', 'Time-step conditioning with AdaLN and predicting noise or velocity.', 'left', 'DIFFUSION', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('DDPM vs DDIM & Classifier-Free Guidance', 'Accelerating sampling steps and trading diversity for prompt fidelity.', 'left', 'DIFFUSION', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Implement a Toy 2D DDPM', 'Train a conditional MLP denoiser on 2D spiral points and sample.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Vary CFG Guidance Scale', 'Inspect sample quality vs diversity across guidance weights.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '17. Distributed Training (DDP, FSDP, Activation Checkpointing)',
          'DataParallel vs DistributedDataParallel, ring all-reduce, gradient bucketing, and memory-saving recompute.',
          { difficulty: 'advanced', hours: 3, badge: 'alternative' },
          'DISTRIBUTED',
          [
            st('DDP & Ring All-Reduce', 'Gradient synchronization across GPUs and DistributedSampler discipline.', 'left', 'DISTRIBUTED', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('FSDP & ZeRO Sharding Stages', 'Sharding optimizer states, gradients, and parameters across ranks.', 'left', 'DISTRIBUTED', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Activation Checkpointing', 'Trading ~30% extra compute for dramatic VRAM savings on deep models.', 'left', 'DISTRIBUTED', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Convert Single-GPU Loop to DDP', 'Launch multi-process training with torchrun and rank-0 logging.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Measure VRAM with Activation Checkpointing', 'Profile peak CUDA memory before and after checkpoint_sequential.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '18. Model Compression, Quantization & Export',
          'PTQ vs QAT, INT8/INT4 weight quantization, distillation, ONNX export, and TensorRT/torch.compile.',
          { difficulty: 'advanced', hours: 2.5, badge: 'alternative' },
          'OPTIMIZATION',
          [
            st('Knowledge Distillation', 'Training compact student models to match teacher logits and features.', 'left', 'OPTIMIZATION', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Post-Training Quantization (PTQ) & QAT', 'Symmetric/asymmetric scale & zero-point and calibration sets.', 'left', 'OPTIMIZATION', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('ONNX Export & torch.compile', 'Graph capture, operator fusion, and verifying numerical parity.', 'left', 'OPTIMIZATION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Export PyTorch Model to ONNX Runtime', 'Verify max absolute diff < 1e-5 and benchmark CPU latency.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Apply Dynamic INT8 Quantization', 'Compare model size and inference speed vs FP32.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '19. FlashAttention & Memory-Aware Architecture',
          'IO-aware tiling, SRAM vs HBM bandwidth, KV-cache memory math, and GQA/MQA.',
          { difficulty: 'advanced', hours: 2.5, badge: 'alternative' },
          'SYSTEMS DL',
          [
            st('HBM Bandwidth vs Compute Bottlenecks', 'Why naive N×N attention matrices are memory-bound, not FLOP-bound.', 'left', 'SYSTEMS DL', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Online Softmax & Tiled FlashAttention', 'Computing exact attention in SRAM without materializing N×N scores.', 'left', 'SYSTEMS DL', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('MQA, GQA & KV Cache Sizing', 'Reducing inference memory footprint for long-context decoding.', 'left', 'SYSTEMS DL', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Benchmark SDPA Flash vs Math Backend', 'Measure memory and speed across sequence lengths 512 to 8192.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Calculate KV-Cache Memory Budget', 'Compute max concurrent batch size for a 7B model on 24GB VRAM.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '20. Graph Neural Networks & Specialized Architectures',
          'Message passing, GCN/GAT, over-smoothing, and inductive graph representation learning.',
          { difficulty: 'advanced', hours: 2.5, badge: 'alternative' },
          'GRAPHS',
          [
            st('Message Passing Framework', 'Aggregate, update, and readout operations on node/edge graphs.', 'left', 'GRAPHS', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('GCN, GraphSAGE & Graph Attention (GAT)', 'Neighborhood sampling and learned edge attention weights.', 'left', 'GRAPHS', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Over-Smoothing & Graph Readout', 'Why deep GNNs collapse node embeddings and global pooling tricks.', 'left', 'GRAPHS', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Train a Node Classifier in PyG', 'Classify citation graph nodes and inspect neighborhood attention.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Compare 2-Layer vs 8-Layer GCN', 'Observe over-smoothing accuracy degradation.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ]
        ),
      ], { badge: 'alternative' }),
    ],
  }),
  tpl({
    id: 'nlp',
    category: 'Data & AI',
    title: 'Natural Language Processing (NLP)',
    shortTitle: 'NLP',
    description: 'Complete NLP roadmap divided into 3 priority tiers covering text preprocessing, tokenization, TF-IDF, embeddings, sequence labeling, encoder Transformers, fine-tuning, and retrieval.',
    difficulty: 'intermediate',
    tags: ['nlp', 'transformers', 'huggingface', 'tokenization', 'embeddings', 'spacy'],
    version: 4,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority NLP core: Unicode & text normalization, subword tokenization, classical BoW/TF-IDF, word/sentence embeddings, HuggingFace Transformers, fine-tuning, and evaluation.', [
        tp(
          '1. Text Normalization, Unicode & Regex',
          'UTF-8, NFC/NFKC normalization, sentence segmentation, language detection, and regex pitfalls.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'TEXT PREP',
          [
            st('Unicode Normalization (NFC / NFKC)', 'Handling accents, full-width characters, zero-width joiners, and mojibake.', 'left', 'TEXT PREP', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Domain-Safe Cleaning Decisions', 'When NOT to strip casing, punctuation, negation, or numbers.', 'left', 'TEXT PREP', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Sentence & Word Segmentation', 'Handling abbreviations, URLs, decimals, and non-space-delimited scripts.', 'left', 'TEXT PREP', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Regex Performance & ReDoS Safety', 'Avoiding catastrophic backtracking in production text pipelines.', 'left', 'TEXT PREP', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a Clean Text Normalizer', 'Handle HTML, Unicode NFKC, emojis, and whitespace safely.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Detect Language & Deduplicate Corpus', 'Filter mixed-language records and near-duplicate texts.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '2. Subword Tokenization (BPE, WordPiece, SentencePiece)',
          'OOV handling, Byte-Pair Encoding, byte-level BPE, Unigram LM, special tokens, and fertility.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'TOKENIZATION',
          [
            st('Character vs Word vs Subword Granularity', 'Balancing vocabulary size, sequence length, and rare-word coverage.', 'left', 'TOKENIZATION', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Byte-Pair Encoding (BPE) & Byte-Level BPE', 'Iterative merge rules and zero-UNK byte fallback in GPT/Llama tokenizers.', 'left', 'TOKENIZATION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('WordPiece & SentencePiece Unigram', 'Likelihood-based subword pruning and whitespace preservation.', 'left', 'TOKENIZATION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Special Tokens, Padding & Offsets Mapping', 'CLS/SEP/BOS/EOS, attention masks, and char-to-token alignment.', 'left', 'TOKENIZATION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Implement BPE Merge Training', 'Learn 200 merge rules from scratch on a sample corpus.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Train a Domain Tokenizer with HF tokenizers', 'Compare token fertility on code/medical text vs GPT-2.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '3. Classical Text Features (BoW, TF-IDF, BM25)',
          'N-grams, sublinear TF, IDF weighting, BM25 saturation, and sparse linear baselines.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'CLASSICAL NLP',
          [
            st('Bag of Words & Char/Word N-Grams', 'Capturing local phrases and morphological robustness with char n-grams.', 'left', 'CLASSICAL NLP', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('TF-IDF Weighting & L2 Normalization', 'Downweighting stop-like frequent terms and handling document length.', 'left', 'CLASSICAL NLP', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('BM25 Ranking Formula', 'Term-frequency saturation (k1) and length normalization (b) for search.', 'left', 'CLASSICAL NLP', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build TF-IDF + LogisticRegression Classifier', 'Establish a fast, strong baseline before touching neural models.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Implement BM25 Search Over 10k Docs', 'Compare retrieval precision against raw TF-IDF cosine.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '4. Word & Contextual Embeddings',
          'Distributional hypothesis, Word2Vec/GloVe/FastText, static polysemy limits, and contextual sentence vectors.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'EMBEDDINGS',
          [
            st('Skip-Gram, CBOW & Negative Sampling', 'Training dense word vectors from co-occurrence contexts.', 'left', 'EMBEDDINGS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('FastText Subword & OOV Resilience', 'Averaging character n-gram vectors for rare and misspelled words.', 'left', 'EMBEDDINGS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Static vs Contextual Representations', 'Why "bank" gets one vector in Word2Vec vs context-aware vectors in BERT.', 'left', 'EMBEDDINGS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Compute Document Similarity with Embeddings', 'Compare TF-IDF vs mean-pooled FastText vs Sentence-BERT.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Visualize Word Analogies & Neighborhoods', 'Explore cosine nearest neighbors and semantic drift.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '5. Encoder Transformers (BERT, RoBERTa, DeBERTa)',
          'Masked language modeling, bidirectional self-attention, disentangled attention, and pooling strategies.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'ENCODERS',
          [
            st('Masked Language Modeling (MLM)', 'Pretraining bidirectional representations without future leakage.', 'left', 'ENCODERS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('RoBERTa & DeBERTa Improvements', 'Dynamic masking, dropping NSP, and disentangled content/position attention.', 'left', 'ENCODERS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Modern Long-Context Encoders', 'ModernBERT / BGE-M3 with RoPE and 8k context for classification & retrieval.', 'left', 'ENCODERS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('CLS vs Mean vs Max Pooling', 'Extracting fixed-size sequence representations cleanly.', 'left', 'ENCODERS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Inspect Masked Token Predictions', 'Probe BERT/DeBERTa fill-mask probabilities on ambiguous sentences.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Extract & Pool Hidden States', 'Compare CLS vs attention-masked mean pooling on sentence similarity.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '6. Text Classification & Fine-Tuning with HuggingFace',
          'AutoModelForSequenceClassification, DataCollatorWithPadding,Trainer, class imbalance, and multi-label.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'FINE-TUNING',
          [
            st('HF Datasets & Dynamic Padding', 'Tokenizing with map(batched=True) and DataCollatorWithPadding.', 'left', 'FINE-TUNING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Single-Label vs Multi-Label Heads', 'CrossEntropyLoss vs BCEWithLogitsLoss and per-class thresholds.', 'left', 'FINE-TUNING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Handling Long Documents (>512 Tokens)', 'Sliding window chunking with stride and attention pooling.', 'left', 'FINE-TUNING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Fine-Tune DeBERTa-v3 on Multi-Class Text', 'Use HF Trainer with BF16, warmup, and macro-F1 evaluation.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Train a Multi-Label Tagging Model', 'Optimize per-label F1 thresholds on validation logits.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '7. Named Entity Recognition (NER) & Token Classification',
          'BIO/BILOU tagging, subword label alignment, span-level F1 (seqeval), and nested entities.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'EXTRACTION',
          [
            st('BIO & BILOU Tagging Schemes', 'Encoding entity spans and why B- vs I- transitions matter.', 'left', 'EXTRACTION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Subword-to-Word Label Alignment', 'Masking continuation subwords with -100 ignore_index.', 'left', 'EXTRACTION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Entity-Level Evaluation with seqeval', 'Why token accuracy lies and exact span precision/recall/F1 is required.', 'left', 'EXTRACTION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Fine-Tune BERT for Custom NER', 'Align word_ids to subwords and evaluate strict span F1 with seqeval.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Build a PII Redaction Pipeline', 'Combine spaCy matcher rules with neural NER for high recall.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '8. Sentence Embeddings & Semantic Search',
          'Bi-encoders vs cross-encoders, MultipleNegativesRankingLoss, Matryoshka embeddings, and ANN indexing.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'RETRIEVAL',
          [
            st('Bi-Encoders vs Cross-Encoders', 'O(1) precomputed vector lookup vs high-accuracy pairwise reranking.', 'left', 'RETRIEVAL', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Contrastive Training (MNRL / Triplet)', 'Fine-tuning SentenceTransformers on query-passage pairs.', 'left', 'RETRIEVAL', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Matryoshka & Quantized Embeddings', 'Truncating embedding dimensions (768 -> 256) with minimal recall drop.', 'left', 'RETRIEVAL', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Two-Stage Retrieve & Rerank', 'Fast FAISS/BM25 hybrid recall + CrossEncoder top-20 reranking.', 'left', 'RETRIEVAL', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Fine-Tune a Domain Bi-Encoder', 'Train SentenceTransformer on FAQ pairs and measure MRR@10.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Build Hybrid BM25 + Dense + Reranker', 'Measure nDCG@10 gain from reciprocal rank fusion + reranking.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ]
        ),
        tp(
          '9. NLP Evaluation & Error Analysis',
          'ROUGE, BLEU, BERTScore, perplexity, calibration, annotation agreement (Cohen/Fleiss kappa).',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'EVALUATION',
          [
            st('Lexical Metrics: BLEU, ROUGE, chrF', 'N-gram overlap limits and why surface metrics miss paraphrases.', 'left', 'EVALUATION', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Semantic & Model-Based Metrics', 'BERTScore, COMET, and calibrated LLM-as-judge rubrics.', 'left', 'EVALUATION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Inter-Annotator Agreement (Kappa)', 'Measuring label quality with Cohen/Fleiss kappa before modeling.', 'left', 'EVALUATION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Compute Inter-Annotator Agreement', 'Audit noisy labels on 200 samples and refine annotation guidelines.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Compare ROUGE vs BERTScore on Summaries', 'Inspect cases where lexical and semantic scores disagree.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 2 · Should Master', 'Important NLP breadth: seq2seq models, decoding strategies, linguistic parsing, topic modeling, and weak supervision.', [
        tp(
          '10. Seq2Seq, Encoder-Decoder & Summarization',
          'T5/BART architectures, cross-attention, teacher forcing, and abstractive vs extractive summarization.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'SEQ2SEQ',
          [
            st('Encoder-Decoder Cross-Attention', 'Conditioning autoregressive decoders on bidirectional source encodings.', 'left', 'SEQ2SEQ', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Teacher Forcing & Exposure Bias', 'Ground-truth shifting during training vs free-running errors at inference.', 'left', 'SEQ2SEQ', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Extractive vs Abstractive Summarization', 'Lead/LexRank baselines vs T5/BART faithfulness risks.', 'left', 'SEQ2SEQ', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Fine-Tune Flan-T5 for Structured Extraction', 'Convert messy support emails into normalized JSON summaries.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Audit Hallucinations in Summaries', 'Check entity consistency between source text and generated output.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '11. Decoding Strategies & Controlled Generation',
          'Greedy, beam search, top-k, nucleus (top-p), temperature, repetition penalty, and constrained decoding.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'DECODING',
          [
            st('Greedy Search vs Beam Search', 'Length normalization, beam width tradeoffs, and generic repetition.', 'left', 'DECODING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Temperature, Top-K & Top-P (Nucleus)', 'Shaping token probability tails for factuality vs creativity.', 'left', 'DECODING', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Grammar & Regex Constrained Decoding', 'Masking invalid tokens at each step to guarantee valid JSON/SQL.', 'left', 'DECODING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Implement Top-K + Top-P Sampler', 'Write logits filtering in PyTorch and inspect entropy changes.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Enforce JSON Schema Decoding', 'Test constrained generation vs unconstrained prompting.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '12. Linguistic Pipelines (POS, Dependency Parsing, Coref)',
          'Lemmatization, POS tags, dependency trees, noun chunks, and hybrid rule + ML extraction with spaCy.',
          { difficulty: 'beginner', hours: 2, badge: 'learn_anytime' },
          'LINGUISTICS',
          [
            st('Morphology, Lemmatization & Stemming', 'Inflectional normalization vs aggressive suffix stripping.', 'left', 'LINGUISTICS', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('POS Tagging & Dependency Trees', 'Extracting subject-verb-object relations and negation scope.', 'left', 'LINGUISTICS', { difficulty: 'intermediate', hours: 0.75, badge: 'learn_anytime' }),
            st('Rule-Based Matchers & PhraseMatcher', 'Combining fast deterministic patterns with neural pipelines.', 'left', 'LINGUISTICS', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Extract SVO Triples with spaCy', 'Parse dependency arcs to extract company-action-target relations.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Detect Negation Scope in Clinical/Review Text', 'Use dependency children to flip sentiment near negations.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
        tp(
          '13. Topic Modeling & Document Clustering (BERTopic)',
          'LDA generative topics vs UMAP + HDBSCAN + c-TF-IDF clustering and dynamic topic tracking.',
          { difficulty: 'intermediate', hours: 2, badge: 'learn_anytime' },
          'TOPICS',
          [
            st('LDA vs Embedding-Based Topic Modeling', 'Bag-of-words Dirichlet mixtures vs dense semantic clustering.', 'left', 'TOPICS', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
            st('BERTopic Pipeline (Embed -> UMAP -> HDBSCAN)', 'Clustering documents and labeling topics via class-based TF-IDF.', 'left', 'TOPICS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Topic Coherence & Outlier Reduction', 'Evaluating interpretability and reassigning HDBSCAN -1 noise docs.', 'left', 'TOPICS', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Discover Topics in 5k Support Tickets', 'Run BERTopic, inspect top keywords, and plot topic trends over time.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Refine Topic Labels with Representative Docs', 'Merge overlapping clusters and compute coherence.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
        tp(
          '14. Data Augmentation, Active Learning & Zero-Shot NLI',
          'Zero-shot entailment classification, uncertainty sampling, Snorkel weak supervision, and synthetic labels.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'DATA-CENTRIC',
          [
            st('Zero-Shot Classification via NLI', 'Framing arbitrary labels as premise-hypothesis entailment pairs.', 'left', 'DATA-CENTRIC', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Active Learning Uncertainty Sampling', 'Selecting high-entropy or margin-ambiguous examples for human review.', 'left', 'DATA-CENTRIC', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Weak Supervision & Distilling LLM Labels', 'Combining heuristics/LLMs to train fast, cheap student encoders.', 'left', 'DATA-CENTRIC', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Distill an NLI/LLM Classifier into ModernBERT', 'Achieve 100x faster inference while keeping 97%+ accuracy.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Run 3 Rounds of Uncertainty Sampling', 'Track F1 vs random sampling at equal annotation budgets.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '15. Multilingual & Cross-Lingual NLP',
          'XLM-RoBERTa, mBERT, script normalization, code-switching, and zero-shot cross-lingual transfer.',
          { difficulty: 'intermediate', hours: 2, badge: 'learn_anytime' },
          'MULTILINGUAL',
          [
            st('Shared Multilingual Subword Vocabularies', 'How XLM-R and BGE-M3 align 100+ languages in one space.', 'left', 'MULTILINGUAL', { difficulty: 'intermediate', hours: 0.75, badge: 'learn_anytime' }),
            st('Zero-Shot Cross-Lingual Transfer', 'Training on English labels and evaluating directly on Spanish/Hindi.', 'left', 'MULTILINGUAL', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
            st('Translate-Train vs Translate-Test', 'Comparing native multilingual encoders against MT + English models.', 'left', 'MULTILINGUAL', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Benchmark XLM-R Zero-Shot Transfer', 'Evaluate multilingual sentiment across 3 languages without target labels.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
            st('Audit Token Fertility Across Scripts', 'Measure cost/latency inflation on non-Latin scripts.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 3 · Good to Know / Advanced', 'Specialized NLP topics: speech/ASR pipelines, knowledge graph linking, safety/toxicity, and high-throughput serving.', [
        tp(
          '16. Information Extraction & Entity Linking',
          'Relation extraction, event extraction, coreference resolution, and linking mentions to Wikidata/KGs.',
          { difficulty: 'advanced', hours: 2.5, badge: 'alternative' },
          'KNOWLEDGE',
          [
            st('Joint Entity & Relation Extraction', 'Avoiding error propagation between NER and relation classification.', 'left', 'KNOWLEDGE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Coreference Resolution', 'Resolving pronouns and aliases back to canonical entity mentions.', 'left', 'KNOWLEDGE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Entity Disambiguation & Linking', 'Mapping surface mentions ("Apple") to unique KB IDs via context.', 'left', 'KNOWLEDGE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Build a Document-to-Knowledge-Graph Pipeline', 'Extract entities, resolve coreferences, and link canonical IDs.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Evaluate Relation F1 on Annotated Pairs', 'Measure precision/recall on strict (head, rel, tail) triples.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '17. Speech-to-Text (ASR) & Audio-Text Pipelines',
          'Mel spectrograms, CTC vs Whisper encoder-decoder, diarization, and word-error-rate (WER).',
          { difficulty: 'advanced', hours: 2.5, badge: 'alternative' },
          'SPEECH',
          [
            st('Acoustic Features & Mel Spectrograms', 'Converting waveforms into log-Mel time-frequency representations.', 'left', 'SPEECH', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('CTC vs Whisper Seq2Seq ASR', 'Alignment-free CTC loss vs multilingual Whisper transformer.', 'left', 'SPEECH', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Speaker Diarization & WER Evaluation', 'Segmenting speakers, timestamps, and normalizing text before WER.', 'left', 'SPEECH', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Transcribe & Diarize Meeting Audio', 'Run faster-whisper + timestamps and compute normalized WER.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Post-Process ASR Output for Downstream NLP', 'Restore punctuation/casing before running NER.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '18. Content Moderation, Toxicity & Bias Auditing',
          'Counterfactual fairness tests, identity-term false positives, PII detection, and adversarial robustness.',
          { difficulty: 'advanced', hours: 2, badge: 'alternative' },
          'SAFETY',
          [
            st('Identity-Term & Dialect False Positives', 'Measuring unintended bias across demographic groups and AAVE.', 'left', 'SAFETY', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Adversarial Perturbations (Typos, Homoglyphs)', 'Testing resilience to leetspeak, zero-width chars, and swaps.', 'left', 'SAFETY', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
            st('Layered Moderation Pipelines', 'Fast regex/blocklist + classifier + human escalation queues.', 'left', 'SAFETY', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Run Counterfactual Fairness Audit', 'Swap demographic terms in test templates and measure score shifts.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
            st('Test Typo & Homoglyph Robustness', 'Evaluate classifier accuracy under 10% character noise.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '19. High-Throughput NLP Inference & Optimization',
          'Dynamic batching, ONNX Runtime, INT8 quantization, FlashAttention, and latency budgets.',
          { difficulty: 'advanced', hours: 2.5, badge: 'recommended' },
          'SERVING',
          [
            st('Length-Bucketed Dynamic Batching', 'Minimizing padding waste by grouping similar sequence lengths.', 'left', 'SERVING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('ONNX Runtime & TensorRT for Encoders', 'Graph optimization and FP16/INT8 acceleration for DeBERTa/BGE.', 'left', 'SERVING', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
            st('Distillation to Tiny Encoders', 'Using MiniLM/TinyBERT when <10ms CPU latency is required.', 'left', 'SERVING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Optimize Encoder with ONNX + INT8', 'Benchmark p95 latency and throughput vs PyTorch eager.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
            st('Build Dynamic-Batch Embedding Service', 'Queue requests over 10ms windows and measure QPS gain.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '20. Document AI, OCR & Layout-Aware NLP',
          'PDF text extraction pitfalls, OCR pipelines, LayoutLM/vision-language parsing, and table extraction.',
          { difficulty: 'advanced', hours: 2.5, badge: 'alternative' },
          'DOCUMENT AI',
          [
            st('Native PDF vs Scanned OCR Pipelines', 'Reading order bugs, multi-column layouts, and PaddleOCR/Tesseract.', 'left', 'DOCUMENT AI', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Layout-Aware Models & VLM Parsers', 'Combining 2D bounding boxes and visual cues for invoices/forms.', 'left', 'DOCUMENT AI', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Table & Key-Value Extraction', 'Preserving row/column structure and validating numeric totals.', 'left', 'DOCUMENT AI', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Build an Invoice Key-Value Extractor', 'Parse PDF layout + bounding boxes into validated JSON.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Compare OCR vs VLM on Noisy Scans', 'Measure field-level exact match on skewed receipts.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ]
        ),
      ], { badge: 'alternative' }),
    ],
  }),
  tpl({
    id: 'computer-vision',
    category: 'Data & AI',
    title: 'Computer Vision',
    shortTitle: 'Computer Vision',
    description: 'Complete Computer Vision roadmap divided into 3 priority tiers covering image fundamentals, OpenCV, augmentations, CNN/ViT classification, object detection, segmentation, and deployment.',
    difficulty: 'intermediate',
    tags: ['computer-vision', 'opencv', 'yolo', 'segmentation', 'vit', 'pytorch'],
    version: 4,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority CV core: image geometry & OpenCV, augmentations, classification backbones, object detection (YOLO/DETR), semantic/instance segmentation, and CV evaluation metrics.', [
        tp(
          '1. Image Fundamentals, Color Spaces & OpenCV',
          'RGB vs BGR, HSV/LAB, histograms, convolutions/filtering, morphological ops, and geometric transforms.',
          { difficulty: 'beginner', hours: 3, badge: 'recommended' },
          'IMAGE BASICS',
          [
            st('Pixel Arrays, Channels & Color Spaces', 'RGB vs OpenCV BGR, grayscale, HSV for color masking, and LAB.', 'left', 'IMAGE BASICS', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Filtering, Edges & Morphology', 'Gaussian blur, Sobel/Canny edges, erosion, dilation, and thresholding.', 'left', 'IMAGE BASICS', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Affine & Perspective Transforms', 'Resizing interpolation (bilinear/bicubic), rotation, and warpPerspective.', 'left', 'IMAGE BASICS', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Camera Intrinsics & Distortion Basics', 'Focal length, principal point, and lens undistortion intuition.', 'left', 'IMAGE BASICS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a Document Scanner in OpenCV', 'Detect page contour, apply perspective warp, and adaptive threshold.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Audit Color Space Conversion Bugs', 'Fix BGR/RGB channel swaps between OpenCV and PyTorch/PIL.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '2. Data Augmentation & Dataset Hygiene',
          'Albumentations, geometric vs photometric transforms, bbox/mask synchronization, and deduplication.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'AUGMENTATION',
          [
            st('Photometric vs Geometric Augmentations', 'Color jitter, blur, flips, crops, and preserving label validity.', 'left', 'AUGMENTATION', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Synchronized BBox & Mask Transforms', 'Using Albumentations so bounding boxes and masks transform accurately.', 'left', 'AUGMENTATION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Dataset Deduplication & Leakage Checks', 'Perceptual hashing (pHash) to stop near-identical frames across splits.', 'left', 'AUGMENTATION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build an Albumentations Detection Pipeline', 'Apply RandomResizedCrop, HorizontalFlip, and ColorJitter safely.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Find Near-Duplicate Images via pHash', 'Clean train/val leakage in a scraped image dataset.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '3. Image Classification Backbones (ResNet, ConvNeXt, ViT)',
          'Feature pyramids, timm model zoo, transfer learning, test-time augmentation, and Grad-CAM.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'CLASSIFICATION',
          [
            st('ResNet, EfficientNet & ConvNeXt', 'Accuracy-latency Pareto frontier across CNN model families.', 'left', 'CLASSIFICATION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Vision Transformers (ViT & DINOv2)', 'Self-supervised visual features and fine-tuning ViT backbones.', 'left', 'CLASSIFICATION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Grad-CAM & Saliency Verification', 'Checking whether the model looks at the object or background shortcuts.', 'left', 'CLASSIFICATION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Test-Time Augmentation (TTA)', 'Averaging predictions across flips/crops for calibration and robustness.', 'left', 'CLASSIFICATION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Fine-Tune ConvNeXt-Tiny with timm', 'Train on a fine-grained dataset and log top-1/macro-F1.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Generate Grad-CAM Heatmaps', 'Inspect misclassified images to catch spurious background cues.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '4. Object Detection Concepts (Anchors, FPN, NMS)',
          'BBox formats (xyxy/xywh/cxcywh), IoU/GIoU/CIoU, Feature Pyramid Networks, and Non-Maximum Suppression.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'DETECTION CORE',
          [
            st('Bounding Box Formats & IoU Variants', 'Converting xyxy/cxcywh and why GIoU/CIoU fix zero-overlap gradients.', 'left', 'DETECTION CORE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Multi-Scale Feature Pyramids (FPN/PAN)', 'Detecting tiny and large objects across multi-resolution feature maps.', 'left', 'DETECTION CORE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Anchor-Based vs Anchor-Free Heads', 'Center-point / FCOS / modern YOLO decoupled classification & box heads.', 'left', 'DETECTION CORE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Non-Maximum Suppression (NMS)', 'Greedy IoU suppression, class-agnostic NMS, and Soft-NMS.', 'left', 'DETECTION CORE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Implement IoU, GIoU & NMS in PyTorch', 'Verify vectorized IoU matrix and NMS filtering on sample boxes.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Visualize FPN Feature Map Resolutions', 'Inspect stride-8, stride-16, and stride-32 activation grids.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '5. Modern Detectors (YOLO & RT-DETR)',
          'Single-stage real-time detection, end-to-end transformer detectors (DETR/Hungarian matching), and training recipes.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'DETECTORS',
          [
            st('Modern YOLO Architecture & Mosaic', 'CSPDarknet/ELAN backbones, decoupled heads, and Mosaic/MixUp warmup.', 'left', 'DETECTORS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('DETR & RT-DETR (NMS-Free)', 'Object queries, bipartite Hungarian matching, and real-time hybrid encoders.', 'left', 'DETECTORS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Small-Object Detection Strategies', 'Higher input resolution, SAHI tiled slicing, and copy-paste augmentation.', 'left', 'DETECTORS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Train Custom Detector on COCO/YOLO Format', 'Fine-tune YOLO or RT-DETR and inspect PR curves per class.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Run SAHI Tiled Inference', 'Detect small pedestrians/defects in 4K aerial imagery.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '6. Semantic & Instance Segmentation',
          'U-Net, DeepLab/SegFormer, Mask R-CNN, Mask2Former, and Segment Anything (SAM 2) prompting.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'SEGMENTATION',
          [
            st('U-Net & Skip-Connected Decoders', 'Recovering fine spatial boundaries with encoder-decoder skip connections.', 'left', 'SEGMENTATION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('SegFormer & Mask2Former', 'Lightweight MLP decoders and unified semantic/instance/panoptic masks.', 'left', 'SEGMENTATION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Dice, Focal & Lovasz Losses', 'Handling severe foreground/background pixel imbalance cleanly.', 'left', 'SEGMENTATION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Interactive & Zero-Shot SAM / SAM 2', 'Point/box-prompted mask generation for rapid auto-labeling.', 'left', 'SEGMENTATION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Train a U-Net with Dice + BCE Loss', 'Segment foreground objects and evaluate mean IoU + boundary F1.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Auto-Label Masks with SAM 2', 'Convert detector boxes into high-precision polygon masks.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '7. Computer Vision Evaluation Metrics',
          'mAP@0.5 vs mAP@[0.5:0.95], mIoU, Dice, false-positive per image, and size-bucketed diagnostics.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'EVALUATION',
          [
            st('COCO mAP@0.5 vs mAP@[0.5:0.95]', 'How IoU sweeps reward tight box localization across confidence thresholds.', 'left', 'EVALUATION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Small / Medium / Large Breakdown', 'Diagnosing why overall mAP hides failure on small objects.', 'left', 'EVALUATION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Semantic mIoU vs Panoptic Quality', 'Pixel accuracy pitfalls vs per-class intersection-over-union.', 'left', 'EVALUATION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Run pycocotools / torchmetrics Evaluation', 'Break down mAP by object area and plot confusion matrix.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Visualize Top False Positives & Misses', 'Overlay GT vs predicted boxes to spot annotation errors.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 2 · Should Master', 'Important CV breadth: OCR/Document vision, pose & keypoints, video tracking, open-vocabulary VLMs, and metric retrieval.', [
        tp(
          '8. Keypoint Estimation & Human Pose',
          'Heatmap regression vs coordinate regression, OKS metric, bottom-up vs top-down pose, and facial landmarks.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'KEYPOINTS',
          [
            st('Gaussian Heatmap Regression', 'Why predicting 2D spatial heatmaps outperforms direct (x,y) regression.', 'left', 'KEYPOINTS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Top-Down vs Bottom-Up Pose', 'Detect-then-pose (RTMPose/ViTPose) vs associating joints directly.', 'left', 'KEYPOINTS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('OKS & PCK Evaluation Metrics', 'Scale-normalized keypoint similarity thresholds.', 'left', 'KEYPOINTS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Run Top-Down Pose + Exercise Counter', 'Compute joint angles across video frames with smoothing.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Evaluate PCK on Custom Keypoints', 'Compare heatmap sigma values on validation localization.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '9. Multi-Object Tracking & Video Understanding',
          'Optical flow, Kalman filter, Hungarian assignment (SORT/ByteTrack), and action recognition.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'VIDEO & TRACKING',
          [
            st('Kalman Filter Motion Prediction', 'Tracking constant-velocity box state across temporary occlusions.', 'left', 'VIDEO & TRACKING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('SORT, DeepSORT & ByteTrack', 'Two-stage low-confidence box association and appearance Re-ID.', 'left', 'VIDEO & TRACKING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Video Action Recognition', '3D CNNs, SlowFast, VideoMAE, and temporal frame sampling.', 'left', 'VIDEO & TRACKING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a Vehicle Line-Crossing Counter', 'Pair YOLO detections with ByteTrack IDs and zone polygons.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Measure Track Fragmentation & ID Switches', 'Inspect occlusion edge cases on crowded video.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '10. Vision-Language Models & Open-Vocabulary CV',
          'CLIP/SigLIP dual encoders, GroundingDINO, OWL-ViT, and multimodal VLMs for visual QA.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'MULTIMODAL CV',
          [
            st('CLIP & SigLIP Zero-Shot Classification', 'Prompt ensembling and sigmoid contrastive loss advantages.', 'left', 'MULTIMODAL CV', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Open-Vocabulary Detection (GroundingDINO)', 'Detecting arbitrary text-prompted categories without fixed classes.', 'left', 'MULTIMODAL CV', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Multimodal VLMs (Qwen2-VL / PaliGemma)', 'Visual patch projectors feeding LLMs for OCR, counting, and reasoning.', 'left', 'MULTIMODAL CV', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a Zero-Shot Visual Search Engine', 'Index 5k images with SigLIP and query with natural language.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Compare GroundingDINO vs Fine-Tuned YOLO', 'Measure accuracy vs latency tradeoff on custom classes.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '11. Face Recognition, Re-ID & Visual Search',
          'ArcFace/CosFace angular margins, alignment, deduplication, and quality filtering.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'learn_anytime' },
          'METRIC VISION',
          [
            st('ArcFace & Additive Angular Margin Loss', 'Enforcing compact intra-class clusters on the hypersphere.', 'left', 'METRIC VISION', { difficulty: 'intermediate', hours: 0.75, badge: 'learn_anytime' }),
            st('Landmark Alignment & Quality Gating', 'Rejecting blurry, occluded, or extreme-pose crops before embedding.', 'left', 'METRIC VISION', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
            st('Verification Thresholds (FAR vs FRR)', 'Choosing similarity cutoffs for 1:1 verification vs 1:N search.', 'left', 'METRIC VISION', { difficulty: 'intermediate', hours: 0.75, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Build a Product Visual Similarity Search', 'Fine-tune DINOv2/SigLIP embeddings and index with FAISS.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Plot ROC & DET Curves for Verification', 'Select threshold meeting 0.1% False Accept Rate.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
        tp(
          '12. Scene Text Detection & OCR Pipelines',
          'DBNet text boxes, CRNN/SVTR recognition, orientation correction, and structured parsing.',
          { difficulty: 'intermediate', hours: 2, badge: 'learn_anytime' },
          'OCR',
          [
            st('Text Detection (DBNet / CRAFT)', 'Differentiable binarization for curved and rotated scene text.', 'left', 'OCR', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
            st('Sequence Recognition (CTC vs Attention)', 'Decoding cropped word strips into characters without segmentation.', 'left', 'OCR', { difficulty: 'intermediate', hours: 0.75, badge: 'learn_anytime' }),
            st('Deskewing & Post-OCR Validation', 'Orientation classifiers and regex/checksum validation.', 'left', 'OCR', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Build a License Plate / Meter Reader', 'Chain YOLO detector + deskew crop + PaddleOCR/TrOCR.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Measure Character Error Rate (CER)', 'Evaluate OCR accuracy under motion blur and low light.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
        tp(
          '13. Active Learning & Weakly Supervised Vision',
          'Foundation-model pre-labeling, human-in-the-loop review, and failure-slice mining.',
          { difficulty: 'intermediate', hours: 2, badge: 'learn_anytime' },
          'DATA ENGINE',
          [
            st('Auto-Labeling with GroundingDINO + SAM', 'Bootstrapping bounding boxes and masks before human QA.', 'left', 'DATA ENGINE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Hard-Example & Embedding Diversity Mining', 'Finding underrepresented weather/lighting edge cases via embeddings.', 'left', 'DATA ENGINE', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
            st('Label Error Auditing', 'Detecting missing boxes and swapped classes using out-of-fold loss.', 'left', 'DATA ENGINE', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Audit & Fix Top 50 Label Errors', 'Use model confidence mismatch to clean a noisy dataset.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Mine Rare Visual Edge Cases', 'Cluster misclassified embeddings to target new data collection.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 3 · Good to Know / Advanced', 'Specialized CV: 3D vision/depth, generative image editing, edge TensorRT deployment, and anomaly inspection.', [
        tp(
          '14. Depth Estimation, Stereo & 3D Vision',
          'Monocular depth (Depth Anything), stereo disparity, point clouds, and 3D bounding boxes.',
          { difficulty: 'advanced', hours: 2.5, badge: 'alternative' },
          '3D VISION',
          [
            st('Epipolar Geometry & Stereo Disparity', 'Triangulating metric depth from calibrated stereo camera pairs.', 'left', '3D VISION', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Monocular Relative vs Metric Depth', 'Scale-shift invariant losses and Depth Anything foundation models.', 'left', '3D VISION', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Point Clouds & 3D Detection (PointNet/BEV)', 'Voxelization, Bird’s-Eye-View projection, and 3D IoU.', 'left', '3D VISION', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Generate Depth Maps & 3D Point Cloud', 'Back-project monocular depth with camera intrinsics into Open3D.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Align Scale Using Known Reference Object', 'Convert relative depth predictions into approximate meters.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '15. Neural Radiance Fields (NeRF) & 3D Gaussian Splatting',
          'Differentiable volume rendering, camera pose estimation (COLMAP), and real-time 3DGS.',
          { difficulty: 'advanced', hours: 2.5, badge: 'alternative' },
          'NEURAL 3D',
          [
            st('Structure from Motion (COLMAP)', 'Estimating camera poses and sparse 3D points from multi-view photos.', 'left', 'NEURAL 3D', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('NeRF Volume Rendering', 'Ray marching, positional encoding, and slow MLP querying.', 'left', 'NEURAL 3D', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('3D Gaussian Splatting (3DGS)', 'Explicit anisotropic 3D Gaussians with differentiable tile rasterization.', 'left', 'NEURAL 3D', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Reconstruct a 3D Object from 40 Photos', 'Run COLMAP + 3DGS and render novel camera viewpoints.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Evaluate Novel-View PSNR & SSIM', 'Hold out 10% camera views to measure reconstruction fidelity.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '16. Industrial Visual Anomaly Detection',
          'PatchCore, memory-bank kNN, pixel-level AUROC, and one-class defect inspection.',
          { difficulty: 'advanced', hours: 2, badge: 'alternative' },
          'INSPECTION',
          [
            st('Why Defect Datasets Lack Positive Examples', 'Training solely on good parts using pretrained feature memory banks.', 'left', 'INSPECTION', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('PatchCore & Coreset Subsampling', 'Multi-scale patch embeddings and nearest-neighbor anomaly maps.', 'left', 'INSPECTION', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Image-Level AUROC vs Pixel PRO', 'Evaluating both part rejection and defect localization.', 'left', 'INSPECTION', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Run PatchCore on MVTec-Style Data', 'Generate pixel-level defect heatmaps from normal-only training.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Tune Coreset Ratio for Speed', 'Trade off 1% vs 10% coreset memory size against AUROC.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '17. Diffusion Image Generation & ControlNet',
          'Latent diffusion (SDXL/Flux), LoRA style adaptation, ControlNet conditioning, and inpainting.',
          { difficulty: 'advanced', hours: 2.5, badge: 'alternative' },
          'GENERATIVE CV',
          [
            st('Latent Diffusion & VAE Compression', 'Running denoising in compact 8x-downsampled latent space.', 'left', 'GENERATIVE CV', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('ControlNet & IP-Adapter Conditioning', 'Injecting Canny edges, depth maps, pose, or style references.', 'left', 'GENERATIVE CV', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('DreamBooth & LoRA Subject Tuning', 'Adapting diffusion weights on 5-15 images with prior preservation.', 'left', 'GENERATIVE CV', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Generate Layout-Controlled Images', 'Condition diffusion with ControlNet depth/edge maps.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Train a Concept LoRA', 'Fine-tune low-rank weights and test prompt generalization.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '18. Synthetic Data & Domain Randomization',
          'Copy-paste blending, Blender/Isaac Sim rendering, and bridging the sim-to-real gap.',
          { difficulty: 'advanced', hours: 2, badge: 'alternative' },
          'SYNTHETIC',
          [
            st('Copy-Paste & Poisson Blending', 'Compositing rare segmented objects onto diverse real backgrounds.', 'left', 'SYNTHETIC', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Domain Randomization', 'Varying lighting, textures, camera angles, and clutter in simulation.', 'left', 'SYNTHETIC', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Sim-to-Real Validation Discipline', 'Never evaluating on synthetic data—always validate on real captures.', 'left', 'SYNTHETIC', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Generate 1,000 Copy-Paste Training Images', 'Measure rare-class AP improvement on real validation photos.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Compare Real-Only vs Mixed Training', 'Find optimal synthetic-to-real mixing ratio.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '19. Edge Deployment (ONNX, TensorRT, CoreML)',
          'Static vs dynamic shapes, INT8 calibration, DeepStream/GStreamer, and Jetson/mobile profiling.',
          { difficulty: 'advanced', hours: 2.5, badge: 'recommended' },
          'EDGE DEPLOY',
          [
            st('ONNX Export & End-to-End NMS Graphs', 'Handling dynamic batch/resolution and post-processing export.', 'left', 'EDGE DEPLOY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('TensorRT FP16 & INT8 Calibration', 'Entropy calibration datasets to preserve mAP under INT8.', 'left', 'EDGE DEPLOY', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
            st('Video Decode & Pre/Post Bottlenecks', 'Avoiding CPU image-resize bottlenecks in 30+ FPS streams.', 'left', 'EDGE DEPLOY', { difficulty: 'advanced', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Export YOLO/ConvNeXt to ONNX + INT8', 'Verify mAP drop < 0.5% and measure FPS speedup.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
            st('Profile End-to-End Frame Latency', 'Break down decode, resize, inference, and NMS milliseconds.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '20. Medical, Geospatial & Specialized Imaging',
          '16-bit DICOM/TIFF, multi-spectral bands, gigapixel tiling, and patient-level leakage prevention.',
          { difficulty: 'advanced', hours: 2, badge: 'alternative' },
          'SPECIALIZED',
          [
            st('High-Bit-Depth & Multi-Spectral Inputs', 'Windowing Hounsfield units (CT) and normalizing 12-band satellite imagery.', 'left', 'SPECIALIZED', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Gigapixel Whole-Slide & Tile Pipelines', 'Patch extraction, tissue masking, and Multiple Instance Learning (MIL).', 'left', 'SPECIALIZED', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Patient / Region Split Integrity', 'Ensuring slides/patches from one patient or tile never cross splits.', 'left', 'SPECIALIZED', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Build a Tiled Satellite Segmentation Pipeline', 'Process GeoTIFF chips and stitch overlapping predictions cleanly.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Implement Patient-Grouped CV', 'Verify zero patient overlap between train and validation folds.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
      ], { badge: 'alternative' }),
    ],
  }),
  tpl({
    id: 'generative-ai',
    category: 'Data & AI',
    title: 'Generative AI & LLMs',
    shortTitle: 'Generative AI',
    description: 'Complete Generative AI & LLM engineering roadmap divided into 3 priority tiers covering LLM internals, prompting, structured outputs, RAG, agents, fine-tuning (LoRA/DPO), evals, and serving.',
    difficulty: 'intermediate',
    tags: ['llm', 'rag', 'agents', 'lora', 'vllm', 'evals'],
    version: 4,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority GenAI engineering: LLM architecture & inference mechanics, prompt engineering, structured outputs, production RAG, tool calling/agents, and LLM evaluation.', [
        tp(
          '1. LLM Architecture & Inference Mechanics',
          'Autoregressive next-token prediction, prefill vs decode phases, KV cache, context windows, and quantization.',
          { difficulty: 'beginner', hours: 3, badge: 'recommended' },
          'LLM CORE',
          [
            st('Next-Token Prediction & Tokenization Costs', 'How text becomes token IDs and why tokenizers affect math, JSON, and cost.', 'left', 'LLM CORE', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Prefill (Compute-Bound) vs Decode (Memory-Bound)', 'TTFT vs ITL latency and how KV cache grows with context length.', 'left', 'LLM CORE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Context Windows & Lost-in-the-Middle', 'Effective context recall vs advertised context limit.', 'left', 'LLM CORE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Sampling Controls (Temp, Top-P, Seed)', 'Balancing deterministic extraction against creative diversity.', 'left', 'LLM CORE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Measure TTFT vs Output Tokens/Sec', 'Benchmark streaming API/local latency across prompt lengths.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Run a Needle-in-a-Haystack Context Test', 'Probe retrieval accuracy across 10% to 90% prompt depth.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '2. Prompt Engineering & System Design',
          'Role/context/task framing, few-shot exemplars, chain-of-thought vs direct, and prompt versioning.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'PROMPTING',
          [
            st('Clear Contracts, Constraints & Delimiters', 'Separating system instructions, untrusted data, and output rules.', 'left', 'PROMPTING', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Zero-Shot vs Few-Shot Exemplars', 'Choosing diverse, boundary-covering examples to anchor format and edge cases.', 'left', 'PROMPTING', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Reasoning Scaffolds & Reasoning Models', 'When step-by-step reasoning helps vs when reasoning tokens hurt latency.', 'left', 'PROMPTING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Prompt Versioning & Regression Discipline', 'Treating prompts as versioned code tested against golden eval sets.', 'left', 'PROMPTING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Refactor a Fragile Prompt with Few-Shot Tests', 'Measure pass rate across 25 edge-case inputs before and after.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Compare Reasoning vs Non-Reasoning Cost', 'Measure accuracy, tokens, and latency on classification vs math.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '3. Structured Outputs, JSON Schema & Validation',
          'Strict JSON Schema / Pydantic, constrained decoding, enums, retries with validation errors, and streaming.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'STRUCTURED',
          [
            st('Strict JSON Schema & Grammar Constraints', 'Eliminating markdown fences and malformed keys at token sampling time.', 'left', 'STRUCTURED', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Pydantic Validation & Self-Correction Loops', 'Feeding schema/business-rule validation errors back for bounded retries.', 'left', 'STRUCTURED', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Schema Design for LLM Accuracy', 'Using enums, optional nullable fields, and chain-of-thought fields before verdict.', 'left', 'STRUCTURED', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a Pydantic Extractor with Retries', 'Extract nested line-items from messy text with 100% schema validity.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Benchmark Strict Schema vs Prompted JSON', 'Measure parse failure rate across 100 tricky inputs.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '4. RAG Foundations: Chunking, Embeddings & Vector DBs',
          'Document parsing, semantic/recursive chunking, metadata filtering, HNSW/IVF indexes, and vector stores.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'RAG CORE',
          [
            st('Document Parsing & Table Preservation', 'Converting PDF/HTML/Markdown cleanly without shredding tables or headers.', 'left', 'RAG CORE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Chunking Strategies & Parent-Child Retrieval', 'Fixed/recursive/header-aware chunks, overlap, and small-to-big context.', 'left', 'RAG CORE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Vector Indexing (HNSW, IVF, Cosine vs Dot)', 'Recall-latency-memory tradeoffs in pgvector, Qdrant, and Milvus.', 'left', 'RAG CORE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Metadata Pre-Filtering & Access Control', 'Enforcing tenant/ACL permissions before similarity scoring.', 'left', 'RAG CORE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build an End-to-End RAG Pipeline', 'Ingest docs, chunk with section headers, and answer with citations.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Sweep Chunk Size & Overlap on Recall@5', 'Measure retrieval quality across 256, 512, and 1024 token chunks.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '5. Advanced Retrieval: Hybrid Search & Reranking',
          'BM25 + dense RRF fusion, cross-encoder reranking, query rewriting/HyDE, and contextual retrieval.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'ADVANCED RAG',
          [
            st('Why Pure Vector Search Misses Exact Terms', 'Handling SKUs, error codes, acronyms, and proper nouns with BM25.', 'left', 'ADVANCED RAG', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Reciprocal Rank Fusion (RRF) & Hybrid Search', 'Combining lexical and semantic rankings without score normalization headaches.', 'left', 'ADVANCED RAG', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Cross-Encoder Reranking', 'Scoring top-50 candidates jointly with query for sharp top-5 precision.', 'left', 'ADVANCED RAG', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Query Decomposition & Contextual Headers', 'Splitting multi-hop questions and prepending document context to chunks.', 'left', 'ADVANCED RAG', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Add BM25 + RRF + Reranker to RAG', 'Measure MRR@5 and answer faithfulness gain over dense-only.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Implement Query Decomposition', 'Handle multi-hop comparison queries across multiple documents.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '6. Function Calling, Tool Use & MCP',
          'Tool schemas, parallel tool calls, error recovery, idempotency, and Model Context Protocol (MCP).',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'TOOLS & MCP',
          [
            st('Designing Clean Tool Definitions', 'Clear parameter descriptions, enums, and returning actionable error strings.', 'left', 'TOOLS & MCP', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Tool-Call Loops & Bounded Iterations', 'Executing parallel tool calls, tracking state, and enforcing max_steps.', 'left', 'TOOLS & MCP', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Model Context Protocol (MCP)', 'Standardizing tools, resources, and prompts across host clients.', 'left', 'TOOLS & MCP', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Human-in-the-Loop Confirmation Gates', 'Requiring explicit approval before mutating or external side-effect tools.', 'left', 'TOOLS & MCP', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a Multi-Tool Assistant Loop', 'Wire SQL read, calculator, and web search with strict step limits.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Expose a Local Tool via MCP Server', 'Test schema validation and structured error responses.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '7. AI Agents & Workflow Orchestration',
          'Workflows vs autonomous agents, router/planner/critic patterns, memory, and failure recovery.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'AGENTS',
          [
            st('Deterministic Workflows vs Open Agents', 'Choosing predictable DAGs/state machines over unbounded loops.', 'left', 'AGENTS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Core Patterns: Router, Evaluator-Optimizer, Parallel', 'Building reliable multi-step pipelines with LangGraph or plain Python.', 'left', 'AGENTS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Short-Term vs Long-Term Agent Memory', 'Compacting conversation history and persisting user facts safely.', 'left', 'AGENTS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Observability & Trace Replay', 'Logging every prompt, tool call, latency, and token cost per run.', 'left', 'AGENTS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build an Evaluator-Optimizer Code/SQL Agent', 'Generate SQL, run read-only check, and self-repair on DB errors.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Add Full Step Tracing & Cost Accounting', 'Log per-turn tokens, latency, and tool outcomes.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '8. LLM Evaluation (RAGAS, LLM-as-Judge, CI Gates)',
          'Golden datasets, retrieval vs generation metrics, pairwise/rubric judges, and mitigating judge bias.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'EVALS',
          [
            st('Retrieval vs Generation Separation', 'Measuring Context Recall/Precision separately from Faithfulness/Relevance.', 'left', 'EVALS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Designing LLM-as-a-Judge Rubrics', 'Discrete 1-5/pass-fail criteria anchored to human-labeled examples.', 'left', 'EVALS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Mitigating Judge Biases', 'Position swapping, verbosity control, and calibrating against human agreement.', 'left', 'EVALS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Offline Eval Suites in CI/CD', 'Blocking prompt or model regressions before production deploy.', 'left', 'EVALS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a 50-Case RAG Eval Suite', 'Score Context Recall, Faithfulness, and Citation Accuracy automatically.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Calibrate Judge vs Human Labels', 'Measure Cohen kappa between your LLM judge and 30 manual grades.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 2 · Should Master', 'Important GenAI breadth: fine-tuning (SFT/LoRA/QLoRA), preference alignment (DPO), guardrails/security, caching, and multimodal apps.', [
        tp(
          '9. When to Fine-Tune vs Prompt vs RAG',
          'Decision matrix across knowledge injection, style/format adherence, latency/cost, and data readiness.',
          { difficulty: 'intermediate', hours: 2, badge: 'recommended' },
          'STRATEGY',
          [
            st('RAG for Knowledge vs Fine-Tuning for Behavior', 'Why SFT poorly injects fresh facts compared to retrieval.', 'left', 'STRATEGY', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Distillation for Cost & Latency', 'Using a frontier model to curate data for a fine-tuned 3B-8B model.', 'left', 'STRATEGY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Dataset Quality Over Quantity', 'Why 1,000 clean, diverse examples beat 50,000 noisy generations.', 'left', 'STRATEGY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Run a Cost/Accuracy Tradeoff Analysis', 'Compare Prompted Frontier vs RAG vs Distilled 8B on your eval set.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Curate & Deduplicate a 500-Row SFT Dataset', 'Audit formatting consistency and remove leakage.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '10. Supervised Fine-Tuning (LoRA & QLoRA)',
          'Low-rank adapters, target modules, 4-bit NF4 quantization, packing, and chat templates.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'FINE-TUNING',
          [
            st('LoRA Math & Hyperparameters', 'Rank r, alpha, dropout, and targeting attention + MLP linear layers.', 'left', 'FINE-TUNING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('QLoRA (4-bit NF4 & Double Quantization)', 'Fine-tuning 7B-70B models on consumer GPUs without OOM.', 'left', 'FINE-TUNING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Chat Templates & Assistant-Only Loss', 'Masking system/user prompt tokens so loss computes only on responses.', 'left', 'FINE-TUNING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Evaluating Catastrophic Forgetting', 'Checking general capabilities alongside target task gains.', 'left', 'FINE-TUNING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Fine-Tune an 8B Model with Unsloth / TRL', 'Train QLoRA on structured extraction and merge adapter weights.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Verify Assistant-Only Loss Masking', 'Inspect tokenized labels (-100) before launching training.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '11. Preference Alignment (RLHF, DPO, GRPO)',
          'Reward modeling, PPO basics, Direct Preference Optimization, and verifiable-reward RL (GRPO).',
          { difficulty: 'advanced', hours: 2.5, badge: 'recommended' },
          'ALIGNMENT',
          [
            st('From SFT to Preference Optimization', 'Why SFT imitates average style while preferences sharpen boundaries.', 'left', 'ALIGNMENT', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Direct Preference Optimization (DPO)', 'Optimizing chosen vs rejected pairs directly without a reward model.', 'left', 'ALIGNMENT', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
            st('Verifiable Rewards & GRPO', 'Reinforcement learning with programmatic checks (math, code, SQL).', 'left', 'ALIGNMENT', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Run DPO on Chosen/Rejected Pairs', 'Reduce unwanted verbosity or refusal errors on a fine-tuned model.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
            st('Design a Verifiable Reward Function', 'Score format validity + unit-test pass rate for GRPO.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '12. Security, Prompt Injection & Guardrails',
          'Direct vs indirect prompt injection, PII redaction, jailbreak defense, and least-privilege tools.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'SECURITY',
          [
            st('Direct vs Indirect Prompt Injection', 'Malicious instructions hidden inside retrieved docs, emails, or web pages.', 'left', 'SECURITY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Least-Privilege & Blast-Radius Limits', 'Read-only DB roles, URL allowlists, and separating untrusted context.', 'left', 'SECURITY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Input/Output Guardrails & PII Scrubbing', 'Topic boundaries, toxicity checks, and hallucinated-URL/PII filters.', 'left', 'SECURITY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Red-Team Your Own RAG App', 'Test indirect injection inside retrieved docs and harden tool permissions.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Add PII Redaction Before LLM Calls', 'Mask emails, keys, and phone numbers deterministically.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '13. Cost Optimization, Caching & Routing',
          'Prompt/prefix caching, semantic caching, model routing cascades, and batch APIs.',
          { difficulty: 'intermediate', hours: 2, badge: 'recommended' },
          'COST & SPEED',
          [
            st('KV / Prefix Caching Discipline', 'Keeping static system prompts and few-shots at the prefix for 50-90% cache hits.', 'left', 'COST & SPEED', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Model Routing & Cascades', 'Routing easy queries to small fast models and escalating hard ones.', 'left', 'COST & SPEED', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Semantic Caching & Batch APIs', 'Caching normalized queries and using 50%-cheaper async batch endpoints.', 'left', 'COST & SPEED', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Reorder Prompt for Prefix Cache Hits', 'Move dynamic user context to the tail and verify cached token metrics.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Build a 2-Tier Model Router', 'Classify query difficulty and route 70% traffic to a mini model.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '14. Multimodal GenAI (Vision, Audio & Video)',
          'Image/PDF understanding with VLMs, Realtime voice pipelines, and structured visual extraction.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'learn_anytime' },
          'MULTIMODAL',
          [
            st('Multimodal VLM Prompting & Resolution', 'Image token costs, high-res tiling, and spatial grounding.', 'left', 'MULTIMODAL', { difficulty: 'intermediate', hours: 0.75, badge: 'learn_anytime' }),
            st('PDF-to-Structured-Data via VLMs', 'Extracting charts, multi-column tables, and scanned forms accurately.', 'left', 'MULTIMODAL', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Voice Agents (VAD -> ASR -> LLM -> TTS)', 'Turn detection, streaming TTS, and keeping voice latency under 800ms.', 'left', 'MULTIMODAL', { difficulty: 'intermediate', hours: 0.75, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Extract Complex Financial Tables with a VLM', 'Output validated Pydantic rows and verify numeric sums.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Prototype a Streaming Voice Turn Loop', 'Measure end-to-end latency from end-of-speech to first audio.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 3 · Good to Know / Advanced', 'Advanced GenAI systems: self-hosted inference (vLLM/SGLang), quantization, GraphRAG, and synthetic data engines.', [
        tp(
          '15. Self-Hosted Serving (vLLM, SGLang, Ollama)',
          'PagedAttention, continuous batching, tensor parallelism, RadixAttention, and OpenAI-compatible gateways.',
          { difficulty: 'advanced', hours: 3, badge: 'recommended' },
          'SERVING',
          [
            st('Continuous Batching & PagedAttention', 'Eliminating KV-cache fragmentation and idle GPU bubbles across requests.', 'left', 'SERVING', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
            st('Tensor vs Pipeline Parallelism', 'Sharding layers across multiple GPUs when weights exceed single-GPU VRAM.', 'left', 'SERVING', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
            st('Prefix Reuse (RadixAttention) & Speculative Decoding', 'Draft-model verification and shared-prefix acceleration.', 'left', 'SERVING', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Serve a Model with vLLM & Load Test', 'Measure TTFT and tokens/sec at 1, 8, and 32 concurrent requests.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
            st('Configure LiteLLM / Gateway Fallback', 'Route across self-hosted vLLM and cloud backup with rate limits.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '16. LLM Quantization (AWQ, GPTQ, FP8, GGUF)',
          'Activation-aware weight quantization, KV-cache FP8 quantization, and quality/perplexity tradeoffs.',
          { difficulty: 'advanced', hours: 2.5, badge: 'alternative' },
          'QUANTIZATION',
          [
            st('FP8 vs INT4 (AWQ/GPTQ) vs GGUF', 'Choosing hardware-matched formats for H100/L40S vs Apple Silicon/CPU.', 'left', 'QUANTIZATION', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Salient Weight Preservation (AWQ)', 'Protecting 1% critical weights to minimize 4-bit degradation.', 'left', 'QUANTIZATION', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Evaluating Quantized Models on Reasoning', 'Why perplexity alone misses coding/tool-calling regressions.', 'left', 'QUANTIZATION', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Benchmark BF16 vs FP8 vs AWQ-INT4', 'Compare VRAM, throughput, and task eval accuracy.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Run a GGUF Model Locally with llama.cpp', 'Test context offloading and structured grammar sampling.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '17. GraphRAG & Agentic Memory Architectures',
          'Entity-relation knowledge graphs, community summaries, Mem0/Zep-style temporal memory, and hybrid traversal.',
          { difficulty: 'advanced', hours: 2.5, badge: 'alternative' },
          'MEMORY & GRAPHS',
          [
            st('When Vector RAG Fails Global Queries', 'Answering corpus-wide synthesis questions via graph communities.', 'left', 'MEMORY & GRAPHS', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Building & Querying Knowledge Graphs', 'Entity resolution, temporal validity edges, and graph + vector fusion.', 'left', 'MEMORY & GRAPHS', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Episodic & Semantic Agent Memory', 'Updating contradicting user facts without stale memory pollution.', 'left', 'MEMORY & GRAPHS', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Build a Mini Graph + Vector Hybrid RAG', 'Extract entity-relation triples and answer multi-hop queries.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Implement Temporal Fact Updating', 'Supersede outdated user preferences cleanly in memory store.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '18. Synthetic Data Generation & Self-Play',
          'Persona-driven diversity, rejection sampling, evolutionary instructions, and contamination checks.',
          { difficulty: 'advanced', hours: 2, badge: 'alternative' },
          'SYNTHETIC DATA',
          [
            st('Avoiding Model Collapse & Repetition', 'Using seed taxonomies, personas, and semantic deduplication.', 'left', 'SYNTHETIC DATA', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Rejection Sampling with Verifiers', 'Keeping only outputs that pass unit tests, compilers, or rubrics.', 'left', 'SYNTHETIC DATA', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Benchmark Contamination Auditing', 'Checking n-gram/embedding overlap against held-out eval sets.', 'left', 'SYNTHETIC DATA', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Generate 500 Verified Text-to-SQL Pairs', 'Filter synthetic queries by live SQLite execution and result checks.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Deduplicate Synthetic Outputs with Embeddings', 'Remove near-duplicates above 0.90 cosine similarity.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '19. Multi-Agent Systems & Sandboxed Code Execution',
          'Orchestrator-worker delegation, isolated microVM/Docker sandboxes, and consensus/verification.',
          { difficulty: 'advanced', hours: 2.5, badge: 'alternative' },
          'MULTI-AGENT',
          [
            st('When Multi-Agent Beats Single-Agent', 'Context isolation for parallel research vs unnecessary handoff latency.', 'left', 'MULTI-AGENT', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Sandboxed Code & Browser Execution', 'Running LLM-generated Python/shell safely in ephemeral containers.', 'left', 'MULTI-AGENT', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Conflict Resolution & Shared State', 'Passing compact artifacts instead of full bloated histories.', 'left', 'MULTI-AGENT', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Build a Sandboxed Data-Analysis Agent', 'Execute LLM-written Python in an isolated container and return charts.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Benchmark Single vs Orchestrator-Worker', 'Compare cost, latency, and completion rate on multi-file tasks.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '20. Production LLMOps, Compliance & Rollouts',
          'Shadow testing, online feedback loops, rate-limit resilience, GDPR/retention, and incident runbooks.',
          { difficulty: 'advanced', hours: 2.5, badge: 'recommended' },
          'LLMOPS',
          [
            st('Canary & Shadow Prompt/Model Rollouts', 'Comparing new model versions on live traffic before user cutover.', 'left', 'LLMOPS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Implicit & Explicit User Feedback Loops', 'Capturing thumbs, edits, and task completion to grow golden evals.', 'left', 'LLMOPS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Resilience: Retries, Circuit Breakers & Fallbacks', 'Handling provider 429/5xx spikes gracefully without hanging UX.', 'left', 'LLMOPS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Implement Provider Failover & Rate Limiter', 'Test automatic fallback when primary endpoint returns 429.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Turn Production Failures into Eval Cases', 'Build a pipeline exporting flagged traces into regression tests.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'alternative' }),
    ],
  }),
  tpl({
    id: 'mlops',
    category: 'Data & AI',
    title: 'MLOps',
    shortTitle: 'MLOps',
    description: 'Complete MLOps roadmap divided into 3 priority tiers covering reproducible ML code, data/experiment tracking, model registries, CI/CD/CT, feature stores, serving, drift monitoring, and governance.',
    difficulty: 'intermediate',
    tags: ['mlops', 'mlflow', 'dvc', 'bentoml', 'triton', 'monitoring', 'drift'],
    version: 4,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority MLOps core: modular ML codebases, reproducibility & data versioning, experiment tracking, model registries, CI quality gates, containerized serving, and monitoring.', [
        tp(
          '1. From Notebooks to Production ML Codebases',
          'Separating exploration from src/ packages, typed configs (Pydantic/Hydra), CLI entrypoints, and deterministic seeds.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'CODE STRUCTURE',
          [
            st('Src-Layout Python Packages', 'Extracting notebook cells into testable data, features, train, and eval modules.', 'left', 'CODE STRUCTURE', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Typed Configs (Hydra / Pydantic)', 'Eliminating hardcoded paths and magic constants with validated YAML/env configs.', 'left', 'CODE STRUCTURE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Deterministic Seeding & Environments', 'Pinning Python/NumPy/Torch seeds, lockfiles (uv/poetry), and CUDA determinism.', 'left', 'CODE STRUCTURE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Structured Logging Over Print()', 'JSON logs with run IDs, stage timings, and artifact URIs.', 'left', 'CODE STRUCTURE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Refactor a Training Notebook into src/', 'Split into ingest.py, train.py, evaluate.py with pytest smoke tests.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Add Pydantic Config Validation', 'Fail fast at startup on invalid hyperparameter or path configs.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '2. Data Versioning & Lineage (DVC, LakeFS)',
          'Content-addressed datasets, immutable snapshots, Git-to-object-storage pointers, and schema contracts.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'DATA VERSIONING',
          [
            st('Why Git Alone Fails for Datasets', 'Pointer files (.dvc) tracking S3/GCS hashes alongside code commits.', 'left', 'DATA VERSIONING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Immutable Training Snapshots', 'Pinning exact train/val/test partitions so models are bitwise reproducible.', 'left', 'DATA VERSIONING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Data Contracts & Schema Validation', 'Pandera / Great Expectations checks catching null spikes before training.', 'left', 'DATA VERSIONING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Version a Dataset with DVC + S3/Local Remote', 'Tag v1 and v2 splits and reproduce v1 training cleanly.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Add Pandera Pre-Training Gate', 'Block pipeline execution when required columns or ranges drift.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '3. Experiment Tracking (MLflow, W&B)',
          'Logging parameters, metrics, artifacts, code SHA, environment specs, and comparing runs.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'TRACKING',
          [
            st('Params, Metrics, Tags & Artifacts', 'Recording hyperparameters, step curves, confusion matrices, and data hashes.', 'left', 'TRACKING', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Autologging vs Explicit Instrumentation', 'Why explicit logging avoids bloated or missing custom business metrics.', 'left', 'TRACKING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Tracking Code SHA & Dependency Locks', 'Linking every run to git commit, dirty status, and pip/uv freeze.', 'left', 'TRACKING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Instrument Training with MLflow', 'Log params, CV metrics, SHAP plots, and model signature.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Build a Run Comparison Query Script', 'Programmatically fetch best run by validation PR-AUC and latency.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '4. Model Registry, Signatures & Aliases',
          'Immutable model versions, input/output schemas, staging/champion aliases, and rollback discipline.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'REGISTRY',
          [
            st('Model Artifacts vs Model Registry', 'Storing weights, preprocessor pipelines, and metadata as one atomic bundle.', 'left', 'REGISTRY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Input/Output Signatures & Examples', 'Enforcing column names, dtypes, and shape contracts at inference time.', 'left', 'REGISTRY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Aliases (@champion, @challenger) & Rollbacks', 'Zero-downtime promotion and instant alias pointer revert.', 'left', 'REGISTRY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Register a Pipeline Bundle with Signature', 'Log sklearn/PyTorch model + schema and validate sample inference.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Automate Champion vs Challenger Promotion', 'Promote @challenger only if it beats @champion on all slice gates.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '5. Containerized ML Environments (Docker)',
          'Multi-stage Python/CUDA Dockerfiles, non-root users, layer caching for dependencies, and image scanning.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'CONTAINERS',
          [
            st('Reproducible CPU & CUDA Base Images', 'Pinning CUDA runtime vs devel images to keep inference containers lean.', 'left', 'CONTAINERS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Layer Caching for Dependencies', 'Installing lockfiles before copying src/ so code edits rebuild in seconds.', 'left', 'CONTAINERS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Baked Weights vs Runtime Weight Pulls', 'Tradeoffs between fast cold-starts and smaller immutable images.', 'left', 'CONTAINERS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Write a Multi-Stage ML Serving Dockerfile', 'Build a slim non-root FastAPI + ONNX image under 500MB.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Verify Container Reproducibility & Healthcheck', 'Test /health, /ready, and pinned dependency hashes.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '6. CI/CD & Quality Gates for ML (GitHub Actions / CML)',
          'Unit tests for transforms, behavioral invariance tests, data-slice gates, and automated PR reports.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'CI/CD/CT',
          [
            st('Unit & Invariance Tests for ML', 'Testing preprocessing shapes, NaN handling, and directional model sanity.', 'left', 'CI/CD/CT', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Fast Smoke-Train Tests in CI', 'Running 2-epoch / 100-row end-to-end pipeline checks on every PR.', 'left', 'CI/CD/CT', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Evaluation & Latency Regression Gates', 'Blocking merge if F1 drops, worst-slice degrades, or p95 latency spikes.', 'left', 'CI/CD/CT', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Add ML Behavioral Tests with Pytest', 'Verify monotonicity, invariance, and schema contracts on PRs.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Wire GitHub Actions Model Gate', 'Post metric diff table on PR and fail on regression.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '7. Batch vs Real-Time Model Serving',
          'Offline batch scoring pipelines, FastAPI/BentoML online APIs, micro-batching, and async workers.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'SERVING',
          [
            st('Batch Inference Architecture', 'Scheduled Spark/Polars/Ray scoring into warehouse/Redis when sub-second isn’t needed.', 'left', 'SERVING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Real-Time HTTP/gRPC Serving', 'FastAPI, BentoML, Triton, and worker/thread concurrency tuning.', 'left', 'SERVING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Adaptive Micro-Batching & Timeouts', 'Grouping concurrent requests to saturate CPU/GPU without blowing SLAs.', 'left', 'SERVING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a FastAPI Inference Service', 'Include lifespan model loading, Pydantic validation, and /metrics.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Load Test with Locust / k6', 'Measure p50/p95/p99 latency and error rate under 100 RPS.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '8. Production Monitoring, Drift & Observability',
          'Service metrics (latency/5xx), data drift (PSI/KS/Wasserstein), prediction drift, and delayed ground truth.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'MONITORING',
          [
            st('Infrastructure & Inference Telemetry', 'Tracking QPS, p95/p99 latency, OOMs, GPU utilization, and null inputs.', 'left', 'MONITORING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Feature Drift vs Concept Drift', 'Distinguishing covariate shift P(X) from relationship shift P(Y|X).', 'left', 'MONITORING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('PSI, KS Test & Prediction Distribution Drift', 'Choosing statistical tests and avoiding alert fatigue on noisy features.', 'left', 'MONITORING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Delayed Ground-Truth Feedback Loops', 'Joining prediction logs with outcomes days/weeks later via request_id.', 'left', 'MONITORING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build an Evidently Drift Dashboard', 'Compute feature PSI and prediction shift against reference window.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Instrument Prometheus Metrics in Serving', 'Expose latency histograms and prediction confidence gauges.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 2 · Should Master', 'Important MLOps breadth: workflow orchestrators, feature stores, safe deployment patterns, GPU serving, and continuous training.', [
        tp(
          '9. ML Workflow Orchestration (Airflow, Prefect, Dagster)',
          'DAGs, idempotent retries, backfills, asset-based lineage, and separating orchestration from compute.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'ORCHESTRATION',
          [
            st('Task-Based vs Asset-Based Orchestration', 'Dagster software-defined assets vs Airflow/Prefect DAGs.', 'left', 'ORCHESTRATION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Idempotency, Partitioning & Backfills', 'Designing re-runnable training and batch-scoring tasks safely.', 'left', 'ORCHESTRATION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Dynamic Resource Dispatch', 'Triggering GPU containers (Kubernetes/ECS/Modal) from lightweight orchestrators.', 'left', 'ORCHESTRATION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a Prefect / Dagster Training Pipeline', 'Chain ingest -> validate -> train -> evaluate with retries.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Test Backfill on Historical Partitions', 'Re-run pipeline for 3 past date windows without side effects.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '10. Feature Stores & Training-Serving Skew',
          'Offline vs online stores, point-in-time joins, Feast/Tecton concepts, and eliminating skew.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'FEATURE STORE',
          [
            st('Root Causes of Training-Serving Skew', 'Different SQL vs Python logic, stale caches, and timezone mismatches.', 'left', 'FEATURE STORE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Offline (Parquet/Warehouse) vs Online (Redis/Dynamo)', 'Low-latency key-value lookup at inference vs bulk historical joins.', 'left', 'FEATURE STORE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Point-in-Time Correct Joins (ASOF)', 'Preventing future feature leakage during historical training set generation.', 'left', 'FEATURE STORE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Implement a Point-in-Time Feature Join', 'Join event timestamps with latest prior user aggregates safely.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Prototype Feast Offline + Redis Online Store', 'Verify identical feature vectors between training and online lookup.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '11. Safe Rollouts: Shadow, Canary & A/B Testing',
          'Traffic mirroring, canary weights, interleaving, statistical power, and guardrail rollbacks.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'ROLLOUTS',
          [
            st('Shadow (Dark Launch) Deployments', 'Running new models on live production traffic without affecting users.', 'left', 'ROLLOUTS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Canary Releases & Automated Rollback', 'Shifting 1% -> 10% -> 50% traffic with latency/error circuit breakers.', 'left', 'ROLLOUTS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Online A/B Testing for ML Impact', 'Measuring business KPIs beyond offline AUC with proper sample sizing.', 'left', 'ROLLOUTS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a Shadow Traffic Router', 'Log champion vs challenger predictions and compare agreement/latency.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Compute A/B Experiment Sample Size', 'Size a conversion-rate test for 80% power and 5% alpha.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '12. High-Performance Inference (ONNX, Triton, vLLM)',
          'Graph optimization, dynamic batching, multi-model serving on Triton, and GPU concurrency.',
          { difficulty: 'advanced', hours: 3, badge: 'recommended' },
          'INFERENCE OPT',
          [
            st('ONNX Runtime & TensorRT Acceleration', 'Eliminating Python overhead and fusing layers for 2-5x speedups.', 'left', 'INFERENCE OPT', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Triton Inference Server Architecture', 'Concurrent model execution, dynamic batching, and ensemble pipelines.', 'left', 'INFERENCE OPT', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
            st('GPU Sizing, MIG & Autoscaling Signals', 'Scaling on queue depth/GPU duty cycle rather than misleading CPU metrics.', 'left', 'INFERENCE OPT', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Benchmark FastAPI PyTorch vs ONNX Runtime', 'Measure p95 latency and max QPS on identical hardware.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Configure Triton Dynamic Batching', 'Tune max_queue_delay_microseconds for latency/throughput balance.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '13. Continuous Training (CT) & Retraining Loops',
          'Scheduled vs drift/performance-triggered retraining, sliding vs expanding windows, and human review.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'CONTINUOUS ML',
          [
            st('Retraining Triggers: Schedule vs Drift vs Decay', 'Avoiding unnecessary retrains on benign noise while catching true decay.', 'left', 'CONTINUOUS ML', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Training Window Selection', 'Sliding windows for fast-shifting domains vs expanding windows with decay weights.', 'left', 'CONTINUOUS ML', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Automated Promotion Guardrails', 'Requiring challenger to beat champion on overall + critical slices + latency.', 'left', 'CONTINUOUS ML', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Design an Automated Retrain + Promotion Policy', 'Write a Python gate comparing candidate vs champion across 5 checks.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Simulate Label Delay in Continuous Training', 'Verify pipeline handles partially labeled recent days safely.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '14. Distributed Compute & Hyperparameter Sweeps (Ray)',
          'Ray Train/Tune, spot instance fault tolerance, checkpointing to S3, and cost controls.',
          { difficulty: 'advanced', hours: 2.5, badge: 'learn_anytime' },
          'SCALE COMPUTE',
          [
            st('Spot / Preemptible GPU Training', 'Saving 60-70% compute with frequent S3 checkpoints and auto-resume.', 'left', 'SCALE COMPUTE', { difficulty: 'intermediate', hours: 0.75, badge: 'learn_anytime' }),
            st('Distributed Tuning with Ray Tune + Optuna', 'Parallelizing trials across worker nodes with ASHA early stopping.', 'left', 'SCALE COMPUTE', { difficulty: 'advanced', hours: 0.75, badge: 'learn_anytime' }),
            st('FinOps & Idle GPU Alerts', 'Auto-terminating idle notebooks and tagging jobs by team/project.', 'left', 'SCALE COMPUTE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Run a Multi-Worker Ray Tune Sweep', 'Optimize XGBoost/PyTorch with ASHA scheduler.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'learn_anytime' }),
            st('Test Preemption Resume from S3/Local Checkpoint', 'Kill job mid-epoch and verify seamless continuation.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 3 · Good to Know / Advanced', 'Advanced MLOps: Kubernetes ML platforms, LLMOps gateways, edge deployment, security, and governance.', [
        tp(
          '15. ML on Kubernetes (KServe, Kubeflow, Helm)',
          'GPU node pools, Karpenter autoscaling, KServe InferenceService, scale-to-zero, and Helm charts.',
          { difficulty: 'advanced', hours: 2.5, badge: 'alternative' },
          'K8S ML',
          [
            st('GPU Node Pools & Device Plugins', 'Taints, tolerations, and NVIDIA device plugin scheduling in K8s.', 'left', 'K8S ML', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('KServe & Serverless Model Serving', 'Canary traffic splitting, transformer/predictor separation, and scale-to-zero.', 'left', 'K8S ML', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Queue-Based Autoscaling (KEDA)', 'Scaling inference pods on request queue depth or Kafka lag.', 'left', 'K8S ML', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Write a KServe InferenceService Manifest', 'Configure canary 90/10 traffic split and resource limits.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Package an ML Service as a Helm Chart', 'Parameterize image tag, model URI, and GPU requests.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '16. LLMOps & Foundation Model Gateways',
          'Token rate limiting, semantic/prompt caching, eval-in-CI, fallback routing, and cost attribution.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'LLMOPS',
          [
            st('Unified LLM Gateways & Fallbacks', 'Centralizing auth, retries, quotas, and multi-provider failover.', 'left', 'LLMOPS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Trace Logging & Token Cost Attribution', 'Tracking cost per tenant, feature, and prompt version.', 'left', 'LLMOPS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Online Guardrails & Eval Sampling', 'Scoring a 5% live sample asynchronously for faithfulness/toxicity.', 'left', 'LLMOPS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Deploy a LiteLLM Gateway with Budgets', 'Enforce per-key token caps and automatic fallback routing.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Set Up Async Trace Evaluation', 'Score sampled production traces and alert on faithfulness drops.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '17. Edge & Multi-Region Model Distribution',
          'Immutable weight bundles, SHA256 verification, CDN/S3 sync, and OTA rollback for edge devices.',
          { difficulty: 'advanced', hours: 2, badge: 'alternative' },
          'EDGE OPS',
          [
            st('Immutable Signed Model Bundles', 'Packaging ONNX/TFLite weights + manifest + SHA256 checksum.', 'left', 'EDGE OPS', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Atomic Swap & Fallback Weights', 'Keeping last-known-good local weights when OTA update fails healthcheck.', 'left', 'EDGE OPS', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Hardware-Specific Compilation', 'Targeting CoreML, NNAPI, or TensorRT per edge fleet SKU.', 'left', 'EDGE OPS', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Build a Checksum-Verified Model Updater', 'Download manifest, verify SHA256, smoke-test, and atomically swap.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Benchmark Cold-Start Weight Loading', 'Measure mmap/safetensors load time vs pickle/pt.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '18. ML Security & Supply Chain Hardening',
          'Safetensors vs pickle RCE risks, signed images, model extraction limits, and private VPC endpoints.',
          { difficulty: 'advanced', hours: 2, badge: 'alternative' },
          'ML SECURITY',
          [
            st('Eliminating Pickle Deserialization RCE', 'Using safetensors / ONNX instead of untrusted .pkl / .pt files.', 'left', 'ML SECURITY', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Container & Dependency Vulnerability Scanning', 'Scanning base images with Trivy and signing artifacts with Cosign.', 'left', 'ML SECURITY', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('API Abuse & Model Extraction Defenses', 'Rate limiting, auth scopes, and anomaly alerts on probing patterns.', 'left', 'ML SECURITY', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Convert Weights from .pt to .safetensors', 'Verify zero-copy loading and identical tensor values.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Scan ML Container with Trivy', 'Fix critical CVEs by switching to distroless/slim base.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '19. Model Governance, Cards & Auditability',
          'Model cards, data lineage, bias/fairness reports, approval workflows, and regulatory readiness.',
          { difficulty: 'beginner', hours: 2, badge: 'learn_anytime' },
          'GOVERNANCE',
          [
            st('Automated Model Cards', 'Generating intended use, training data summary, and slice metrics from metadata.', 'left', 'GOVERNANCE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('End-to-End Prediction Lineage', 'Linking prediction_id -> model_version -> feature_snapshot -> git_sha.', 'left', 'GOVERNANCE', { difficulty: 'intermediate', hours: 0.75, badge: 'learn_anytime' }),
            st('Human Approval & Audit Trails', 'Separating model author from production approver in regulated domains.', 'left', 'GOVERNANCE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Auto-Generate a Markdown Model Card', 'Pull metrics, slices, and commit SHA from MLflow into a report.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Audit Prediction-to-Training Lineage', 'Trace a sample prediction back to exact dataset version and code.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
        tp(
          '20. End-to-End MLOps Platform Capstone',
          'Complete reproducible loop: modular training -> MLflow registry -> CI gates -> Docker FastAPI/ONNX -> Prometheus + drift.',
          { difficulty: 'advanced', hours: 4, badge: 'recommended' },
          'CAPSTONE',
          [
            st('Reproducible Training & Registry', 'Hydra/Pydantic config, DVC data hash, and MLflow @champion alias.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('CI Gates & Containerized Serving', 'Pytest behavioral checks, GitHub Actions gate, and FastAPI + ONNX.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Telemetry & Automated Drift Detection', 'Prometheus /metrics + Evidently PSI report triggering retrain alert.', 'left', 'CAPSTONE', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Ship Champion-Challenger MLOps Repo', 'Demonstrate train -> gate -> deploy -> detect drift -> promote.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 1.5, badge: 'recommended' }),
            st('Record Rollback Drill', 'Simulate bad model deploy and verify <60s alias rollback.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'alternative' }),
    ],
  }),
];
