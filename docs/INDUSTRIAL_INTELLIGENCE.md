# PL-TM-101 · Industrial Intelligence Lab

**Status: local, synthetic engineering demonstrator.** Reproducible training, not a pre-populated model leaderboard. No real historian connection, failure observations, plant-level predictive validation, RUL, action authority, or safety certification. A model finding can open the intervention comparison, but cannot change a valve, setpoint, feasible set or safety proof. No risk or engineering coefficient was recalibrated.

## Run from the repository root

Python 3.12 and Node.js (tested with Node 24). Use a personal virtual environment and one service process/worker. No GPU is required for statistical training.

```sh
python -m venv .venv
. .venv/bin/activate
python -m pip install -r industrial/requirements.txt
python -m industrial.service
```

Open **http://127.0.0.1:8765/industrial.html?lang=en** or `?lang=de`. On Windows use `.venv\Scripts\activate`. The service serves the development frontend and API on the same origin. On GitHub Pages the workspace deliberately does not probe a user's loopback address: the solver, scenario inspection, topology and optimization remain static-browser features; training, registry and active inference are unavailable. To train, open the local frontend rather than enabling permissive CORS. Shutting down the service stops inference, not the independent solver.

1. In **Model development**, generate seed **71**. Select the resulting dataset, inspect the units and quality report, choose `process`, `pump` or `hx`, select features and set the threshold quantile and covariance shrinkage. Start a real asynchronous training run; displayed states come from the backend, not a progress animation.
2. In **Model registry**, inspect calibration/validation and held-out confusion counts. Explicitly register a validated run, then activate the version. An empty registry returns no predictions. Re-training never silently activates a new version. Select an earlier registered version to roll back; inspect the activation history. Compare versions only on the same task and dataset.
3. In **Process** / **Assets** select a case and run the active model. In the **local twin** select `HX-101`, `P-101A` or `J-101` (or its supported signal tag) and change cases: the current solver snapshot is submitted and the corresponding finding appears in the inspector and viewport. Requests are aborted/ignored when selection changes. The model overlay is separate from simulated failure colors. Pipe selection shows a model-to-model pressure-loss comparison, explicitly not leak detection.
4. **Predictive intelligence** provides campaign/day inspection and a one-day thermal-conductance backtest against persistence. **Engineering assistant** retrieves the actual model version, digest and evidence. It does not invent an outcome when inference abstains. Up to 12 synthetic observations are retained within a browser tab for local navigation; this is not a historian.

## Architecture

```text
Route B topology + steady-state solver
  └─ versioned signal adapter (same ES module in generator and twin)
       ├─ seeded campaigns ─ quality/units/time validation ─ content-addressed dataset
       │     └─ Python/NumPy fit ─ chronological evaluation ─ candidate JSON
       │          └─ explicit registration ─ SQLite version ─ explicit activation/rollback
       └─ current case ─ FastAPI /infer ─ active artifact ─ distance, threshold, feature evidence
                                                          ├─ twin inspector / viewport annotation
                                                          ├─ reference comparisons / independent hard gates
                                                          └─ structured explanation / optional local LLM planner
```

**A/Data**: `src/intelligence/context.mjs`, `industrial/generate.mjs`, `quality.py`. **B/Development**: `learning.py`, `trend.py`. **C/Lifecycle**: `store.py`, `audit.py`. **D/Deployment**: `service.py`, `src/intelligence/client.mjs`. **E/Interface**: `industrial.html`, `src/intelligence/{lab,findings,twin-panel,session,registry-view,assistant}.mjs` and `industrial/assistant.py`. The solver never imports learning code. The optional generator cannot alter numeric predictions.

## Dataset card

`pl-tm-101.signals/1`: 24 independent 64-day simulated campaigns, nominal daily interval **86,400 s**, total **1,536 rows**. The assigned clock spans **2020-01-01T00:00:00.000Z–2024-03-15T00:00:00.000Z**; these are synthetic timestamps, not actual historical measurements. Campaign boundaries reset state. The seeded generator varies initial age, normal/high/low load, event onset and duration. It injects main-pump wear, HX fouling or reduced utility, one maintenance stop, then recovery with the applicable modeled cleaning/overhaul. These are sequences of steady operating points, not a transient simulation. Damage labels are scenario annotations for evaluation, not independent observations. Training features exclude mode, campaign ID, event labels, action and health indices.

Each content-addressed dataset includes generation method, seed, source hash, plant identity, topology, attachment points, synthetic engineering basis and design assumptions; 14 named signal channels with per-channel units and tag associations; missing counts, case composition, timestamps and campaign identifiers. No artificial noise-only training set. Missing temperatures at stopped circulation remain null. No absolute suction or discharge pressure, vibration measurement, actual failure time or carbon inventory is invented. API input uses canonical unit-bearing names under a fixed schema. Unknown source/schema, standby operation, stopped flow or missing required inputs leads to abstention, not imputed zero. A provenance label is **not authentication** of external data. Do not feed real plant telemetry.

## Model cards and evaluation

Statistical process monitoring: estimate nominal feature means, scales and a shrunk correlation matrix in NumPy. Whitening gives a multivariate distance. Training rows include nominal post-maintenance recovery so an improved asset is not labelled a fault merely because it was repaired. A fixed synthetic utility boundary needs an explicit numerical scale of **1 m³/h** when constant in training; not a measured sensor uncertainty. Threshold is fitted from nominal validation rows, not from test. Marginal standardized deviations explain distance from each reference mean, not causal allocation of the multivariate score.

| Task | Asset / area | Features and physical role |
|---|---|---|
| Process deviation | J-101 / primary and utility circuits | Primary and secondary flows, speed, hot inlet temperature, derived pump efficiency and normalized HX resistance. |
| Pump reference behavior | P-101A | Hydraulic power / electrical power = `(Q Δp / 3600) / P` in m³/h, kPa and kW; Q/rpm and pressure normalized by squared speed. This is not a measured health percentage. |
| Thermal performance | HX-101 | UA from removed duty / counterflow log-mean temperature difference and primary pressure drop normalized by squared flow at 50 m³/h. Equal terminal temperature differences use the limiting expression. These features re-express simulator equations; they do not establish real fouling. |
| One-day UA drift | HX-101, exploratory only | Median adjacent-day increment learned on training campaigns, compared with last-value persistence. Excludes pairs across a campaign boundary or missing either observation. No deployed RUL or forecast interval. |

Campaign IDs 0–13 train, 14–18 calibrate/evaluate, 19–23 test. All statistics for centering/whitening are train-only. The validation threshold and promotion gate share validation data: validation is not a second untouched test. Gate = validation fixture recall ≥0.70 and false-positive rate ≤0.20. No promotion based on test metrics. Repeated human experimentation against this visible holdout erodes its independence; use a newly locked dataset for future claims. Rows within a campaign are correlated, not independent trials.

### Executed benchmark, seed 71

Dataset `ds-1a4d353d5843c4b3b232`; canonical SHA-256 `1a4d353d5843c4b3b232818b5b0e107db90a384e547237a3d3b764a13f83ed98`. Default features, shrinkage 0.15, nominal calibration quantile 0.97. Fit **681 nominal rows**; calibrate **243 nominal rows**. Scorable rows train/validation/test **882/315/315**. Abstained **14/5/5** maintenance rows. No confidence interval or inferred real failure probability.

| Model | Held-out TP | FP | TN | FN | Precision | Recall | F1 |
|---|---:|---:|---:|---:|---:|---:|---:|
| Process | 76 | 0 | 239 | 0 | 1.0 | 1.0 | 1.0 |
| Pump | 16 | 28 | 271 | 0 | 0.36363636363636365 | 1.0 | 0.5333333333333333 |
| HX | 28 | 0 | 287 | 0 | 1.0 | 1.0 | 1.0 |

The pump's **28 false positives** are an important limitation: hydraulic operating-point changes are not specific to pump wear. Perfect separation of two synthetic scenario labels is not field validation. The one-day UA backtest has **305 held-out pairs**: MAE **0.038344938616739106**, RMSE **0.2729067756282078** kW/K; persistence MAE **0.04034357249650656**, RMSE **0.27313292814140444** kW/K. The small gain does not justify deployment or an RUL claim. The audit includes dated forecasts and observed synthetic targets for the last campaign.

## REST and persistence

All paths below are under `/ii/v1/`. `GET status` returns tasks, features, recent runs, versions, active pointers and activation changes. `POST datasets {seed}` generates and validates data; `GET datasets` lists metadata; `GET datasets/{id}/series?campaign=23` returns one campaign; `GET datasets/{id}/forecast` runs a held-out backtest. `POST train {dataset,task,features,quantile,shrink}` returns HTTP 202 and a run ID. `POST register {id:runId}` only accepts a validated run. `POST activate {id:versionId}` verifies and selects an immutable version, including for rollback. `POST infer {task,context}` returns a versioned score or abstention. `POST explain {task,context,question,localGenerator}` re-evaluates the current active model and binds its explanation to those returned facts.

SQLite defaults to `~/.riski-industrial/lab.sqlite3`; `RISKI_LAB_DB` can point to another private location outside the repository. Immutable model-version records store numeric JSON (means, scales, whitening matrix, threshold, ordered features, method/schema), configuration, dataset identity, validation/test results and run duration. SHA-256 covers the serialized record, including duration; envelope hashes need not match across repetitions. No pickle. Runs interrupted by restart are not resumed or registered. One training job at a time; this is not a distributed or authenticated multi-tenant serving system.

## Technology, cost and optional language model

NumPy gives the small matrix fit directly; pandas and scikit-learn are reasonable future adapters, but unnecessary for this fixed typed dataset. Neither PyTorch nor XGBoost brings evidence of improvement here. SQLite provides local transactions, immutable version rows and explicit activation without MLflow infrastructure. FastAPI/Uvicorn supplies the JSON boundary. Core software license references: [NumPy BSD](https://github.com/numpy/numpy/blob/main/LICENSE.txt), [FastAPI MIT](https://github.com/fastapi/fastapi/blob/master/LICENSE), [Uvicorn BSD](https://github.com/Kludex/uvicorn/blob/master/LICENSE.md). No paid API, quota, cloud service or GPU is necessary. Workstation CPU time, memory, storage and electricity are still costs.

The default assistant is deterministic and is labelled as such. Optional: use your own approved **Qwen3-0.6B** weights in a local `llama-server` listening only on `127.0.0.1:8080`, with model alias `Qwen3-0.6B`; set `RISKI_LOCAL_LLM=Qwen3-0.6B` before starting the lab and explicitly select the checkbox. No download is triggered. [Publisher's model and license notes](https://github.com/QwenLM/Qwen3) describe this open-weight family under Apache 2.0; [llama.cpp](https://github.com/ggml-org/llama.cpp/blob/master/LICENSE) is MIT. Verify the exact checkpoint, quantization, license and available RAM on your target machine. Weight memory is only part of the footprint: context cache and runtime buffers also consume RAM. No local LLM throughput or hardware minimum was measured here. No LLM is required to reproduce any numeric result. A language model may choose a topic and order supplied evidence keys; unknown fields, free text, unbound variables and malformed output are rejected. Numeric statements are rendered from retrieved model results, never from generated numbers. This is bounded evidence planning, not general engineering advice.

## Security and verification

Do not expose or proxy the service to a shared network. The development launcher binds loopback and accepts the fixed local host/origin only. No CORS wildcard, credentials or configurable remote model URL. JSON POST length is capped at 16,384 bytes. No file uploads or arbitrary subprocess commands. Only allowlisted frontend file types/paths are served. Keep the data directory and optional GGUF files private. Local processes on the same machine are trusted; this is not a hardened historian connector. Data and models are not automatically committed, exported to a third party or activated.

```sh
python -m pip install -r industrial/requirements-test.txt
python -m unittest discover -s tests/intelligence-lab -v
node --test tests/intelligence-lab/*.test.mjs
node tests/intelligence-lab/journey.mjs
python -m industrial.audit --seed 71 > /tmp/riski-seed71-audit.json
node industrial/generate.mjs 71 > /tmp/riski-synthetic.json
```

The audit uses a fresh temporary registry, trains/evaluates/registers/activates **only within that audit**, and exports the resulting numeric artifacts and inference examples. It does not modify the live registry. Six Python tests and four JS contract tests passed. A separate DOM wiring journey used real UI handlers and an in-process HTTP/ASGI transport to generate data, train, register, activate, score, explain and display the selected twin finding. Rollback and integrity rejection were exercised. The prior 27 targeted Route B tests passed. Real browser and optional local LLM execution remain acceptance gates: with Playwright Chromium installed and port 8765 free, run `python tests/intelligence-lab/browser_lab.py --screenshots /tmp/industrial-shots`. The runner creates a private test DB, refuses an occupied port and checks training through the twin inspector and assistant. No measured-data performance, browser screenshot or completed production deployment is claimed.
