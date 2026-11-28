# TASK 001 — Build our first playable lighthouse prototype

**Proposed Issue title:** `[GPT→Codex] 001 — Lighthouse puzzle vertical slice`

## Intent
Create the first playable browser demo of *灯亮时，路才存在*. This is a true vertical slice, not a static mockup. Prioritize distinctive, polished interaction over quantity of features.

## Requirements
1. Bootstrap a Phaser + TypeScript + Vite project, documenting installation and launch.
2. Build a believable nighttime scene: navy ocean, sculpted tiny islands, fog, warm rotating lighthouse beam. Use code-generated art where appropriate.
3. The beam reveals AND activates walkable bridge/path segments. They are non-walkable outside the illuminated state.
4. Add one tiny traveler that moves meaningfully toward a goal with understandable stop/wait states.
5. Author three short puzzles, each teaching something new about light timing/path sequencing. Include progression, retry, and clear goal feedback.
6. Add basic sound if feasible and only if original or licensed; otherwise no audio is preferable to poor audio.
7. Test gameplay and run the project; show actual screenshots of title, gameplay and victory states.
8. Open a PR, explain why you made your aesthetic and mechanic choices, and include test details and known limitations.

## Questions to answer in PR
- What is the strongest interaction you discovered while implementing?
- What visual improvement has the highest payoff next?
- Which parts are fragile or unverified?
- Should the next task prioritize richer puzzles or better art, and why?

## Acceptance
The game runs in a modern desktop browser from a clean checkout. At least three puzzles can be completed, restarted and progressed. No fabricated screenshot or test evidence. GPT reviews PR before merge.
