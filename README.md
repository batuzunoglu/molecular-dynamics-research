# Molecular Dynamics Research & Learning Environment

A progressive, first-principles Molecular Dynamics (MD) curriculum combining **Molecular Dynamics Academy** (a unified browser-based scientific learning platform), **Game-Anything** interactive simulation labs, and **independent scientific Python exercises**—building from classical phase-space mechanics toward statistical mechanics and AI for Chemistry.

## Repository Architecture & Code Attribution

Educational starter materials are strictly separated from learner-written scientific implementations:

| Directory | Role | Authorship / Status |
| --- | --- | --- |
| `academy/` | **Molecular Dynamics Academy** — unified browser platform (curriculum sidebar, KaTeX equations, interactive diagrams, embedded Game-Anything labs, prediction & research notebooks) | Educational platform starter |
| `games/` | Interactive browser & headless simulation labs built on [Game-Anything](https://github.com/HKUDS/Game-Anything) | Educational simulation starter |
| `exercises/` | Independent Python programming exercises (`NotImplementedError` skeletons + unit tests) | Starter skeletons & tests; **solutions implemented by the learner** |
| `src/md_research/` | Scientific Python package (`md_research`) | Foundational constants + **learner-mastered** verified modules |

## Reproducible Setup on Ubuntu

### Prerequisites
- **Node.js** `>= 20.10` and `npm`
- **Python** `>= 3.11` with `numpy >= 1.26`
- Optional: Google Chrome or Playwright Chromium for automated browser verification

### 1. Install Dependencies
```bash
git clone https://github.com/batuzunoglu/molecular-dynamics-research.git
cd molecular-dynamics-research

# Install pinned Game-Anything (HKUDS/Game-Anything@5385cdc) and KaTeX
npm install --ignore-scripts --no-audit --no-fund --allow-remote=all

# Install Python package in editable mode (or ensure numpy is available)
python3 -m pip install -e .
```

*(Optional, for AI coding-agent skill links: `bash node_modules/game-anything/scripts/install.sh . --codex --gemini`)*

### 2. Launch Molecular Dynamics Academy (Single Command)
```bash
npm run academy
```
Open **`http://127.0.0.1:4173`** in your browser.

### 3. Run Lesson 01 Exercise Tests
```bash
python3 -m unittest -v exercises/lesson_01/test_atomic_state.py
```

### 4. Run Automated Browser Verification
```bash
npm run test:academy
```

## Curriculum Overview

See [LEARNING_PATH.md](LEARNING_PATH.md) for the Module 1 roadmap (Lessons 01–10) and [CURRENT_STATE.md](CURRENT_STATE.md) for active progress.

## Scientific References

- **Frenkel, D., & Smit, B.** (2002). *Understanding Molecular Simulation: From Algorithms to Applications* (2nd ed.). Academic Press.
- **Allen, M. P., & Tildesley, D. J.** (2017). *Computer Simulation of Liquids* (2nd ed.). Oxford University Press.
- **Tuckerman, M. E.** (2010). *Statistical Mechanics: Theory and Molecular Simulation*. Oxford University Press.
- **Goldstein, H., Poole, C., & Safko, J.** (2002). *Classical Mechanics* (3rd ed.). Addison-Wesley.
- **Harvey, S. C., Tan, R. K.-Z., & Cheatham, T. E.** (1998). *The flying ice cube: Velocity rescaling in molecular dynamics leads to violation of energy equipartition*. Journal of Computational Chemistry, 19(7), 726–740.
- **NIST CODATA 2022** Fundamental Physical Constants & **IUPAC/CIAAW** Standard Atomic Weights.

## License & Third-Party Notices

- Project license: [MIT License](LICENSE)
- Third-party dependencies (`game-anything`, `katex`, `numpy`, `playwright`): see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
