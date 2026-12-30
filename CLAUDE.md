# AuM Planning Studio

## Project goal

Turn this generic FP&A budgeting app into a planning tool for a **fictional asset management company**, told as a story in this order:

1. **Revenue drivers**: what generates revenue (for an asset manager: assets under management and fees)
2. **Costs**: personnel costs (PC) and non-personnel costs (NPC)
3. **Profit**
4. **Budget vs actual, and forecast**
5. **Market scenarios**

Status: all five steps are done, and the app is named **AuM Planning Studio** (step 6: README, public repo `aum-fpa-scenario-studio` and GitHub Pages). The company is the fictional **Tarnwick Asset Management**, revenue comes from AuM and fees, and costs are split into PC/NPC and Run/Change across asset-manager departments. The pay rise has an effective month, and the forecast uses a cost run rate per department and actual AuM. Market scenarios shock forecast AuM and leave costs unchanged; optional management actions then lower costs.

## Rules

- **Always keep the current layout, fonts and colour scheme.** Reuse the existing classes and CSS variables in `dist/style.css` and the category colours in `COLORS` (`dist/model.js`).
- **Made-up data only.** No real company, client, fund or employee data. Keep the "fictional" labels visible in the app.
- **PC/NPC split:** PC = `personnel` (internal employees) only. NPC = `external` (contractors), `vendor`, `it`, `project` and `other`. Contractors count as NPC (decided by the user).

## Run and test

- Tests: `npm test` (runs `node --test tests/model.test.js`, 61 tests; needs Node 18+)
- App: `npm start`, or without Node: `py -m http.server 4173 --bind 127.0.0.1 --directory dist`, then open http://localhost:4173
- It must be served over HTTP; opening `index.html` directly fails because of ES modules.
- Plain HTML/CSS/JS with no dependencies and no build step. `dist/` **is** the source, so edit it directly.

## Files

| File | Role |
| --- | --- |
| `dist/model.js` | All finance logic and sample data. Pure functions, no DOM |
| `dist/app.js` | Inputs, rendering, SVG chart, saved scenarios, CSV export |
| `dist/index.html` | Page structure, four tabs, methodology notes |
| `dist/style.css` | All styling |
| `tests/model.test.js` | Tests for `model.js` only; the UI has none |
| `README.md` | Project story with formulas and the live link. It quotes base plan figures |
| `docs/screenshots/` | README screenshots of the four tabs; retake them when the UI or sample data changes |
| `.github/workflows/pages.yml` | Runs the tests, then publishes `dist/` to GitHub Pages on every push to `main` |

## How the model works

`defaults()` creates the input state, `validate(state)` checks it, and `calculate(state, method)` returns the full result (departments, teams, company total, 12 months, YTD, forecast). `teamPlan()` does the per-team cost work; `rollUp()` adds teams into departments and the company total. Currency is EUR; the plan year is FY2026.

**Revenue** (`revenuePlan()`; company level only, not split by department; the same for all five methods)
- Eight segments (`SEGMENTS`): Equity, Fixed Income, Multi-Asset, Alternatives × Retail, Institutional. Each has `aumM` and `flowM` (EUR **millions**) and `feeBps`. Everything else in the model is in EUR.
- Market performance is an annual % per asset class (`state.market`), compounded monthly on opening AuM. Net new money is spread evenly.
- Closing AuM = opening + net new money + market performance. Average AuM = (opening + closing) / 2 per month.
- Management fee = average monthly AuM × bps / 12. Performance fees are a typed annual amount, booked in December.
- Average fee margin = management fees / average AuM, excluding performance fees.

**Costs**: seven teams (`TEAMS`, state in `state.teams`) roll up to five departments (`DEPTS`) × six categories (`personnel`, `external`, `vendor`, `it`, `project`, `other`)
- Base plan hires (`hires` in `TEAMS`): one each in Operations, IT & Data and Accounting from July, about +1.8% cost (the user wanted the total close to the earlier budget). `actuals()` sets them to zero, so the actuals stay as they were. Growth investment adds five more; Cost discipline has none.
- Departments: Portfolio Management, Sales & Distribution, Operations, IT & Data, Finance. Only Finance has sub-teams: core team, Accounting, Workforce Controlling. Inputs are per team.
- PC is also shown as base salary, pay rise and employer on-cost (`pcParts`). Under `incremental`, uplift and adjustment count as the pay rise.
- Run/Change: one tag per team and category (`team.tags`), editable in the app. Default Change = `project` everywhere plus `external` in IT & Data; the rest is Run. Internal staff working on projects count as Run. The split covers the budget only, not actuals.
- Cost per FTE = operating cost / average **internal** FTE (`null` without FTE); PC per FTE is shown next to it.
- Personnel = FTE × salary × (1 + pay rise) × (1 + employer on-cost), month by month. Hires cost only from their start month; the pay rise counts only from `payRiseMonth` (default 4 = April).
- `topdown` keeps the ceiling and level FTE, so a later pay rise means more implied FTE. `incremental` ignores `payRiseMonth`: its uplift is a full-year change versus FY2025.
- External = external FTE × days × day rate.

**Five budget methods** change how costs are built:
- `topdown`: cost ceiling split by team weight, then by FY2025 category mix; FTE is implied
- `bottomup`: sum of team requests (the default)
- `driver`: vendor (client mandates), project, IT and seat costs follow activity volumes
- `incremental`: FY2025 costs × category uplift × team adjustment
- `zero`: bottom-up amounts, but only for approved packages

**Profit** = revenue − operating costs. No tax, financing, depreciation or working capital.

**Budget vs actual and forecast**
- `ACTUAL` is a fixed fictional dataset. It must never change when the user edits assumptions (tested).
- `cutoff` (0–12) is the number of closed months.
- Cost forecast (`runRateForecast()`): each open month = (budget + average monthly YTD variance in EUR) × (1 + `state.forecastAdjust[dept]` %), never below zero. The trend is calculated per team and adds up to the department. No closed months = no trend.
- The trend is in EUR per month, not %, so a very small YTD budget cannot blow up the forecast.
- Bridge: forecast = actual YTD + remaining budget + `carried` + `adjustment`.
- Revenue forecast (`revenueForecast()`): rolls forward from actual AuM per segment at the cutoff, using planned market performance, flows and fee rates; performance fees in December. `state.forecastRevenue` is an optional % for open months (default 0).
- Variance = actual or forecast − budget. Every variance is labelled Favourable, Unfavourable or On budget through `favourability()`: above budget is good for revenue, profit and AuM, bad for costs.
- `performanceReport(state, r)` returns everything for the performance tab: `lines`, `departments` (each with PC/NPC), `kpis`, drivers and `headline`.
- PC/NPC forecast (`splitByType()`, stored in `byType`): each type has its own trend, scaled so that PC + NPC equals the team forecast.
- KPIs: cost-income ratio, cost per EUR m of average AuM (YTD costs annualised; also shown in bps through `perMillionToBps()`, EUR 100 = 1 bp) and operating margin. Compare YTD with budget YTD, because performance fees fall in December.
- Headline: revenue gap split into AuM, fee rates, performance fees and manual adjustment; cost gap by department × PC/NPC. "Mainly" only if one driver explains at least half of the cost gap, otherwise "led by".
- Actual revenue uses its own fixed monthly market returns and flows in `actuals()`.
- Sample actual payroll also gets a 3% pay rise in April (decided by the user) and runs about 1% above budget in every month. This is set in `actuals()` and does not follow the user's pay rise inputs.
- Revenue follows monthly AuM, with performance fees in December. Project costs are seasonal; most other costs are spread evenly.

**Market scenarios** (`marketScenario()`, tab "Market scenarios")
- Presets in `MARKET_SCENARIOS`: Base, Markets -10%, Markets +10%, Outflows EUR 300m, Stress (-20% and EUR 300m outflows). The sliders set a custom scenario within `SHOCK_LIMITS` (±50%, ±EUR 1,000m).
- State is `state.shock` = `{market, flowM, month}`; month defaults to 7 (July). There is no preset id: `matchScenario()` finds the preset from the values.
- One-off step in AuM at the start of the month, market move first, then flows pro rata to segment AuM (never below zero AuM). That month carries the full effect. Planned market performance and flows continue afterwards.
- Only open months change: a closed start month moves to the first open month; with 12 closed months there is no effect.
- Performance fees scale with the market move and are zero from a fall of 20% (`performanceFeeFactor()`). The user asked for zero in Stress; the -20% threshold keeps harsher custom scenarios from earning more than Stress. Flows do not affect them.
- Costs and fee rates stay at the base forecast, so before management actions revenue change = profit change. `calculate()` ignores `state.shock` and `state.actions`: the budget and other tabs never change.
- Management actions (`state.actions` = `{bonusShare, bonusCut, freezeHires}`, off by default, `managementSavings()`): `scenario` is before and `after` is after actions; `offset` = savings / profit hit in % (`null` if profit does not fall).
- Bonus pool = `bonusShare` % (default 15, an assumption) of the personnel forecast, already inside PC, not an extra cost. The full-year pool can be cut (paid after year-end).
- Hiring freeze: hires with `hireMonth` from the scenario start month on are not made. Counted before the bonus cut. No effect in top-down and incremental. It saves €119k in the base plan.

**Plan scenarios** (the dropdown at the top) are three presets in `app.js` (`preset()`: base, growth, efficiency) plus up to 20 saved by the user. They change operating inputs, not markets. An unedited preset is rebuilt from the code on load; edited and saved plans keep their own inputs. Growth also adds net new money of 5% of opening AuM.

Base plan, for reference (bottom-up, actuals through June): opening AuM €2.40bn, year-end AuM €2.56bn, net new money €72m, fee margin 37.6 bps, revenue €9.60m (management fees €9.30m + performance fees €0.30m), costs €6.68m (PC €4.45m, NPC €2.24m; Run €6.05m, Change €0.64m), 46.5 average FTE (45 opening, 48 year-end), cost per FTE €144k, profit €2.92m (30.4%). Forecast: revenue €9.19m, costs €6.93m, profit €2.26m (24.6%), year-end AuM €2.44bn, cost-income ratio 75.4% (budget 69.6%), cost per EUR m of AuM €2,913 = 29.1 bps (budget €2,698 = 27.0 bps). Market scenarios from July, profit change versus forecast before actions: Markets ±10% ±€475k, Outflows −€565k, Stress −€1.76m (profit €0.50m, margin 6.7%, cost-income ratio 93.3%). With the hires frozen the bonus pool is €655k; a 50% cut (€328k) plus the freeze (€119k) offsets 25.5% of the Stress hit.

## Watch out for

- FY2025 revenue (`9000000` in `prior()`) is only shown for reference; it no longer drives the plan.
- `ACTUAL` is built from `defaults()`, `TEAMS` and `SEGMENTS`, so editing the sample data also changes the actuals.
- `validate()` requires the seven teams and the eight segments in order.
- State is stored in browser `localStorage` under `fpa-studio-v5`. If the state shape changes, either fill the new field in `upgrade()` (`model.js`), which keeps saved plans, or change that key, which drops them.
- `SOURCE_MANIFEST.json` holds checksums of the original `dist/` files; they stop matching after the first edit.
- The methodology notes in `index.html` and the README describe the formulas. Update them when the logic changes.
