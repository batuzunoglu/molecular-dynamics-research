# Exercise 01 — Atomic Positions, Velocities, and Masses

## Objective

Implement the fundamental phase-space representation and center-of-mass (COM) transformations for an isolated $N$-atom classical system in NumPy.

## Internal MD Unit System

- **Length**: Ångström ($\text{Å} = 10^{-10}\text{ m}$)
- **Time**: femtosecond ($\text{fs} = 10^{-15}\text{ s}$)
- **Mass**: unified atomic mass unit ($\text{u}$, $\approx 1.660539 \times 10^{-27}\text{ kg}$)
- **Velocity**: $\text{Å/fs}$ ($1\text{ Å/fs} = 10^5\text{ m/s}$)
- **Momentum**: $\text{u}\cdot\text{Å/fs}$

## Tasks

Open [atomic_state.py](atomic_state.py) and implement:

1. `AtomicSystem.__post_init__`:
   - Convert `masses`, `positions`, and `velocities` to `np.float64` NumPy arrays.
   - Validate shapes: `masses` must have shape `(N,)` with `N >= 1`; `positions` and `velocities` must have shape `(N, 3)`.
   - Validate `len(symbols) == N`.
   - Validate finiteness (`np.isfinite`) for all numerical arrays, and strictly positive masses (`masses > 0`).
   - Raise `ValueError` on any invalid input.
2. `total_mass(masses)` $\rightarrow M = \sum_i m_i$
3. `center_of_mass(positions, masses)` $\rightarrow \mathbf{R}_{\text{COM}} = \frac{1}{M} \sum_i m_i \mathbf{r}_i$
4. `momenta(velocities, masses)` $\rightarrow \mathbf{p}_i = m_i \mathbf{v}_i$ (shape `(N, 3)`)
5. `total_momentum(velocities, masses)` $\rightarrow \mathbf{P}_{\text{tot}} = \sum_i m_i \mathbf{v}_i$
6. `center_of_mass_velocity(velocities, masses)` $\rightarrow \mathbf{V}_{\text{COM}} = \mathbf{P}_{\text{tot}} / M$
7. `remove_com_drift(velocities, masses)` $\rightarrow \mathbf{v}_i' = \mathbf{v}_i - \mathbf{V}_{\text{COM}}$ (must return a **new** array without mutating the input)
8. `free_flight_step(positions, velocities, dt_fs)` $\rightarrow \mathbf{r}_i(t + \Delta t) = \mathbf{r}_i(t) + \mathbf{v}_i \Delta t$ (must return a **new** array without mutating the input)

## Hints (Without Giving Away the Solution)

- To multiply an `(N,)` mass vector across an `(N, 3)` position or velocity array, reshape or index with `masses[:, np.newaxis]`.
- Always check `arr.ndim` and `arr.shape` explicitly rather than assuming 2D inputs.
- Use `np.all(np.isfinite(...))` to guard against `NaN` and `Inf`.

## Running the Tests

```bash
python3 -m unittest -v exercises/lesson_01/test_atomic_state.py
```
