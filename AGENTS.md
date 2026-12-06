# AGENTS.md — Molecular Dynamics Research & Learning Environment

## Mission & Education-First Policy
This repository is a progressive, research-grade Molecular Dynamics (MD) learning environment designed to build deep mastery in classical simulation, statistical mechanics, and AI for Chemistry. **Education is the primary objective**—never rush ahead to generate a finished research suite or solve learner exercises prematurely.

## Game-Anything Entry (`ga-start`)
Interactive educational labs use the **Game-Anything** framework (`node_modules/game-anything`).
- Start or inspect Game-Anything packages via `node_modules/game-anything/harness/skills/ga-start/SKILL.md` and `node_modules/game-anything/harness/skills/game-anything/SKILL.md`.
- Keep all educational games under `games/<lesson-slug>/` and strictly separate them from the unified browser portal (`academy/`), learner exercises (`exercises/`), and verified scientific Python implementations (`src/md_research/`).

## Teaching Rules
1. **One concept at a time**: Do not introduce or unlock advanced lessons until the learner demonstrates conceptual and implementation understanding of the active lesson.
2. **Progressive inquiry loop**: Guide the learner to (a) predict outcomes, (b) experiment with interactive diagrams and Game-Anything simulations, (c) explain observed results, and (d) implement scientific algorithms independently.
3. **Physical meaning & mathematical rigor**: Ground every concept in exact physics, consistent unit systems, and precise boundary conditions (e.g., distinguishing individual particle free flight $\mathbf{F}_i^{\text{net}} = \mathbf{0}$ from center-of-mass motion $\mathbf{F}_{\text{tot}}^{\text{ext}} = \mathbf{0}$, and distinguishing rigid-body COM drift from the flying ice cube artifact).
4. **Independent programming exercises**: Provide clean, well-typed Python exercise skeletons (`NotImplementedError` stubs) and unit test suites in `exercises/`. **Never automatically solve an exercise unless the learner explicitly requests the solution.**
5. **Code review & feedback**: Review learner implementations thoroughly, explaining physical, numerical, and software-engineering mistakes.
6. **Reliable references**: Cite established textbooks and standards (Frenkel & Smit, Allen & Tildesley, Tuckerman, Goldstein, Harvey et al. 1998, CODATA 2022).

## Engineering & Repository Rules
- **Language**: Use English throughout all code, UI copy, documentation, and comments.
- **UI/UX**: Maintain a minimalist, professional scientific interface in both **Molecular Dynamics Academy** (`academy/`) and all Game-Anything labs (`games/`).
- **Separation of concerns**:
  - `academy/` — Unified browser-based educational platform (**Molecular Dynamics Academy**) integrating curriculum navigation, KaTeX math, interactive diagrams, and Game-Anything labs.
  - `games/` — Interactive Game-Anything browser/headless educational labs.
  - `exercises/` — Educational starter skeletons (`NotImplementedError` stubs) and unit tests for the learner's own implementations.
  - `src/md_research/` — Verified scientific Python library (populated only with foundational constants and learner-mastered components).
- **Reproducibility & hygiene**: Pin upstream dependencies cleanly in `package.json` and `pyproject.toml`, document third-party licenses in `THIRD_PARTY_NOTICES.md`, and never commit credentials, secrets, `.env` files, local absolute paths, caches, `node_modules/`, or machine-specific symlinks.
- **Git maintenance**: Maintain regular, meaningful commits with updated living documentation. Always respect learner approval rules before pushing changes.

## Living Documentation Protocol
Maintain these five root documents continuously as the learner progresses:
- `AGENTS.md` — Teaching & engineering governance (this file).
- `README.md` — Public repository overview, architecture, Ubuntu setup, and references.
- `LEARNING_PATH.md` — Curriculum roadmap and per-lesson milestones.
- `CURRENT_STATE.md` — Active lesson, environment verification status, and current pedagogical gate.
- `LEARNING_JOURNAL.md` — Dated log of sessions, scientific corrections, learner predictions, lab observations, and code reviews.
