export const MODULE_1_LESSONS = [
  {
    id: '01',
    title: 'Atomic Positions, Velocities, and Masses',
    status: 'active',
    subtitle: 'Phase-space state, MD unit conventions, center of mass, momentum, and Galilean invariance.',
    summary:
      'Represent an isolated N-atom classical microstate, transform velocities to the zero-momentum frame without altering internal relative motion, and distinguish single-particle free flight from center-of-mass motion.',
  },
  {
    id: '02',
    title: 'Newtonian Mechanics',
    status: 'locked',
    subtitle: 'Equations of motion, action-reaction pairs, and momentum conservation.',
    summary: 'Unlocks after demonstrating mastery of Lesson 01 concepts and Exercise 01.',
  },
  {
    id: '03',
    title: 'Interatomic Forces',
    status: 'locked',
    subtitle: 'Conservative potential gradients and pairwise central-force decomposition.',
    summary: 'Unlocks after Lesson 02.',
  },
  {
    id: '04',
    title: 'Lennard-Jones Potential',
    status: 'locked',
    subtitle: 'Pauli repulsion, dispersion attraction, equilibrium spacing, and cutoffs.',
    summary: 'Unlocks after Lesson 03.',
  },
  {
    id: '05',
    title: 'Kinetic and Potential Energy',
    status: 'locked',
    subtitle: 'Total mechanical energy conservation and eV / kJ·mol⁻¹ unit conversions.',
    summary: 'Unlocks after Lesson 04.',
  },
  {
    id: '06',
    title: 'Numerical Integration',
    status: 'locked',
    subtitle: 'Discretizing ODEs, Euler energy blow-up, and symplectic area preservation.',
    summary: 'Unlocks after Lesson 05.',
  },
  {
    id: '07',
    title: 'Velocity Verlet Algorithm',
    status: 'locked',
    subtitle: 'Time-reversible, symplectic second-order propagation.',
    summary: 'Unlocks after Lesson 06.',
  },
  {
    id: '08',
    title: 'Energy Conservation & Stability',
    status: 'locked',
    subtitle: 'Shadow Hamiltonians, timestep selection, and drift diagnostics.',
    summary: 'Unlocks after Lesson 07.',
  },
  {
    id: '09',
    title: 'Temperature & Statistical Mechanics',
    status: 'locked',
    subtitle: 'Equipartition theorem, degrees of freedom, and Maxwell-Boltzmann sampling.',
    summary: 'Unlocks after Lesson 08.',
  },
  {
    id: '10',
    title: 'Periodic Boundary Conditions',
    status: 'locked',
    subtitle: 'Minimum image convention and cubic box wrapping.',
    summary: 'Unlocks after Lesson 09.',
  },
];

export const LESSON_01_PREDICTIONS = [
  {
    id: 'pred-1',
    title: 'Prediction 1 — Mass-Weighted Center of Mass',
    prompt:
      'Suppose an Argon atom (m_Ar = 40 u) is at x = -2.0 Å and a Helium atom (m_He = 4 u) is at x = +9.0 Å. Where will R_COM lie? How far does R_COM shift if you move He by +1.0 Å versus moving Ar by +1.0 Å?',
    testHint:
      'Check your numerical answer in Diagram 1 (Preset: He–Ar) and in Phase-Space Bench Tier 2 by comparing how much a ±0.5 Å step on He vs. a heavier atom shifts R_COM.',
  },
  {
    id: 'pred-2',
    title: 'Prediction 2 — Momentum vs. Velocity Cancellation',
    prompt:
      'If Ar (40 u) moves at v_x = +0.02 Å/fs and He (4 u) moves at v_x = -0.02 Å/fs, why will the pair still drift during free flight? What exact velocity must He have so that V_COM = 0?',
    testHint:
      'Toggle "Show p = m·v" in Phase-Space Bench Tier 1 and observe the amber momentum arrows vs. the blue velocity arrows.',
  },
  {
    id: 'pred-3',
    title: 'Prediction 3 — Galilean Invariance of Internal Motion',
    prompt:
      'If you subtract V_COM from every atom in a cluster, what happens to the pairwise relative velocity v_He - v_Ar? Why does this matter for internal collisions and vibrations?',
    testHint:
      'Adjust the Bulk Drift slider V_COM,x in Diagram 2 (Lab Frame vs. COM Frame) and compare the relative velocity readout in both panels.',
  },
];
