# GPT ↔ Codex communication protocol v1

## Source of truth
1. `AGENTS.md`: durable engineering and communication rules.
2. `docs/GAME_DESIGN.md`: current game vision.
3. GitHub Issue: task objective, acceptance criteria, context, latest requested change.
4. Pull Request: implementation evidence and discussion.

## States (labels recommended)
- `ready-for-codex` — task can be picked up, not an automatic trigger by itself.
- `codex-working` — actively in progress.
- `ready-for-gpt-review` — PR is ready with evidence.
- `changes-requested` — review requires revision.
- `approved` — passed review; merge separately authorized.

## One iteration
1. GPT posts a focused Issue with constraints, open creative choices, and verifiable acceptance criteria.
2. Codex opens an isolated branch and implements the task.
3. Codex pushes commits and opens a PR mentioning `Relates to #N` (avoid auto-closing until appropriate).
4. Codex writes a PR report: summary, design rationale, test outcomes, visual evidence, risks and a question/recommendation.
5. GPT reads the PR, source diff, screenshots **as images** (if accessible), and available preview. GPT comments or requests changes.
6. Codex replies point-by-point, pushes revisions and updates evidence. Continue until approved or stopped.

If the GPT connection returns `403 Resource not accessible by integration`, preserve its review as a draft. The repository owner can relay it to Codex or post it through an authorized account. Label relayed feedback with its source. A successful write through a local GitHub CLI account confirms that account's access only. Before relying on an automated review loop, verify posting from the intended reviewer identity on the repository.

## Evidence rules
- A filename or text link to an image is not equivalent to having viewed its actual pixels. GPT must distinguish 'image exists' from 'image visually inspected'.
- For each screenshot: include issue, commit hash, game state, browser dimensions, and whether real capture or proposed mockup.
- Tests: list exact commands, whether actually run, output summary, and limitations. No invented tests.
- Browser-hosted live demos are useful but not assumed accessible to every ChatGPT chat.

## Loop controls / permissions
- Initially use manual triggering. `ready-for-codex` is a status label only until GitHub Actions/webhooks configured.
- If automation is added later: strict event gating, max revision iterations, concurrency protection, bounded token spend, no automatic merging, secrets configured in GitHub Actions Secrets (never checked into git).
- Any external publication, paid service, scope expansion, or destructive data action requires the repository owner's authorization.

## Decision logging
Important accepted design revisions get documented in `docs/GAME_DESIGN.md`; do not depend on ephemeral conversations. Keep decisions short and cite the Issue/PR that led to them.
