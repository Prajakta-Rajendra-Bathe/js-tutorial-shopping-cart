# Architecture phase guide

## Goal and when to use

Use this guide after requirements are approved to define how the capstone keeps `docs/cart-guide.md` synchronized with the real shopping-cart app. The architecture must preserve runtime behavior and constrain guide statements to tested outcomes.

These Markdown guides are manually consulted; they are not automatically invoked native Copilot skills. Do not add a Copilot product feature unless an approved requirement explicitly calls for one.

## Read first

- `docs/requirements.md` and Jira story [KAN-1](https://prajakta-rajendra-bathe.atlassian.net/browse/KAN-1)
- `index.html` and the current `docs/cart-guide.md`
- `docs/README.md` and the actual repository layout
- `docs/SECURITY-REVIEW.md`
- Any existing `docs/architecture.md` and `docs/design-review.md`
- Existing `scripts/cart-guide.js`, `tests/`, `package.json`, and `.github/workflows/tests.yml` when present

Do not assume the capstone documents or README are at repository root; inspect actual paths and record layout differences for human review.

## Workflow

1. **Copilot:** Map each approved requirement to an architectural component and observable outcome.
2. **Copilot:** Define the marked, inert example-data source in `index.html`, generator responsibilities, generated guide, real-app browser tests, check mode, and PR workflow.
3. **Copilot:** Require fixed/validated guide claim forms whose supporting example IDs have executable expected-result assertions; do not treat free-form prose or a fresh generated file as evidence of correctness.
4. **Copilot:** Describe generation as writing only the guide and check mode as read-only, with separate missing/stale guide and README-link diagnostics.
5. **Copilot:** Specify pinned Node/browser tooling only as approved by the requirements and document compatible local/CI setup.
6. **Copilot:** State the boundaries: no app logic changes, no test-only cart model, no script payload in the harmless HTML case, and no claim that the DOM-injection risk is fixed.
7. **Human:** Review component boundaries, data flow, validation, scope, and unresolved decisions; approve architecture before design review or implementation planning.

## Expected output

An approved architecture document describing data source, fixed claim rendering, generator/check responsibilities, real-page test strategy, CI, constraints, and known limitations.

## Completion checklist and approval gate

- [ ] Every KAN-1 requirement maps to a component or check.
- [ ] The actual `index.html` remains the runtime source of truth.
- [ ] Every guide behavior claim will map to a tested example.
- [ ] Generation and check write only the permitted file(s); check is non-mutating.
- [ ] Security limitations and behavior-preservation boundaries are explicit.
- [ ] The human approves architecture before design review and implementation planning.

**Stop here:** Do not produce design-review findings, task breakdowns, or code. Do not expand scope or alter cart behavior.
