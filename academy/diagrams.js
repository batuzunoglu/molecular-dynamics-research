// Interactive scientific diagrams for Lesson 01:
// 1. Mass-Weighted Center-of-Mass Lever Diagram
// 2. Animated Laboratory Frame vs. Center-of-Mass Frame Free-Flight Comparison

export function initComLeverDiagram(container, onInteract) {
  const state = { m1: 40, m2: 4, x1: -2.0, x2: 9.0 };

  container.innerHTML = `
    <div class="diagram-card">
      <div class="diagram-head">
        <div>
          <h3>Diagram 1 — Mass-Weighted Center of Mass vs. Geometric Midpoint</h3>
          <p class="diagram-sub">Observe how atomic mass weights shift R<sub>COM</sub> toward the heavier atom.</p>
        </div>
        <div class="preset-row">
          <button type="button" class="btn-chip" data-preset="he-ar">He–Ar (40u, 4u)</button>
          <button type="button" class="btn-chip" data-preset="h-o">O–H (16u, 1u)</button>
          <button type="button" class="btn-chip" data-preset="equal">Equal (12u, 12u)</button>
        </div>
      </div>
      <canvas class="diagram-canvas" id="com-lever-canvas" width="840" height="210"></canvas>
      <div class="diagram-controls">
        <label class="ctrl-item">
          <span>m<sub>1</sub> (<strong id="val-m1">40</strong> u)</span>
          <input type="range" id="sl-m1" min="1" max="40" step="1" value="40" />
        </label>
        <label class="ctrl-item">
          <span>x<sub>1</sub> (<strong id="val-x1">-2.0</strong> Å)</span>
          <input type="range" id="sl-x1" min="-10" max="10" step="0.5" value="-2" />
        </label>
        <label class="ctrl-item">
          <span>m<sub>2</sub> (<strong id="val-m2">4</strong> u)</span>
          <input type="range" id="sl-m2" min="1" max="40" step="1" value="4" />
        </label>
        <label class="ctrl-item">
          <span>x<sub>2</sub> (<strong id="val-x2">+9.0</strong> Å)</span>
          <input type="range" id="sl-x2" min="-10" max="10" step="0.5" value="9" />
        </label>
      </div>
      <div class="telemetry-strip" id="com-lever-telemetry"></div>
    </div>
  `;

  const canvas = container.querySelector('#com-lever-canvas');
  const ctx = canvas.getContext('2d');
  const tele = container.querySelector('#com-lever-telemetry');

  const slM1 = container.querySelector('#sl-m1');
  const slM2 = container.querySelector('#sl-m2');
  const slX1 = container.querySelector('#sl-x1');
  const slX2 = container.querySelector('#sl-x2');

  function fmt(v) {
    return `${v >= 0 ? '+' : ''}${v.toFixed(2)}`;
  }

  function render() {
    const M = state.m1 + state.m2;
    const xCom = (state.m1 * state.x1 + state.m2 * state.x2) / M;
    const xMid = 0.5 * (state.x1 + state.x2);

    container.querySelector('#val-m1').textContent = String(state.m1);
    container.querySelector('#val-m2').textContent = String(state.m2);
    container.querySelector('#val-x1').textContent = state.x1.toFixed(1);
    container.querySelector('#val-x2').textContent = (state.x2 >= 0 ? '+' : '') + state.x2.toFixed(1);

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(0, 0, w, h);

    const padX = 56;
    const axisY = 122;
    const toX = (xA) => padX + ((xA + 10) / 20) * (w - 2 * padX);

    // Axis & ticks
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(padX, axisY);
    ctx.lineTo(w - padX, axisY);
    ctx.stroke();

    ctx.font = '11px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textAlign = 'center';
    for (let a = -10; a <= 10; a += 2) {
      const px = toX(a);
      ctx.strokeStyle = a === 0 ? '#475569' : '#CBD5E1';
      ctx.beginPath();
      ctx.moveTo(px, axisY - 5);
      ctx.lineTo(px, axisY + 5);
      ctx.stroke();
      ctx.fillStyle = '#64748B';
      ctx.fillText(`${a}`, px, axisY + 20);
    }
    ctx.fillStyle = '#475569';
    ctx.fillText('x (Å)', w - 26, axisY + 4);

    // Geometric midpoint marker (dashed)
    const midX = toX(xMid);
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = '#64748B';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(midX, 36);
    ctx.lineTo(midX, axisY + 34);
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#64748B';
    ctx.font = '600 11px sans-serif';
    ctx.fillText(`Midpoint ${fmt(xMid)} Å`, midX, 26);

    // COM fulcrum triangle & marker (teal)
    const comX = toX(xCom);
    ctx.fillStyle = '#0D9488';
    ctx.beginPath();
    ctx.moveTo(comX, axisY + 4);
    ctx.lineTo(comX - 10, axisY + 22);
    ctx.lineTo(comX + 10, axisY + 22);
    ctx.closePath();
    ctx.fill();
    ctx.font = '700 12px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(`R_COM = ${fmt(xCom)} Å`, comX, axisY + 42);

    // Atoms
    const p1 = toX(state.x1);
    const p2 = toX(state.x2);
    const r1 = 10 + Math.sqrt(state.m1) * 2.4;
    const r2 = 10 + Math.sqrt(state.m2) * 2.4;

    // Connecting beam
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(p1, axisY - 26);
    ctx.lineTo(p2, axisY - 26);
    ctx.stroke();

    // Atom 1
    ctx.fillStyle = '#DBEAFE';
    ctx.strokeStyle = '#1D4ED8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(p1, axisY - 26, r1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#0F172A';
    ctx.font = '700 11px sans-serif';
    ctx.fillText(`m1: ${state.m1}u`, p1, axisY - 22);

    // Atom 2
    ctx.fillStyle = '#FEF3C7';
    ctx.strokeStyle = '#B45309';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(p2, axisY - 26, r2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#0F172A';
    ctx.font = '700 11px sans-serif';
    ctx.fillText(`m2: ${state.m2}u`, p2, axisY - 22);

    tele.innerHTML = `
      <span><strong>M</strong> = ${M.toFixed(1)} u</span>
      <span class="tele-accent"><strong>x_COM</strong> = <span id="com-readout">${fmt(xCom)} Å</span></span>
      <span><strong>x_mid</strong> = ${fmt(xMid)} Å</span>
      <span><strong>∂x_COM/∂x₁</strong> = ${(state.m1 / M).toFixed(3)}</span>
      <span><strong>∂x_COM/∂x₂</strong> = ${(state.m2 / M).toFixed(3)}</span>
    `;
  }

  function syncSliders() {
    slM1.value = String(state.m1);
    slM2.value = String(state.m2);
    slX1.value = String(state.x1);
    slX2.value = String(state.x2);
  }

  [slM1, slM2, slX1, slX2].forEach((el) => {
    el.addEventListener('input', () => {
      state.m1 = Number(slM1.value);
      state.m2 = Number(slM2.value);
      state.x1 = Number(slX1.value);
      state.x2 = Number(slX2.value);
      render();
      onInteract?.();
    });
  });

  container.querySelectorAll('[data-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = btn.dataset.preset;
      if (p === 'he-ar') {
        state.m1 = 40; state.m2 = 4; state.x1 = -2.0; state.x2 = 9.0;
      } else if (p === 'h-o') {
        state.m1 = 16; state.m2 = 1; state.x1 = 0.0; state.x2 = 1.0;
      } else {
        state.m1 = 12; state.m2 = 12; state.x1 = -4.0; state.x2 = 4.0;
      }
      syncSliders();
      render();
      onInteract?.();
    });
  });

  render();
}

export function initFrameComparisonDiagram(container, onInteract) {
  const m1 = 40;
  const m2 = 4;
  // Zero-momentum internal velocities: m1*v1 + m2*v2 = 0
  const v1Com = { x: 0.004, y: 0.002 };
  const v2Com = { x: -0.04, y: -0.02 };
  const r1Init = { x: -2.0, y: -0.5 };
  const r2Init = { x: 2.5, y: 1.0 };

  let playing = true;
  let simTimeFs = 0;
  let driftVx = 0.04;
  let lastTs = null;

  container.innerHTML = `
    <div class="diagram-card">
      <div class="diagram-head">
        <div>
          <h3>Diagram 2 — Galilean Invariance: Laboratory Frame vs. COM Rest Frame</h3>
          <p class="diagram-sub">Force-free propagation (F<sub>i</sub><sup>net</sup> = 0): subtracting V<sub>COM</sub> removes bulk drift while preserving v<sub>1</sub> − v<sub>2</sub>.</p>
        </div>
        <div class="preset-row">
          <button type="button" class="btn-chip" id="frame-play-btn">Pause</button>
          <button type="button" class="btn-chip" id="frame-reset-btn">Reset t = 0</button>
        </div>
      </div>
      <canvas class="diagram-canvas" id="frame-comp-canvas" width="840" height="250"></canvas>
      <div class="diagram-controls">
        <label class="ctrl-item wide">
          <span>Lab Bulk Drift V<sub>COM,x</sub> (<strong id="val-drift">+0.040</strong> Å/fs)</span>
          <input type="range" id="sl-drift" min="-0.08" max="0.08" step="0.01" value="0.04" />
        </label>
      </div>
      <div class="telemetry-strip" id="frame-comp-telemetry"></div>
    </div>
  `;

  const canvas = container.querySelector('#frame-comp-canvas');
  const ctx = canvas.getContext('2d');
  const tele = container.querySelector('#frame-comp-telemetry');
  const playBtn = container.querySelector('#frame-play-btn');
  const resetBtn = container.querySelector('#frame-reset-btn');
  const driftSlider = container.querySelector('#sl-drift');

  function drawPanel(ox, oy, pw, ph, title, vDrift, tFs) {
    ctx.save();
    ctx.fillStyle = '#F8FAFC';
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 1;
    ctx.fillRect(ox, oy, pw, ph);
    ctx.strokeRect(ox, oy, pw, ph);

    const cx = ox + pw / 2;
    const cy = oy + ph / 2 + 8;
    const scale = 18; // px per Å
    const toScr = (x, y) => ({ x: cx + x * scale, y: cy - y * scale });

    // Grid
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1;
    for (let a = -8; a <= 8; a += 2) {
      const px = cx + a * scale;
      if (px > ox + 4 && px < ox + pw - 4) {
        ctx.beginPath(); ctx.moveTo(px, oy + 26); ctx.lineTo(px, oy + ph - 4); ctx.stroke();
      }
      const py = cy - a * scale;
      if (py > oy + 26 && py < oy + ph - 4) {
        ctx.beginPath(); ctx.moveTo(ox + 4, py); ctx.lineTo(ox + pw - 4, py); ctx.stroke();
      }
    }

    // Header
    ctx.fillStyle = '#0F172A';
    ctx.font = '700 12px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(title, ox + 10, oy + 18);

    const v1 = { x: v1Com.x + vDrift, y: v1Com.y };
    const v2 = { x: v2Com.x + vDrift, y: v2Com.y };
    const r1 = { x: r1Init.x + v1.x * tFs, y: r1Init.y + v1.y * tFs };
    const r2 = { x: r2Init.x + v2.x * tFs, y: r2Init.y + v2.y * tFs };
    const M = m1 + m2;
    const rCom = {
      x: (m1 * r1.x + m2 * r2.x) / M,
      y: (m1 * r1.y + m2 * r2.y) / M,
    };

    const s1 = toScr(r1.x, r1.y);
    const s2 = toScr(r2.x, r2.y);
    const sc = toScr(rCom.x, rCom.y);

    // Dashed COM link
    ctx.save();
    ctx.setLineDash([3, 3]);
    ctx.strokeStyle = 'rgba(13, 148, 136, 0.5)';
    ctx.beginPath();
    ctx.moveTo(s1.x, s1.y);
    ctx.lineTo(s2.x, s2.y);
    ctx.stroke();
    ctx.restore();

    // COM marker
    ctx.strokeStyle = vDrift === 0 ? '#0D9488' : '#DC2626';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(sc.x - 6, sc.y); ctx.lineTo(sc.x + 6, sc.y);
    ctx.moveTo(sc.x, sc.y - 6); ctx.lineTo(sc.x, sc.y + 6);
    ctx.stroke();

    // Atoms
    ctx.fillStyle = '#DBEAFE';
    ctx.strokeStyle = '#1D4ED8';
    ctx.beginPath(); ctx.arc(s1.x, s1.y, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#0F172A'; ctx.font = '700 10px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('Ar', s1.x, s1.y + 3);

    ctx.fillStyle = '#FEF3C7';
    ctx.strokeStyle = '#B45309';
    ctx.beginPath(); ctx.arc(s2.x, s2.y, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#0F172A';
    ctx.fillText('He', s2.x, s2.y + 3);

    ctx.restore();
  }

  function renderFrame() {
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    const gap = 16;
    const pw = (w - gap) / 2;

    drawPanel(0, 0, pw, h, `Laboratory Frame (V_COM,x = ${driftVx >= 0 ? '+' : ''}${driftVx.toFixed(2)} Å/fs)`, driftVx, simTimeFs);
    drawPanel(pw + gap, 0, pw, h, 'Center-of-Mass Frame (V_COM = 0)', 0, simTimeFs);

    const vRelX = (v2Com.x - v1Com.x).toFixed(3);
    const vRelY = (v2Com.y - v1Com.y).toFixed(3);
    const labComX = ((m1 * r1Init.x + m2 * r2Init.x) / (m1 + m2) + driftVx * simTimeFs).toFixed(2);
    const comFrameX = ((m1 * r1Init.x + m2 * r2Init.x) / (m1 + m2)).toFixed(2);

    tele.innerHTML = `
      <span><strong>t</strong> = ${simTimeFs.toFixed(1)} fs</span>
      <span><strong>Lab x_COM(t)</strong> = ${labComX} Å</span>
      <span class="tele-accent"><strong>COM-frame x_COM(t)</strong> = ${comFrameX} Å (fixed)</span>
      <span class="tele-accent"><strong>v_He − v_Ar</strong> = <span id="vrel-readout">(${vRelX}, ${vRelY})</span> Å/fs (invariant)</span>
    `;
  }

  function tick(ts) {
    if (lastTs === null) lastTs = ts;
    const dtSec = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    if (playing) {
      simTimeFs = (simTimeFs + dtSec * 18) % 90;
    }
    renderFrame();
    requestAnimationFrame(tick);
  }

  playBtn.addEventListener('click', () => {
    playing = !playing;
    playBtn.textContent = playing ? 'Pause' : 'Play';
    onInteract?.();
  });

  resetBtn.addEventListener('click', () => {
    simTimeFs = 0;
    renderFrame();
    onInteract?.();
  });

  driftSlider.addEventListener('input', () => {
    driftVx = Number(driftSlider.value);
    container.querySelector('#val-drift').textContent = `${driftVx >= 0 ? '+' : ''}${driftVx.toFixed(3)}`;
    renderFrame();
    onInteract?.();
  });

  renderFrame();
  requestAnimationFrame(tick);
}
