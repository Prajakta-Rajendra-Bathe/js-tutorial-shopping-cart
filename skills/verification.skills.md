# Verification phase guide

## Goal and when to use

Use this guide after implementation and review decisions are settled. Verify the approved capstone deliverables locally and, when authorized, on the pull-request workflow. Verification does not itself authorize code changes or a PR.

These Markdown guides are manually consulted; they are not automatically invoked native Copilot skills.

## Read first

- Jira [KAN-1](https://prajakta-rajendra-bathe.atlassian.net/browse/KAN-1)
- Approved docs under `docs/`: requirements, architecture, design review, implementation plan, and security review
- `TESTING.md` (currently `docs/TESTING.md` in this checkout), `.nvmrc`, `package.json`, and lockfile
- `index.html`, guide, generator, tests, README, and `.github/workflows/tests.yml`
- Current branch and worktree status

Do not change the root `.nvmrc` without authorization; it may contain a user modification.

## Workflow

1. **Copilot:** Confirm the requested verification scope and exact runtime from the repository pin and instructions. Do not assume the current local runtime matches.
2. **Copilot:** Run the documented clean install and pinned browser installation only when dependencies need setup; do not make unrelated dependency changes.
3. **Copilot:** Run `npm test` and `node scripts/cart-guide.js check`; capture the real outputs and return codes.
4. **Copilot:** Verify generation is deterministic by generating twice and comparing guide outputs when that is in scope. Confirm only the guide changes.
5. **Copilot:** Verify check mode is non-mutating, including README and application source, using tests or before/after hashes.
6. **Copilot:** Inspect the workflow to ensure pull requests install locked dependencies/browser and run both required commands. Check the actual hosted run only if a PR exists and access is available.
7. **Copilot:** If a check fails, stop and report the failure. Fix only with explicit authorization for the relevant implementation task.
8. **Human:** Review evidence, remaining limitations, and any CI status before approving the phase.

## Expected output

A verification report listing exact commands, pass/fail results, runtime, changed files, deterministic/non-mutating evidence, and hosted CI status when available.

## Completion checklist and approval gate

- [ ] Real-app examples and guide/check fixture tests pass.
- [ ] The guide check passes against the current README and guide.
- [ ] Generation determinism and check non-mutation are verified when required.
- [ ] Workflow commands and hosted result are accurately reported; pending CI is labeled pending.
- [ ] Security limitations remain explicit; no claim that DOM injection is fixed or safe.
- [ ] The human approves verification before PR preparation.

**Stop here:** Do not change code, create a commit, push, open a PR, or merge unless separately authorized.
