# Learning Path

Long-term trajectory: **Classical MD Fundamentals → Statistical Mechanics & Ensembles → Structural/Dynamical Analysis → Machine-Learned Interatomic Potentials & AI for Chemistry**.

---

## Module 1: Molecular Dynamics Fundamentals

| Lesson | Topic | Core Concepts & Equations | Interactive Game-Anything Lab | Python Milestone | Status |
| --- | --- | --- | --- | --- | --- |
| **01** | **Atomic Positions, Velocities, and Masses** | Phase-space state $(\mathbf{r}_i, \mathbf{v}_i, m_i)$, internal MD units ($\text{Å}, \text{fs}, \text{u}$), center of mass $\mathbf{R}_{\text{COM}}$, linear momentum $\mathbf{P}_{\text{tot}}$, COM velocity $\mathbf{V}_{\text{COM}}$, Galilean invariance of $\mathbf{v}_i - \mathbf{v}_j$ | `games/lesson-01-phase-space` (*Phase-Space Bench*) | `exercises/lesson_01/atomic_state.py` | **Active** |
| **02** | **Newtonian Mechanics** | $\mathbf{F}_i = m_i \mathbf{a}_i$, momentum conservation in isolated systems, action–reaction pairs $\mathbf{F}_{ij} = -\mathbf{F}_{ji}$ | Planned | Planned | Upcoming |
| **03** | **Interatomic Forces** | Conservative fields $\mathbf{F}_i = -\nabla_{\mathbf{r}_i} U(\mathbf{r}^N)$, pairwise central forces, radial force decomposition | Planned | Planned | Upcoming |
| **04** | **Lennard-Jones Potential** | $U_{\text{LJ}}(r) = 4\varepsilon[(\sigma/r)^{12} - (\sigma/r)^6]$, equilibrium distance $r_{\min} = 2^{1/6}\sigma$, cutoff & shift | Planned | Planned | Upcoming |
| **05** | **Kinetic and Potential Energy** | $K = \frac{1}{2}\sum m_i \|\mathbf{v}_i\|^2$, $U(\mathbf{r}^N)$, total energy $E = K + U$, unit conversion to eV / kJ·mol⁻¹ | Planned | Planned | Upcoming |
| **06** | **Numerical Integration** | Discretizing ODEs, Euler instability vs. symplectic phase-space area preservation | Planned | Planned | Upcoming |
| **07** | **Velocity Verlet Algorithm** | Time-reversible, symplectic 2nd-order integrator: half-kick, drift, force evaluation, half-kick | Planned | Planned | Upcoming |
| **08** | **Energy Conservation and Numerical Stability** | Shadow Hamiltonian, time-step $\Delta t$ selection relative to fastest vibrational mode, energy drift diagnostics | Planned | Planned | Upcoming |
| **09** | **Temperature and Statistical Mechanics** | Equipartition theorem $T = \frac{2K}{N_f k_B}$, Maxwell–Boltzmann velocity initialization, degrees of freedom | Planned | Planned | Upcoming |
| **10** | **Periodic Boundary Conditions** | Minimum image convention, cubic simulation box, wrapping coordinates without breaking dynamics | Planned | Planned | Upcoming |

---

## Future Modules (Roadmap)

- **Module 2: Ensembles & Thermostats** — NVT (Berendsen, Nosé–Hoover, Langevin), NPT barostats, ergodicity.
- **Module 3: Analysis & Structural Observables** — Radial distribution function $g(r)$, mean-squared displacement (MSD), diffusion coefficient $D$, velocity autocorrelation function (VACF).
- **Module 4: AI for Chemistry** — Equivariant/invariant descriptors, Behler–Parrinello & message-passing neural potentials, force matching, active learning, and differentiable MD.
