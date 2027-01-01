# Requirements: Shopping Cart Documentation Sync

**Jira:** [KAN-1](https://prajakta-rajendra-bathe.atlassian.net/browse/KAN-1)

## Goal

Keep a dedicated shopping-cart guide accurate with the behavior implemented by the app. Generate the guide from the application code, provide a repeatable way to regenerate it and check it for drift, and run the check for pull requests.

The guide will live at `docs/cart-guide.md` and be linked from `README.md`. The documentation process must not rewrite unrelated README content. The app's current behavior is the baseline; this work must not add or change cart features.

## Functional requirements

1. Generate `docs/cart-guide.md` from the application code so the app code is the source of truth for described cart behavior.
2. Describe the existing user-facing cart flow, including adding items, changing quantities, removing items, and displaying item and cart totals.
3. Keep observed app limitations distinct from intended behavior in the guide; do not present limitations as desired features.
4. Provide a repeatable command to regenerate the dedicated guide. Regeneration must update only `docs/cart-guide.md`.
5. Provide a check mode that compares the committed guide with the generated guide without changing files. It must pass when the guide is present and current, and fail with a clear indication when the guide is missing or out of date.
6. Link to `docs/cart-guide.md` from `README.md` while preserving all unrelated README content.
7. Test the documentation check, including current, missing, and stale guide cases.
8. Configure GitHub Actions to run the check on pull requests and report failures through the workflow result.

## Non-functional requirements

- **Repeatability:** Generating the guide from unchanged application code must produce the same content.
- **Scope isolation:** Generation and checking must not modify application files or README content outside the guide link.
- **Clear feedback:** Check failures must make it apparent whether the guide is missing or differs from generated output.
- **Behavior preservation:** Documentation tooling and CI must not change the shopping-cart app's runtime behavior.
- **Maintainability:** Keep the guide understandable to project users and make it practical to keep synchronized as application behavior changes.

## Acceptance criteria

- `docs/cart-guide.md` exists and describes the cart behavior implemented by the app.
- The guide identifies observed limitations separately from desired behavior.
- A repeatable command regenerates the guide without overwriting unrelated README content.
- A check succeeds for a current guide and fails for a missing or outdated guide without silently repairing it.
- Tests verify those check outcomes.
- `README.md` links to the guide and retains its other content.
- A GitHub Actions pull-request workflow runs the check and fails when the guide is missing or stale.
- No cart behavior is added or changed as part of this work.

## Assumptions

- The existing vanilla JavaScript app in `index.html` is the behavioral source of truth.
- The guide is a generated documentation artifact at `docs/cart-guide.md`; it is not a generated replacement for `README.md`.
- The guide content is derived from the app code. The exact generation and test implementation is intentionally left open.
- Existing limitations should be documented as observations, not converted into new requirements for cart behavior.

## Existing app limitations to document separately

- Adding an item with an exact name already in the cart increases its quantity and retains the price already stored for that item; the newly submitted price is not applied.
- Item-name matching is exact and case-sensitive.
- Quantity input is parsed as an integer without validation. Zero, negative, or invalid/empty values are not explicitly rejected by the app.
- Item names are interpolated into an `innerHTML` string rather than rendered as escaped text.

These are descriptions of current implementation behavior, not requirements to preserve those limitations indefinitely or to fix them in this documentation task.

## Out of scope

- Adding, changing, or fixing shopping-cart functionality, including input validation, pricing rules, quantity rules, or persistence.
- Refactoring the application or changing its UI.
- Replacing or regenerating the full `README.md`.
- Updating unrelated documentation.
- Prescribing a specific generator, test framework, command name, or GitHub Actions implementation.
