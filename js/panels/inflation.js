/* Panel: cosmic inflation — slow-roll dynamics, horizon problem, n_s–r predictions */
(() => {
  const P = { id: 'inflation', title: 'Inflation' };
  const MPL = 2.435e18, AS = 2.1e-9;                       // reduced Planck mass [GeV], scalar amplitude
  const c23 = Math.sqrt(2 / 3), FN = 7;
  const MODELS = {
    quad: { name: 'Quadratic φ²', V: p => 0.5 * p * p, dV: p => p, ddV: () => 1, phiEnd: () => Math.SQRT2, xr: [0, 1.15], col: 1 },
    quart: { name: 'Quartic φ⁴', V: p => p ** 4 / 4, dV: p => p ** 3, ddV: p => 3 * p * p, phiEnd: () => 2 * Math.SQRT2, xr: [0, 1.15], col: 3 },
    staro: { name: 'Starobinsky (R²)', V: p => (1 - Math.exp(-c23 * p)) ** 2, dV: p => 2 * c23 * Math.exp(-c23 * p) * (1 - Math.exp(-c23 * p)),
      ddV: p => { const y = Math.exp(-c23 * p); return 2 * c23 * c23 * y * (2 * y - 1); },
      phiEnd: () => { const y = Math.SQRT2 / (2 * c23 + Math.SQRT2); return -Math.log(y) / c23; }, xr: [-0.5, 1.15], col: 0 },
    natural: { name: 'Natural inflation (f=7)', V: p => 1 + Math.cos(p / FN), dV: p => -Math.sin(p / FN) / FN, ddV: p => -Math.cos(p / FN) / (FN * FN),
      phiEnd: () => 2 * FN * Math.atan(Math.SQRT2 * FN), xr: [0, Math.PI * FN], col: 2 },
  };
  let model = 'staro', Ntot = 66, Nstar = 57, anim = 0, raf = 0, dyn = null, last = 0, playing = true;

  const eps = (m, p) => 0.5 * (m.dV(p) / m.V(p)) ** 2, eta = (m, p) => m.ddV(p) / m.V(p);
  // slow-roll field value N e-folds before the end of inflation (integrate backwards from eps=1)
  function phiAt(m, N) {
    let p = m.phiEnd(), n = 400, h = N / n;
    const f = q => m.dV(q) / m.V(q);
    for (let i = 0; i < n; i++) {
      const k1 = f(p), k2 = f(p + h / 2 * k1), k3 = f(p + h / 2 * k2), k4 = f(p + h * k3);
      p += h / 6 * (k1 + 2 * k2 + 2 * k3 + k4);
    }
    return p;
  }
  function predict(m, N) {
    const p = phiAt(m, N), e = eps(m, p), h = eta(m, p);
    return { phi: p, eps: e, ns: 1 - 6 * e + 2 * h, r: 16 * e };
  }
  // full (non slow-roll) field evolution in e-folds N:  phi'' = -(3 - phi'^2/2) (phi' + V'/V)
  function evolve(m, N0) {
    const ph0 = phiAt(m, N0), f = (p, y) => [y, -(3 - 0.5 * y * y) * (y + m.dV(p) / m.V(p))];
    let p = ph0, y = -m.dV(p) / m.V(p), N = 0; const h = 0.02, out = { N: [0], phi: [p], eps: [0.5 * y * y], Nend: null };
    for (let i = 0; i < (N0 + 6) / h; i++) {
      const a = f(p, y), b = f(p + h / 2 * a[0], y + h / 2 * a[1]), c = f(p + h / 2 * b[0], y + h / 2 * b[1]), d = f(p + h * c[0], y + h * c[1]);
      p += h / 6 * (a[0] + 2 * b[0] + 2 * c[0] + d[0]); y += h / 6 * (a[1] + 2 * b[1] + 2 * c[1] + d[1]); N += h;
      out.N.push(N); out.phi.push(p); out.eps.push(0.5 * y * y);
      if (out.Nend === null && 0.5 * y * y >= 1) out.Nend = N;
      if (out.Nend !== null && N > out.Nend + 3) break;
    }
    return out;
  }

  P.init = (root) => {
    root.innerHTML = `
      <h2>Cosmic inflation</h2>
      <div class="explain plain"><h4>The first split-second</h4>
        <p>Why is the universe so smooth, so flat, and filled with ripples of just the right size? The leading answer is <b>inflation</b>: for a tiny fraction of a second (~10⁻³⁶ s) space expanded exponentially, doubling in size again and again (<i>e</i>-folds), stretching a microscopic region to far beyond today's observable universe. Quantum fluctuations were stretched into the density ripples that later became galaxies.</p>
        <p>In the simplest versions, a field φ slowly "rolls" down a hill of potential energy V(φ). While it rolls slowly its energy acts like a super-strong dark energy; when the slope steepens, inflation ends and the energy turns into the hot soup of the Big Bang. The <i>shape</i> of the hill determines the pattern of the ripples (n<sub>s</sub>) and how many gravitational waves are made (r), and we can test that with the CMB.</p>
        <p><b>Try this:</b></p><ul><li>Choose different "hills" and watch the n<sub>s</sub>–r diagram: the quadratic and quartic hills are in tension with the data; Starobinsky fits well.</li><li>Drop the number of e-folds below the minimum shown: the whole observable universe no longer fits inside one causal patch.</li><li>Press ▶ to watch the field roll and inflation end.</li></ul></div>
      <div class="stats" id="in_stats"></div>
      <div class="row c2">
        <div class="card"><h3>The inflaton rolls down its potential</h3><div class="sub">Potential energy V(φ), normalised. Field values in reduced Planck units.</div>
          <div class="plain how"><b>How to read this:</b> The curve is the "hill". The dot is the field. It rolls extremely slowly at first (inflation), then speeds up near the bottom/steep part, which marks the end of inflation.</div>
          <div class="plot" id="in_v"></div>
          <div class="btns"><button class="btn" id="in_play">❚❚ Pause</button><button class="btn" id="in_rst">⟲ Restart</button><span class="note" id="in_info"></span></div>
          <div class="row c2" style="margin:6px 0 0"><div id="in_c0"></div><div id="in_c1"></div></div>
          <div class="row c2" style="margin:0"><div id="in_c2"></div><div id="in_c3"></div></div></div>
        <div class="card"><h3>Slow-roll parameter ε during inflation</h3><div class="sub">Inflation lasts while ε &lt; 1 (accelerated expansion). x-axis: e-folds of expansion since the start.</div>
          <div class="plain how"><b>How to read this:</b> ε measures how "steep" the hill is. It stays tiny for ~60 e-folds (the universe grows by e⁶⁰ ≈ 10²⁶), then crosses 1 (dashed line), and inflation ends.</div>
          <div class="plot" id="in_e"></div></div>
      </div>
      <div class="row c2">
        <div class="card"><h3>The horizon problem and how inflation solves it</h3><div class="sub">Comoving Hubble radius c/(aH) vs scale factor. A scale is "causally connected" when it is smaller than this radius.</div>
          <div class="plain how"><b>How to read this:</b> Blue line: the size of region that can influence itself. Before inflation, today's whole observable universe (grey line) was far too big to be in contact with itself, yet the CMB is uniform. Inflation makes the blue line plunge, so at the start the whole patch <i>was</i> in contact. It later reappears once inflation ends.</div>
          <div class="plot tall" id="in_h"></div></div>
        <div class="card"><h3>Predictions vs observations: spectral tilt n<sub>s</sub> and tensor ratio r</h3><div class="sub">Each curve spans N* = 45–65 e-folds; dot = your N*. Shaded: approximate current bounds (Planck + BICEP/Keck).</div>
          <div class="plain how"><b>How to read this:</b> n<sub>s</sub> (left-right) tells how ripple strength changes with size; r (up-down) tells the amount of gravitational waves from inflation. The shaded box is what's allowed by observations. Models passing through the box are viable.</div>
          <div class="plot tall" id="in_n"></div></div>
      </div>
      <div class="row"><div class="card"><h3>Primordial power spectra</h3><div class="sub">Dimensionless power of scalar (density) and tensor (gravitational-wave) fluctuations versus wavenumber, for the selected model.</div>
        <div class="plain how"><b>How to read this:</b> The scalar ripples are almost the same strength on all scales (almost flat), but very slightly weaker on small scales (n<sub>s</sub> &lt; 1), which is a smoking-gun prediction of slow-roll inflation. Tensor waves are weaker still by a factor r.</div>
        <div class="plot" id="in_p"></div></div></div>`;
    const add = (id, c) => root.querySelector(id).appendChild(c);
    const sel = UI.el(`<div class="ctrl"><label>Potential V(φ)</label><select style="width:100%">${Object.entries(MODELS).map(([k, m]) => `<option value="${k}" ${k === model ? 'selected' : ''}>${m.name}</option>`).join('')}</select></div>`);
    sel.querySelector('select').onchange = e => { model = e.target.value; P.render(UI.state); };
    add('#in_c0', sel);
    add('#in_c1', UI.ctrl('', 'Total e-folds N', 30, 90, 1, Ntot, v => v, v => { Ntot = v; P.render(UI.state); }));
    add('#in_c2', UI.ctrl('', 'N* (CMB scales left horizon)', 45, 65, 1, Nstar, v => v, v => { Nstar = v; P.render(UI.state); }));
    root.querySelector('#in_play').onclick = e => { playing = !playing; e.target.textContent = playing ? '❚❚ Pause' : '▶ Play'; if (playing) loop(); };
    root.querySelector('#in_rst').onclick = () => { anim = 0; };
  };

  P.render = (p) => {
    const m = MODELS[model], pr = predict(m, Nstar);
    dyn = evolve(m, Ntot);
    const r = pr.r, Hinf = Math.PI * MPL * Math.sqrt(AS * r / 2), Einf = Math.pow(3 * Math.PI ** 2 * AS * r / 2, 0.25) * MPL;
    const h0 = 2.1332e-44 * p.H0;                              // H0 in GeV
    const Hr = Hinf / h0, lAend = 0.25 * Math.log(p.Or) + 0.5 * Math.log(1 / Hr);          // ln a_end (instant reheating)
    const lam = 14200, dH = Cosmo.C_KMS / p.H0;                // observable universe radius, c/H0  [Mpc]
    const Nmin = lAend + Math.log(Hr * lam / dH);
    document.getElementById('in_stats').innerHTML =
      UI.stat('Spectral tilt n<sub>s</sub>', pr.ns.toFixed(4)) + UI.stat('Tensor ratio r', pr.r < 0.01 ? pr.r.toFixed(4) : pr.r.toFixed(3)) +
      UI.stat('Energy scale V<sup>1/4</sup>', (Einf / 1e16).toFixed(2), '×10¹⁶ GeV') + UI.stat('Hubble rate H<sub>inf</sub>', (Hinf / 1e13).toFixed(2), '×10¹³ GeV') +
      UI.stat('Min. e-folds needed', Nmin.toFixed(0)) + UI.stat('Horizon problem', Ntot >= Nmin ? '✓ solved' : '✗ unsolved');

    // potential + path
    const xs = [], vs = [];
    const top = model === 'natural' ? Math.PI * FN : Math.max(dyn.phi[0], phiAt(m, 70)) * 1.12;
    const bot = model === 'staro' ? -1 : 0;
    for (let i = 0; i <= 200; i++) { const x = bot + (top - bot) * i / 200; xs.push(x); vs.push(m.V(x)); }
    const vmax = Math.max(...vs);
    P._xs = xs; P._vs = vs.map(v => v / vmax); P._vmax = vmax;
    UI.plot('in_v', [
      { x: xs, y: P._vs, name: 'V(φ)', line: { color: UI.COL[m.col], width: 2.5 }, hovertemplate: 'φ=%{x:.2f}<br>V/Vmax=%{y:.2f}<extra></extra>' },
      { x: [dyn.phi[0]], y: [m.V(dyn.phi[0]) / vmax], mode: 'markers', name: 'field', marker: { color: UI.COL[4], size: 13, line: { color: UI.T.surf, width: 2 } }, hoverinfo: 'skip' },
      { x: [m.phiEnd()], y: [m.V(m.phiEnd()) / vmax], mode: 'markers+text', text: ['end of inflation'], textposition: 'top right', name: 'ε = 1', marker: { color: UI.T.txt2, size: 8, symbol: 'diamond' }, textfont: { color: UI.T.txt2, size: 11 }, hoverinfo: 'skip' },
    ], { xaxis: { title: 'field value φ [M_Pl]' }, yaxis: { title: 'V / V_max', rangemode: 'tozero' }, showlegend: false });
    UI.plot('in_e', [
      { x: dyn.N, y: dyn.eps.map(e => Math.max(e, 1e-12)), line: { color: UI.COL[1], width: 2.5 }, name: 'ε', hovertemplate: 'N=%{x:.1f}<br>ε=%{y:.3g}<extra></extra>' },
    ], { xaxis: { title: 'e-folds since start of inflation' }, yaxis: { title: 'ε  (log scale)', type: 'log' }, showlegend: false,
      shapes: [{ type: 'line', xref: 'paper', x0: 0, x1: 1, y0: 1, y1: 1, line: { color: UI.T.txt2, dash: 'dash' } }] });

    // horizon diagram
    const lA = lAend, lS = lAend - Ntot, xsA = [], yH = [];
    for (let i = 0; i <= 260; i++) {
      const la = (lS - 6) + (Math.log(10) * 1.2 - (lS - 6)) * i / 260;     // ln a from before inflation to a~16
      const a = Math.exp(la);
      xsA.push(la / Math.LN10);
      let rH;
      if (la < lS) rH = (dH / Hr) / Math.exp(lS) * Math.exp(la - lS);         // pre-inflation: radiation-like, R_H grows with a
      else if (la < lA) rH = (dH / Hr) / a;                                   // inflation: H const, R_H = c/(a H)
      else rH = dH / (a * Cosmo.E(p, a));
      yH.push(Math.log10(rH));
    }
    const il = lS / Math.LN10, el = lA / Math.LN10;
    UI.plot('in_h', [
      { x: xsA, y: yH, name: 'comoving Hubble radius', line: { color: UI.COL[0], width: 2.5 }, hovertemplate: 'log a=%{x:.1f}<br>log R=%{y:.1f}<extra></extra>' },
      { x: [xsA[0], xsA[xsA.length - 1]], y: [Math.log10(lam), Math.log10(lam)], name: 'today\'s observable universe', line: { color: UI.T.ref, dash: 'dash', width: 2 }, hoverinfo: 'skip' },
    ], { xaxis: { title: 'log₁₀ scale factor a  (0 = today)' }, yaxis: { title: 'log₁₀ comoving size [Mpc]' },
      shapes: [{ type: 'rect', xref: 'x', yref: 'paper', x0: il, x1: el, y0: 0, y1: 1, fillcolor: UI.COL[3], opacity: 0.15, line: { width: 0 } }],
      annotations: [{ x: (il + el) / 2, xref: 'x', yref: 'paper', y: 0.97, text: 'inflation', showarrow: false, font: { color: UI.T.txt, size: 12 } }] });

    // n_s - r plane
    const Ns = Cosmo.linspace(45, 65, 11), traces = [];
    for (const [k, mm] of Object.entries(MODELS)) {
      const pts = Ns.map(n => predict(mm, n));
      traces.push({ x: pts.map(q => q.ns), y: pts.map(q => q.r), name: mm.name, mode: 'lines', line: { color: UI.COL[mm.col], width: k === model ? 3.5 : 1.8 }, hovertemplate: `${mm.name}<br>n_s=%{x:.4f}<br>r=%{y:.4f}<extra></extra>` });
    }
    traces.push({ x: [pr.ns], y: [pr.r], mode: 'markers', name: 'your N*', marker: { color: UI.T.txt, size: 11, line: { color: UI.COL[m.col], width: 3 } }, hovertemplate: 'n_s=%{x:.4f}<br>r=%{y:.4f}<extra>your N*</extra>' });
    UI.plot('in_n', traces, { xaxis: { title: 'spectral tilt n_s', range: [0.93, 0.985] }, yaxis: { title: 'tensor-to-scalar ratio r', type: 'log', range: [-3.5, 0] },
      shapes: [{ type: 'rect', xref: 'x', yref: 'y', x0: 0.9565, x1: 0.9733, y0: 1e-4, y1: 0.036, fillcolor: UI.COL[2], opacity: 0.22, line: { width: 0 } }],
      annotations: [{ x: 0.9649, y: Math.log10(0.0016), xref: 'x', yref: 'y', text: 'allowed (2σ, approx.)', showarrow: false, font: { size: 11, color: UI.T.txt } }] });

    // primordial spectra
    const ks = Cosmo.logspace(1e-4, 1, 100), nt = -pr.r / 8;
    UI.plot('in_p', [
      { x: ks, y: ks.map(k => AS), name: 'scale-invariant (n_s = 1)', line: { color: UI.T.ref, dash: 'dash', width: 1.5 }, hoverinfo: 'skip' },
      { x: ks, y: ks.map(k => AS * Math.pow(k / 0.05, pr.ns - 1)), name: 'scalar (density) Δ²_s', line: { color: UI.COL[0], width: 2.5 }, hovertemplate: 'k=%{x:.2g}/Mpc<br>%{y:.3e}<extra>scalar</extra>' },
      { x: ks, y: ks.map(k => pr.r * AS * Math.pow(k / 0.05, nt)), name: 'tensor (gravitational waves) Δ²_t', line: { color: UI.COL[1], width: 2.5 }, hovertemplate: 'k=%{x:.2g}/Mpc<br>%{y:.3e}<extra>tensor</extra>' },
    ], { xaxis: { title: 'wavenumber k [1/Mpc]  (small k = large scales)', type: 'log' }, yaxis: { title: 'Δ²(k)', type: 'log', range: [-14, -7.5] } });
    anim = 0; last = 0;
  };

  function loop() {
    cancelAnimationFrame(raf);
    if (!playing || !dyn) return;
    const m = MODELS[model], total = dyn.N.length;
    anim += Math.max(1, total / 400);
    if (anim >= total) anim = 0;
    const i = Math.min(total - 1, anim | 0), pl = document.getElementById('in_v');
    if (pl && pl.data && i !== last) { last = i; Plotly.restyle(pl, { x: [[dyn.phi[i]]], y: [[m.V(dyn.phi[i]) / P._vmax]] }, [1]); }
    const inf = dyn.Nend !== null && dyn.N[i] >= dyn.Nend;
    document.getElementById('in_info').textContent = `e-folds: ${dyn.N[i].toFixed(1)} · a grew ×${Math.exp(dyn.N[i]).toExponential(1)} · ${inf ? 'inflation ended' : 'inflating'}`;
    raf = requestAnimationFrame(loop);
  }
  P.dbg = () => ({ predict, phiAt, MODELS });
  P.show = () => { if (playing) loop(); };
  P.hide = () => cancelAnimationFrame(raf);
  UI.register(P);
})();
