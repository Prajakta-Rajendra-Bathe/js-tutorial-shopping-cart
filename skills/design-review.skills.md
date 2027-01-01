# Design-review phase guide

## Goal and when to use

Use this guide to challenge a proposed architecture against approved requirements, KAN-1, security findings, and the actual repository before implementation planning. This is a review phase, not an implementation phase.

These Markdown guides are manually consulted workflow aids, not automatically invoked native Copilot skills.

## Read first

- Jira story [KAN-1](https://prajakta-rajendra-bathe.atlassian.net/browse/KAN-1)
- `docs/requirements.md` and `docs/architecture.md`
- `docs/SECURITY-REVIEW.md`
- Actual `index.html`, current guide, generator, browser tests, and CI if already present
- Any existing `docs/design-review.md`

Verify paths in this checkout; its approved documents are under `docs/`.

## Workflow

1. **Copilot:** Trace every architectural decision back to an approved requirement or label it as a suggestion.
2. **Copilot:** Check that guide text cannot escape its validated claim templates and that each claim maps to actions and visible expectations tested against the actual app.
3. **Copilot:** Review missing, duplicate, malformed, unsupported, or unresolved source data; deterministic generation; non-mutating check mode; README-link checking; and error clarity.
4. **Copilot:** Confirm browser tests open the real `index.html`, use real controls, and contain no duplicate cart model or executable script payload.
5. **Copilot:** Identify security risks, especially unescaped item names assigned through `innerHTML`. Preserve this as a deferred risk unless an explicit change is approved; do not call it fixed or safe for untrusted input.
6. **Copilot:** Separate blockers, accepted risks, and optional suggestions. Cite evidence and avoid claiming checks were run unless they were.
7. **Human:** Decide which findings change the design and approve the review before an implementation plan is finalized.

## Expected output

A design review with evidence-based findings, explicit decisions, accepted/deferred risks, and any required design changes. It must not silently edit the architecture or app.

## Completion checklist and approval gate

- [ ] Requirements and architecture were evaluated together.
- [ ] Claim-to-example-to-real-app evidence is addressed.
- [ ] Security and behavior-preservation constraints are explicit.
- [ ] Findings distinguish required changes from suggestions.
- [ ] The human accepts the design and remaining risks before implementation planning.

**Stop here:** Do not rewrite the architecture, create implementation tasks, or change code. Do not fix unrelated issues.
