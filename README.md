# Relay · Migration Rehearsal

![Meadow Cooperative’s fields, windmill and village](public/meadow.png)

Meadow Co-op raises second-half membership dues by 12%. Before approving the upgrade, compare 1,000 accounts on two local [Tevm](https://github.com/evmts/tevm) chains. An omitted account leaves 120 credits unavailable. Find it, rewind the simulation and replay a corrected plan.

This development demo runs in your browser. All accounts and credits are synthetic. No wallet, account, RPC endpoint, funds or secrets are needed. Keep personal data out of plans. The permissionless Solidity fixtures are for this simulation only.

## First run

Use Node.js 24 and npm 11 on Linux or macOS. Installation needs network access. Run from the project root.

```sh
npm ci --ignore-scripts
npm run build
npm start
```

Open [127.0.0.1:4173](http://127.0.0.1:4173) in a modern Chromium browser with JavaScript and Web Workers enabled. Use `PORT=4174 npm start` if the port is busy. Assets are served locally, including fonts and the worker. Every execution uses fresh in-memory clients.

## Walkthrough

1. **Read the sample.** The opening screen shows a recorded Tevm comparison. The sample has 999 migrated members and one blocking exception. Click **Run rehearsal** to execute the plan again on your device.
2. **Inspect the loss.** Each tile in the mosaic represents one member. Try **By outcome**, highlight **Exception**, then **Find member** and enter `642`. Use arrow keys, Home or End on a selected tile. The card compares Maya Chen’s available credit and redemption rights.
3. **Open Exceptions.** V2 staged archived balances before the migration. The plan skipped Maya’s entry, leaving the balance in carryover. Her redemption call reverts. **Activity log** lists mined transactions and actual read-only journey outcomes for the sampled addresses.
4. **Rewind simulator.** Confirm to create new clients, seed both and verify the baseline. Rewind cannot reverse live transactions. Your previous comparison remains under **Run history**. Reopen it, then choose **Exceptions** → **Include & replay**. Alternatively, use **Include omitted member** after rewind and run the resulting plan.
5. **Review the correction.** Expect **Go**, 1,000 migrated accounts and preserved credit and rights. Open **View report** to print or export JSON. A Go decision covers only the synthetic inputs and checks shown.

| Member #0642 | V1 | Omitted in V2 | Corrected in V2 |
| --- | ---: | ---: | ---: |
| Season dues | 0 cr | 0 cr | 0 cr |
| Available credit | 120 cr | 0 cr | 120 cr |
| Redeem | 120 | Ineligible | 120 |

```text
Synthetic roster ─┬─ V1 client ─── baseline ────────────────┐
                  └─ V2 client ─── stage → migrate → read ─┼─ comparison → report
Independent expected dues, balances and rights ────────────┘
```

## Edit, pause and recover

**Edit plan** accepts 0–1,000 members, a 0.01–50% increase, batches of 25, 50, 100 or 200, and an optional ID to omit. Clear the omitted ID for a full roster. Zero members creates an empty draft. **Load sample** always returns to the original recorded run.

**Migration plan** → **Export plan** saves editable input. Use **Edit plan** → **Import plan** to open a UTF-8 JSON file up to 4 KB. Unknown fields and out-of-range values are rejected. Report JSON contains results and cannot be imported as a plan. A compact example with an archived member omitted is

```json
{"version":2,"count":12,"bps":725,"batch":25,"omit":7}
```

**Pause** checkpoints a completed batch prefix. After reopening, **Resume run** reconstructs that prefix on new clients and finishes the remaining batches. Reconstruction repeats work on fresh chains and never migrates an account twice on a chain. **Cancel** discards the worker. The worker has a two-minute execution limit. Failed runs stay in history. Retry on a smaller plan if a run times out.

The active plan and eight most recent runs live under `relay.rehearsal` in local storage, scoped to this browser profile and origin. Use one tab at a time. Separate browser profiles or private contexts isolate workspaces. A blocked or full store makes changes temporary. Export important plans and reports before reset, changing ports or clearing site data.

Version 1 saved plans upgrade on load. The [upgrade fixture](test/plan-v1.json) becomes the 12-member plan above. For manual upgrade testing, save the fixture contents as the value of `relay.rehearsal` in a clean profile’s DevTools Application panel, then reload. Verify the preview, 7.25% increase and omission of #0007. Invalid saved data suspends writes. Choose **Recovery options** → **Download backup**, then **Reset workspace**. Restore a valid exported v2 plan through **Edit plan**. Raw recovery backups require manual inspection and have no automatic import.

## Architecture and limits

- [Season.sol](contracts/Season.sol) defines both versions. [compile.mjs](scripts/compile.mjs) generates ABI and deployed runtime code using pinned solc 0.8.30, Cancun and 200 optimizer runs. [client.mjs](src/client.mjs) installs that bytecode on separate memory chains and submits state changes from a synthetic operator. Seeding, staging and migration produce receipts.
- [engine.mjs](src/engine.mjs) checks equal starting reads, batch counts, V1 isolation, and final per-account readings. It checks access, voting, renewal and redemption for one representative per populated cohort plus the omitted member. The packed semantic read covers every account. Individual journey calls are sampled.
- [model.mjs](src/model.mjs) computes expected whole-credit outcomes separately with integers. Active and expired dues increase by floor(base × bps ÷ 20,000). Grandfathered rates remain fixed. Archived and pending dues are zero. Reports include observed readings, reference values and receipt details. The four rights bits in ascending order represent access, voting, renewal and redemption.
- [worker.mjs](src/worker.mjs) hosts execution. [app.mjs](src/app.mjs) and [ui.mjs](src/ui.mjs) distinguish draft predictions, actual readings and the built-in capture. Storage contains plans and results, never a serialized client. This demo does not model production authorization, concurrent chain activity, transaction fees in dues, or real rollback.

## Verify and maintain

Use an installed Chromium executable, e.g. `export CHROMIUM_PATH=/usr/bin/chromium`. The runner also checks common Linux paths and the Playwright browser cache. To install a matching browser in a development environment with network access and the usual Chromium system libraries, use `npx playwright-core install chromium` after installing dependencies.

```sh
npm run verify
npm audit
```

Verification checks committed fixtures byte-for-byte, runs Node tests including the 1,000-account interrupted migration and corrected replay, builds into `dist/`, then drives Chromium at 1440 × 1000 and 390 × 844. It prints runtime, platform, Chromium version, cold sample load including fonts, and execution times. For walkthrough screenshots run `node scripts/browser.mjs --illustrate` after building.

The checked-in [sample](src/sample.json) records 16,213 ms for the original 1,000-member omission. That capture lacks host metadata and is useful as example data only. Compare new measurements from the same workload and runtime. The cold browser timer starts before navigation and ends after rendering the sample and loading fonts. The live replay timer covers client creation through final reads, excluding worker startup.

After intentional contract edits run `npm run compile`. To refresh the recorded example execute `node scripts/sample.mjs`, inspect the resulting diff, and rerun verification. Preserve the lockfile and coordinated Tevm, EthereumJS and viem pins. If imports fail, restore the matching manifests and rerun `npm ci --ignore-scripts`. If a worker cannot load, serve a fresh build over HTTP from the origin root. Opening the HTML as a local file is unsupported.

Stop the server with Ctrl+C. **Reset workspace** clears saved history and restores the sample. Remove `node_modules/` and `dist/` to clean up generated files.

Release readiness remains open pending a dependency audit and independent clean onboarding and upgrade checks before and after publication. See the [engineering brief](BUILD.md) and [changelog](CHANGELOG.md).
