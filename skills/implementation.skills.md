# Implementation phase guide

## Goal and when to use

Use this guide only after the human approves a specific implementation-plan task. Deliver that task narrowly while preserving the existing shopping-cart behavior.

These Markdown guides are manually consulted, not automatically invoked native Copilot skills.

## Read first

- Jira [KAN-1](https://prajakta-rajendra-bathe.atlassian.net/browse/KAN-1)
- `docs/requirements.md`, `docs/architecture.md`, `docs/design-review.md`, and the approved `docs/impl-plan.md`
- `docs/SECURITY-REVIEW.md`
- The exact target files, their callers/tests, and `git status`
- `index.html`, `scripts/cart-guide.js`, `tests/cart-examples.spec.js`, `tests/cart-guide.spec.js`, `package.json`, and `.github/workflows/tests.yml` as relevant

## Workflow

1. **Human:** Name the one approved task and its acceptance criteria. Confirm branch/worktree scope; protect all existing user changes.
2. **Copilot:** Inspect the real code and existing patterns. Report blockers or scope conflicts before editing.
3. **Copilot:** Implement only that task. Do not start a later plan task, bundle unrelated cleanup, or change cart UI/logic.
4. **Copilot:** For documentation examples, use the approved harmless `<em>` case only; never execute script payloads. For empty quantity, use real typing, erasing, and blur—not a synthetic `change` event.
5. **Copilot:** Keep generated claims fixed and evidence-validated; run examples against actual `index.html`, not a copied cart model.
6. **Copilot:** Surface invalid data, missing files, and test failures clearly; do not silently fall back.
7. **Copilot:** Run the smallest relevant verification; report exact files changed and results.
8. **Human:** Review the diff and approve completion before the next task or phase.

## Expected output

The implementation for the authorized task, focused tests where behavior is introduced/fixed, and a concise report of scope, changed files, and actual verification.

## Completion checklist and approval gate

- [ ] Only approved task files/scope changed.
- [ ] Cart runtime behavior remains unchanged unless explicitly approved.
- [ ] DOM-injection risk remains accurately disclosed and is not described as safe.
- [ ] Tests exercise the real app and support every generated guide claim.
- [ ] Required checks pass, or failures/blockers are reported.
- [ ] Human reviews and approves before the next task.

**Stop here:** Do not begin later phases, commit, push, create a PR, or make unrelated changes unless separately authorized.
