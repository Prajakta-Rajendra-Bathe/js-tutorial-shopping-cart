 Implementation Plan: Shopping Cart Documentation Sync

This plan follows `architecture.md`. Priorities are   P0   (required for the approved design). Dependencies are listed only where a task genuinely needs another task's output.

 Ordered tasks

T1 — Resolve pre-link validation order

-   Priority:   P0
-   Status:   Ready; no dependencies.
-   What:   Confirm that “checks pass before the README link is added” means the real-app example tests and generated-guide validation pass first. The combined `check` command also requires the README link, so it cannot pass against the actual README until that link is added. Test the missing-link failure using a fixture; run the full check on the working tree after T9.
-   Verify:   The agreed sequence is recorded: generate and validate the guide, add the README link, then require the full `check` to pass.

       T2 — Pin the test runtime

-   Priority:   P0
-   Status:   Ready; no dependencies.
-   What:   Select one exact, supported Node.js LTS patch and an exact browser-test package version with its matching browser revision. Record the versions in the repository's version file and dependency lockfile, and document the test command and versions. Do not rely on floating `latest` versions.
-   Verify:   Local setup instructions and the planned CI setup resolve to the same pinned Node and browser-test runtime versions.

       T3 — Define the source examples and coverage

-   Priority:   P0
-   Status:   Ready; no dependencies.
-   What:   Define stable example IDs, actions, expected visible results, and the guide facts generated from them. Cover adding items, duplicate exact names retaining the original price, case-sensitive names, direct quantity updates including zero/negative/empty values, decrementing/removing items, totals, and item-name HTML interpretation using harmless inert markup. Do not include an untested behavior claim.
-   Verify:   Every planned guide claim and limitation maps to at least one example ID and observable assertion against the current app behavior.

       T4 — Bootstrap the pinned test tooling

-   Priority:   P0
-   Status:   Blocked by T2. T2 must finish selecting the exact runtime versions first.
-   What:   Establish the project scripts, dependency lock, local browser-test setup, and runtime-version file using the versions selected in T2.
-   Verify:   A clean environment can install the locked dependencies and run the test command with the documented runtime.

       T5 — Add the structured documentation block

-   Priority:   P0
-   Status:   Blocked by T3. T3 must finish the source schema, example IDs, actions, and expected results first.
-   What:   Add the single, uniquely marked, machine-readable documentation block to `index.html`. Keep it inert so it does not change the app's runtime behavior.
-   Verify:   The block contains the agreed records and IDs; opening and using the app behaves as before.

       T6 — Implement source parsing and guide generation

-   Priority:   P0
-   Status:   Blocked by T4 and T5. The tooling and source block must both exist.
-   What:   Implement the parser and deterministic generator. Render behavior statements only from structured, test-linked records, and write only `docs/cart-guide.md`.
-   Verify:   Repeated generation from unchanged source produces identical guide content and leaves `index.html` and `README.md` unchanged.

       T7 — Implement real-app behavior tests

-   Priority:   P0
-   Status:   Blocked by T4 and T5. The browser test runtime and executable example records must be ready.
-   What:   Load the repository's actual `index.html` in a browser, start a fresh page per scenario, and exercise the real form, buttons, inputs, event handlers, and DOM. Use expected results from the source block; do not use a duplicate cart model. For the HTML-interpretation case, verify only harmless inert markup and do not execute a script payload.
-   Verify:   Every source example runs against the actual page; a changed expected result or behavior that disagrees with the source example fails the test.

       T8 — Implement freshness check and its failure tests

-   Priority:   P0
-   Status:   Blocked by T6. The parser and generator must exist before check mode can compare generated output.
-   What:   Implement check mode to compare generated output with `docs/cart-guide.md`, verify the README link, and make no changes. Fail clearly for a missing, duplicated, or malformed source block; duplicate example IDs; claims without test examples; a missing or stale guide; or a missing README link. Add tests for passing and failing cases, using fixtures for missing-guide and missing-link cases.
-   Verify:   Current guide/link passes; each specified invalid case fails with an actionable diagnostic; check mode leaves both the guide and README unchanged.

       T9 — Generate and validate the guide before linking it

-   Priority:   P0
-   Status:   Blocked by T6, T7, and T8. Generation, app-level tests, and check-mode tests must be available.
-   What:   Generate `docs/cart-guide.md`; run all real-app examples and check-mode tests; inspect that every generated behavior statement is covered. Do not treat the combined working-tree check as passing yet if the actual README link is still absent.
-   Verify:   The browser tests pass, generated content is deterministic and limited to tested claims, and check-mode failure cases pass in fixtures.

       T10 — Add the README link

- Priority: P0
- Status: Blocked by T1 and T9. The pre-link validation sequence must be agreed and the guide and app examples must pass before this task starts.
- What: Add only the link to `docs/cart-guide.md` in `README.md`; preserve all existing unrelated README content.
-Verify: The expected link resolves to the generated guide, the README diff contains no unrelated changes, and the full working-tree check now passes.

T11 — Add pull-request CI and run final verification

- Priority: P0
- Status: Blocked by T2, T7, T8, and T10. Pinned tooling, passing tests/checks, and the README link must be in place.
- What: Configure GitHub Actions to use the pinned Node version and locked browser-test package/browser, then run the real-app behavior tests and guide/README check for pull requests.
- Verify: A pull-request workflow runs both checks and fails on an app-example mismatch, malformed source data, missing/stale guide, or missing README link.

Dependency summary

- T1, T2, and T3 have no prerequisites.
- T4 depends on T2; T5 depends on T3.
- T6 and T7 each depend on T4 and T5.
- T8 depends on T6.
- T9 depends on T6, T7, and T8.
- T10 depends on T1 and T9.
- T11 depends on T2, T7, T8, and T10.

Explicitly out of this plan

The DOM-injection risk documented in `SECURITY-REVIEW.md` remains deferred by the approved architecture. This plan does not include application-code remediation or any other cart behavior change.
