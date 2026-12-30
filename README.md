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
| `dist/model.js` | Five budget methods, sample data, workforce calculations and forecasts |
| `tests/model.test.js` | Twelve finance-model tests |
| `package.json` | Optional npm commands; no third-party packages are required |
| `.openai/hosting.json` | Optional static hosting configuration, without an account-specific Site binding |
| `SOURCE_MANIFEST.json` | Published source version and checksums for the app files |

## Optional model tests

With **Node.js 18 or later**, run from this folder:

```bash
npm test
```

The original `npm start` command also works where `python` is on PATH; it serves the app at http://localhost:4173 and requires both Node/npm and Python. The direct Python commands above need only Python.

## Data and saved scenarios

The sample data is fictional and bundled in `dist/model.js`. Working inputs and saved scenarios stay in each browser's local storage. Scenarios you saved on the hosted website do not automatically appear on the local copy, because it has a different web address. CSV exports can preserve your results and assumptions. This source package does not contain browser-saved user scenarios or a cloud database.

## Source provenance

The four app files exactly match published Site version 4, source commit `ef049d7d67061f4be0e4061d45ae0885d8fa9b74`. This export adds these local-run instructions and removes only the account-specific project binding from the hosting configuration. Downloading or running this copy does not modify the published website.

---

# FP&A Scenario Studio

A public, responsive portfolio budget simulator for fictional Aster Business Services. All monetary inputs are EUR. Uses plain browser ES modules, with no third-party runtime assets, analytics, connections or backend data storage.

## Run and verify

`npm start` serves `dist/` on port 4173. `npm test` runs independent finance-model checks with Node's built-in test runner.

## Model

- Top-down: allocate a company cost ceiling by normalised department weights, then by FY2025 category mix. Implied FTE is financial capacity, not headcount.
- Bottom-up: total department workforce, contractor and direct cost requests.
- Driver-based: engagements × fee; workload-based vendor spend; project counts × unit cost; internal capacity × monthly seat cost + fixed other overhead.
- Incremental: FY2025 actuals × category uplift × department adjustment. Prior-year headcount stays constant.
- Zero-based: include only approved packages, each with a rationale.

Headcount × workload percentage yields FTE. Hires cost only their active months. Actuals are fixed fictional monthly data and never depend on edited assumptions. Forecast combines actuals through the cutoff with remaining budget adjusted by revenue/cost outlook percentages. Variances always display actual/forecast minus budget, with cost favourability reversed.

Revenue belongs solely to Sales. Personnel, external workforce, vendor services, projects and other non-personnel costs are mutually separate. This management P&L omits tax, financing, depreciation and working capital. Seasonal profiles sum to 100%.

Inputs and up to twenty saved scenarios persist in browser local storage, without cloud synchronisation. Export produces CSV with annual and monthly results and all assumptions. Public viewing is explicitly authorised by the owner. Hosting manages access; there is no in-app sharing control. Each visitor has independent local inputs and saved scenarios; no shared data is written.
