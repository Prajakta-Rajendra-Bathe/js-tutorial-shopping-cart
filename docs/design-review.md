# Design Review: Shopping Cart Documentation Sync

## Context

Reviewed `requirements.md`, `architecture.md`, `SECURITY-REVIEW.md`, and Jira story KAN-1. The design must generate `docs/cart-guide.md` from information stored in `index.html`, preserve existing cart behavior, verify that documented behavior matches the app, detect a missing or stale guide, and check the README link.

## Findings in the prior design

1. The documentation block could contain behavior prose and limitations that had no corresponding automated example. The guide could therefore be current relative to that block while being inaccurate relative to the app.
2. Representative tests did not guarantee coverage for every claim or limitation included in the guide.
3. The freshness check did not verify the required README link.
4. Missing, malformed, duplicated, or untestable documentation data did not have explicit failure behavior.
5. The Node and browser-test runtime versions were not pinned or documented.

## Decisions

- Keep the documentation source in a single structured block embedded in `index.html`; do not add a separate behavior-contract file.
- Limit generated cart behavior text to claims derived from structured examples. Every claim and limitation must map to a stable example ID and an automated assertion against the running app. Do not generate unsupported free-form behavior prose.
- Run the examples by loading the repository's actual `index.html` in a browser and exercising its real controls and event handlers. Do not use a duplicate cart model or mock implementation.
- Cover the guide's documented current behavior, including add/update/remove/total behavior and the limitations listed in `requirements.md`: exact-name duplicate handling and retained original price, case-sensitive name matching, zero/negative/empty quantity handling, and item-name HTML interpretation.
- For the HTML-interpretation limitation, use harmless inert markup in the browser test. Do not execute script payloads.
- Make source-block extraction and validation fail clearly for missing or duplicate blocks, malformed data, duplicate example IDs, or claims without executable assertions.
- Make check mode non-mutating. It must distinguish a missing guide, an outdated guide, and a missing README link. Test those outcomes, a passing current guide/link, and that both check and generation preserve unrelated README content. Generation writes only `docs/cart-guide.md`.
- Require one exact supported Node.js LTS patch version recorded in a repository version file and consumed by local instructions and GitHub Actions. Pin the browser-test package in the dependency lockfile and use its matching browser revision. Document the selected exact versions and test command; do not use floating `latest` versions.
- Run app-level example tests and the guide/README check in GitHub Actions for pull requests.

## Remaining limitation

These checks establish agreement for the claims and scenarios included in the structured source block; they do not prove that the guide covers every possible app behavior. Any new behavior claim must come with a corresponding example and assertion. Claims without tests are excluded from the generated guide.

## Deferred security risk

`index.html` interpolates the item name into `innerHTML` without escaping it. Attacker-controlled item names could therefore cause DOM-based script execution if they reach the cart. The current app's in-memory, local-form flow limits the attack path, but the risk should be addressed before accepting untrusted item names. This review documents the risk and recommends rendering names as text; remediation is deferred because this documentation-only task excludes application-code changes.

## Scope confirmation

`requirements.md` remains unchanged. This design review changes no application code and does not implement the generator, tests, CI workflow, or README link.
