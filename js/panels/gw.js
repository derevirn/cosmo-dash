/* Panel: gravitational-wave cosmology — standard sirens, redshift in the waveform, primordial GWs */
(() => {
  const P = { id: 'gw', title: 'GW cosmology' };
  const TSUN = 4.925491e-6, C = 2.99792458e8, MPC = 3.0856776e22, FS = 8192;
  let m1 = 30, m2 = 30, zB = 0.8, nEv = 40, trueH0 = 70, frac = 0.15, evSeed = 4, rTens = 0.01;
  const el = id => document.getElementById(id);

  P.init = (root) => {
    root.innerHTML = `
      <h2>Gravitational-wave cosmology</h2>
      <div class="explain plain"><h4>Ripples that measure the universe</h4>
        <p>When two black holes or neutron stars spiral together they send out <b>gravitational waves</b>, ripples in spacetime itself, first detected in 2015. Unlike light, the wave's strength tells us <b>how far away</b> the event is, with no need for a "distance ladder". If we also learn the redshift (from the host galaxy), each merger becomes a <b>standard siren</b>: an independent measurement of how fast the universe expands (H₀). That matters because the two best traditional methods disagree (the "Hubble tension").</p>
        <p>There is a second cosmological story: <b>inflation</b> should have produced a background of primordial gravitational waves, a relic from the first 10⁻³⁶ seconds. We have not detected it yet, and it is much weaker than any current detector can sense. The last chart shows how far we'd need to go.</p>
        <p><b>Try this:</b></p><ul><li>Increase "Events N": the H₀ error bar shrinks, and a few hundred sirens could settle the tension.</li><li>Change the true H₀ of the mock universe and see the fit follow it.</li><li>Raise the redshift of the second source in "How a siren works": the wave gets weaker <i>and</i> stretched to lower pitch.</li><li>Raise the tensor ratio r to see how strong the primordial signal would need to be.</li></ul></div>
      <div class="stats" id="gw_stats"></div>
      <div class="row c2">
        <div class="card"><h3>Standard sirens: a gravitational-wave Hubble diagram <span class="tag">synthetic</span></h3><div class="sub">Mock mergers from a hidden universe with the chosen true H₀ (shape from Ω<sub>m</sub>, Ω<sub>Λ</sub> on the left). Line: your model.</div>
          <div class="plain how"><b>How to read this:</b> Each dot is one merger: distance (from the wave's strength) against redshift (from the host galaxy). Error bars come from the uncertainty in distance. The best-fit line gives the measured H₀.</div>
          <div class="plot" id="gw_ss"></div>
          <div class="row c3" style="margin:6px 0 0"><div id="gw_s1"></div><div id="gw_s2"></div><div id="gw_s3"></div></div>
          <div class="btns"><button class="btn" id="gw_ev">New mock events</button></div></div>
        <div class="card"><h3>The Hubble tension and sirens</h3><div class="sub">H₀ from sirens (fit to the mock events) vs. published early/late-universe values</div>
          <div class="plain how"><b>How to read this:</b> Two precise methods disagree: the early universe (CMB) says H₀ ≈ 67 and the nearby distance ladder says ≈ 73. Sirens offer a third, independent vote; more events means a smaller error bar.</div>
          <div class="plot" id="gw_tn"></div></div>
      </div>
      <div class="row c2">
        <div class="card"><h3>How a siren works: distance and redshift in the waveform</h3><div class="sub">The same binary (same source masses) at two redshifts, as seen by a detector. Time is relative to the merger.</div>
          <div class="plain how"><b>How to read this:</b> The same black-hole pair at a greater distance gives a <i>weaker</i> signal (strength falls with luminosity distance), and the expansion of the universe also stretches the signal in time, so it arrives <i>slower and lower in pitch</i>. Reading off both lets us infer distance, but mass and redshift are partly degenerate, which is why a host-galaxy redshift helps.</div>
          <div class="plot" id="gw_w"></div>
          <div class="row c2" style="margin:6px 0 0"><div id="gw_c1"></div><div id="gw_c2"></div></div>
          <div class="note">The first source is fixed at z = 0.1.</div></div>
        <div class="card"><h3>Primordial gravitational waves from inflation <span class="tag">approximate</span></h3><div class="sub">Energy density Ω<sub>gw</sub>h² versus frequency, against the reach of detectors (schematic integrated sensitivities).</div>
          <div class="plain how"><b>How to read this:</b> Height = how much energy the gravitational-wave background carries; the higher a curve, the less sensitive that detector is. Inflation's signal (orange) is nearly flat and far below today's detectors. Only a proposed space mission like BBO could see it. Above the shaded line the energy would be so large it would spoil Big Bang nucleosynthesis and the CMB.</div>
          <div class="plot" id="gw_pr"></div>
          <div id="gw_c4"></div></div>
      </div>
      <div class="note">Waveforms: leading-order post-Newtonian inspiral plus a schematic ringdown (not numerical relativity). Detector curves are schematic power-law-integrated sensitivities for a one-year observation (LIGO-like design, LISA-like, pulsar timing, BBO-like), shown to indicate where each detector could look, not for precision comparison. Primordial Ω<sub>gw</sub>h² ≈ (Ω<sub>r</sub>h²/24)·r·A<sub>s</sub>, valid for modes that entered the horizon in the radiation era.</div>`;
    const add = (id, c) => el(id).appendChild(c);
    add('gw_c1', UI.ctrl('', 'Source masses m₁ = m₂ [M☉]', 5, 60, 1, m1, v => v, v => { m1 = m2 = v; waves(UI.state); }));
    add('gw_c2', UI.ctrl('', 'Second source redshift z', 0.2, 2, 0.05, zB, v => v.toFixed(2), v => { zB = v; waves(UI.state); }));
    add('gw_c4', UI.ctrl('', 'Tensor-to-scalar ratio r', 0.001, 0.1, 0.001, rTens, v => v.toFixed(3), v => { rTens = v; primordial(UI.state); }));
    add('gw_s1', UI.ctrl('', 'Events N', 3, 400, 1, nEv, v => v, v => { nEv = v; sirens(UI.state); }));
    add('gw_s2', UI.ctrl('', 'True H₀', 60, 80, 0.5, trueH0, v => v.toFixed(1), v => { trueH0 = v; sirens(UI.state); }));
    add('gw_s3', UI.ctrl('', 'D_L error', 0.03, 0.4, 0.01, frac, v => (v * 100).toFixed(0) + '%', v => { frac = v; sirens(UI.state); }));
    el('gw_ev').onclick = () => { evSeed = Math.floor(Math.random() * 1e6); sirens(UI.state); };
  };

  /* ---------- waveform (detector frame) ---------- */
  function makeWave(p, z, tw = 0.5) {
    const M = m1 + m2, Mc = Math.pow(m1 * m2, 0.6) / Math.pow(M, 0.2);
    const Mcz = (1 + z) * Mc, Mz = (1 + z) * M, dl = Cosmo.distances(p, z).dl, D = dl * MPC;
    const gm = TSUN * Mcz, fisco = 4397 / Mz, frd = 15500 / Mz;
    const tauOf = f => (5 / 256) * Math.pow(Math.PI * f, -8 / 3) * Math.pow(gm, -5 / 3);
    const fOf = tau => Math.pow(5 / (256 * tau), 3 / 8) / Math.PI * Math.pow(gm, -5 / 8);
    const tauI = tauOf(fisco), tau0 = Math.max(Math.min(tw, tauOf(Math.min(20, fisco * 0.3))), tauI + 0.05);
    const amp = f => 4 * Math.pow(gm * C, 5 / 3) * Math.pow(Math.PI * f / C, 2 / 3) / D;
    const t = [], h = [], n0 = Math.floor((tau0 - tauI) * FS);
    let ph = 0;
    for (let i = 0; i <= n0; i++) {
      const tau = tau0 - i / FS, fr = fOf(tau); ph = -2 * Math.pow(5 * gm, -5 / 8) * Math.pow(tau, 5 / 8);
      t.push(-tau); h.push(amp(fr) * Math.cos(ph));
    }
    const hI = amp(fisco), taud = 3 / (Math.PI * frd), nr = Math.floor(0.04 * FS), t0 = t[t.length - 1];
    for (let i = 1; i <= nr; i++) {
      const dt = i / FS, fr = fisco + (frd - fisco) * (1 - Math.exp(-dt / 0.003)); ph += 2 * Math.PI * fr / FS;
      t.push(t0 + dt); h.push(hI * Math.exp(-dt / taud) * Math.cos(ph));
    }
    return { t, h, dl, Mcz, fisco, hmax: Math.max(...h.map(Math.abs)) };
  }
  let wInfo = null, fit = null;
  function waves(p) {
    const a = makeWave(p, 0.1), b = makeWave(p, zB), scale = 1e22;
    wInfo = { a: a.Mcz, b: b.Mcz, ratio: a.hmax / b.hmax };
    UI.plot('gw_w', [
      { x: a.t, y: a.h.map(v => v * scale), name: `z = 0.10 (D_L = ${a.dl.toFixed(0)} Mpc)`, line: { color: UI.COL[0], width: 1.6 }, hovertemplate: 't=%{x:.3f} s<br>h=%{y:.2f}e-22<extra>z=0.1</extra>' },
      { x: b.t, y: b.h.map(v => v * scale), name: `z = ${zB.toFixed(2)} (D_L = ${b.dl.toFixed(0)} Mpc)`, line: { color: UI.COL[1], width: 1.6 }, hovertemplate: 't=%{x:.3f} s<br>h=%{y:.2f}e-22<extra>z=' + zB.toFixed(2) + '</extra>' },
    ], { xaxis: { title: 'time relative to merger [s]' }, yaxis: { title: 'strain h × 10²²' } });
    stats();
  }
  function stats() {
    const w = wInfo || {};
    el('gw_stats').innerHTML =
      UI.stat('H₀ from sirens', fit ? fit.H0.toFixed(1) : '—', fit ? '± ' + fit.e.toFixed(1) : '') + UI.stat('Events', nEv) +
      UI.stat('Apparent M<sub>c</sub> at z=0.1', w.a ? w.a.toFixed(1) : '—', 'M☉') + UI.stat('Apparent M<sub>c</sub> at z=' + zB.toFixed(2), w.b ? w.b.toFixed(1) : '—', 'M☉') +
      UI.stat('Strain ratio (near/far)', w.ratio ? w.ratio.toFixed(1) : '—', '×');
  }

  /* ---------- standard sirens ---------- */
  function sirens(p) {
    const r = Cosmo.rng(evSeed), shape = { ...p, H0: trueH0 }, ev = [];
    for (let i = 0; i < nEv; i++) {
      const z = 0.02 + 0.5 * r.u(), dl = Cosmo.distances(shape, z).dl, sd = frac * dl;
      ev.push({ z, dl: Math.max(dl + sd * r.g(), 1), sd, g: Cosmo.distances({ ...p, H0: 1 }, z).dl });
    }
    ev.sort((a, b) => a.z - b.z);
    let num = 0, den = 0; ev.forEach(e => { num += e.dl * e.g / e.sd ** 2; den += e.g * e.g / e.sd ** 2; });
    const u = num / den, su = 1 / Math.sqrt(den), H0fit = 1 / u, eH = su / (u * u);
    fit = { H0: H0fit, e: eH };
    const zc = Cosmo.linspace(0.001, 0.55, 80);
    UI.plot('gw_ss', [
      { x: ev.map(e => e.z), y: ev.map(e => e.dl), mode: 'markers', name: 'mock GW events', marker: { color: UI.COL[0], size: 7, line: { color: UI.T.surf, width: 1.5 } },
        error_y: { type: 'data', array: ev.map(e => e.sd), color: 'rgba(51,140,237,.5)', thickness: 1.2, width: 0 }, hovertemplate: 'z=%{x:.3f}<br>D_L=%{y:.0f} Mpc<extra></extra>' },
      { x: zc, y: zc.map(z => Cosmo.distances(p, z).dl), name: `model (H₀=${p.H0.toFixed(1)})`, line: { color: UI.COL[1], width: 2.5 }, hoverinfo: 'skip' },
      { x: zc, y: zc.map(z => Cosmo.distances({ ...p, H0: H0fit }, z).dl), name: `best fit (H₀=${H0fit.toFixed(1)})`, line: { color: UI.COL[2], width: 2, dash: 'dash' }, hoverinfo: 'skip' },
    ], { xaxis: { title: 'redshift z' }, yaxis: { title: 'luminosity distance [Mpc]' } });
    const row = (name, v, e, c) => ({ x: [v], y: [name], mode: 'markers', name, showlegend: false, marker: { color: c, size: 11, line: { color: UI.T.surf, width: 1.5 } },
      error_x: { type: 'data', array: [e], color: c, thickness: 2.5, width: 0 }, hovertemplate: `${name}<br>H₀ = ${v.toFixed(1)} ± ${e.toFixed(1)}<extra></extra>` });
    UI.plot('gw_tn', [row('Planck CMB (early)', 67.4, 0.5, UI.COL[2]), row('SH0ES ladder (late)', 73.0, 1.0, UI.COL[1]), row(`GW sirens (N=${nEv})`, H0fit, eH, UI.COL[0])],
      { xaxis: { title: 'H₀ [km/s/Mpc]', range: [60, 80] }, yaxis: { automargin: true, autorange: 'reversed' },
        shapes: [{ type: 'line', x0: trueH0, x1: trueH0, yref: 'paper', y0: 0, y1: 1, line: { color: UI.T.ref, dash: 'dot' } }],
        annotations: [{ x: trueH0, xref: 'x', yref: 'paper', y: 1.02, text: 'truth in mock universe', showarrow: false, font: { size: 11, color: UI.T.txt2 } }] });
    stats();
  }

  /* ---------- primordial background vs detectors (schematic) ---------- */
  function primordial() {
    const fs = Cosmo.logspace(1e-16, 1e4, 200), As = 2.1e-9, nt = -rTens / 8, ORH2 = 4.18e-5;
    const kOf = f => 6.467e14 * f;                                   // Mpc^-1
    const prim = f => ORH2 / 24 * rTens * As * Math.pow(kOf(f) / 0.05, nt);
    const V = (f, f0, om, a, b) => om * (Math.pow(f / f0, -a) + Math.pow(f / f0, b)) / 2;
    const det = (name, col, f0, om, a, b, lo, hi) => { const ff = Cosmo.logspace(lo, hi, 90); return { x: ff, y: ff.map(f => V(f, f0, om, a, b)), name, line: { color: col, width: 2.4 }, hovertemplate: `${name}<br>f=%{x:.2g} Hz<br>Ω h²=%{y:.1e}<extra></extra>` }; };
    UI.plot('gw_pr', [
      det('pulsar timing', UI.COL[2], 5e-9, 5e-10, 3, 2.5, 1e-9, 1e-6),
      det('LISA-like', UI.COL[3], 4e-3, 4e-13, 4, 2.5, 3e-5, 0.5),
      det('LIGO-like (design)', UI.COL[0], 40, 5e-11, 3, 2.5, 7, 3000),
      det('BBO-like (future)', UI.COL[4], 0.3, 3e-17, 3, 2.5, 3e-3, 30),
      { x: fs, y: fs.map(prim), name: `inflation (r = ${rTens.toFixed(3)})`, line: { color: UI.COL[1], width: 3.2 }, hovertemplate: 'f=%{x:.2g} Hz<br>Ω h²=%{y:.1e}<extra>inflation</extra>' },
    ], { xaxis: { title: 'frequency [Hz]', type: 'log', range: [-16, 4] }, yaxis: { title: 'Ω_gw h²', type: 'log', range: [-19, -4] },
      shapes: [{ type: 'rect', xref: 'paper', yref: 'y', x0: 0, x1: 1, y0: 1.7e-6, y1: 1e-4, fillcolor: UI.COL[7], opacity: 0.22, line: { width: 0 } }],
      annotations: [{ xref: 'paper', x: 0.98, xanchor: 'right', y: Math.log10(7e-6), yref: 'y', text: 'excluded by BBN / CMB (approx.)', showarrow: false, font: { size: 11, color: UI.T.txt } }] });
  }

  P.render = (p) => { sirens(p); waves(p); primordial(); };
  P.dbg = () => ({ makeWave, setMasses: (a, b) => { m1 = a; m2 = b; } });
  UI.register(P);
})();
