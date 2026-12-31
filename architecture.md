# Architecture Proposal: Shopping Cart Documentation Sync

## Goal and scope

Generate `docs/cart-guide.md` from structured documentation information embedded in `index.html`. The guide must make only behavior claims and limitation statements that have corresponding automated checks against the actual app. Preserve the existing cart behavior and all unrelated README content. This proposal does not change `requirements.md` or implement the design.

## Documentation source and guide

Keep one uniquely marked, machine-readable documentation block in `index.html` (for example, an inert JSON data block). It contains stable example IDs, user actions, expected visible results, and the guide facts derived from those results. It is part of the application source, not a separate behavior-contract file.

The guide generator renders behavior statements from the structured example records using fixed templates. Do not include free-standing prose that asserts untested cart behavior. Every generated behavior claim or limitation must identify at least one example ID whose assertions support it. Non-behavioral headings and explanatory text may be fixed generator text.

The guide is limited to the following tested claims and limitations:

- Adding an item displays its name, price, quantity, line total, and cart total.
- Adding another item with the exact same name increments its quantity and retains the original price, even if a different price is submitted.
- Names differing only by case are treated as different items.
- Direct quantity updates use the entered integer without validation; tests cover zero, a negative quantity, and an empty value and assert the resulting display.
- Decreasing quantity and removing an item update the cart and totals, including the empty-cart total.
- Item names are inserted as HTML rather than escaped text. A harmless markup-only test input verifies this behavior; tests must not execute a script payload.

Each behavior statement must map to at least one example ID and its expected-result assertions in the source block. The generator includes statements with valid mappings. Automated browser tests run those examples against the actual app and fail if its results differ. CI must require both the browser tests and the guide freshness check to pass. Do not include statements without a mapped example.

## Exercising the real app

Automated behavior tests load the repository's actual `index.html` in a browser, start with a fresh page for each scenario, and interact with its real form, buttons, inputs, event handlers, and rendered DOM. Expected results come from the structured block in `index.html`; tests must not copy or reimplement cart logic in a test-only model.

The source block is test input, not proof by itself: changing an expected result or action must cause the test to execute that updated scenario against the app. A mismatch between expected and observed visible results fails the test. The browser test must run the app's actual inline script.

## Generation, freshness, and README checks

Provide repeatable commands, for example:

- `node scripts/cart-guide.js generate` reads the source block and writes only `docs/cart-guide.md`.
- `node scripts/cart-guide.js check` renders the expected guide in memory, compares it with `docs/cart-guide.md`, and verifies that `README.md` contains a link to `docs/cart-guide.md`. It does not modify files.

Generation and check mode must fail with actionable errors if the source block is missing, duplicated, malformed, has duplicate example IDs, or contains a generated claim without a corresponding test example. The check must distinguish a missing guide, an outdated guide, and a missing README link. Tests cover each failure as well as a passing current guide/link, and verify that check mode leaves both the guide and README unchanged.

The generator never writes to `README.md`. Add the guide link after the guide and checks pass locally; preserve all other README content.

## Test runtime and CI

Use a pinned test runtime rather than floating `latest` versions:

- Record one exact, supported Node.js LTS patch version in a repository version file. Local instructions and GitHub Actions must use that exact version.
- Pin the browser-test package to an exact version in the dependency lockfile and use the browser revision installed for that locked package. Do not download an unpinned browser version.
- Document the selected Node.js, browser-test package, and browser versions alongside the test command. Resolve and record the exact values before implementation; changes to them require an explicit update to the documentation and CI configuration.

GitHub Actions runs the real-app example tests and `cart-guide.js check` on pull requests. Fail the workflow on a scenario mismatch, malformed source block, missing or stale guide, or missing README link.

## What this design detects

- Tests detect when actual app results differ from the expected actions and observations represented in the source block.
- Guide freshness checking detects a missing or stale generated guide relative to that block.
- The README check detects a missing link to the guide.
- Strict source-block validation detects absent, malformed, duplicated, or untestable guide data.

This design does not infer behavior from arbitrary JavaScript. Its accuracy is bounded by the documented, tested scenarios: behavior outside them is not covered and must not be described in the guide until a corresponding app-level example is added.

## Assumptions

- The existing standalone `index.html` remains the runtime source of truth.
- Browser automation can load and interact with that page in local development and GitHub Actions.
- The source block can be added without changing cart runtime behavior.
- Updating an intentional behavior requires updating its source example, expected result, tests, and generated guide together.
- The existing DOM-injection risk remains deferred and must be clearly disclosed if the limitation is included in the guide.
