// Pure rules for Lesson 01: Atomic Positions, Velocities, and Masses.
// No DOM, no Math.random, no Date: only S and the tools object passed by ga-kernel.js.
(() => {
  const POS_STEP = 0.5;   // Ångström per grid step
  const VEL_STEP = 0.01;  // Å/fs per grid step
  const FLIGHT_DT = 100;  // fs for free-flight verification
  const VEL_TOL = 0.002;  // Å/fs tolerance on |V_COM|
  const POS_TOL = 0.25;   // Å tolerance on |R_COM - R_target|

  const PAIRS = [
    [
      { symbol: 'Ar', mass: 40 },
      { symbol: 'He', mass: 4 },
    ],
    [
      { symbol: 'O', mass: 16 },
      { symbol: 'He', mass: 4 },
    ],
    [
      { symbol: 'C', mass: 12 },
      { symbol: 'He', mass: 4 },
    ],
  ];

  const TRIPLES = [
    [
      { symbol: 'Ar', mass: 40 },
      { symbol: 'O', mass: 16 },
      { symbol: 'He', mass: 4 },
    ],
    [
      { symbol: 'O', mass: 16 },
      { symbol: 'C', mass: 12 },
      { symbol: 'He', mass: 4 },
    ],
  ];

  function round6(val) {
    return Math.round(val * 1e6) / 1e6;
  }

  function nonZeroInt(t, lo, hi) {
    let v = 0;
    while (v === 0) v = t.int(lo, hi);
    return v;
  }

  function buildScenario(difficulty, t) {
    const diff = difficulty === 2 || difficulty === 3 ? difficulty : 1;
    const requirePos = diff >= 2;
    const maxMoves = diff === 1 ? 18 : diff === 2 ? 28 : 36;

    if (diff === 1) {
      const pair = t.pick(PAIRS);
      const m0 = pair[0].mass;
      const m1 = pair[1].mass;
      const ratio = m0 / m1; // exact integer: 10, 4, or 3

      const ix0 = t.int(-6, -2);
      const ix1Target = t.int(2, 6);
      const ivx0 = nonZeroInt(t, -2, 2);
      const ivx1Target = -ratio * ivx0;
      const dvx = t.pick([-5, 5]);

      const totalM = m0 + m1;
      const targetCom = {
        x: round6(((m0 * ix0 + m1 * ix1Target) * POS_STEP) / totalM),
        y: 0,
      };

      return {
        difficulty: 1,
        requirePos: false,
        maxMoves,
        movesLeft: maxMoves,
        selectedAtom: 1,
        outcome: 'playing',
        statusKey: 'status.ready',
        targetCom,
        lastFlight: null,
        atoms: [
          {
            id: 'atom-0',
            symbol: pair[0].symbol,
            mass: m0,
            ix: ix0,
            iy: 0,
            ivx: ivx0,
            ivy: 0,
            locked: true,
          },
          {
            id: 'atom-1',
            symbol: pair[1].symbol,
            mass: m1,
            ix: ix1Target,
            iy: 0,
            ivx: ivx1Target + dvx,
            ivy: 0,
            locked: false,
          },
        ],
      };
    }

    if (diff === 2) {
      const pair = t.pick(PAIRS);
      const m0 = pair[0].mass;
      const m1 = pair[1].mass;
      const ratio = m0 / m1; // exact integer: 10, 4, or 3

      const ix0 = t.int(-6, 2);
      const iy0 = t.int(-4, 4);
      const ivx0 = nonZeroInt(t, -2, 2);
      const ivy0 = nonZeroInt(t, -2, 2);

      // Exact solution for Atom 1
      const ix1Target = t.int(2, 8);
      const iy1Target = t.int(-6, 6);
      const ivx1Target = -ratio * ivx0;
      const ivy1Target = -ratio * ivy0;

      // Perturb Atom 1 so learner must tune velocity (and position in diff 2)
      const dvx = nonZeroInt(t, -3, 3) * 5 + nonZeroInt(t, -2, 2);
      const dvy = nonZeroInt(t, -3, 3) * 5 + nonZeroInt(t, -2, 2);
      const dx = requirePos ? nonZeroInt(t, -4, 4) : 0;
      const dy = requirePos ? nonZeroInt(t, -4, 4) : 0;

      const ix1 = ix1Target + dx;
      const iy1 = iy1Target + dy;

      const totalM = m0 + m1;
      const targetCom = {
        x: round6(((m0 * ix0 + m1 * ix1Target) * POS_STEP) / totalM),
        y: round6(((m0 * iy0 + m1 * iy1Target) * POS_STEP) / totalM),
      };

      return {
        difficulty: diff,
        requirePos,
        maxMoves,
        movesLeft: maxMoves,
        selectedAtom: 1,
        outcome: 'playing',
        statusKey: 'status.ready',
        targetCom,
        lastFlight: null,
        atoms: [
          {
            id: 'atom-0',
            symbol: pair[0].symbol,
            mass: m0,
            ix: ix0,
            iy: iy0,
            ivx: ivx0,
            ivy: ivy0,
            locked: true,
          },
          {
            id: 'atom-1',
            symbol: pair[1].symbol,
            mass: m1,
            ix: ix1,
            iy: iy1,
            ivx: ivx1Target + dvx,
            ivy: ivy1Target + dvy,
            locked: false,
          },
        ],
      };
    }

    // Difficulty 3: 3-atom cluster (Atom 0 locked, Atoms 1 & 2 tunable)
    const triple = t.pick(TRIPLES);
    const m0 = triple[0].mass;
    const m1 = triple[1].mass;
    const m2 = triple[2].mass; // 4 u (He), divides m0 and m1 evenly

    const ix0 = t.int(-6, -2);
    const iy0 = t.int(-4, 4);
    const ivx0 = nonZeroInt(t, -2, 2);
    const ivy0 = nonZeroInt(t, -2, 2);

    const ix1Target = t.int(0, 6);
    const iy1Target = t.int(-6, 6);
    const ivx1Target = nonZeroInt(t, -3, 3);
    const ivy1Target = nonZeroInt(t, -3, 3);

    const ix2Target = t.int(2, 8);
    const iy2Target = t.int(-6, 6);
    const ivx2Target = -(m0 * ivx0 + m1 * ivx1Target) / m2;
    const ivy2Target = -(m0 * ivy0 + m1 * ivy1Target) / m2;

    const totalM = m0 + m1 + m2;
    const targetCom = {
      x: round6(((m0 * ix0 + m1 * ix1Target + m2 * ix2Target) * POS_STEP) / totalM),
      y: round6(((m0 * iy0 + m1 * iy1Target + m2 * iy2Target) * POS_STEP) / totalM),
    };

    const ix1 = ix1Target + nonZeroInt(t, -3, 3);
    const iy1 = iy1Target + nonZeroInt(t, -3, 3);
    const ivx1 = ivx1Target + nonZeroInt(t, -2, 2) * 2;
    const ivy1 = ivy1Target + nonZeroInt(t, -2, 2) * 2;

    const ix2 = ix2Target + nonZeroInt(t, -3, 3);
    const iy2 = iy2Target + nonZeroInt(t, -3, 3);
    const ivx2 = ivx2Target + nonZeroInt(t, -3, 3) * 5;
    const ivy2 = ivy2Target + nonZeroInt(t, -3, 3) * 5;

    return {
      difficulty: 3,
      requirePos: true,
      maxMoves,
      movesLeft: maxMoves,
      selectedAtom: 1,
      outcome: 'playing',
      statusKey: 'status.ready',
      targetCom,
      lastFlight: null,
      atoms: [
        {
          id: 'atom-0',
          symbol: triple[0].symbol,
          mass: m0,
          ix: ix0,
          iy: iy0,
          ivx: ivx0,
          ivy: ivy0,
          locked: true,
        },
        {
          id: 'atom-1',
          symbol: triple[1].symbol,
          mass: m1,
          ix: ix1,
          iy: iy1,
          ivx: ivx1,
          ivy: ivy1,
          locked: false,
        },
        {
          id: 'atom-2',
          symbol: triple[2].symbol,
          mass: m2,
          ix: ix2,
          iy: iy2,
          ivx: ivx2,
          ivy: ivy2,
          locked: false,
        },
      ],
    };
  }

  function computeMetrics(S) {
    let totalMass = 0;
    let mx = 0;
    let my = 0;
    let px = 0;
    let py = 0;

    for (const atom of S.atoms) {
      const x = atom.ix * POS_STEP;
      const y = atom.iy * POS_STEP;
      const vx = atom.ivx * VEL_STEP;
      const vy = atom.ivy * VEL_STEP;
      totalMass += atom.mass;
      mx += atom.mass * x;
      my += atom.mass * y;
      px += atom.mass * vx;
      py += atom.mass * vy;
    }

    const comPos = { x: round6(mx / totalMass), y: round6(my / totalMass) };
    const totalMomentum = { x: round6(px), y: round6(py) };
    const comVel = { x: round6(px / totalMass), y: round6(py / totalMass) };
    const comSpeed = Math.hypot(comVel.x, comVel.y);
    const posErr = Math.hypot(comPos.x - S.targetCom.x, comPos.y - S.targetCom.y);

    // Compute minimum internal relative speed between atom 0 and any other atom
    const a0 = S.atoms[0];
    let maxRelSpeed = 0;
    for (let i = 1; i < S.atoms.length; i += 1) {
      const ai = S.atoms[i];
      const dvx = (ai.ivx - a0.ivx) * VEL_STEP;
      const dvy = (ai.ivy - a0.ivy) * VEL_STEP;
      const s = Math.hypot(dvx, dvy);
      if (s > maxRelSpeed) maxRelSpeed = s;
    }

    return {
      totalMass,
      comPos,
      totalMomentum,
      comVel,
      comSpeed: round6(comSpeed),
      posErr: round6(posErr),
      minRelSpeed: round6(maxRelSpeed),
    };
  }

  window.GAME_RULES = {
    init(seed, t) {
      return buildScenario(1, t);
    },

    actions(S) {
      if (S.outcome !== 'playing') return [];
      if (S.difficulty === 1) {
        return [
          { id: 'vx-dec-5' },
          { id: 'vx-inc-5' },
          { id: 'run-flight', idle: true },
        ];
      }
      const list = [];
      for (let i = 1; i < S.atoms.length; i += 1) {
        if (S.selectedAtom !== i) {
          list.push({ id: `select-${i}`, at: `atom-${i}` });
        }
      }
      list.push(
        { id: 'vx-dec-5' },
        { id: 'vx-inc-5' },
        { id: 'vy-dec-5' },
        { id: 'vy-inc-5' },
        { id: 'vx-dec-1' },
        { id: 'vx-inc-1' },
        { id: 'vy-dec-1' },
        { id: 'vy-inc-1' },
      );
      if (S.requirePos) {
        list.push(
          { id: 'x-dec' },
          { id: 'x-inc' },
          { id: 'y-dec' },
          { id: 'y-inc' },
        );
      }
      list.push({ id: 'run-flight', idle: true });
      return list;
    },

    apply(S, a) {
      if (S.outcome !== 'playing') return;

      if (a.id === 'select-1' || a.id === 'select-2') {
        const idx = a.id === 'select-1' ? 1 : 2;
        if (idx < S.atoms.length) {
          S.selectedAtom = idx;
          S.statusKey = 'status.selected';
        }
        return;
      }

      const atom = S.atoms[S.selectedAtom];
      let consumed = true;

      switch (a.id) {
        case 'vx-dec-5': atom.ivx -= 5; break;
        case 'vx-inc-5': atom.ivx += 5; break;
        case 'vy-dec-5': atom.ivy -= 5; break;
        case 'vy-inc-5': atom.ivy += 5; break;
        case 'vx-dec-1': atom.ivx -= 1; break;
        case 'vx-inc-1': atom.ivx += 1; break;
        case 'vy-dec-1': atom.ivy -= 1; break;
        case 'vy-inc-1': atom.ivy += 1; break;
        case 'x-dec': atom.ix -= 1; break;
        case 'x-inc': atom.ix += 1; break;
        case 'y-dec': atom.iy -= 1; break;
        case 'y-inc': atom.iy += 1; break;
        case 'run-flight': {
          const m = computeMetrics(S);
          const startAtoms = S.atoms.map((at) => ({
            symbol: at.symbol,
            x0: at.ix * POS_STEP,
            y0: at.iy * POS_STEP,
            x1: round6(at.ix * POS_STEP + at.ivx * VEL_STEP * FLIGHT_DT),
            y1: round6(at.iy * POS_STEP + at.ivy * VEL_STEP * FLIGHT_DT),
          }));
          const comEnd = {
            x: round6(m.comPos.x + m.comVel.x * FLIGHT_DT),
            y: round6(m.comPos.y + m.comVel.y * FLIGHT_DT),
          };
          const driftDist = round6(Math.hypot(m.comVel.x * FLIGHT_DT, m.comVel.y * FLIGHT_DT));
          S.lastFlight = {
            dt: FLIGHT_DT,
            comStart: m.comPos,
            comEnd,
            driftDist,
            atoms: startAtoms,
          };

          const velOk = m.comSpeed <= VEL_TOL;
          const posOk = !S.requirePos || m.posErr <= POS_TOL;
          const relOk = m.minRelSpeed > 1e-6;

          if (velOk && posOk && relOk) {
            S.outcome = 'won';
            S.statusKey = 'status.won';
            consumed = false;
          } else {
            S.movesLeft = Math.max(0, S.movesLeft - 1);
            if (S.movesLeft === 0) {
              S.outcome = 'lost';
              S.statusKey = 'status.lost';
            } else if (!velOk) {
              S.statusKey = 'status.drift';
            } else if (!posOk) {
              S.statusKey = 'status.posOff';
            } else {
              S.statusKey = 'status.noRel';
            }
            consumed = false;
          }
          break;
        }
        default:
          consumed = false;
      }

      if (consumed) {
        S.movesLeft = Math.max(0, S.movesLeft - 1);
        S.statusKey = 'status.adjusted';
        if (S.movesLeft === 0) {
          // Allow automatic check if budget hits zero; if not solved, lost.
          const m = computeMetrics(S);
          const velOk = m.comSpeed <= VEL_TOL;
          const posOk = !S.requirePos || m.posErr <= POS_TOL;
          const relOk = m.minRelSpeed > 1e-6;
          if (velOk && posOk && relOk) {
            S.outcome = 'won';
            S.statusKey = 'status.won';
          } else {
            S.outcome = 'lost';
            S.statusKey = 'status.lost';
          }
        }
      }
    },

    status(S) {
      return S.outcome;
    },

    progress(S) {
      if (S.outcome === 'won') return 1;
      const m = computeMetrics(S);
      const velScore = Math.max(0, 1 - m.comSpeed / 0.25);
      if (!S.requirePos) return round6(velScore * 0.9);
      const posScore = Math.max(0, 1 - m.posErr / 5.0);
      return round6(0.5 * velScore + 0.4 * posScore);
    },

    tags() {
      return [];
    },

    env: {
      observe(S) {
        const m = computeMetrics(S);
        return {
          difficulty: S.difficulty,
          movesLeft: S.movesLeft,
          maxMoves: S.maxMoves,
          selectedAtom: S.selectedAtom,
          requirePos: S.requirePos,
          atoms: S.atoms.map((a) => ({
            id: a.id,
            symbol: a.symbol,
            mass: a.mass,
            x: round6(a.ix * POS_STEP),
            y: round6(a.iy * POS_STEP),
            vx: round6(a.ivx * VEL_STEP),
            vy: round6(a.ivy * VEL_STEP),
            locked: a.locked,
          })),
          comPos: m.comPos,
          comVel: m.comVel,
          totalMomentum: m.totalMomentum,
          targetCom: S.targetCom,
          velTol: VEL_TOL,
          posTol: POS_TOL,
          minRelSpeed: m.minRelSpeed,
        };
      },

      task({ difficulty }) {
        return { difficulty: difficulty === 2 || difficulty === 3 ? difficulty : 1 };
      },

      setup(S, { spec }) {
        let state = Math.imul((S.seed >>> 0) || 1, 2654435761) >>> 0;
        const rand = () => {
          state = (state + 0x6d2b79f5) >>> 0;
          let v = state;
          v = Math.imul(v ^ (v >>> 15), v | 1);
          v ^= v + Math.imul(v ^ (v >>> 7), v | 61);
          return ((v ^ (v >>> 14)) >>> 0) / 4294967296;
        };
        const tools = {
          rand,
          int: (lo, hi) => lo + Math.floor(rand() * (hi - lo + 1)),
          pick: (arr) => arr[Math.floor(rand() * arr.length)],
        };
        const fresh = buildScenario(spec.difficulty, tools);
        Object.assign(S, fresh);
      },

      verify(S) {
        const outcome = window.GAME_RULES.status(S);
        const m = computeMetrics(S);
        return {
          success: outcome === 'won',
          outcome,
          score: outcome === 'won' ? 100 + S.movesLeft : Math.round(window.GAME_RULES.progress(S) * 50),
          comSpeed: m.comSpeed,
          posErr: m.posErr,
        };
      },

      counterfactual(S) {
        return [
          { ...S, seed: (S.seed ^ 1) >>> 0 },
          { ...S, _rng: (S._rng ^ 1) >>> 0 },
        ];
      },
    },
  };
})();
