# Pull-request phase guide

## Goal and when to use

Use this guide only after the human approves the implementation, code review, and verification results and explicitly requests PR work. It helps prepare an accurate review package for Jira KAN-1.

These Markdown guides are manually consulted workflow aids. They do not create a required Copilot feature and are not automatically invoked native Copilot skills.

## Read first

- Jira story [KAN-1](https://prajakta-rajendra-bathe.atlassian.net/browse/KAN-1)
- Approved docs under `docs/`: requirements, architecture, design review, implementation plan, and security review
- `docs/README.md` (verify the actual current README path), generated guide, changelog, and implementation diff
- Code-review findings, test evidence, `.github/workflows/tests.yml`, branch, remote, and worktree status

## Workflow

1. **Human:** Explicitly authorize commit/push/PR actions, provide or approve the base branch, and resolve outstanding blockers.
2. **Copilot:** Confirm repository identity, branch, complete diff, and clean/staged file scope. Preserve all unrelated changes.
3. **Copilot:** Run or confirm approved verification and report exactly what ran. Do not claim hosted CI passed until its run completes successfully.
4. **Copilot:** Draft a PR body with **Summary**, **Changes Made**, **Test Evidence**, **Known Limitations**, and **Reviewer Checklist** sections.
5. **Copilot:** Describe the deferred DOM-injection risk accurately. Do not claim it is fixed or that untrusted input is safe. Do not state that KAN-1 requires a Copilot product feature.
6. **Copilot:** Show the final title/body and file scope to the human unless the user has explicitly authorized direct creation.
7. **Copilot:** After explicit approval, create/push only the authorized changes. Once open, inspect the PR and Actions run; report pending or failed jobs plainly and fix failures only within approved scope.
8. **Human:** Review the PR content, diff, checks, and known limitations; the human decides whether to approve or merge.

## Expected output

An approved PR title/body and, only when authorized, an open PR with the exact implementation scope, test evidence, reviewer checklist, and known limitations. No merge is implied.

## Completion checklist and approval gate

- [ ] Review and verification are approved; no unresolved blocker is hidden.
- [ ] PR scope contains only approved files.
- [ ] All five required PR sections are present.
- [ ] Test/CI statements are accurate and current.
- [ ] Deferred security risk is disclosed; no false safety claim.
- [ ] The human explicitly authorizes PR creation and separately controls merge.

**Stop here:** Do not commit, push, create, update, or merge a PR without explicit authorization. Do not start later or unrelated work.
