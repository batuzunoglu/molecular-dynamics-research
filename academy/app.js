import { MODULE_1_LESSONS, LESSON_01_PREDICTIONS } from './curriculum.js';
import { initComLeverDiagram, initFrameComparisonDiagram } from './diagrams.js';

const STORAGE_KEY = 'md-academy-lesson01-v1';

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return {
    activeLessonId: '01',
    milestones: { predictions: false, diagrams: false, lab: false, exercise: false },
    predictions: {},
    labNotes: '',
    researchNotes: '',
    labTier: '1',
    labSeed: 1,
  };
}

const appState = loadState();

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
  } catch {}
}

function updateProgressUI() {
  const keys = ['predictions', 'diagrams', 'lab', 'exercise'];
  const done = keys.filter((k) => Boolean(appState.milestones[k])).length;
  const pct = Math.round((done / keys.length) * 100);
  document.getElementById('progress-pct').textContent = `${pct}%`;
  document.getElementById('progress-fill').style.width = `${pct}%`;
  keys.forEach((k) => {
    const cb = document.getElementById(`ms-${k}`);
    if (cb) cb.checked = Boolean(appState.milestones[k]);
  });
}

function renderSidebar() {
  const listEl = document.getElementById('lesson-list');
  listEl.innerHTML = '';
  for (const lesson of MODULE_1_LESSONS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `lesson-btn${appState.activeLessonId === lesson.id ? ' active' : ''}${lesson.status === 'locked' ? ' locked' : ''}`;
    btn.dataset.lessonId = lesson.id;
    btn.innerHTML = `
      <span class="lesson-num">${lesson.id}</span>
      <span>${lesson.title}</span>
      ${lesson.status === 'locked' ? '<span class="lock-tag">Locked</span>' : ''}
    `;
    btn.addEventListener('click', () => {
      appState.activeLessonId = lesson.id;
      saveState();
      renderSidebar();
      renderMain();
    });
    listEl.appendChild(btn);
  }
  const jumpNav = document.getElementById('jump-nav');
  jumpNav.style.display = appState.activeLessonId === '01' ? 'flex' : 'none';
}

function renderMath(rootEl) {
  if (!window.katex) return;
  rootEl.querySelectorAll('[data-latex]').forEach((el) => {
    const tex = el.getAttribute('data-latex');
    const displayMode = el.hasAttribute('data-display');
    window.katex.render(tex, el, { displayMode, throwOnError: false });
  });
}

function renderLockedLesson(lesson) {
  const main = document.getElementById('main-content');
  main.innerHTML = `
    <div class="lesson-header">
      <div class="lesson-kicker">Lesson ${lesson.id} · Mastery Gate</div>
      <h1>${lesson.title}</h1>
      <p class="lesson-lead">${lesson.subtitle}</p>
    </div>
    <div class="locked-panel">
      <h2>Prerequisite Required</h2>
      <p>${lesson.summary}</p>
      <p>Complete Lesson 01 predictions, the interactive <em>Phase-Space Bench</em> lab, and your independent Python implementation in <code>exercises/lesson_01/atomic_state.py</code> before unlocking this lesson.</p>
      <button type="button" class="btn-primary" id="return-lesson-01">Return to Lesson 01</button>
    </div>
  `;
  main.querySelector('#return-lesson-01').addEventListener('click', () => {
    appState.activeLessonId = '01';
    saveState();
    renderSidebar();
    renderMain();
  });
}

function renderLesson01() {
  const main = document.getElementById('main-content');
  main.innerHTML = `
    <header class="lesson-header">
      <div class="lesson-kicker">Module 1 · Lesson 01 · Active</div>
      <h1>Atomic Positions, Velocities, and Masses</h1>
      <p class="lesson-lead">Classical phase-space microstates, microscopic MD unit systems, mass-weighted center-of-mass coordinates, momentum conservation, and Galilean invariance.</p>
    </header>

    <section class="section" id="sec-theory">
      <h2>1. Physical Meaning, Phase Space &amp; MD Units</h2>
      <p>
        In classical Molecular Dynamics, a system of <span data-latex="N"></span> point-like atoms at time <span data-latex="t"></span>
        is completely specified by its <strong>phase-space microstate</strong>:
        atomic positions <span data-latex="\\mathbf{R}(t) = \\{\\mathbf{r}_1(t), \\dots, \\mathbf{r}_N(t)\\} \\in \\mathbb{R}^{N\\times 3}"></span>,
        atomic velocities <span data-latex="\\mathbf{V}(t) = \\{\\mathbf{v}_1(t), \\dots, \\mathbf{v}_N(t)\\} \\in \\mathbb{R}^{N\\times 3}"></span>,
        and time-invariant atomic masses <span data-latex="\\mathbf{m} = (m_1, \\dots, m_N) \\in \\mathbb{R}_{>0}^N"></span>.
      </p>

      <table class="unit-table">
        <thead>
          <tr><th>Quantity</th><th>Internal MD Unit</th><th>SI Equivalent</th><th>Physical Scale</th></tr>
        </thead>
        <tbody>
          <tr><td>Length</td><td><code>Å</code> (Ångström)</td><td><span data-latex="10^{-10}\\text{ m}"></span></td><td>Covalent bond length ≈ 1.0–1.5 Å</td></tr>
          <tr><td>Time</td><td><code>fs</code> (femtosecond)</td><td><span data-latex="10^{-15}\\text{ s}"></span></td><td>O–H bond vibration period ≈ 10 fs</td></tr>
          <tr><td>Mass</td><td><code>u</code> (unified atomic mass unit)</td><td><span data-latex="1.660539\\times 10^{-27}\\text{ kg}"></span></td><td>CODATA 2022 (<span data-latex="m_{\\text{C}} \\approx 12.011\\text{ u}"></span>)</td></tr>
          <tr><td>Velocity</td><td><code>Å/fs</code></td><td><span data-latex="10^{5}\\text{ m/s}"></span></td><td>Thermal speed of Ar at 300 K ≈ 0.004 Å/fs</td></tr>
        </tbody>
      </table>

      <div class="eq-card">
        <div class="eq-label">Total Mass &amp; Center-of-Mass Position</div>
        <div data-display data-latex="M = \\sum_{i=1}^{N} m_i, \\qquad \\mathbf{R}_{\\text{COM}} = \\frac{1}{M}\\sum_{i=1}^{N} m_i \\mathbf{r}_i"></div>
      </div>

      <div class="eq-card">
        <div class="eq-label">Linear Momentum &amp; Center-of-Mass Velocity</div>
        <div data-display data-latex="\\mathbf{p}_i = m_i \\mathbf{v}_i, \\qquad \\mathbf{P}_{\\text{tot}} = \\sum_{i=1}^{N} m_i \\mathbf{v}_i, \\qquad \\mathbf{V}_{\\text{COM}} = \\frac{\\mathbf{P}_{\\text{tot}}}{M}"></div>
      </div>

      <div class="eq-card">
        <div class="eq-label">Zero-Momentum Frame &amp; Galilean Invariance</div>
        <div data-display data-latex="\\mathbf{v}_i' = \\mathbf{v}_i - \\mathbf{V}_{\\text{COM}} \\implies \\mathbf{P}_{\\text{tot}}' = \\mathbf{0}, \\qquad \\mathbf{v}_i' - \\mathbf{v}_j' = \\mathbf{v}_i - \\mathbf{v}_j"></div>
      </div>

      <div class="eq-card">
        <div class="eq-label">Free-Flight Kinematics vs. Center-of-Mass Motion</div>
        <div data-display data-latex="\\mathbf{F}_i^{\\text{net}} = \\mathbf{0} \\implies \\mathbf{r}_i(t+\\Delta t) = \\mathbf{r}_i(t) + \\mathbf{v}_i\\Delta t; \\qquad \\mathbf{F}_{\\text{tot}}^{\\text{ext}} = \\mathbf{0} \\implies \\mathbf{R}_{\\text{COM}}(t+\\Delta t) = \\mathbf{R}_{\\text{COM}}(t) + \\mathbf{V}_{\\text{COM}}\\Delta t"></div>
      </div>

      <div class="callout">
        <h4>Scientific Precision Note</h4>
        <p style="margin:0 0 8px;">
          <strong>1. COM drift is not the flying ice cube artifact:</strong> Removing <span data-latex="\\mathbf{V}_{\\text{COM}}"></span> prevents rigid-body translational drift,
          but COM drift alone is not the <em>flying ice cube</em> effect. The flying ice cube artifact (Harvey, Tan, &amp; Cheatham, 1998) occurs specifically when repeated global velocity rescaling drains kinetic energy out of high-frequency internal vibrational modes into zero-frequency translational and rotational modes.
        </p>
        <p style="margin:0;">
          <strong>2. Individual free flight vs. COM motion:</strong> Straight-line motion of an individual particle <span data-latex="\\mathbf{r}_i(t+\\Delta t) = \\mathbf{r}_i(t) + \\mathbf{v}_i\\Delta t"></span> requires <strong>zero net force on that particle</strong> (<span data-latex="\\mathbf{F}_i^{\\text{net}} = \\mathbf{F}_i^{\\text{int}} + \\mathbf{F}_i^{\\text{ext}} = \\mathbf{0}"></span>). By contrast, <span data-latex="\\mathbf{R}_{\\text{COM}}(t+\\Delta t) = \\mathbf{R}_{\\text{COM}}(t) + \\mathbf{V}_{\\text{COM}}\\Delta t"></span> holds whenever the <strong>net external force vanishes</strong> (<span data-latex="\\mathbf{F}_{\\text{tot}}^{\\text{ext}} = \\mathbf{0}"></span>) and internal forces obey Newton's third law, even if particles accelerate under internal interactions.
        </p>
      </div>
    </section>

    <section class="section" id="sec-diagrams">
      <h2>2. Interactive Scientific Diagrams</h2>
      <div id="diagram-com-lever"></div>
      <div id="diagram-frame-comp"></div>
    </section>

    <section class="section" id="sec-predictions">
      <h2>3. Pre-Simulation Predictions</h2>
      <p>Record your predictions <strong>before</strong> running the Game-Anything lab below. Saved automatically in your browser.</p>
      <div id="predictions-container"></div>
    </section>

    <section class="section" id="sec-lab">
      <h2>4. Interactive Simulation Lab: Phase-Space Bench (Game-Anything)</h2>
      <p>
        Use the embedded Game-Anything instrument to prepare zero-drift microstates (<span data-latex="\\mathbf{P}_{\\text{tot}} = \\mathbf{0}"></span>) across heterogeneous atomic masses and verify them with a 100 fs free-flight check.
      </p>
      <div class="lab-shell">
        <div class="lab-toolbar">
          <div class="lab-toolbar-group">
            <label for="lab-tier"><strong>Tier:</strong></label>
            <select id="lab-tier">
              <option value="1">Tier 1 — 1D Momentum Balance</option>
              <option value="2">Tier 2 — 2D COM + Momentum</option>
              <option value="3">Tier 3 — 3-Atom Cluster</option>
            </select>
            <label for="lab-seed"><strong>Seed:</strong></label>
            <select id="lab-seed">
              <option value="1">Seed 1</option>
              <option value="2">Seed 2</option>
              <option value="3">Seed 3</option>
              <option value="100001">Seed 100001</option>
            </select>
            <button type="button" class="btn-chip" id="lab-reload">Reload Lab</button>
          </div>
          <div class="lab-toolbar-group">
            <a class="btn-chip" id="lab-popout" href="/games/lesson-01-phase-space/game/index.html?difficulty=1&seed=1" target="_blank" rel="noopener">Open Full Tab</a>
          </div>
        </div>
        <iframe id="ga-lab-frame" title="Phase-Space Bench Game-Anything Lab" src="/games/lesson-01-phase-space/game/index.html?difficulty=1&seed=1"></iframe>
      </div>
      <div class="pred-card">
        <h3>Lab Observation Log</h3>
        <p>Summarize what you observed when toggling momentum vectors (<code>p = m·v</code>) and running the 100 fs free-flight check.</p>
        <textarea class="notebook-input" id="lab-notes" placeholder="Record your experimental observations here..."></textarea>
        <div class="pred-actions">
          <button type="button" class="btn-chip" id="save-lab-notes">Save Observation</button>
          <span class="save-badge" id="lab-notes-status"></span>
        </div>
      </div>
    </section>

    <section class="section" id="sec-exercise">
      <h2>5. Independent Python Programming Exercise 01</h2>
      <div class="callout info">
        <h4>Educational Starter Code vs. Your Implementation</h4>
        <p style="margin:0;">
          The academy provides starter skeletons (<code>NotImplementedError</code> stubs) and unit tests in <code>exercises/lesson_01/</code>.
          You implement the physics and NumPy code independently—the assistant will review your code without auto-solving it.
        </p>
      </div>
      <p>Edit <code>exercises/lesson_01/atomic_state.py</code> to implement:</p>
      <table class="unit-table">
        <thead>
          <tr><th>Symbol</th><th>Signature / Contract</th><th>Physical Quantity</th></tr>
        </thead>
        <tbody>
          <tr><td><code>AtomicSystem</code></td><td>Dataclass validation in <code>__post_init__</code></td><td>Normalize <code>float64</code> arrays, validate shapes <code>(N,)</code> / <code>(N, 3)</code>, finiteness, and <span data-latex="m_i > 0"></span></td></tr>
          <tr><td><code>total_mass</code></td><td><code>(masses) -&gt; float</code></td><td><span data-latex="M = \\sum_i m_i"></span></td></tr>
          <tr><td><code>center_of_mass</code></td><td><code>(positions, masses) -&gt; (3,)</code></td><td><span data-latex="\\mathbf{R}_{\\text{COM}}"></span></td></tr>
          <tr><td><code>momenta</code></td><td><code>(velocities, masses) -&gt; (N, 3)</code></td><td><span data-latex="\\mathbf{p}_i = m_i \\mathbf{v}_i"></span></td></tr>
          <tr><td><code>total_momentum</code></td><td><code>(velocities, masses) -&gt; (3,)</code></td><td><span data-latex="\\mathbf{P}_{\\text{tot}}"></span></td></tr>
          <tr><td><code>center_of_mass_velocity</code></td><td><code>(velocities, masses) -&gt; (3,)</code></td><td><span data-latex="\\mathbf{V}_{\\text{COM}}"></span></td></tr>
          <tr><td><code>remove_com_drift</code></td><td><code>(velocities, masses) -&gt; (N, 3)</code></td><td><span data-latex="\\mathbf{v}_i' = \\mathbf{v}_i - \\mathbf{V}_{\\text{COM}}"></span> (new array, no mutation)</td></tr>
          <tr><td><code>free_flight_step</code></td><td><code>(positions, velocities, dt_fs) -&gt; (N, 3)</code></td><td><span data-latex="\\mathbf{r}_i(t+\\Delta t) = \\mathbf{r}_i(t) + \\mathbf{v}_i\\Delta t"></span> (new array)</td></tr>
        </tbody>
      </table>
      <pre class="cmd-block">python3 -m unittest -v exercises/lesson_01/test_atomic_state.py</pre>
    </section>

    <section class="section" id="sec-refs">
      <h2>6. Scientific References &amp; Research Notes</h2>
      <ul class="ref-list">
        <li>Goldstein, H., Poole, C., &amp; Safko, J. (2002). <em>Classical Mechanics</em> (3rd ed.). Addison-Wesley, Ch. 1.</li>
        <li>Frenkel, D., &amp; Smit, B. (2002). <em>Understanding Molecular Simulation</em> (2nd ed.). Academic Press, Ch. 3.</li>
        <li>Allen, M. P., &amp; Tildesley, D. J. (2017). <em>Computer Simulation of Liquids</em> (2nd ed.). Oxford University Press, Ch. 3.</li>
        <li>Tuckerman, M. E. (2010). <em>Statistical Mechanics: Theory and Molecular Simulation</em>. Oxford University Press, Ch. 1.</li>
        <li>Harvey, S. C., Tan, R. K.-Z., &amp; Cheatham, T. E. (1998). The flying ice cube: Velocity rescaling in molecular dynamics leads to violation of energy equipartition. <em>J. Comput. Chem.</em>, 19(7), 726–740.</li>
        <li>NIST CODATA 2022 Fundamental Physical Constants &amp; IUPAC/CIAAW Standard Atomic Weights.</li>
      </ul>
      <div class="pred-card">
        <h3>Research Notes</h3>
        <textarea class="notebook-input" id="research-notes" placeholder="Questions, derivations, or ideas connecting Lesson 01 to future MD research..."></textarea>
        <div class="pred-actions">
          <button type="button" class="btn-chip" id="save-research-notes">Save Research Notes</button>
          <span class="save-badge" id="research-notes-status"></span>
        </div>
      </div>
    </section>
  `;

  // Render KaTeX equations
  renderMath(main);

  // Initialize interactive diagrams
  initComLeverDiagram(main.querySelector('#diagram-com-lever'), () => {
    appState.milestones.diagrams = true;
    saveState();
    updateProgressUI();
  });
  initFrameComparisonDiagram(main.querySelector('#diagram-frame-comp'), () => {
    appState.milestones.diagrams = true;
    saveState();
    updateProgressUI();
  });

  // Render prediction cards
  const predContainer = main.querySelector('#predictions-container');
  LESSON_01_PREDICTIONS.forEach((pred) => {
    const card = document.createElement('div');
    card.className = 'pred-card';
    card.innerHTML = `
      <h3>${pred.title}</h3>
      <p>${pred.prompt}</p>
      <textarea class="notebook-input" id="${pred.id}-input" placeholder="Write your prediction before running the simulation..."></textarea>
      <div class="pred-actions">
        <button type="button" class="btn-chip" data-save-pred="${pred.id}">Save Prediction</button>
        <span class="save-badge" id="${pred.id}-status"></span>
      </div>
      <details class="hint-box">
        <summary>How to test this in the lab</summary>
        <p style="margin:6px 0 0;">${pred.testHint}</p>
      </details>
    `;
    const input = card.querySelector(`#${pred.id}-input`);
    input.value = appState.predictions[pred.id] || '';
    card.querySelector(`[data-save-pred="${pred.id}"]`).addEventListener('click', () => {
      appState.predictions[pred.id] = input.value.trim();
      const anyFilled = Object.values(appState.predictions).some((v) => v.length > 0);
      if (anyFilled) appState.milestones.predictions = true;
      saveState();
      updateProgressUI();
      card.querySelector(`#${pred.id}-status`).textContent = 'Saved';
    });
    predContainer.appendChild(card);
  });

  // Game-Anything iframe controls
  const tierSel = main.querySelector('#lab-tier');
  const seedSel = main.querySelector('#lab-seed');
  const iframe = main.querySelector('#ga-lab-frame');
  const popout = main.querySelector('#lab-popout');
  tierSel.value = appState.labTier || '1';
  seedSel.value = String(appState.labSeed || 1);

  function syncLabUrl() {
    const url = `/games/lesson-01-phase-space/game/index.html?difficulty=${tierSel.value}&seed=${seedSel.value}`;
    iframe.src = url;
    popout.href = url;
    appState.labTier = tierSel.value;
    appState.labSeed = Number(seedSel.value);
    saveState();
  }

  tierSel.addEventListener('change', syncLabUrl);
  seedSel.addEventListener('change', syncLabUrl);
  main.querySelector('#lab-reload').addEventListener('click', syncLabUrl);
  syncLabUrl();

  // Notes persistence
  const labNotes = main.querySelector('#lab-notes');
  labNotes.value = appState.labNotes || '';
  main.querySelector('#save-lab-notes').addEventListener('click', () => {
    appState.labNotes = labNotes.value;
    if (labNotes.value.trim().length > 0) appState.milestones.lab = true;
    saveState();
    updateProgressUI();
    main.querySelector('#lab-notes-status').textContent = 'Saved';
  });

  const resNotes = main.querySelector('#research-notes');
  resNotes.value = appState.researchNotes || '';
  main.querySelector('#save-research-notes').addEventListener('click', () => {
    appState.researchNotes = resNotes.value;
    saveState();
    main.querySelector('#research-notes-status').textContent = 'Saved';
  });
}

function renderMain() {
  const lesson = MODULE_1_LESSONS.find((l) => l.id === appState.activeLessonId) || MODULE_1_LESSONS[0];
  if (lesson.status === 'locked') {
    renderLockedLesson(lesson);
  } else {
    renderLesson01();
  }
}

['predictions', 'diagrams', 'lab', 'exercise'].forEach((k) => {
  const cb = document.getElementById(`ms-${k}`);
  cb.addEventListener('change', () => {
    appState.milestones[k] = cb.checked;
    saveState();
    updateProgressUI();
  });
});

updateProgressUI();
renderSidebar();
renderMain();
