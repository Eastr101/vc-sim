# VC Sim — project instructions for Claude Code

## What this is
A turn-based venture capital life simulator, built as a learning tool. The player starts as an
analyst at a seed/Series A fund and plays a ~10-year career (one month per turn), rising to
managing partner. Later tiers add a Tycoon phase (raise and run your own fund) and private equity.
Full design: `docs/design.md`. Read the relevant section before starting a milestone.

## Who I am and how to work with me
- I'm Rory, an MBA student learning VC through this game AND learning to code through building it.
  I'm new to programming tools (terminal, Git, Node), so explain them in plain English.
- Teach as you go, briefly: before each step, one or two sentences on what it does and why.
  After finishing a task, give a short summary: what changed, which files, and one concept worth knowing.
- For finance logic, work test-first: give me a worked example, ask me to predict the answer,
  then write the tests, then the code. The maths must match real-world practice exactly.
- Plan first for anything bigger than a small fix: show a short plan and wait for my go-ahead.
- My usage allowance is limited. Keep explanations tight, avoid re-reading files you don't need,
  and don't over-engineer. Simplest correct version first.
- Commit to Git after every working step with a clear message, and tell me when you have.

## Stack
TypeScript, React, Vite, Vitest, Recharts. Runs entirely in the browser; no server.
Saves to browser storage plus JSON export. Hosted on GitHub Pages via GitHub Actions.
I'm on Windows (PowerShell).

## Architecture rules
1. `src/engine/` is pure TypeScript game logic with NO React or UI imports. `src/ui/` only displays
   state and sends player choices.
2. The whole game is one serialisable `GameState` object. Advance it with a pure function:
   `advanceMonth(state, choices, rng) => newState`.
3. All randomness goes through a seeded RNG passed in, so games are reproducible.
4. Content (sectors, founder traits, events, codex entries) lives in `src/data/` as data, not code.
5. Every finance function in `src/engine/finance/` has Vitest tests, including textbook worked examples.
6. Every number shown to the player should be explainable: finance functions return the inputs and
   steps used, so the UI can show a "show the maths" panel.
7. Money in whole dollars as numbers; shares as integers; percentages as decimals (0.2 = 20%).

## Folder layout
- `src/engine/finance/` cap table, priced rounds, option pool, VC method, waterfall, fund metrics
- `src/engine/sim/` startup generator, monthly simulation, events
- `src/engine/player/` stats, career, energy
- `src/engine/__tests__/` tests
- `src/data/` content data
- `src/ui/` React screens and components
- `docs/design.md` the design doc

## Version 1 milestones (see docs/design.md for "done when" criteria)
1. Setup: Vite + React + TS + Vitest, GitHub repo, GitHub Pages deploy
2. Maths engine with tests (no UI)
3. Startup generator and deal flow screen
4. Diligence, memo and investment committee
5. Term sheet and cap table view
6. Monthly simulation (growth, rounds, exits, failures, follow-ons)
7. Fund dashboard (TVPI, DPI, IRR, J-curve, carry waterfall)
8. Player stats, career and life events
9. Save/load, codex, post-mortems, balancing

## Current status
Milestone: 4 part 1 done. 10 time blocks a month (TIME_BLOCKS_PER_MONTH); 5 diligence actions as data in src/data/diligence.ts; doDiligence blends a new reading into each Metric by inverse-variance weighting (src/engine/sim/diligence.ts) and the UI shows estimate ± 2σ ranges; advanceMonth refills blocks, keeps 'meeting' deals, drops the rest and brings new pitches. Next: milestone 4 part 2 (memo and IC). Milestone 3 done. Seeded RNG in src/engine/rng.ts; startup generator in src/engine/sim (hidden trueQuality, Metric {trueValue, observed, sigma, kind}); GameState, newGame, decideOnDeal and generateDealFlow (3 channels, ids "m{month}-{n}") in src/engine/game.ts; deal flow inbox and pitch detail in src/ui. Network is fixed at 0.5 until milestone 8. No "next month" yet. Next: milestone 4 (time blocks, diligence, memo, IC). Milestone 2 done: cap table, priced round, option pool shuffle, VC method, 1x non-participating waterfall (pari passu), TVPI/DPI/RVPI and monthly IRR, all tested. Milestone 1 done: live at https://eastr101.github.io/vc-sim/ Update this line at the end of each session.
