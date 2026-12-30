# AuM Planning Studio

<a href="https://asia-khatun.github.io/AuM-FPA-Planning-Studio/"><img src="https://img.shields.io/badge/Open%20the%20live%20app-%E2%86%92-175e59?style=for-the-badge&labelColor=175e59" alt="Open the live app" height="48"></a>

by [Asia Khatun](https://github.com/Asia-Khatun)

An interactive planning tool for an asset manager. It links assets under management (AuM) to revenue, costs, profit, forecast and market scenarios.

> **Everything here is fictional.** Tarnwick Asset Management does not exist. All AuM, fees, salaries, costs and "actuals" are made up. No real company, client, fund or employee data is used.

![Scenario lab: AuM, revenue, cost and profit at a glance](docs/screenshots/scenario-lab.png)

## The business problem

An asset manager earns fees on the money it manages. When markets fall or clients leave, revenue falls straight away. Salaries, contracts and systems do not. Management therefore needs to answer three questions:

1. What profit should we expect this year?
2. We are halfway through the year. Where will we land, and why?
3. If markets fall, how much profit is at risk, and how much can we win back?

The base plan answers them like this (FY2026, actuals through June):

| | Budget | Forecast | Difference |
| --- | ---: | ---: | ---: |
| Year-end AuM | €2.56bn | €2.44bn | −€0.12bn |
| Revenue | €9.60m | €9.19m | −€0.42m |
| Operating costs | €6.68m | €6.93m | +€0.25m |
| Operating profit | €2.92m | €2.26m | −€0.66m |
| Operating margin | 30.4% | 24.6% | −5.8 pp |
| Cost-income ratio | 69.6% | 75.4% | +5.8 pp |

## 1. Revenue comes from AuM

AuM is split into eight segments: Equity, Fixed Income, Multi-Asset and Alternatives, each sold to Retail and Institutional clients. Every segment has its own opening AuM, net new money and fee rate.

- AuM moves each month with net new money and market performance.
- Management fees are charged on average AuM.
- Performance fees are a separate annual amount, booked in December.

In the budget, €2.40bn of opening AuM grows to €2.56bn. It earns €9.30m of management fees (37.6 bps of average AuM) and €0.30m of performance fees.

## 2. Costs: PC/NPC and Run/Change

![Department comparison: costs by department and type](docs/screenshots/department-comparison.png)

Costs are planned for seven teams, which roll up to five departments: Portfolio Management, Sales & Distribution, Operations, IT & Data, and Finance. The same total is shown in two ways:

| View | Split | Budget |
| --- | --- | ---: |
| **What we pay for** | Personnel costs (PC): internal employees, including pay rise and employer on-cost | €4.45m |
| | Non-personnel costs (NPC): contractors, vendors, IT and data, projects, other | €2.24m |
| **Why we spend it** | Run: keeps the business operating | €6.05m |
| | Change: alters how it operates | €0.64m |

Contractors count as NPC. By default, Change is all project costs plus the contractors in IT & Data. The tags can be edited and never alter the total.

Costs can be budgeted in five ways: top-down, bottom-up (the default), driver-based, incremental and zero-based. Revenue is the same in all five, so only the cost approach differs.

## 3. Budget vs actual and forecast

![Budget versus actual and forecast, with key ratios](docs/screenshots/budget-vs-actual-forecast.png)

The forecast is the actuals so far plus a new estimate for each open month:

- **Costs follow a run rate.** Each department's average monthly variance so far is added to every remaining budget month. A manual adjustment is available for one-off items.
- **Revenue restarts from actual AuM.** The latest actual AuM rolls forward with planned market performance, net new money and fee rates.

A sentence at the top of the tab explains the profit gap. In the base plan: €664k below budget, of which €416k is lower revenue because AuM trails plan and €248k is cost overspend. Every variance is labelled Favourable, Unfavourable or On budget.

## 4. Market scenarios and management actions

![Market scenarios: stress case compared with the base forecast](docs/screenshots/market-scenarios.png)

A scenario changes AuM once, at the start of a chosen month (July by default). Costs stay at the base forecast, so the whole revenue change reaches profit.

| Scenario | Change in profit | Operating profit | Margin |
| --- | ---: | ---: | ---: |
| Base forecast | – | €2.26m | 24.6% |
| Markets +10% | +€0.48m | €2.73m | 28.3% |
| Markets −10% | −€0.48m | €1.78m | 20.4% |
| Outflows of €300m | −€0.57m | €1.69m | 19.6% |
| Stress: markets −20% and outflows of €300m | −€1.76m | €0.50m | 6.7% |

Management then has two optional levers: cut the bonus pool, or freeze open hires. In the stress case, a 50% bonus cut (€328k) plus a hiring freeze (€119k) wins back 25.5% of the lost profit and lifts it from €0.50m to €0.95m.

## Key formulas

| Measure | Formula |
| --- | --- |
| Closing AuM (monthly) | opening AuM + net new money + market performance |
| Average AuM (monthly) | (opening AuM + closing AuM) ÷ 2 |
| Management fee (monthly) | average AuM × annual fee rate in bps ÷ 10,000 ÷ 12 |
| Average fee margin | management fees ÷ average AuM (performance fees excluded) |
| Personnel cost | FTE × salary × (1 + pay rise) × (1 + employer on-cost), by month; the pay rise counts from April |
| External workforce cost | external FTE × days × day rate |
| Operating profit | revenue − operating costs |
| Cost forecast (open month) | (budget + average monthly variance so far) × (1 + manual adjustment), never below zero |
| Variance | actual or forecast − budget |
| Cost-income ratio | operating costs ÷ revenue |
| Cost per EUR m of AuM | operating costs ÷ average AuM in EUR m (year-to-date costs annualised; EUR 100 = 1 bp) |
| Cost per FTE | operating costs ÷ average internal FTE |
| Bonus saving | personnel cost forecast × bonus pool share × cut |
| Hit offset | savings ÷ fall in operating profit |

The app has the full methodology under **Budget vs actual & forecast → Model notes & finance definitions**.

## Simplifications

- Operating profit only: no tax, financing, depreciation or working capital.
- Revenue is planned for the whole company, not by department.
- Scenarios are one-off changes, not a prediction of how markets move.
- Performance fees scale with the market move and are zero from a fall of 20%. This is a modelling assumption.
- The bonus pool is assumed to be 15% of personnel costs. Severance and other one-off costs are not included.
- The cost run rate also carries one-off costs forward unless they are adjusted.

## Run it locally

You need Python 3 to serve the files. There is nothing to install or build.

```powershell
py -m http.server 4173 --bind 127.0.0.1 --directory dist
```

On macOS or Linux, use `python3` instead of `py`. Then open http://localhost:4173. Opening `index.html` directly does not work, because browsers block JavaScript modules on local files.

The 61 finance-model tests need Node.js 18 or later:

```bash
npm test
```

## Code

Plain HTML, CSS and JavaScript with no dependencies. `dist/` is the source.

| File | Purpose |
| --- | --- |
| `dist/model.js` | All finance logic and the fictional sample data |
| `dist/app.js` | Inputs, charts, tables, saved scenarios and CSV export |
| `dist/index.html`, `dist/style.css` | Page structure, methodology notes and design |
| `tests/model.test.js` | Tests for the finance model (the interface has none) |
| `.github/workflows/pages.yml` | Runs the tests and publishes `dist/` to GitHub Pages |

Inputs and saved scenarios stay in your own browser. Nothing is sent to a server.

---

© 2026 Asia Khatun. All rights reserved. Shown for portfolio purposes only.
