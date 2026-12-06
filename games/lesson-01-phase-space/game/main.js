(async function () {
  const t = await window.GAI18n;
  const K = window.GAKernel(window.GAME_RULES);
  const params = new URLSearchParams(location.search);
  const FAST = params.has('fast');
  const initialSeed = Number(params.get('seed')) || 1;
  const initialDiff = [1, 2, 3].includes(Number(params.get('difficulty')))
    ? Number(params.get('difficulty'))
    : 1;

  const canvas = document.getElementById('stage');
  const g = canvas.getContext('2d');
  const hotspots = document.getElementById('hotspots');
  const hud = document.getElementById('hud');
  const statusLine = document.getElementById('status-line');
  const hudActions = document.getElementById('hud-actions');

  let showMomentum = false;
  let flightAnimStart = -1;
  let lastFlightRef = null;

  const WORLD_RADIUS_A = 8.0; // ±8 Å visible half-span
  const cam = { W: 0, H: 0, cx: 0, cy: 0, pxPerA: 40 };

  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cam.W = innerWidth;
    cam.H = innerHeight;
    canvas.width = Math.round(cam.W * dpr);
    canvas.height = Math.round(cam.H * dpr);
    canvas.style.width = `${cam.W}px`;
    canvas.style.height = `${cam.H}px`;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);

    const usableH = Math.max(240, cam.H - 160);
    const usableW = Math.max(320, cam.W - 80);
    cam.pxPerA = Math.min(usableW, usableH) / (2 * WORLD_RADIUS_A);
    cam.cx = cam.W / 2;
    cam.cy = (cam.H - 40) / 2;
  }

  const toScreen = (xA, yA) => ({
    x: cam.cx + xA * cam.pxPerA,
    y: cam.cy - yA * cam.pxPerA, // +y upward in physics coordinates
  });

  function makeDeterministicTools(seed) {
    let state = Math.imul((seed >>> 0) || 1, 2654435761) >>> 0;
    function rand() {
      state = (state + 0x6d2b79f5) >>> 0;
      let v = state;
      v = Math.imul(v ^ (v >>> 15), v | 1);
      v ^= v + Math.imul(v ^ (v >>> 7), v | 61);
      return ((v ^ (v >>> 14)) >>> 0) / 4294967296;
    }
    return {
      rand,
      int: (lo, hi) => lo + Math.floor(rand() * (hi - lo + 1)),
      pick: (arr) => arr[Math.floor(rand() * arr.length)],
      chance: (p) => rand() < p,
      log: () => {},
    };
  }

  function resetBench(seed, diff) {
    K.api.reset(seed);
    if (diff !== 1) {
      const snap = K.api.snapshot();
      K.def.env.setup(snap, {
        spec: { difficulty: diff },
        tools: makeDeterministicTools(seed),
      });
      K.api.restore(snap);
    }
    flightAnimStart = -1;
    lastFlightRef = null;
  }

  function drawArrow(x0, y0, dx, dy, color, lineWidth = 2.5, headSize = 8) {
    const len = Math.hypot(dx, dy);
    if (len < 2) return;
    const ux = dx / len;
    const uy = dy / len;
    const x1 = x0 + dx;
    const y1 = y0 + dy;

    g.save();
    g.strokeStyle = color;
    g.fillStyle = color;
    g.lineWidth = lineWidth;
    g.beginPath();
    g.moveTo(x0, y0);
    g.lineTo(x1, y1);
    g.stroke();

    g.beginPath();
    g.moveTo(x1, y1);
    g.lineTo(x1 - ux * headSize - uy * headSize * 0.48, y1 - uy * headSize + ux * headSize * 0.48);
    g.lineTo(x1 - ux * headSize + uy * headSize * 0.48, y1 - uy * headSize - ux * headSize * 0.48);
    g.closePath();
    g.fill();
    g.restore();
  }

  function drawGrid() {
    g.fillStyle = '#F8FAFC';
    g.fillRect(0, 0, cam.W, cam.H);

    const minA = -12;
    const maxA = 12;
    for (let a = minA; a <= maxA; a += 1) {
      const p = toScreen(a, a);
      const isMajor = a % 5 === 0;
      const isAxis = a === 0;
      g.strokeStyle = isAxis ? '#94A3B8' : isMajor ? '#CBD5E1' : '#E2E8F0';
      g.lineWidth = isAxis ? 1.5 : 1;

      g.beginPath();
      g.moveTo(p.x, 48);
      g.lineTo(p.x, cam.H - 96);
      g.stroke();

      g.beginPath();
      g.moveTo(16, p.y);
      g.lineTo(cam.W - 16, p.y);
      g.stroke();

      if (isMajor && a !== 0) {
        g.fillStyle = '#64748B';
        g.font = '11px ui-monospace, SFMono-Regular, Menlo, monospace';
        g.fillText(`${a}Å`, p.x + 3, cam.cy - 4);
        g.fillText(`${a}Å`, cam.cx + 4, p.y - 3);
      }
    }
  }

  function drawWorld(now) {
    drawGrid();
    const obs = K.def.env.observe(K.S);
    const st = K.api.status();

    let flightFrac = 0;
    if (K.S.lastFlight) {
      if (FAST) {
        flightFrac = 1;
      } else {
        if (flightAnimStart < 0) flightAnimStart = now;
        flightFrac = Math.min(1, (now - flightAnimStart) / 700);
      }
    }

    // Mass-lever dashed lines from each atom to R_COM
    const comScr = toScreen(obs.comPos.x, obs.comPos.y);
    g.save();
    g.setLineDash([4, 4]);
    g.strokeStyle = 'rgba(13, 148, 136, 0.45)';
    g.lineWidth = 1.5;
    for (const atom of obs.atoms) {
      const p = toScreen(atom.x, atom.y);
      g.beginPath();
      g.moveTo(p.x, p.y);
      g.lineTo(comScr.x, comScr.y);
      g.stroke();
    }
    g.restore();

    // Target COM tolerance circle (Tier 2 & 3)
    if (obs.requirePos) {
      const tgt = toScreen(obs.targetCom.x, obs.targetCom.y);
      const tolPx = Math.max(10, obs.posTol * cam.pxPerA);
      g.save();
      g.strokeStyle = '#0D9488';
      g.lineWidth = 1.5;
      g.setLineDash([3, 3]);
      g.beginPath();
      g.arc(tgt.x, tgt.y, tolPx, 0, Math.PI * 2);
      g.stroke();
      g.fillStyle = 'rgba(13, 148, 136, 0.08)';
      g.fill();
      g.font = '600 11px sans-serif';
      g.fillStyle = '#0F766E';
      g.fillText('Target R_COM', tgt.x + tolPx + 4, tgt.y + 4);
      g.restore();
    }

    // Free-flight trails if run-flight was triggered
    if (K.S.lastFlight && flightFrac > 0) {
      const lf = K.S.lastFlight;
      for (const tr of lf.atoms) {
        const p0 = toScreen(tr.x0, tr.y0);
        const p1 = toScreen(
          tr.x0 + (tr.x1 - tr.x0) * flightFrac,
          tr.y0 + (tr.y1 - tr.y0) * flightFrac,
        );
        g.save();
        g.strokeStyle = 'rgba(37, 99, 235, 0.45)';
        g.lineWidth = 2;
        g.setLineDash([5, 3]);
        g.beginPath();
        g.moveTo(p0.x, p0.y);
        g.lineTo(p1.x, p1.y);
        g.stroke();
        g.fillStyle = 'rgba(37, 99, 235, 0.35)';
        g.beginPath();
        g.arc(p1.x, p1.y, 5, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }
      const c0 = toScreen(lf.comStart.x, lf.comStart.y);
      const c1 = toScreen(
        lf.comStart.x + (lf.comEnd.x - lf.comStart.x) * flightFrac,
        lf.comStart.y + (lf.comEnd.y - lf.comStart.y) * flightFrac,
      );
      if (lf.driftDist > 0.01) {
        drawArrow(c0.x, c0.y, c1.x - c0.x, c1.y - c0.y, '#DC2626', 2.5, 8);
      }
    }

    // Draw atoms
    const velScale = cam.pxPerA * 18; // 0.1 Å/fs -> 1.8 Å visual length
    const momScale = cam.pxPerA * 1.4; // scaled for p = m*v
    const pulse = FAST ? 0 : Math.sin(now / 320) * 2.5;

    obs.atoms.forEach((atom, idx) => {
      const p = toScreen(atom.x, atom.y);
      const radius = 12 + Math.sqrt(atom.mass) * 3.2;
      const isSelected = idx === obs.selectedAtom;

      // Selection ring
      if (isSelected && !atom.locked) {
        g.save();
        g.strokeStyle = '#2563EB';
        g.lineWidth = 2.5;
        g.beginPath();
        g.arc(p.x, p.y, radius + 6 + pulse, 0, Math.PI * 2);
        g.stroke();
        g.restore();
      }

      // Atom body
      g.save();
      g.fillStyle = atom.locked ? '#E2E8F0' : '#DBEAFE';
      g.strokeStyle = atom.locked ? '#475569' : '#1D4ED8';
      g.lineWidth = 2;
      g.beginPath();
      g.arc(p.x, p.y, radius, 0, Math.PI * 2);
      g.fill();
      g.stroke();

      g.fillStyle = '#0F172A';
      g.font = '700 13px sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(atom.symbol, p.x, p.y - 5);
      g.font = '10px ui-monospace, SFMono-Regular, Menlo, monospace';
      g.fillStyle = '#334155';
      g.fillText(`${atom.mass}u`, p.x, p.y + 8);
      if (atom.locked) {
        g.fillStyle = '#64748B';
        g.font = '600 9px sans-serif';
        g.fillText('LOCKED', p.x, p.y - radius - 9);
      }
      g.restore();

      // Velocity vector v_i (blue)
      drawArrow(
        p.x,
        p.y,
        atom.vx * velScale,
        -atom.vy * velScale,
        '#2563EB',
        2.5,
        8,
      );

      // Momentum vector p_i = m_i v_i (amber, toggleable)
      if (showMomentum) {
        drawArrow(
          p.x,
          p.y,
          atom.mass * atom.vx * momScale,
          -atom.mass * atom.vy * momScale,
          '#D97706',
          2,
          7,
        );
      }
    });

    // R_COM crosshair + V_COM drift vector
    const comSpeed = Math.hypot(obs.comVel.x, obs.comVel.y);
    const comBalanced = comSpeed <= obs.velTol;
    const comColor = comBalanced ? '#0D9488' : '#DC2626';

    g.save();
    g.strokeStyle = comColor;
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(comScr.x - 9, comScr.y);
    g.lineTo(comScr.x + 9, comScr.y);
    g.moveTo(comScr.x, comScr.y - 9);
    g.lineTo(comScr.x, comScr.y + 9);
    g.stroke();
    g.font = '700 11px ui-monospace, SFMono-Regular, Menlo, monospace';
    g.fillStyle = comColor;
    g.fillText('R_COM', comScr.x + 11, comScr.y - 8);
    g.restore();

    if (!comBalanced) {
      drawArrow(
        comScr.x,
        comScr.y,
        obs.comVel.x * velScale * 2.2,
        -obs.comVel.y * velScale * 2.2,
        '#DC2626',
        2.5,
        8,
      );
    }

    // Visual win/loss ring cue on canvas (works even with text hidden)
    if (st === 'won') {
      g.save();
      g.strokeStyle = 'rgba(13, 148, 136, 0.75)';
      g.lineWidth = 6;
      g.strokeRect(8, 52, cam.W - 16, cam.H - 148);
      g.restore();
    } else if (st === 'lost') {
      g.save();
      g.strokeStyle = 'rgba(220, 38, 38, 0.75)';
      g.lineWidth = 6;
      g.strokeRect(8, 52, cam.W - 16, cam.H - 148);
      g.restore();
    }
  }

  function fmt2(n) {
    return (n >= 0 ? '+' : '') + n.toFixed(2);
  }
  function fmt3(n) {
    return (n >= 0 ? '+' : '') + n.toFixed(3);
  }

  function layout() {
    const obs = K.def.env.observe(K.S);
    const st = K.api.status();
    const comSpeed = Math.hypot(obs.comVel.x, obs.comVel.y);
    const posErr = Math.hypot(obs.comPos.x - obs.targetCom.x, obs.comPos.y - obs.targetCom.y);
    const velOk = comSpeed <= obs.velTol;
    const posOk = !obs.requirePos || posErr <= obs.posTol;

    // Top HUD telemetry
    hud.innerHTML = '';
    const tele = document.createElement('div');
    tele.className = 'telemetry-group';

    const metrics = [
      { label: 'R_COM(Å)', val: `(${fmt2(obs.comPos.x)}, ${fmt2(obs.comPos.y)})`, cls: posOk ? 'ok' : '' },
      { label: 'V_COM(Å/fs)', val: `(${fmt3(obs.comVel.x)}, ${fmt3(obs.comVel.y)})`, cls: velOk ? 'ok' : 'warn' },
      { label: 'P_tot(u·Å/fs)', val: `(${fmt2(obs.totalMomentum.x)}, ${fmt2(obs.totalMomentum.y)})`, cls: velOk ? 'ok' : 'warn' },
      { label: '|v_rel|', val: `${obs.minRelSpeed.toFixed(2)} Å/fs`, cls: obs.minRelSpeed > 0 ? 'ok' : 'warn' },
      { label: t('hud.moves', { left: obs.movesLeft, max: obs.maxMoves }), val: '', cls: '' },
    ];
    for (const m of metrics) {
      const span = document.createElement('span');
      span.className = `metric ${m.cls}`.trim();
      span.innerHTML = `<span class="label">${m.label}</span>${m.val ? `<span class="val">${m.val}</span>` : ''}`;
      tele.appendChild(span);
    }
    hud.appendChild(tele);

    const rightBox = document.createElement('div');
    rightBox.className = 'tier-nav';

    const momBtn = document.createElement('button');
    momBtn.type = 'button';
    momBtn.className = `ga-button${showMomentum ? ' toggle-on' : ''}`;
    momBtn.textContent = t('toggle.momentum');
    momBtn.addEventListener('click', () => {
      showMomentum = !showMomentum;
      layout();
    });
    rightBox.appendChild(momBtn);

    for (const d of [1, 2, 3]) {
      const a = document.createElement('a');
      a.className = `tier-link${obs.difficulty === d ? ' active' : ''}`;
      a.href = `?difficulty=${d}&seed=${initialSeed}`;
      a.textContent = t('hud.tier', { tier: d });
      rightBox.appendChild(a);
    }
    hud.appendChild(rightBox);

    // Status line
    statusLine.className = `status-line ${st !== 'playing' ? st : ''}`.trim();
    const selAtom = obs.atoms[obs.selectedAtom];
    statusLine.textContent = `${t(K.S.statusKey)}  |  Selected: ${selAtom.symbol} (${selAtom.mass} u) at r=(${fmt2(selAtom.x)}, ${fmt2(selAtom.y)}) Å, v=(${fmt2(selAtom.vx)}, ${fmt2(selAtom.vy)}) Å/fs`;

    // Hotspots on selectable atoms
    hotspots.innerHTML = '';
    obs.atoms.forEach((atom, idx) => {
      if (atom.locked || st !== 'playing') return;
      const p = toScreen(atom.x, atom.y);
      const r = 18 + Math.sqrt(atom.mass) * 3.2;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `hotspot${idx === obs.selectedAtom ? ' selected' : ''}`;
      btn.setAttribute('data-ga-action', `select-${idx}`);
      btn.setAttribute('aria-label', t('action.select', { symbol: atom.symbol }));
      Object.assign(btn.style, {
        left: `${p.x - r}px`,
        top: `${p.y - r}px`,
        width: `${2 * r}px`,
        height: `${2 * r}px`,
      });
      hotspots.appendChild(btn);
    });

    // Bottom action controls
    hudActions.innerHTML = '';
    if (st === 'playing') {
      const legalIds = new Set(K.api.legalActions().map((a) => a.id));
      const groups = [
        {
          label: 'v (±0.05)',
          items: [
            ['vx-dec-5', 'vx -0.05'],
            ['vx-inc-5', 'vx +0.05'],
            ['vy-dec-5', 'vy -0.05'],
            ['vy-inc-5', 'vy +0.05'],
          ],
        },
        {
          label: 'v (±0.01)',
          items: [
            ['vx-dec-1', 'vx -0.01'],
            ['vx-inc-1', 'vx +0.01'],
            ['vy-dec-1', 'vy -0.01'],
            ['vy-inc-1', 'vy +0.01'],
          ],
        },
        {
          label: 'r (±0.5 Å)',
          items: [
            ['x-dec', 'x -0.5'],
            ['x-inc', 'x +0.5'],
            ['y-dec', 'y -0.5'],
            ['y-inc', 'y +0.5'],
          ],
        },
      ];
      for (const grp of groups) {
        const visibleItems = grp.items.filter(([id]) => legalIds.has(id));
        if (!visibleItems.length) continue;
        const div = document.createElement('div');
        div.className = 'ctrl-group';
        const lbl = document.createElement('span');
        lbl.className = 'ctrl-label';
        lbl.textContent = grp.label;
        div.appendChild(lbl);
        for (const [id, text] of visibleItems) {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'ga-button';
          b.setAttribute('data-ga-action', id);
          b.textContent = text;
          div.appendChild(b);
        }
        hudActions.appendChild(div);
      }

      const flightBtn = document.createElement('button');
      flightBtn.type = 'button';
      flightBtn.className = 'ga-button primary';
      flightBtn.setAttribute('data-ga-action', 'run-flight');
      flightBtn.textContent = t('action.flight');
      hudActions.appendChild(flightBtn);
    } else {
      const badge = document.createElement('span');
      badge.className = 'ctrl-label';
      badge.textContent = t(`ending.${st}`);
      hudActions.appendChild(badge);

      const retry = document.createElement('button');
      retry.type = 'button';
      retry.className = 'ga-button primary';
      retry.setAttribute('data-ga-restart', '');
      retry.setAttribute('data-ga-ui', 'restart');
      retry.textContent = t('action.retry');
      hudActions.appendChild(retry);
    }
  }

  document.body.addEventListener('click', (e) => {
    const id = e.target.closest('[data-ga-action]')?.getAttribute('data-ga-action');
    if (e.target.closest('[data-ga-restart]')) {
      resetBench(initialSeed, initialDiff);
    } else if (id) {
      K.api.step(id);
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
    const coarse = e.shiftKey;
    if (e.key === '1') K.api.step('select-1');
    else if (e.key === '2') K.api.step('select-2');
    else if (e.key === 'ArrowLeft') { e.preventDefault(); K.api.step(coarse ? 'vx-dec-5' : 'vx-dec-1'); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); K.api.step(coarse ? 'vx-inc-5' : 'vx-inc-1'); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); K.api.step(coarse ? 'vy-dec-5' : 'vy-dec-1'); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); K.api.step(coarse ? 'vy-inc-5' : 'vy-inc-1'); }
    else if (e.key === 'a' || e.key === 'A') K.api.step('x-dec');
    else if (e.key === 'd' || e.key === 'D') K.api.step('x-inc');
    else if (e.key === 's' || e.key === 'S') K.api.step('y-dec');
    else if (e.key === 'w' || e.key === 'W') K.api.step('y-inc');
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); K.api.step('run-flight'); }
    else if (e.key === 'r' || e.key === 'R') resetBench(initialSeed, initialDiff);
  });

  K.on(() => {
    if (K.S.lastFlight !== lastFlightRef) {
      lastFlightRef = K.S.lastFlight;
      flightAnimStart = -1;
    }
    layout();
  });

  function frame(now) {
    drawWorld(now);
    requestAnimationFrame(frame);
  }

  addEventListener('resize', () => {
    resize();
    layout();
  });

  resize();
  resetBench(initialSeed, initialDiff);
  window.__GA__ = K.api;
  layout();
  requestAnimationFrame(frame);
})();
