# AuM Planning Studio

## Project goal

Turn this generic FP&A budgeting app into a planning tool for a **fictional asset management company**, told as a story in this order:

1. **Revenue drivers**: what generates revenue (for an asset manager: assets under management and fees)
2. **Costs**: personnel costs (PC) and non-personnel costs (NPC)
3. **Profit**
4. **Budget vs actual, and forecast**
5. **Market scenarios**

Status: not started. The app is still the original "FP&A Scenario Studio" for the fictional Aster Business Services, and has no AuM logic yet.

## Rules

- **Always keep the current layout, fonts and colour scheme.** Reuse the existing classes and CSS variables in `dist/style.css` and the category colours in `COLORS` (`dist/model.js`).
- **Made-up data only.** No real company, client, fund or employee data. Keep the "fictional" labels visible in the app.
- **PC/NPC split:** PC = `personnel` (internal employees) only. NPC = `external` (contractors), `vendor`, `project` and `other`. Contractors count as NPC (decided by the user).

## Run and test

- Tests: `npm test` (runs `node --test tests/model.test.js`, 12 tests; needs Node 18+)
- App: `npm start`, or without Node: `py -m http.server 4173 --bind 127.0.0.1 --directory dist`, then open http://localhost:4173
- It must be served over HTTP; opening `index.html` directly fails because of ES modules.
- Plain HTML/CSS/JS with no dependencies and no build step. `dist/` **is** the source, so edit it directly.

## Files

| File | Role |
| --- | --- |
| `dist/model.js` | All finance logic and sample data. Pure functions, no DOM |
| `dist/app.js` | Inputs, rendering, SVG chart, saved scenarios, CSV export |
| `dist/index.html` | Page structure, three tabs, methodology notes |
| `dist/style.css` | All styling |
| `tests/model.test.js` | Tests for `model.js` only; the UI has none |

## How the model works

`defaults()` creates the input state, `validate(state)` checks it, and `calculate(state, method)` returns the full result (departments, 12 months, YTD, forecast). `departmentPlan()` does the per-department cost work. Currency is EUR; the plan year is FY2026.

**Revenue** (company level only, not split by department)
- Top-down, bottom-up, zero-based: a typed annual target
- Driver-based: engagements × average fee
- Incremental: FY2025 revenue (€9.0m) × (1 + growth %)

**Costs**: five departments (Sales, Marketing, Accounting, Finance, Workforce Controlling) × five categories (`personnel`, `external`, `vendor`, `project`, `other`)
- Personnel = average FTE × salary × (1 + pay rise) × (1 + employer on-cost). Hires cost only from their start month.
- External = external FTE × days × day rate. The app currently shows it as its own category, labelled neither PC nor NPC; see the PC/NPC rule above.

**Five budget methods** change how costs are built:
- `topdown`: cost ceiling split by department weight, then by FY2025 category mix; FTE is implied
- `bottomup`: sum of department requests (the default)
- `driver`: vendor, project and seat costs follow activity volumes
- `incremental`: FY2025 costs × category uplift × department adjustment
- `zero`: bottom-up amounts, but only for approved packages

**Profit** = revenue − operating costs. No tax, financing, depreciation or working capital.

**Budget vs actual and forecast**
- `ACTUAL` is a fixed fictional dataset. It must never change when the user edits assumptions (tested).
- `cutoff` (0–12) is the number of closed months.
- Forecast = actuals for closed months + remaining budget × (1 + outlook %).
- Variance = actual or forecast − budget. Higher costs are unfavourable.
- Revenue and project costs are seasonal; most other costs are spread evenly.

**Scenarios** today are three presets in `app.js` (`preset()`: base, growth, efficiency) plus up to 20 saved by the user. They change operating inputs; there are no market shocks yet.

Base plan, for reference (bottom-up, actuals through June): revenue €9.60m, costs €6.61m, profit €2.99m (31.2%), forecast profit €2.75m.

## Watch out for

- FY2025 revenue `9000000` is hard-coded in several places in `model.js` and also in `app.js`.
- `ACTUAL` is built from `defaults()` and `DEPTS`, so editing the sample data also changes the actuals.
- `validate()` requires exactly five departments.
- State is stored in browser `localStorage` under `fpa-studio-v2`. Change that key if the state shape changes, or old saved data may break the app.
- `SOURCE_MANIFEST.json` holds checksums of the original `dist/` files; they stop matching after the first edit.
- The methodology notes in `index.html` and the README describe the formulas. Update them when the logic changes.
