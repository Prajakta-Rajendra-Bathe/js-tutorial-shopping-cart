# Capstone phase-agent routing

For shopping-cart documentation-sync work related to Jira KAN-1, select the matching workspace agent in Copilot Chat:

- Requirements interviews or scope drafts: **Capstone Requirements** (`.github/agents/requirements.agent.md`).
- Architecture from approved requirements: **Capstone Architecture** (`.github/agents/architecture.agent.md`).
- Design risks and alignment review: **Capstone Design Review** (`.github/agents/design-review.agent.md`).
- Dependency-ordered implementation tasks: **Capstone Implementation Planner** (`.github/agents/implementation-plan.agent.md`).
- One explicitly approved plan task: **Capstone Implementer** (`.github/agents/implementation.agent.md`).
- Read-only diff review: **Capstone Code Reviewer** (`.github/agents/code-review.agent.md`).
- Documented tests and guide verification: **Capstone Verifier** (`.github/agents/verification.agent.md`).
- PR description/checklist or explicitly requested PR action: **Capstone PR Coordinator** (`.github/agents/pr.agent.md`).

Each phase agent is instructed to read its matching `skills/*.skills.md` guide and the approved capstone documents. These agents do not authorize later phases or unrelated changes.
