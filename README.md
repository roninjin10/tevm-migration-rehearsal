# Migration Rehearsal

Rehearse a contract upgrade against a community of simulated users.

**In development.** This initial commit contains the product brief and an executable [Tevm](https://github.com/evmts/tevm) smoke test. The experience described below is the build target.

## The first minute

A membership cooperative changes its dues formula halfway through a season. Run the migration, compare every member’s rights and undo it when one archived member loses credit.

## Run the engine check

Use Node.js 24 and npm 11 in a fresh checkout. Installing dependencies requires network access. The test runs locally without a wallet, RPC endpoint, login or API key.

```sh
npm ci --ignore-scripts
npm test
```

Expect one passing test. In one Tevm client a contract returns 42. A second client has no contract at that address. Replacing the first contract with reverting bytecode must make the call reject. See [the runnable example](test/baseline.test.mjs).

Keep the lockfile and the pinned Tevm, EthereumJS and viem versions together. If an import fails after dependencies change, restore the committed manifests and run a clean `npm ci --ignore-scripts`. Removing `node_modules` cleans up the install. This initial check saves no user state.

## Product scope

Implement versioned fixture contracts and a scripted migration executor. Recreate the same populated state in two Tevm clients, compare semantic reads and user journeys across versions, and produce a resumable migration plan, exception inbox and machine-readable report. Distinguish a simulator rewind from a real-world rollback.

## Interaction design

A rehearsal console with a population mosaic, changed cohorts, before/after member cards and a printable go/no-go report.

## Acceptance scenarios

Run 1,000 deterministic memberships with expired, pending and grandfathered plans. Detect a deliberately omitted account, interrupt a batch, resume without duplicates and verify aggregate dues and individual rights. Replaying the corrected plan must close the discrepancy.

Read the [engineering brief](BUILD.md) for milestones and release criteria. This is a simulated environment for local fixtures. Never supply keys, personal data or funds.
