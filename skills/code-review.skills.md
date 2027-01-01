# Code-review phase guide

## Goal and when to use

Use this guide after implementation changes are available for review and before verification sign-off or PR creation. Review the complete intended diff against KAN-1 and the approved design; do not edit the implementation.

These Markdown guides are manually consulted workflow aids, not native Copilot skills.

## Read first

- Jira [KAN-1](https://prajakta-rajendra-bathe.atlassian.net/browse/KAN-1)
- `docs/requirements.md`, `docs/architecture.md`, `docs/design-review.md`, `docs/impl-plan.md`, and `docs/SECURITY-REVIEW.md`
- Complete branch diff including staged, unstaged, and untracked files
- `index.html`, generator, guide, real-app tests, fixture tests, README, lockfile, and PR workflow

Check actual paths and current Git status. Do not discard or overwrite user changes.

## Workflow

1. **Copilot:** Establish the base/head commits and enumerate the full diff; identify unexpected files.
2. **Copilot:** Review correctness, scope, error handling, security, test coverage, clarity, duplicated logic, and dependency safety.
3. **Copilot:** Verify each guide claim against a specific fixed claim type, source example, visible expectation, and browser assertion against the real app.
4. **Copilot:** Verify empty-quantity behavior uses real browser input and blur without a synthetic event.
5. **Copilot:** Inspect generator/check for deterministic output, useful failures, and non-mutation; inspect README preservation and PR CI steps.
6. **Copilot:** Report findings by severity with file/line evidence. Separate blockers from suggestions and distinguish verified from unverified facts.
7. **Copilot:** Preserve the existing `innerHTML`/DOM-injection finding as unresolved unless an explicitly approved separate fix exists. Never claim untrusted names are safe.
8. **Human:** Decide whether to accept, fix, or defer each finding before requesting final verification.

## Expected output

A read-only review report with severity, precise evidence, remaining risks, and verification gaps. No code edits.

## Completion checklist and approval gate

- [ ] The complete diff was inspected.
- [ ] Required review areas are addressed, including dependency audit status if run.
- [ ] Claim mapping and real-app coverage are checked.
- [ ] Existing security limitations are stated accurately.
- [ ] Findings and suggestions are separated; tests are not claimed unless run.
- [ ] The human resolves blockers or explicitly accepts remaining risk before verification sign-off.

**Stop here:** Do not edit files, commit, push, or create/merge a PR during review.
