# Current State

- **Last Updated**: 2026-12-06
- **Active Module**: Module 1 — Molecular Dynamics Fundamentals
- **Active Lesson**: Lesson 01 — Atomic Positions, Velocities, and Masses

## Environment Verification

- **Game-Anything**: `game-anything@0.1.1` pinned to upstream `HKUDS/Game-Anything` commit `5385cdc91bf689bab9e91b7a0bc9b7df40207bcd`.
- **KaTeX**: `katex@0.16.22` installed locally for offline LaTeX rendering in Molecular Dynamics Academy.
- **Node.js**: `v24.21.0` (headless runtime `PASS`).
- **Browser Verification**: System Google Chrome via `GA_CHROMIUM_CHANNEL=chrome`:
  - `ga verify` passed **7/7 suites** (`launch`, `render`, `input`, `determinism`, `restart`, `i18n`, `env`) on `games/lesson-01-phase-space`.
  - `npm run test:academy` passed real-browser E2E (`katex=28`, `com_lever=ok`, `frame_invariance=ok`, `persistence=ok`, `mastery_gate=ok`, `ga_iframe=ok`, `errors=0`).
- **Python**: `3.13.13` with `numpy 2.5.4` (`exercises/lesson_01/test_atomic_state.py` verified as unsolved `NotImplementedError` stubs).

## Completed Artifacts

- Governance & Living Docs: `AGENTS.md`, `README.md`, `LEARNING_PATH.md`, `CURRENT_STATE.md`, `LEARNING_JOURNAL.md`, `THIRD_PARTY_NOTICES.md`, `LICENSE`, `pyproject.toml`, `.gitignore`.
- **Molecular Dynamics Academy**: `academy/` (`server.mjs`, `index.html`, `styles.css`, `app.js`, `diagrams.js`, `curriculum.js`, `test_browser.mjs`), launched via `npm run academy`.
- Scientific Foundation: `src/md_research/__init__.py`, `src/md_research/constants.py` (CODATA 2022 / IUPAC units & masses).
- Lesson 01 Interactive Game: `games/lesson-01-phase-space/` (*Phase-Space Bench*).
- Lesson 01 Independent Exercise: `exercises/lesson_01/README.md`, `exercises/lesson_01/atomic_state.py`, `exercises/lesson_01/test_atomic_state.py`.

## Current Pedagogical Gate

Awaiting learner completion of Lesson 01:
1. Record answers to the **3 Pre-Simulation Prediction Questions** before running the lab.
2. Explore **Molecular Dynamics Academy** (`npm run academy`) and complete `games/lesson-01-phase-space` across Tiers 1–3.
3. Implement `exercises/lesson_01/atomic_state.py` independently and pass all tests in `exercises/lesson_01/test_atomic_state.py`.
4. Submit predictions and code for instructor review before unlocking Lesson 02.
