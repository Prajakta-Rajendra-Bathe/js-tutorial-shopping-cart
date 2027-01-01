# Requirements phase guide

## Goal and when to use

Use this guide to establish or refine the approved scope for the shopping-cart documentation-sync capstone before proposing architecture or implementation. Jira KAN-1 and the existing approved requirements are the source of truth.

These Markdown guides are manually consulted workflow aids. They are not automatically invoked native Copilot skills. Do not invent a Copilot product feature: KAN-1 is about keeping the shopping-cart documentation synchronized, and the capstone brief does not require a Copilot feature.

## Read first

- `docs/requirements.md`
- Jira story [KAN-1](https://prajakta-rajendra-bathe.atlassian.net/browse/KAN-1), including its acceptance criteria
- `index.html`, `docs/README.md`, and `docs/cart-guide.md` to understand the current app and documentation layout
- `docs/SECURITY-REVIEW.md` for the known, deferred item-name DOM-injection risk

Confirm actual paths before reading or editing. This checkout keeps the capstone documents under `docs/`; do not move them to match an assumption.

## Workflow

1. **Copilot:** Restate KAN-1’s user goal and acceptance criteria without adding requirements.
2. **Copilot:** Compare each criterion with the existing guide workflow and actual app behavior. Separate current facts, gaps, assumptions, and out-of-scope requests.
3. **Copilot:** Identify requirements for accurate guide claims, repeatable generation/checking, useful diagnostics, tests, and PR CI only where supported by KAN-1 and approved documents.
4. **Copilot:** Record that existing cart behavior is the baseline. Preserve the DOM-injection risk as an unresolved limitation; do not describe the app as safe for untrusted item names.
5. **Copilot:** Note ambiguities as questions or explicit assumptions; do not resolve significant behavior choices by guessing.
6. **Human:** Review wording, scope, exclusions, and assumptions; approve the requirements before architecture work begins.

## Expected output

An approved requirements specification in the project’s existing requirements document. It should include the story, acceptance criteria, exclusions, baseline behavior, and relevant security limitation—without unrelated features or inferred Copilot requirements.

## Completion checklist and approval gate

- [ ] KAN-1 is accurately represented.
- [ ] Each requirement is testable and within the approved capstone scope.
- [ ] Existing app behavior is treated as baseline unless explicitly approved otherwise.
- [ ] The item-name DOM-injection risk is not presented as fixed or safe.
- [ ] Assumptions and open questions are visible.
- [ ] The human approves the requirements before architecture work starts.

**Stop here:** Do not draft architecture, a design review, implementation plan, or code during this phase. Do not make unrelated changes.
