# FP&A Scenario Studio — source code

This package contains the full HTML, CSS and JavaScript for the published simulator, its fictional sample data, and the finance-model tests. The files in `dist/` are the editable source files; this app has no separate build step.

## Run locally

Extract the ZIP, then open a terminal inside the `FPA_Scenario_Studio` folder (the folder containing this README).

With **Python 3** installed, run:

**Windows (PowerShell or Command Prompt):**

```powershell
py -m http.server 8000 --bind 127.0.0.1 --directory dist
```

**macOS / Linux:**

```bash
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Open **http://localhost:8000** in your browser. Leave the terminal running; press **Ctrl+C** to stop the server. If Windows does not recognise `py` but Python is installed as `python`, replace `py` with `python`.

No API key, ChatGPT sign-in, paid domain, npm install or build step is required. Serve the app over HTTP as above, rather than double-clicking `index.html`, because the JavaScript uses browser ES modules.

## Source files

| File | Purpose |
| --- | --- |
| `dist/index.html` | Page structure, controls and model definitions shown in the UI |
| `dist/style.css` | Responsive visual design |
| `dist/app.js` | Input handling, scenarios, charts, tables, CSV export and browser storage |
| `dist/model.js` | AuM revenue model, five budget methods, sample data, workforce calculations and forecasts |
| `tests/model.test.js` | Sixty-one finance-model tests |
| `package.json` | Optional npm commands; no third-party packages are required |
| `.openai/hosting.json` | Optional static hosting configuration, without an account-specific Site binding |
| `SOURCE_MANIFEST.json` | Version and checksums of the originally published app files (they no longer match) |

## Optional model tests

With **Node.js 18 or later**, run from this folder:

```bash
npm test
```

The original `npm start` command also works where `python` is on PATH; it serves the app at http://localhost:4173 and requires both Node/npm and Python. The direct Python commands above need only Python.

## Data and saved scenarios

The sample data is fictional and bundled in `dist/model.js`. Working inputs and saved scenarios stay in each browser's local storage. Scenarios you saved on the hosted website do not automatically appear on the local copy, because it has a different web address. CSV exports can preserve your results and assumptions. This source package does not contain browser-saved user scenarios or a cloud database.

## Source provenance

The app started from published Site version 4, source commit `ef049d7d67061f4be0e4061d45ae0885d8fa9b74`, and has since been changed for the asset management story. The original export added these local-run instructions and removed only the account-specific project binding from the hosting configuration. Downloading or running this copy does not modify the published website.

---

# FP&A Scenario Studio

A public, responsive portfolio budget simulator for fictional Tarnwick Asset Management. All monetary inputs are EUR. Uses plain browser ES modules, with no third-party runtime assets, analytics, connections or backend data storage.

## Run and verify

`npm start` serves `dist/` on port 4173. `npm test` runs independent finance-model checks with Node's built-in test runner.

## Model

**Revenue** is one AuM-based plan shared by all five budgeting methods. AuM is split into eight segments (Equity, Fixed Income, Multi-Asset, Alternatives × Retail, Institutional), each with its own opening AuM, net new money and management fee rate in basis points. Market performance is set per asset class.

- Monthly closing AuM = previous AuM + net new money + market performance.
- Monthly management fee = average of opening and closing AuM × annual fee rate / 12.
- Performance fees are a separate annual amount booked in December and excluded from the average fee margin.

**Costs** are planned for seven teams and rolled up to five departments: Portfolio Management, Sales & Distribution, Operations, IT & Data, and Finance (core team, Accounting, Workforce Controlling).

- Personnel costs (PC) = internal workforce: base salary, pay rise and employer on-cost. The pay rise counts only from its effective month (April by default). The incremental method uses a full-year uplift instead.
- Non-personnel costs (NPC) = external workforce, vendor services, IT and data, projects and other.
- Every cost category in every team is tagged Run or Change. By default, projects and the IT & Data external workforce are Change. Tags do not alter total cost.
- Cost per FTE = operating cost / average internal FTE. External FTE is excluded from the divisor.

Amounts depend on the method:

- Top-down: allocate a company cost ceiling by normalised team weights, then by FY2025 category mix. Implied FTE is financial capacity, not headcount.
- Bottom-up: total team workforce, contractor and direct cost requests.
- Driver-based: vendor spend from client mandates and workload share; project counts × unit cost; internal capacity × monthly IT and seat cost + fixed amounts.
- Incremental: FY2025 actual costs × category uplift × team adjustment. Prior-year headcount stays constant.
- Zero-based: include only approved packages, each with a rationale.

Headcount × workload percentage yields FTE. Hires cost only their active months. Actuals are fixed fictional monthly data and never depend on edited assumptions.

**Forecast** = actuals through the cutoff + a forecast for each open month:

- Costs: (budget + the department's average monthly variance so far) × (1 + optional department adjustment), never below zero.
- Revenue: actual AuM at the cutoff rolled forward with planned market performance, net new money and fee rates, plus performance fees in December. One optional percentage adjusts all open months.

PC and NPC each carry their own average monthly variance; together they always equal the department forecast.

Variances always display actual/forecast minus budget and are labelled Favourable, Unfavourable or On budget. Above budget is favourable for revenue and profit; below budget is favourable for costs.

**Key ratios** (budget, actual YTD, forecast):

- Cost-income ratio = operating costs / revenue. Operating margin = operating profit / revenue.
- Cost per EUR m of AuM = operating costs / average AuM in EUR millions. Year-to-date costs are annualised (× 12 / closed months). It is also shown in basis points of AuM (EUR 100 per EUR m = 1 bp).

**Profit gap sentence**: forecast minus budget profit, split into a revenue and a cost effect. It names the largest revenue driver (AuM, fee rates, performance fees or manual adjustment) and the department and cost type with the largest cost variance. "Mainly" means at least half of the cost effect; otherwise it says "led by".

**Market scenarios** compare five presets (Base, Markets -10%, Markets +10%, Outflows EUR 300m, Stress) or a custom market move and net flow with the base forecast:

- The change hits forecast AuM once, at the start of the chosen month (July by default). The market move applies to every segment; flows are then spread by AuM and stop at zero AuM.
- Closed months never change. If the start month is already closed, the scenario starts in the first open month.
- Performance fees scale with the market move and are zero from a market fall of 20%, as in Stress. Flows do not affect them.
- Operating costs and fee rates stay at the base forecast, so before management actions the full revenue change reaches operating profit.

**Management actions** are two optional levers, off by default. The app shows operating profit before and after them, and the share of the profit hit they offset.

- Bonus cut = personnel cost forecast × bonus pool share (15% by default, illustrative and already inside personnel costs) × cut. The full-year pool can be cut because bonuses are assumed to be paid after year-end.
- Hiring freeze: new hires planned from the scenario start month on are not made. The base plan has three, all from July: one each in Operations, IT & Data and Accounting. The fixed sample actuals do not include them.

Revenue is planned at company level and not split by department. The six cost categories do not overlap. This management P&L omits tax, financing, depreciation and working capital. The project-cost seasonal profile sums to 100%.

Inputs and up to twenty saved scenarios persist in browser local storage, without cloud synchronisation. Export produces CSV with annual and monthly results and all assumptions. Public viewing is explicitly authorised by the owner. Hosting manages access; there is no in-app sharing control. Each visitor has independent local inputs and saved scenarios; no shared data is written.
