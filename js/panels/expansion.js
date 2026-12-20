/* Panel 1: expansion history & Friedmann equations */
(() => {
  const P = { id: 'expansion', title: 'Expansion', raf: 0, playing: false, tview: 0, hist: null };
  const EDS = { ...Cosmo.PLANCK, Om: 1, OL: 0, Or: 0 };
  let cv, ctx, tslider;

  P.init = (root) => {
    root.innerHTML = `
      <h2>Expansion of the universe</h2>
      <p class="lead">The scale factor a(t) solves the Friedmann equation H² = H₀²·E(a)². Drag the cosmic-time slider (or press play) and watch comoving galaxies drift apart while a photon's wavelength stretches with a.</p>
      <div class="explain plain"><h4>How the universe grows</h4><p>Space has been stretching since the Big Bang. The <b>scale factor a</b> tracks the size of the universe relative to today: a = 1 now, a = 0.5 when every distance was half as large. Matter (including invisible dark matter) pulls and slows the stretching, while dark energy pushes and speeds it up. Which one wins depends on the recipe of ingredients, and that recipe decides the universe's past and its future.</p><p><b>Try this:</b></p><ul><li>Press <i>Einstein–de Sitter</i> (matter only): expansion keeps slowing but never stops.</li><li>Press <i>Closed (Ωm=2)</i>: gravity wins, expansion halts and the universe collapses in a "Big Crunch".</li><li>Push w₀ below −1 on the left: dark energy grows and the universe ends in a "Big Rip".</li></ul></div>
      <div class="stats" id="ex_stats"></div>
      <div class="row c2">
        <div class="card"><h3>Scale factor a(t)</h3><div class="sub">Time measured from today (0 = now). Dashed: Einstein–de Sitter</div><div class="plain how"><b>How to read this:</b> The curve is the size of the universe over time (0 on the left axis of time = today). The steeper the curve, the faster the stretching. A curve that bends <i>upward</i> on the right means the expansion is speeding up. Grey dashed: a universe with matter only.</div><div class="plot tall" id="ex_a"></div></div>
        <div class="card"><h3>Expanding space</h3><div class="sub">Comoving grid of galaxies at the selected epoch</div>
          <div class="plain how"><b>How to read this:</b> Drag the slider: each dot is a galaxy. They are not flying through space; the space between them is stretching. The wave at the bottom is a light wave whose wavelength stretches with the universe, which is why distant light looks redder (redshift).</div>
          <canvas id="ex_cv" width="640" height="380"></canvas>
          <div class="btns"><button class="btn" id="ex_play">▶ Play</button><span id="ex_info" class="note"></span></div>
          <div class="ctrl"><label>Cosmic time<b id="ex_tv"></b></label><input type="range" id="ex_t" min="0" max="1000" value="0"></div>
        </div>
      </div>
      <div class="row c2">
        <div class="card"><h3>Density parameters Ω<sub>i</sub>(a)</h3><div class="sub">Which component dominates at each epoch</div><div class="plain how"><b>How to read this:</b> Each line shows how much of the universe's energy is in one ingredient. Radiation (teal) ruled the first ~50,000 years, matter (blue) took over, and dark energy (orange) is taking over now. The dotted line marks today.</div><div class="plot" id="ex_om"></div></div>
        <div class="card"><h3>Hubble parameter H(z) &amp; deceleration q(z)</h3><div class="sub">q &lt; 0 means accelerating expansion</div><div class="plain how"><b>How to read this:</b> Blue: how fast space was expanding in the past (more distant = further back in time). Orange: the "deceleration" q. When it dips below zero, the expansion is accelerating.</div><div class="plot" id="ex_h"></div></div>
      </div>`;
    cv = root.querySelector('#ex_cv'); ctx = cv.getContext('2d');
    tslider = root.querySelector('#ex_t');
    tslider.oninput = () => { P.tview = +tslider.value / 1000; draw(); };
    root.querySelector('#ex_play').onclick = (e) => {
      P.playing = !P.playing; e.target.textContent = P.playing ? '❚❚ Pause' : '▶ Play';
      if (P.playing) loop();
    };
  };

  // visible range of the history: from a=0.02 up to a=min(aMax, 3)
  function range(h) {
    const n = h.nExp;
    const aTop = Math.min(3, h.aMax === Infinity ? 3 : h.aMax);
    const a = h.a, t = h.t;
    let t0 = Cosmo.interp(a.slice(0, n), t.slice(0, n), 0.02), t1;
    if (h.bounded) t1 = t[t.length - 1] * 0.999;
    else t1 = Cosmo.interp(a.slice(0, n), t.slice(0, n), aTop);
    return [t0, t1];
  }
  const aAt = (h, t) => {                              // a at cosmic time t (works on recollapse branch)
    const ts = h.t, as = h.a;
    if (h.bounded) { // t is monotonic in the concatenated arrays
      return Cosmo.interp(ts, as, t);
    }
    return Cosmo.interp(ts, as, t);
  };

  function loop() {
    if (!P.playing) return;
    P.tview += 0.002; if (P.tview > 1) P.tview = 0;
    tslider.value = P.tview * 1000; draw();
    P.raf = requestAnimationFrame(loop);
  }

  function draw() {
    const h = P.hist; if (!h) return;
    const [t0, t1] = range(h);
    // exponential time map so early epochs aren't squeezed
    const t = t0 + (t1 - t0) * P.tview;
    const a = aAt(h, t);
    const W = cv.width, H = cv.height;
    ctx.fillStyle = '#05070b'; ctx.fillRect(0, 0, W, H);
    const rng = Cosmo.rng(7);
    const nx = 13, ny = 7, scale = Math.min(a, 3) / 1;   // grid spacing proportional to a
    const sp = 38 * scale;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H - 70); ctx.clip();
    for (let i = -nx; i <= nx; i++) for (let j = -ny; j <= ny; j++) {
      const jx = (rng.u() - .5) * .5, jy = (rng.u() - .5) * .5;
      const x = W / 2 + (i + jx) * sp, y = (H - 70) / 2 + (j + jy) * sp;
      if (x < -5 || x > W + 5 || y < -5 || y > H) continue;
      ctx.fillStyle = (i === 0 && j === 0) ? '#d28e05' : 'rgba(220,230,255,.8)';
      ctx.beginPath(); ctx.arc(x, y, (i === 0 && j === 0) ? 5 : 2.2, 0, 7); ctx.fill();
    }
    ctx.restore();
    // photon: wavelength proportional to a
    const lam = 28 * Math.max(a, 0.02) / 1;
    ctx.strokeStyle = a < 1 ? '#338ced' : '#e76624'; ctx.lineWidth = 2; ctx.beginPath();
    for (let x = 10; x < W - 10; x++) {
      const y = H - 35 + 16 * Math.sin(2 * Math.PI * x / Math.max(lam, 3));
      x === 10 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.fillStyle = '#9c9c9c'; ctx.font = '12px system-ui';
    ctx.fillText('photon wavelength ∝ a', 12, H - 8);
    const tNow = h.tNow;
    document.getElementById('ex_tv').textContent = (isNaN(tNow) ? t : t - tNow).toFixed(2) + ' Gyr from now';
    document.getElementById('ex_info').textContent = `a = ${a.toFixed(3)}  ·  z = ${(1 / a - 1).toFixed(2)}  ·  t = ${t.toFixed(2)} Gyr after the Big Bang`;
    // marker on the a(t) plot
    const pl = document.getElementById('ex_a');
    if (pl.data) Plotly.relayout(pl, { shapes: [{ type: 'line', x0: t - (isNaN(tNow) ? 0 : tNow), x1: t - (isNaN(tNow) ? 0 : tNow), y0: 0, y1: 1, yref: 'paper', line: { color: '#d28e05', width: 1.5, dash: 'dot' } }] });
  }

  P.render = (p) => {
    const h = Cosmo.history(p, 1500, 60); P.hist = h;
    const out = document.getElementById('ex_stats');
    if (!h) { out.innerHTML = Cosmo.PLANCK && UI.stat('Model', 'no Big Bang'); return; }
    const q0 = Cosmo.qOfA(p, 1);
    let fate = 'expands forever';
    if (h.bounded) fate = 'Big Crunch'; else if (p.w < -1 && p.OL > 0) fate = 'Big Rip'; else if (q0 < 0 && p.OL > 0) fate = 'accelerating';
    // redshift where acceleration started
    let zacc = '—';
    for (let z = 0; z < 6; z += 0.01) if (Cosmo.qOfA(p, 1 / (1 + z)) > 0) { zacc = z.toFixed(2); break; }
    out.innerHTML = UI.stat('Age today', isNaN(h.tNow) ? '—' : h.tNow.toFixed(2), 'Gyr') +
      UI.stat('Hubble time 1/H₀', (Cosmo.GYR_H / p.H0).toFixed(1), 'Gyr') +
      UI.stat('q₀', q0.toFixed(2)) + UI.stat('Acceleration began', zacc === '—' ? '—' : 'z = ' + zacc) +
      UI.stat('Fate', fate);

    // a(t)
    const [t0, t1] = range(h);
    if (!P.started && !isNaN(h.tNow)) {                 // first view: show today
      P.started = true; P.tview = (h.tNow - t0) / (t1 - t0); tslider.value = P.tview * 1000;
    }
    const cut =(hh) => { const tn = hh.tNow, T = [], A = []; const [a0, a1] = range(hh);
      for (let i = 0; i < hh.t.length; i++) if (hh.t[i] >= a0 && hh.t[i] <= a1) { T.push(hh.t[i] - tn); A.push(hh.a[i]); } return [T, A]; };
    const [T, A] = cut(h); const he = Cosmo.history(EDS, 800, 60); const [Te, Ae] = cut(he);
    UI.plot('ex_a', [
      { x: Te, y: Ae, name: 'Einstein–de Sitter', line: { color: UI.T.ref, dash: 'dash', width: 1.5 }, hovertemplate: 't=%{x:.2f} Gyr<br>a=%{y:.3f}<extra>EdS</extra>' },
      { x: T, y: A, name: 'current model', line: { color: UI.COL[0], width: 2.5 }, hovertemplate: 't=%{x:.2f} Gyr<br>a=%{y:.3f}<extra>model</extra>' },
    ], { xaxis: { title: 't − t₀ [Gyr]' }, yaxis: { title: 'scale factor a', range: [0, Math.min(3.2, Math.max(...A) * 1.05)] }, shapes: [] });

    // Omega_i(a)
    const la = Cosmo.logspace(1e-6, h.aMax === Infinity ? 10 : Math.min(10, h.aMax * 0.999), 300);
    const om = la.map(a => Cosmo.omegas(p, a));
    UI.plot('ex_om', [
      ['r', 'radiation', 2], ['m', 'matter', 0], ['L', 'dark energy', 1], ['k', 'curvature', 3]
    ].map(([k, n, c]) => ({ x: la, y: om.map(o => o[k]), name: n, line: { color: UI.COL[c], width: 2 }, hovertemplate: `a=%{x:.3g}<br>Ω=%{y:.3f}<extra>${n}</extra>` })),
      { xaxis: { type: 'log', title: 'scale factor a' }, yaxis: { title: 'Ω_i(a)', range: [-0.1, 1.1] },
        shapes: [{ type: 'line', x0: 1, x1: 1, y0: 0, y1: 1, yref: 'paper', line: { color: UI.T.txt2, dash: 'dot' } }] });

    // H(z), q(z)
    const zs = Cosmo.linspace(0, 4, 200);
    UI.plot('ex_h', [
      { x: zs, y: zs.map(z => p.H0 * Cosmo.E(p, 1 / (1 + z))), name: 'H(z) [km/s/Mpc]', line: { color: UI.COL[0], width: 2.5 }, hovertemplate: 'z=%{x:.2f}<br>H=%{y:.1f}<extra></extra>' },
      { x: zs, y: zs.map(z => Cosmo.qOfA(p, 1 / (1 + z))), name: 'q(z)', yaxis: 'y2', line: { color: UI.COL[1], width: 2.5 }, hovertemplate: 'z=%{x:.2f}<br>q=%{y:.2f}<extra></extra>' },
    ], { xaxis: { title: 'redshift z' }, yaxis: { title: 'H(z)', rangemode: 'tozero' },
      yaxis2: { title: 'q(z)', overlaying: 'y', side: 'right', showgrid: false, zeroline: true } });
    draw();
  };
  P.hide = () => { P.playing = false; cancelAnimationFrame(P.raf); const b = document.getElementById('ex_play'); if (b) b.textContent = '▶ Play'; };
  UI.register(P);
})();
