// Analytical solver for Lesson 01: Phase-Space Bench.
// Uses mass-weighted center-of-mass position and momentum equations to align R_COM and zero P_tot.
export function act({ observation, legal }) {
  const legalIds = new Set(legal.map((a) => a.id));
  const atoms = observation.atoms;
  const totalMass = atoms.reduce((sum, a) => sum + a.mass, 0);

  // 1. Align COM position if required: use Atom 1 (heavier tunable atom) for large shifts,
  //    then Atom 2 (lightest) for fine shifts if 3 atoms exist.
  if (observation.requirePos) {
    const dxCom = observation.targetCom.x - observation.comPos.x;
    const dyCom = observation.targetCom.y - observation.comPos.y;
    const posErr = Math.hypot(dxCom, dyCom);
    if (posErr > observation.posTol) {
      // Pick heaviest tunable atom if error is large, otherwise lightest tunable atom
      const posAtomIdx = atoms.length === 3 && posErr > 0.15 ? 1 : atoms.length - 1;
      if (observation.selectedAtom !== posAtomIdx && legalIds.has(`select-${posAtomIdx}`)) {
        return `select-${posAtomIdx}`;
      }
      const active = atoms[observation.selectedAtom];
      const drx = (totalMass / active.mass) * dxCom;
      const dry = (totalMass / active.mass) * dyCom;
      if (Math.abs(drx) >= Math.abs(dry)) {
        const actId = drx > 0 ? 'x-inc' : 'x-dec';
        if (legalIds.has(actId)) return actId;
      } else {
        const actId = dry > 0 ? 'y-inc' : 'y-dec';
        if (legalIds.has(actId)) return actId;
      }
    }
  }

  // 2. Zero total linear momentum using lightest tunable atom (exact integer grid divisor)
  const velAtomIdx = atoms.length - 1;
  if (observation.selectedAtom !== velAtomIdx && legalIds.has(`select-${velAtomIdx}`)) {
    return `select-${velAtomIdx}`;
  }
  const active = atoms[observation.selectedAtom];
  const comSpeed = Math.hypot(observation.comVel.x, observation.comVel.y);
  if (comSpeed > observation.velTol) {
    const dvx = -observation.totalMomentum.x / active.mass;
    const dvy = -observation.totalMomentum.y / active.mass;
    if (Math.abs(dvx) >= Math.abs(dvy)) {
      if (Math.abs(dvx) >= 0.045) return dvx > 0 ? 'vx-inc-5' : 'vx-dec-5';
      return dvx > 0 ? 'vx-inc-1' : 'vx-dec-1';
    }
    if (Math.abs(dvy) >= 0.045) return dvy > 0 ? 'vy-inc-5' : 'vy-dec-5';
    return dvy > 0 ? 'vy-inc-1' : 'vy-dec-1';
  }

  // 3. Verify via free-flight kinematics
  return 'run-flight';
}
