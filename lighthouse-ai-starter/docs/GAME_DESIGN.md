# Game design v0.1 — 灯亮时，路才存在

**Genre:** contemplative light-and-path puzzle, short narrative atmosphere.

## Promise
A lighthouse beam does not merely reveal a bridge; it allows the bridge to exist. The player rotates the beam to let a tiny traveler reach a safe, warmly illuminated home across foggy islands.

## Player experience
- Understand the rule in seconds: the path is solid only where light reaches it.
- Discover sequences instead of reflex challenges.
- Feel that small interventions have human consequences: distant windows brighten when a traveler reaches home.
- Enjoy a quiet sense of wonder without excessive tutorial text, confetti, or noisy UI.

## Initial vertical slice
- Start/title screen, readable instructions, pause and restart.
- One lighthouse with responsive controllable beam.
- At least three islands and branching or sequential paths.
- One traveler with clear state/intent, automatic walking where safe.
- Three authored puzzle scenarios introducing light, timing and sequencing.
- Clear success/failure/retry feedback; the game must not soft-lock.
- Original or clearly licensed audio/assets; project should run without paid APIs.

## Mechanics and edge cases
- Define 'path exists' precisely: by level-defined illuminated segments or collision-enabled walkway tiles; maintain consistent logic and visuals.
- Avoid travelers falling because a light moves one pixel if that feels unfair; use grace periods/hold states where needed.
- Beam rotation should have readable speed and inertia; no strobing.
- Avoid ambiguous goals or long waiting periods.

## Art direction
Palette: midnight `#122339`; amber `#E8B96B`; sea haze `#80AAA8`; warm paper `#EBE5D6`.
- Small islands seen as crafted dioramas against a large dark sea.
- Subtle ocean reflections, gentle fog, layered beam edge falloff.
- UI is minimal, high contrast; keep playable silhouettes readable.
- At victory: a single distant window lights up instead of a giant banner.

## Acceptance
- A fresh player can start and understand controls within 30 seconds.
- Three puzzles are completable, retryable, and free of blocking bugs.
- A screenshot shows a recognizable aesthetic, with consistent lighting and legible path states.
- Run instructions work from a clean checkout.

## Creative flexibility
GPT and Codex may debate design decisions in Issues and PRs. Record resolved decisions in this document rather than silently changing them. The initial title and exact genre are provisional; keep the core light/path mechanic unless GPT explicitly chooses to pivot.

## PR #1 review revision

- The first three nights remain the introduction. Only the first numbers its bridges. Later nights ask the player to read the shorelines the paths join.
- The fourth night, 回潮, adds a fork with reversible bridges and a visible wind gate. The traveler lights the beacon by reaching its island. Lighting an empty bridge from afar cannot unlock the gate. A traveler who's just crossed a reversible bridge waits for the lamp to leave it and return before turning back.
- Bridge planks appear from the illuminated marker toward the shores as the bridge charges. The traveler can cross once both landings form. Losing the beam preserves the 1.16-second recovery window.

[PR #1](https://github.com/GinChill/game/pull/1)
