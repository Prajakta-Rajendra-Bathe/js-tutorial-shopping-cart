# Implementation-plan phase guide

## Goal and when to use

Use this guide after requirements, architecture, and design review are approved. Turn the approved design into small, verifiable tasks with real dependencies and human approval gates.

These Markdown guides are manually consulted; they do not activate Copilot features automatically.

## Read first

- Jira story [KAN-1](https://prajakta-rajendra-bathe.atlassian.net/browse/KAN-1)
- `docs/requirements.md`, `docs/architecture.md`, `docs/design-review.md`, and `docs/SECURITY-REVIEW.md`
- Existing `docs/impl-plan.md`, `index.html`, and available generator/tests/workflow
- Repository status, branch, and actual file layout

The approved docs are under `docs/` in this checkout. Preserve any pre-existing modifications, including the modified root `.nvmrc`.

## Workflow

1. **Copilot:** Convert only approved requirements and design decisions into ordered work items.
2. **Copilot:** For each task, name the exact scope, prerequisite(s), expected files/output, verification, and approval needed.
3. **Copilot:** Keep source examples, generator, browser tests, check mode, README link, and PR CI as separate work when their dependencies require it.
4. **Copilot:** Include failure tests for invalid/missing source, claims, guide, and link; include real-app tests for each documented behavior.
5. **Copilot:** Add explicit stop points before behavior changes, security-risk remediation, dependency changes, commits, pushes, or PR creation unless already authorized.
6. **Copilot:** Do not make every later phase a prerequisite by inference; record only actual dependencies.
7. **Human:** Review task order, scope boundaries, risk handling, and verification; approve the plan before implementation begins.

## Expected output

An implementation plan with bounded tasks, dependency rationale, validation commands, and explicit gates. Update the existing plan only with human approval; do not replace or relocate it without approval.

## Completion checklist and approval gate

- [ ] Every task traces to approved requirements/design.
- [ ] Dependencies are real and stated.
- [ ] Each task has measurable verification and bounded scope.
- [ ] No task silently changes cart behavior or claims to fix the DOM-injection risk.
- [ ] The human approves the plan and the specific task to execute.

**Stop here:** Do not begin any implementation task or alter project files outside an explicitly approved planning edit.
