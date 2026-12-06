# Learning Journal

---

## Session 1 — 2026-12-06: Environment Setup, Scientific Corrections & Academy Launch

### Environment & Publication
- Pinned `game-anything@0.1.1` to upstream `HKUDS/Game-Anything` (`5385cdc91bf689bab9e91b7a0bc9b7df40207bcd`) and `katex@0.16.22` in `package.json`.
- Established strict separation between educational starter materials (`academy/`, `games/`, `exercises/` skeletons) and learner-implemented scientific code (`exercises/` solutions and verified `src/md_research/` modules).
- Created `src/md_research/constants.py` with MD internal units ($\text{Å}$, $\text{fs}$, $\text{u}$) and CODATA 2022 / IUPAC atomic masses.
- Built Lesson 01 interactive lab (`games/lesson-01-phase-space`) and independent Python exercise (`exercises/lesson_01/`).

### Scientific Corrections Recorded
1. **COM Drift vs. Flying Ice Cube Artifact**: Clarified that rigid-body center-of-mass drift ($\mathbf{V}_{\text{COM}} \neq \mathbf{0}$) alone is *not* the flying ice cube artifact. The flying ice cube effect (Harvey, Tan, & Cheatham, 1998) specifically occurs when repeated global velocity rescaling drains kinetic energy from high-frequency internal vibrational modes into zero-frequency translational and rotational modes.
2. **Free-Flight Linear Motion vs. COM Motion**: Clarified in `games/lesson-01-phase-space/design/knowledge.json` and Lesson 01 materials that individual particle linear motion $\mathbf{r}_i(t + \Delta t) = \mathbf{r}_i(t) + \mathbf{v}_i \Delta t$ requires **zero net force on each particle** ($\mathbf{F}_i^{\text{net}} = \mathbf{F}_i^{\text{int}} + \mathbf{F}_i^{\text{ext}} = \mathbf{0}$), whereas center-of-mass linear motion $\mathbf{R}_{\text{COM}}(t + \Delta t) = \mathbf{R}_{\text{COM}}(t) + \mathbf{V}_{\text{COM}} \Delta t$ holds whenever the **net external force vanishes** ($\mathbf{F}_{\text{tot}}^{\text{ext}} = \mathbf{0}$) and internal forces satisfy Newton's third law ($\mathbf{F}_{ij} = -\mathbf{F}_{ji}$).

- Built **Molecular Dynamics Academy** (`academy/`), integrating curriculum navigation, local KaTeX math rendering, interactive COM-lever & Lab-vs-COM-frame diagrams, prediction/observation/research notebooks, and the embedded Lesson 01 Game-Anything lab (`games/lesson-01-phase-space`).
- Verified real-browser E2E (`npm run test:academy`: 28 KaTeX equations, interactive diagrams, persistence, Mastery Gate, embedded Game-Anything iframe, 0 console/page errors) and `ga verify` (7/7 suites PASS).

### Active Lesson: Lesson 01 — Atomic Positions, Velocities, and Masses
- **Learner Pre-Simulation Predictions**: *Pending*
- **Interactive Lab Observations**: *Pending*
- **Exercise 01 Code Review (`atomic_state.py`)**: *Pending*
- **Mastery Sign-off**: *Not yet cleared for Lesson 02*
