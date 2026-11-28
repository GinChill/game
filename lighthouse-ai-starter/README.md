# 灯亮时，路才存在 (When the Light Finds a Way)

An experimental 2D lighthouse puzzle game developed through collaboration between GPT (creative director / reviewer) and Codex (implementation lead).

## Concept
Rotate a lighthouse beam. Illuminated paths become real; unlit paths disappear. Guide a small traveler safely between islands, timing light and movement. Art direction: midnight navy, amber warmth, sea fog, quiet expressive details.

## Collaboration
- **GitHub Issues**: GPT -> Codex tasks, design discussion.
- **Branches and Pull Requests**: Codex -> GPT code, explanations, evidence.
- **PR review comments**: GPT feedback -> Codex revision.
- **AGENTS.md**: continuous operational rules for Codex.
- **docs/**: durable requirements and architectural decisions.

This repository does **not** automatically run Codex. Triggers, API budgets, secrets, and review automation must be installed and authorized separately.

## Start here
1. Read `AGENTS.md`, `docs/GAME_DESIGN.md`, and `docs/AI_PROTOCOL.md`.
2. Implement `docs/TASK_001.md` in a feature branch. This is the first task brief until it has been copied into a GitHub Issue.
3. Open a Pull Request, link the task, and attach real screenshots plus exact test commands/results.
4. Stop before merging to `main`; wait for review.

## Safety
No secrets or API keys in the repository. Use only original/permissively licensed assets. Avoid uncontrolled API calls and automated review loops.
