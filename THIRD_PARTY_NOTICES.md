# Third-Party Notices

This repository uses the following third-party frameworks and libraries. All educational game packages (`games/`), academy UI (`academy/`), learner exercises (`exercises/`), and scientific Python modules (`src/md_research/`) are kept cleanly separated from upstream vendor code.

## Runtime & Framework Dependencies

| Dependency | Version / Pin | License | Upstream | Purpose |
| --- | --- | --- | --- | --- |
| **Game-Anything (`game-anything`)** | `0.1.1` (pinned commit `5385cdc91bf689bab9e91b7a0bc9b7df40207bcd`) | MIT | https://github.com/HKUDS/Game-Anything | Interactive simulation/game harness, CLI (`ga`), deterministic kernel (`ga-kernel.js`), and `ga-start` workflow |
| **KaTeX (`katex`)** | `0.16.22` | MIT | https://katex.org/ | Local, offline-capable LaTeX mathematical typesetting in Molecular Dynamics Academy |
| **NumPy** | `>= 1.26` | BSD-3-Clause | https://numpy.org/ | N-dimensional numerical arrays for atomic coordinates, velocities, and forces |
| **Node.js** | `>= 20.10` | MIT | https://nodejs.org/ | JavaScript runtime for the Academy server, Game-Anything CLI, and headless environment |
| **Playwright** | `1.65.1` (transitive via `game-anything`) | Apache-2.0 | https://playwright.dev/ | Automated real-browser verification harness |

## Optional / Development Dependencies

| Dependency | Version | License | Upstream | Purpose |
| --- | --- | --- | --- | --- |
| **SciPy** | `>= 1.12` | BSD-3-Clause | https://scipy.org/ | Scientific computing utilities for future analysis modules |
| **pytest** | `>= 8.0` | MIT | https://pytest.org/ | Optional Python test runner (standard-library `unittest` also supported) |
| **Matplotlib** | `>= 3.8` | PSF-based (Matplotlib License) | https://matplotlib.org/ | Optional offline scientific plotting |

## Scientific Data Sources & Literature

- **CODATA 2022** (NIST): Fundamental physical constants (unified atomic mass unit $m_u$).
- **IUPAC / CIAAW**: Standard atomic weights for chemical elements.
- **Harvey, S. C., Tan, R. K.-Z., & Cheatham, T. E. (1998)**: *The flying ice cube: Velocity rescaling in molecular dynamics leads to violation of energy equipartition*. J. Comput. Chem. 19(7), 726–740.
