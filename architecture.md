# Architecture Proposal: Shopping Cart Documentation Sync

## Goal

Generate `docs/cart-guide.md` from documentation information stored in the application source, verify that the examples in that information match the running app, and detect when the generated guide is missing or out of date. This proposal does not change `requirements.md` or the cart's runtime behavior.

## Source and generated guide

The application is a standalone page with inline cart logic in `index.html`. Keep a clearly marked, structured documentation block in that file. It will contain:

- The user-facing explanations and observed limitations to include in the guide.
- Representative cart examples, each with setup/actions and expected visible results.
- A stable identifier for each example so tests and generated guide sections can refer to it.

The documentation generator reads only this block and renders `docs/cart-guide.md` in a deterministic format. It must not rewrite other parts of `index.html` or `README.md`.

The block is maintained alongside the app implementation, but it does not automatically infer prose from JavaScript. The executable examples below provide a check against the actual behavior.

## Representative examples

Include examples that cover the cart's key documented behaviors, such as:

1. Add an item and verify its name, price, quantity, line total, and cart total.
2. Add another item with the exact same name but a different price; verify that the quantity increases and the original stored price is retained.
3. Change the quantity directly and verify the resulting line and cart totals.
4. Decrease an item's quantity, remove it, and verify the empty-cart total.

The examples should describe current behavior, including limitations. They must not imply new validation, pricing, or persistence behavior.

## Commands and data flow

Provide a repeatable generator command, for example:

- `node scripts/cart-guide.js generate` reads the documentation block and writes only `docs/cart-guide.md`.
- `node scripts/cart-guide.js check` renders the expected guide in memory and compares it with the committed guide. It succeeds if they match and fails with a clear missing/out-of-date message otherwise. Check mode must not modify files.

The generator and check mode use the same rendering logic. Tests separately execute the examples from the source block against the actual app in a browser or DOM harness. They must not reimplement the cart behavior in a test-only model.

## Tests and CI

Automated tests should verify that:

- Each documented example can be executed against the app and its visible results match the expected results in the source block.
- The guide check passes when the generated guide matches.
- The guide check fails when the guide is missing or differs from generated output.
- Check mode does not repair or otherwise modify the guide.

GitHub Actions should run the example tests and guide check on pull requests. A mismatch in app behavior, a failing test, or a stale/missing guide must fail the workflow.

## README link

After the guide can be generated and the tests and freshness check pass locally, add a link to `docs/cart-guide.md` in `README.md`. Add only the link; preserve unrelated README content.

## What this approach detects

- If app behavior produces different visible results for a documented example, its automated test fails.
- If `docs/cart-guide.md` is missing or differs from the rendering of the source block, the freshness check fails.
- If documentation information changes but the generated guide is not regenerated, the freshness check fails.

## Assumptions and limitations

- A browser or DOM test harness will be available locally and in GitHub Actions to exercise the existing page. The specific test framework and dependency are implementation decisions.
- Tests cover only the scenarios included in the source block. Changes to behavior outside those scenarios may not be detected.
- When behavior intentionally changes, a person must update the descriptions and expected outcomes in the documentation block and regenerate the guide. A person must also add examples for newly documented cases.
- The tests verify the examples' outcomes; they cannot prove that the prose is complete or that every relevant edge case has an example. Review is still needed for those omissions.
- No application behavior, UI, or unrelated README content is in scope for the documentation-sync work.
