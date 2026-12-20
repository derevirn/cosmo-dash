/* Panel: Big Bang nucleosynthesis.
   He-4 comes from an integrated neutron-proton freeze-out + decay model (calibrated once);
   D, He-3, Li-7 use published-style fitting formulas (schematic). */
(() => {
  const P = { id: 'bbn', title: 'Nucleosynthesis' };
  const Q = 1.293, B_D = 2.2246, MN = 938.9, TAU0 = 879.4, ETA_PER_WB = 273.9;
  let dNeff = 0, tau = TAU0;

  const Xeq = T => 1 / (1 + Math.exp(Q / T));
  const gstar = dN => 10.75 + 1.75 * dN;
  const tOf = (T, dN) => 1.32 * Math.sqrt(10.75 / gstar(dN)) / (T * T);                 // seconds, T in MeV
  // n<->p weak rate: massless-electron closed form (Weinberg), switched off below ~0.4 MeV where it fails (then only neutron decay acts)
  const lam = (T, tn) => { const x = Q / T; return 255 / (tn * x ** 5) * (12 + 6 * x + x * x) / (1 + (0.4 / T) ** 4); };

  // neutron fraction X_n(T) from T = 15 MeV down to 0.02 MeV (exact exponential step for the stiff relaxation)
  function npCurve(dN, tn) {
    const N = 2400, T0 = 15, T1 = 0.02, Ts = [T0], X = [Xeq(T0)];
    let x = X[0], tPrev = tOf(T0, dN);
    for (let i = 1; i <= N; i++) {
      const T = T0 * Math.exp(Math.log(T1 / T0) * i / N), Tm = Math.sqrt(Ts[i - 1] * T), t = tOf(T, dN), dt = t - tPrev;
      const L = lam(Tm, tn), kap = L + 1 / tn, xe = L * Xeq(Tm) / kap;
      x = xe + (x - xe) * Math.exp(-kap * dt);
      Ts.push(T); X.push(x); tPrev = t;
    }
    return { Ts, X, N, T0, T1 };
  }
  const Xat = (c, T) => {                                                              // interpolate X_n at temperature T
    const f = Math.log(c.T0 / T) / Math.log(c.T0 / c.T1) * c.N, i = Math.max(0, Math.min(c.N - 1, Math.floor(f))), u = f - i;
    return c.X[i] * (1 - u) + c.X[i + 1] * u;
  };
  // temperature at which deuterium stops being photodissociated (Saha: n_D ~ n_n)
  let THR = 1;                                                                         // deuterium-onset threshold (calibrated below)
  function Tnuc(eta10, c) {
    let T = 0.07;
    for (let it = 0; it < 3; it++) {
      const Xp = 1 - Xat(c, T), eta = eta10 * 1e-10;
      let lo = 0.03, hi = 0.3;
      for (let k = 0; k < 50; k++) {
        const m = 0.5 * (lo + hi), f = Xp * eta * 0.2436 * m ** 3 * 0.75 * (4 * Math.PI / (MN * m)) ** 1.5 * Math.exp(B_D / m);
        f > THR ? lo = m : hi = m;
      }
      T = 0.5 * (lo + hi);
    }
    return T;
  }
  const Yp = (eta10, c) => 2 * Xat(c, Tnuc(eta10, c));
  {                                                                                    // one-off calibration: Y_p = 0.247 for standard BBN (eta10 = 6.1)
    const c0 = npCurve(0, TAU0); let lo = Math.log(1e-7), hi = Math.log(1);
    for (let i = 0; i < 40; i++) { const m = 0.5 * (lo + hi); THR = Math.exp(m); Yp(6.1, c0) > 0.247 ? lo = m : hi = m; }
    THR = Math.exp(0.5 * (lo + hi));
  }
  function others(eta10, dN) {
    const S = Math.sqrt(1 + 7 * dN / 43), eD = Math.max(eta10 - 6 * (S - 1), 0.05), e3 = Math.max(eta10 - 3 * (S - 1), 0.05);
    const dh = 2.5e-5 * Math.pow(6.1 / eD, 1.6), he3 = 1.0e-5 * Math.pow(6.1 / e3, 0.6);
    const li = 4.9e-10 * Math.pow(e3 / 6.1, 2) + 2.2e-10 * Math.pow(Math.max(e3, 0.05), -1.5);                 // Be-7 branch + direct branch
    return { dh, he3, li };
  }
  function freezeout(dN, tn) {                                                         // T where weak rate = expansion rate
    let lo = 0.3, hi = 10;
    for (let i = 0; i < 50; i++) { const m = Math.sqrt(lo * hi); lam(m, tn) > 1 / (2 * tOf(m, dN)) ? hi = m : lo = m; }
    return Math.sqrt(lo * hi);
  }

  P.init = (root) => {
    root.innerHTML = `
      <h2>Big Bang nucleosynthesis (BBN)</h2>
      <div class="explain plain"><h4>The universe's first three minutes</h4>
        <p>One second after the Big Bang, the universe was hotter than the Sun's core. Protons and neutrons were constantly converting into each other. As it cooled, those conversions slowed and "froze out" with roughly <b>1 neutron for every 6 protons</b>. Free neutrons then slowly decay (lifetime ~15 min). Around 3 minutes in, it became cool enough for deuterium (heavy hydrogen) to survive, and in a few minutes nearly every remaining neutron got locked into <b>helium-4</b>, giving about <b>25% helium by mass</b>, plus traces of deuterium, helium-3 and lithium-7.</p>
        <p>The recipe depends on how many atoms there are per photon, so measuring today's helium and deuterium independently tells us the density of ordinary matter, and agrees with the value from the CMB. That's one of the great triumphs of the Big Bang model. (Lithium is the exception: predictions are ~3× higher than what we observe, the "lithium problem".)</p>
        <p><b>Try this:</b></p><ul><li>Raise "extra neutrino species" (ΔN<sub>eff</sub>): the universe expands faster, neutrons freeze out earlier, and more helium results.</li><li>Change Ω<sub>b</sub> on the left panel: more atoms per photon means more deuterium is burned, so D/H drops.</li><li>Lower the neutron lifetime and see helium fall.</li></ul></div>
      <div class="stats" id="bn_stats"></div>
      <div class="row c2">
        <div class="card"><h3>Neutron fraction: freeze-out and decay</h3><div class="sub">n/(n+p) versus temperature (time runs right to left). Computed from weak-interaction rates.</div>
          <div class="plain how"><b>How to read this:</b> Early on neutrons and protons convert freely, so the neutron fraction follows the dashed "equilibrium" curve downward (neutrons are heavier). Around 0.6 MeV (roughly one second in) the reactions can't keep up with the expansion and the blue curve peels off. After that only slow neutron decay lowers it, until deuterium forms (dotted line) and the surviving neutrons are locked into helium.</div>
          <div class="plot tall" id="bn_np"></div>
          <div class="row c2" style="margin:6px 0 0"><div id="bn_c1"></div><div id="bn_c2"></div></div></div>
        <div class="card"><h3>Primordial helium-4 vs baryon density</h3><div class="sub">Y<sub>p</sub> = helium mass fraction. Shaded: observed (≈0.245 ± 0.003) and the CMB baryon density.</div>
          <div class="plain how"><b>How to read this:</b> Helium barely depends on the number of atoms (the curve is shallow), so it's a robust test of the whole picture. Where the observed band (horizontal) crosses the curve should line up with the CMB value (vertical band): it does.</div>
          <div class="plot tall" id="bn_y"></div></div>
      </div>
      <div class="row c2">
        <div class="card"><h3>Deuterium, helium-3 and lithium-7 <span class="tag">fit formulas</span></h3><div class="sub">Abundance by number relative to hydrogen vs baryon density Ω<sub>b</sub>h².</div>
          <div class="plain how"><b>How to read this:</b> The classic "Schramm plot". Each element's curve is a prediction; the thin horizontal lines are measurements. Deuterium is a sensitive "baryometer": its steep curve pins down the density of ordinary matter. Lithium-7's measured value (grey) falls below the prediction.</div>
          <div class="plot tall" id="bn_el"></div></div>
        <div class="card"><h3>Helium and extra particle species</h3><div class="sub">Y<sub>p</sub> versus the number of extra relativistic species ΔN<sub>eff</sub></div>
          <div class="plain how"><b>How to read this:</b> Any extra light particle (sterile neutrinos, dark radiation…) would speed up the early expansion and raise the helium fraction. The data allow only a small ΔN<sub>eff</sub> (about 0 ± 0.3): BBN as a particle-physics lab.</div>
          <div class="plot tall" id="bn_dn"></div></div>
      </div>
      <div class="note">Y<sub>p</sub> from an integrated n/p freeze-out model, with the weak-rate cutoff and the deuterium-onset threshold calibrated once so that standard BBN gives 0.247; the D, ³He and ⁷Li curves are scaling formulas tuned to the standard-BBN values (schematic away from η₁₀ ≈ 6). Observed values: Y<sub>p</sub> ≈ 0.245±0.003, D/H ≈ (2.53±0.03)×10⁻⁵, ⁷Li/H ≈ (1.6±0.3)×10⁻¹⁰ (approximate literature values).</div>`;
    const add = (id, c) => root.querySelector(id).appendChild(c);
    add('#bn_c1', UI.ctrl('', 'Extra neutrino species ΔN_eff', 0, 3, 0.05, dNeff, v => v.toFixed(2), v => { dNeff = v; P.render(UI.state); }));
    add('#bn_c2', UI.ctrl('', 'Neutron lifetime τ_n', 840, 920, 0.5, tau, v => v.toFixed(1) + ' s', v => { tau = v; P.render(UI.state); }));
  };

  P.render = (p) => {
    const h = p.H0 / 100, wb = p.Ob * h * h, eta10 = ETA_PER_WB * wb;
    const c = npCurve(dNeff, tau), Tn = Tnuc(eta10, c), Tf = freezeout(dNeff, tau), y = Yp(eta10, c), el = others(eta10, dNeff);
    const npNuc = Xat(c, Tn) / (1 - Xat(c, Tn));
    document.getElementById('bn_stats').innerHTML =
      UI.stat('Baryons per photon η', eta10.toFixed(2), '×10⁻¹⁰') + UI.stat('Helium-4 (mass)', (100 * y).toFixed(1), '%') +
      UI.stat('Deuterium D/H', (el.dh * 1e5).toFixed(2), '×10⁻⁵') + UI.stat('Helium-3 / H', (el.he3 * 1e5).toFixed(2), '×10⁻⁵') +
      UI.stat('Lithium-7 / H', (el.li * 1e10).toFixed(1), '×10⁻¹⁰') + UI.stat('Freeze-out T', Tf.toFixed(2), 'MeV') +
      UI.stat('n:p when nuclei form', '1 : ' + (1 / npNuc).toFixed(1));

    // neutron fraction
    const idx = []; for (let i = 0; i <= c.N; i += 6) idx.push(i);
    const Ts = idx.map(i => c.Ts[i]);
    const tickT = [1, 10, 100, 1000].map(t => ({ t, T: Math.sqrt(1.32 * Math.sqrt(10.75 / gstar(dNeff)) / t) }));
    UI.plot('bn_np', [
      { x: Ts, y: Ts.map(Xeq), name: 'weak-equilibrium value', line: { color: UI.T.ref, dash: 'dash', width: 1.8 }, hoverinfo: 'skip' },
      { x: Ts, y: idx.map(i => c.X[i]), name: 'neutron fraction (computed)', line: { color: UI.COL[0], width: 2.8 }, hovertemplate: 'T=%{x:.3f} MeV<br>n/(n+p)=%{y:.4f}<extra></extra>' },
    ], { xaxis: { title: 'temperature T [MeV]  (time increases to the right)', type: 'log', autorange: 'reversed' }, yaxis: { title: 'neutron fraction n/(n+p)', range: [0, 0.52] },
      shapes: [Tf, Tn].map(T => ({ type: 'line', xref: 'x', yref: 'paper', x0: T, x1: T, y0: 0, y1: 1, line: { color: UI.T.txt2, dash: 'dot', width: 1.5 } })),
      annotations: [
        { x: Math.log10(Tf), xref: 'x', yref: 'paper', y: 0.98, text: 'freeze-out', showarrow: false, xanchor: 'left', font: { size: 11, color: UI.T.txt } },
        { x: Math.log10(Tn), xref: 'x', yref: 'paper', y: 0.12, text: 'nuclei form', showarrow: false, xanchor: 'right', font: { size: 11, color: UI.T.txt } },
        ...tickT.map(k => ({ x: Math.log10(k.T), xref: 'x', yref: 'paper', y: 0.02, text: k.t + ' s', showarrow: false, font: { size: 10, color: UI.T.txt2 } }))] });

    // Yp vs wb
    const wbs = Cosmo.logspace(0.002, 0.1, 70), band = (y0, y1, col) => ({ type: 'rect', xref: 'paper', yref: 'y', x0: 0, x1: 1, y0, y1, fillcolor: col, opacity: 0.22, line: { width: 0 } });
    const cmbBand = { type: 'rect', xref: 'x', yref: 'paper', x0: 0.0222, x1: 0.0226, y0: 0, y1: 1, fillcolor: UI.COL[2], opacity: 0.3, line: { width: 0 } };
    UI.plot('bn_y', [
      { x: wbs, y: wbs.map(w => Yp(ETA_PER_WB * w, c)), name: 'prediction', line: { color: UI.COL[0], width: 2.8 }, hovertemplate: 'Ω_b h²=%{x:.4f}<br>Y_p=%{y:.4f}<extra></extra>' },
      { x: [wb], y: [y], mode: 'markers', name: 'dashboard model', marker: { color: UI.COL[1], size: 11, line: { color: UI.T.surf, width: 2 } }, hovertemplate: 'your Ω_b h²=%{x:.4f}<br>Y_p=%{y:.4f}<extra></extra>' },
    ], { xaxis: { title: 'baryon density Ω_b h²', type: 'log' }, yaxis: { title: 'helium mass fraction Y_p', range: [0.2, 0.32] },
      shapes: [band(0.2423, 0.2483, UI.COL[3]), cmbBand],
      annotations: [{ x: 0.98, xref: 'paper', y: 0.2453, yref: 'y', text: 'observed', showarrow: false, xanchor: 'right', yshift: 12, font: { size: 11, color: UI.T.txt } },
        { x: Math.log10(0.0224), xref: 'x', yref: 'paper', y: 0.06, text: 'CMB value', showarrow: false, xanchor: 'left', font: { size: 11, color: UI.T.txt } }] });

    // D, He3, Li7
    const E = wbs.map(w => others(ETA_PER_WB * w, dNeff));
    const hb = (y0, y1, col) => ({ type: 'rect', xref: 'paper', yref: 'y', x0: 0, x1: 1, y0, y1, fillcolor: col, opacity: 0.35, line: { width: 0 } });
    UI.plot('bn_el', [
      { x: wbs, y: E.map(e => e.dh), name: 'D/H', line: { color: UI.COL[0], width: 2.6 }, hovertemplate: 'Ω_b h²=%{x:.4f}<br>D/H=%{y:.2e}<extra></extra>' },
      { x: wbs, y: E.map(e => e.he3), name: '³He/H', line: { color: UI.COL[2], width: 2.6 }, hovertemplate: 'Ω_b h²=%{x:.4f}<br>³He/H=%{y:.2e}<extra></extra>' },
      { x: wbs, y: E.map(e => e.li), name: '⁷Li/H', line: { color: UI.COL[1], width: 2.6 }, hovertemplate: 'Ω_b h²=%{x:.4f}<br>⁷Li/H=%{y:.2e}<extra></extra>' },
      { x: [wb, wb, wb], y: [el.dh, el.he3, el.li], mode: 'markers', name: 'dashboard model', marker: { color: UI.T.txt, size: 9, line: { color: UI.COL[3], width: 2 } }, hoverinfo: 'skip', showlegend: false },
    ], { xaxis: { title: 'baryon density Ω_b h²', type: 'log' }, yaxis: { title: 'abundance relative to hydrogen', type: 'log', range: [-11, -3.5] },
      shapes: [hb(2.49e-5, 2.56e-5, UI.COL[0]), hb(1.3e-10, 1.9e-10, UI.T.ref), cmbBand],
      annotations: [{ x: 0.02, xref: 'paper', y: Math.log10(2.53e-5), yref: 'y', text: 'D observed', showarrow: false, xanchor: 'left', yshift: 10, font: { size: 11, color: UI.T.txt } },
        { x: 0.02, xref: 'paper', y: Math.log10(1.6e-10), yref: 'y', text: '⁷Li observed (grey)', showarrow: false, xanchor: 'left', yshift: -10, font: { size: 11, color: UI.T.txt } }] });

    // ΔNeff
    const dns = Cosmo.linspace(0, 4, 40);
    UI.plot('bn_dn', [
      { x: dns, y: dns.map(d => Yp(eta10, npCurve(d, tau))), name: 'prediction', line: { color: UI.COL[0], width: 2.8 }, hovertemplate: 'ΔN_eff=%{x:.2f}<br>Y_p=%{y:.4f}<extra></extra>' },
      { x: [dNeff], y: [y], mode: 'markers', name: 'selected', marker: { color: UI.COL[1], size: 11, line: { color: UI.T.surf, width: 2 } }, hoverinfo: 'skip' },
    ], { xaxis: { title: 'extra relativistic species ΔN_eff' }, yaxis: { title: 'helium mass fraction Y_p', range: [0.22, 0.31] },
      shapes: [band(0.2423, 0.2483, UI.COL[3])],
      annotations: [{ x: 0.98, xref: 'paper', y: 0.2453, yref: 'y', text: 'observed', showarrow: false, xanchor: 'right', yshift: 12, font: { size: 11, color: UI.T.txt } }] });
  };
  P.dbg = () => ({ npCurve, Xat, Tnuc, Yp, others, freezeout, TAU0, ETA_PER_WB });
  UI.register(P);
})();
