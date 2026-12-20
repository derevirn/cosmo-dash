/* Panel: dark energy models — Λ, constant w, evolving w(a) (CPL), and a real quintessence field */
(() => {
  const P = { id: 'darkenergy', title: 'Dark energy' };
  let mu = 0.8, quint = null;

  // Quintessence: V = 1/2 mu^2 phi^2 (units 8πG = 1, H0 = 1). Integrate in N = ln a; shoot on phi_i so that H(a=1) = 1.
  function solveQuint(p, mu) {
    const Ok = Cosmo.Ok(p);
    if (p.OL < 0.05) return null;
    const V = f => 0.5 * mu * mu * f * f;
    const calc = (lna, f, y) => {
      const a = Math.exp(lna), rm = 3 * p.Om * a ** -3, rr = 3 * p.Or * a ** -4, rk = 3 * Ok * a ** -2, v = V(f);
      const H2 = (rm + rr + rk + v) / (3 - 0.5 * y * y);
      const P_ = rr / 3 - rk / 3 + 0.5 * H2 * y * y - v;
      const HpH = -1.5 * (1 + P_ / (3 * H2));
      return { H2, HpH, dy: -(3 + HpH) * y - mu * mu * f / H2 };
    };
    const run = (fi, store) => {
      const lna0 = Math.log(1e-3), lna1 = Math.log(3), n = 2600, h = (lna1 - lna0) / n;
      let lna = lna0, f = fi, y = 0, H1 = NaN; const out = store ? { a: [], w: [], phi: [], om: [] } : null;
      const der = (l, f_, y_) => [y_, calc(l, f_, y_).dy];
      for (let i = 0; i <= n; i++) {
        const c = calc(lna, f, y);
        if (Math.abs(lna) < h / 2) H1 = c.H2;
        if (store && i % 4 === 0) {
          const kin = 0.5 * c.H2 * y * y, vv = V(f);
          out.a.push(Math.exp(lna)); out.w.push((kin - vv) / (kin + vv)); out.phi.push(f); out.om.push((kin + vv) / (3 * c.H2));
        }
        if (i === n) break;
        const k1 = der(lna, f, y), k2 = der(lna + h / 2, f + h / 2 * k1[0], y + h / 2 * k1[1]);
        const k3 = der(lna + h / 2, f + h / 2 * k2[0], y + h / 2 * k2[1]), k4 = der(lna + h, f + h * k3[0], y + h * k3[1]);
        f += h / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]); y += h / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]); lna += h;
      }
      return store ? out : H1;
    };
    let lo = 0, hi = 14 / mu + 8;
    if (!(run(hi) > 1)) return null;
    for (let i = 0; i < 45; i++) { const m = 0.5 * (lo + hi); run(m) < 1 ? lo = m : hi = m; }
    const fi = 0.5 * (lo + hi), o = run(fi, true), at = x => Cosmo.interp(o.a, o.w, x);
    const w0 = at(1), wa = 2 * (at(0.5) - w0);
    return { ...o, phi_i: fi, w0, wa, V };
  }

  P.init = (root) => {
    root.innerHTML = `
      <h2>Dark energy</h2>
      <div class="explain plain"><h4>What is speeding up the universe?</h4>
        <p>About 70% of the universe's energy is something we call <b>dark energy</b>, which makes the expansion accelerate. We don't know what it is. The candidates differ in a number called <b>w</b>, the ratio of its pressure to its energy density:</p>
        <ul><li><b>Cosmological constant (w = −1):</b> the energy of empty space itself. It never changes: space just makes more of it as it grows.</li>
        <li><b>Evolving dark energy (w₀, wₐ):</b> a strength that changes over time. Some recent surveys hint at a mild preference for this, but it's not settled.</li>
        <li><b>Quintessence:</b> a real field slowly rolling down a potential hill. Its w stays close to −1 but drifts upward.</li>
        <li><b>Phantom (w &lt; −1):</b> dark energy grows. It tears everything apart in a finite time (the "Big Rip").</li></ul>
        <p><b>Try this:</b> move w₀ and wₐ on the left, or press <i>Evolving DE (DESI-like)</i>, and see how the curves differ. Then change the quintessence slider and press "Use in dashboard".</p></div>
      <div class="stats" id="de_stats"></div>
      <div class="row c2">
        <div class="card"><h3>Equation of state w(z) and energy density</h3><div class="sub">Current model vs. a cosmological constant (grey) and the quintessence field below</div>
          <div class="plain how"><b>How to read this:</b> w tells how "stiff" dark energy is. A flat line at −1 is the cosmological constant. The lower plot shows how its energy density changes as the universe expands: flat = constant, rising to the past = it was stronger before.</div>
          <div class="plot" id="de_w"></div><div class="plot" id="de_rho" style="height:240px"></div></div>
        <div class="card"><h3>The far future</h3><div class="sub">Scale factor (log scale) over the next 60 Gyr for different dark-energy choices, same matter content and H₀</div>
          <div class="plain how"><b>How to read this:</b> A straight line on this log chart is <i>exponential</i> expansion (a cosmological constant). Curves bending upward diverge to infinity in finite time, the Big Rip. Curves bending down expand more slowly.</div>
          <div class="plot tall" id="de_fut"></div></div>
      </div>
      <div class="row c2">
        <div class="card"><h3>Observable differences from ΛCDM</h3><div class="sub">Dark-energy models are tested by distances (supernovae, BAO) and the growth of structure</div>
          <div class="plain how"><b>How to read this:</b> Top: how much fainter/brighter supernovae at each redshift would look compared with a cosmological constant (same H₀, Ω<sub>m</sub>). The shaded band is roughly what supernova surveys can detect (±0.02 mag). Bottom: how much more or less structure has grown.</div>
          <div class="plot" id="de_mu" style="height:250px"></div><div class="plot" id="de_gr" style="height:250px"></div></div>
        <div class="card"><h3>Quintessence: a field rolling down a hill</h3><div class="sub">V(φ) = ½ m²φ², where the mass m is in units of H₀. The background is solved self-consistently, with the field's starting value tuned so that today's density matches Ω<sub>Λ</sub>.</div>
          <div class="plain how"><b>How to read this:</b> A heavy field (large m) starts rolling early, so w drifts away from −1 more. A very light field is "frozen" and looks like a cosmological constant. The coloured dot is the field today and the path continues into the future.</div>
          <div class="plot" id="de_q"></div><div class="plot" id="de_qw" style="height:240px"></div>
          <div id="de_c1"></div>
          <div class="btns"><button class="btn" id="de_use">Use this field in the dashboard (fit w₀, wₐ)</button><span class="note" id="de_fit"></span></div></div>
      </div>
      <div class="row"><div class="card"><h3>The w₀–wₐ plane</h3><div class="sub">Where the current model sits. The cosmological constant is at (−1, 0).</div>
        <div class="plain how"><b>How to read this:</b> Any point away from the ΛCDM marker is some form of evolving dark energy. The lower-right quadrant (w₀ &gt; −1, wₐ &lt; 0) is "thawing from the past": dark energy that was behaving like a phantom and is now weakening. Recent combined analyses (e.g. DESI + CMB + supernovae) report a hint of this region, with a significance that depends on which supernova sample is used. The DESI-like marker is approximate.</div>
        <div class="plot" id="de_pl" style="height:300px"></div></div></div>`;
    root.querySelector('#de_c1').appendChild(UI.ctrl('', 'Quintessence field mass m / H₀', 0.1, 2.5, 0.05, mu, v => v.toFixed(2), v => { mu = v; renderQ(UI.state); }));
    root.querySelector('#de_use').onclick = () => {
      if (!quint) return; const s = UI.state; s.w = +quint.w0.toFixed(3); s.wa = +quint.wa.toFixed(3);
      for (const k of ['w', 'wa']) { const r = document.getElementById('r_' + k); r.value = s[k]; document.getElementById('v_' + k).textContent = s[k].toFixed(2); }
      UI.changed();
    };
  };

  function renderQ(p) {
    quint = solveQuint(p, mu);
    const fitEl = document.getElementById('de_fit');
    if (!quint) {
      fitEl.textContent = 'Needs Ω_Λ > 0.05.';
      for (const id of ['de_q', 'de_qw']) UI.plot(id, [], {});
      return;
    }
    fitEl.textContent = `Fit: w₀ = ${quint.w0.toFixed(3)}, wₐ = ${quint.wa.toFixed(3)}`;
    const fmax = Math.max(...quint.phi, quint.phi_i) * 1.1, fs = Cosmo.linspace(0, fmax, 100);
    const iNow = quint.a.reduce((b, a, i) => Math.abs(a - 1) < Math.abs(quint.a[b] - 1) ? i : b, 0);
    UI.plot('de_q', [
      { x: fs, y: fs.map(quint.V), name: 'V(φ)', line: { color: UI.COL[0], width: 2.5 }, hoverinfo: 'skip' },
      { x: quint.phi.filter((_, i) => quint.a[i] > 0.05), y: quint.phi.filter((_, i) => quint.a[i] > 0.05).map(quint.V), name: 'path (a = 0.05 → 3)', mode: 'lines', line: { color: UI.COL[1], width: 4 }, hoverinfo: 'skip' },
      { x: [quint.phi[iNow]], y: [quint.V(quint.phi[iNow])], name: 'today', mode: 'markers', marker: { color: UI.COL[4], size: 13, line: { color: UI.T.surf, width: 2 } }, hovertemplate: 'φ today=%{x:.2f}<extra></extra>' },
    ], { xaxis: { title: 'field φ [M_Pl]' }, yaxis: { title: 'V(φ) [3 H₀² M_Pl²]·', rangemode: 'tozero' }, showlegend: true });
    const aa = quint.a.filter(a => a >= 0.1);
    UI.plot('de_qw', [
      { x: aa, y: quint.w.filter((_, i) => quint.a[i] >= 0.1), name: 'w(a) of the field', line: { color: UI.COL[1], width: 2.6 }, hovertemplate: 'a=%{x:.3f}<br>w=%{y:.3f}<extra></extra>' },
      { x: aa, y: aa.map(a => quint.w0 + quint.wa * (1 - a)), name: 'CPL fit', line: { color: UI.COL[2], dash: 'dash', width: 2 }, hoverinfo: 'skip' },
    ], { xaxis: { title: 'scale factor a', type: 'log' }, yaxis: { title: 'w', range: [-1.05, 0.2] },
      shapes: [{ type: 'line', xref: 'paper', x0: 0, x1: 1, y0: -1, y1: -1, line: { color: UI.T.txt2, dash: 'dot' } }] });
  }

  P.render = (p) => {
    renderQ(p);
    const lam = { ...p, w: -1, wa: 0 }, zs = Cosmo.linspace(0, 3, 120), mk = (name, col, dash) => ({ name, line: { color: col, width: 2.6, dash } });
    const wz = z => Cosmo.wOf(p, 1 / (1 + z)), rho = (q, z) => Cosmo.deF(q, 1 / (1 + z));
    const qa = quint ? z => Cosmo.interp(quint.a, quint.w, 1 / (1 + z)) : null;
    UI.plot('de_w', [
      { x: zs, y: zs.map(() => -1), ...mk('cosmological constant', UI.T.ref, 'dash'), hoverinfo: 'skip' },
      { x: zs, y: zs.map(wz), ...mk('current model w(z)', UI.COL[0]), hovertemplate: 'z=%{x:.2f}<br>w=%{y:.3f}<extra></extra>' },
      ...(qa ? [{ x: zs, y: zs.map(qa), ...mk('quintessence field', UI.COL[1], 'dot'), hovertemplate: 'z=%{x:.2f}<br>w=%{y:.3f}<extra>quintessence</extra>' }] : []),
    ], { xaxis: { title: 'redshift z' }, yaxis: { title: 'w(z)', range: [-2, 0] } });
    UI.plot('de_rho', [
      { x: zs, y: zs.map(() => 1), ...mk('cosmological constant', UI.T.ref, 'dash'), hoverinfo: 'skip' },
      { x: zs, y: zs.map(z => rho(p, z)), ...mk('current model', UI.COL[0]), hovertemplate: 'z=%{x:.2f}<br>ρ/ρ₀=%{y:.3f}<extra></extra>' },
    ], { xaxis: { title: 'redshift z' }, yaxis: { title: 'ρ_DE(z) / ρ_DE(0)' }, showlegend: false });

    // future
    const opts = [['w = −0.8', { w: -0.8, wa: 0 }, UI.COL[2]], ['w = −1 (Λ)', { w: -1, wa: 0 }, UI.T.ref], ['w = −1.2 (phantom)', { w: -1.2, wa: 0 }, UI.COL[1]], ['current model', {}, UI.COL[0]]];
    const tr = []; let rip = null;
    for (const [name, o, col] of opts) {
      const q = { ...p, ...o }, h = Cosmo.history(q, 1500, 1e4); if (!h) continue;
      const T = [], A = [];
      for (let i = 0; i < h.t.length; i++) { const dt = h.t[i] - h.tNow; if (dt >= -5 && dt <= 60 && h.a[i] >= 0.6) { T.push(dt); A.push(h.a[i]); } }
      tr.push({ x: T, y: A, name, line: { color: col, width: name === 'current model' ? 3.2 : 2, dash: name === 'current model' ? 'solid' : 'dash' }, hovertemplate: `${name}<br>t=%{x:.1f} Gyr<br>a=%{y:.2f}<extra></extra>` });
    }
    UI.plot('de_fut', tr, { xaxis: { title: 'time from now [Gyr]' }, yaxis: { title: 'scale factor a (log)', type: 'log', range: [-0.25, 4] } });

    // observables
    const zz = Cosmo.linspace(0.02, 2, 80), t1 = Cosmo.distanceTable(p, [0, ...zz]), t0 = Cosmo.distanceTable(lam, [0, ...zz]);
    const dmu = zz.map((z, i) => Cosmo.distMod(t1.dl[i + 1]) - Cosmo.distMod(t0.dl[i + 1]));
    UI.plot('de_mu', [
      { x: zz, y: dmu, name: 'Δμ vs ΛCDM', line: { color: UI.COL[0], width: 2.6 }, hovertemplate: 'z=%{x:.2f}<br>Δμ=%{y:.3f} mag<extra></extra>' },
    ], { xaxis: { title: 'redshift z' }, yaxis: { title: 'Δμ [mag]' }, showlegend: false,
      shapes: [{ type: 'rect', xref: 'paper', yref: 'y', x0: 0, x1: 1, y0: -0.02, y1: 0.02, fillcolor: UI.COL[2], opacity: 0.22, line: { width: 0 } }] });
    const g1 = Cosmo.growth(p), g0 = Cosmo.growth(lam), aa = Cosmo.linspace(0.1, 1, 60);
    UI.plot('de_gr', [
      { x: aa, y: aa.map(a => g1.Dof(a) * 1 / (g0.Dof(a))), name: 'growth ratio', line: { color: UI.COL[1], width: 2.6 }, hovertemplate: 'a=%{x:.2f}<br>D/D_Λ=%{y:.3f}<extra></extra>' },
    ], { xaxis: { title: 'scale factor a' }, yaxis: { title: 'D(a) / D_ΛCDM(a)' }, showlegend: false });

    // stats
    const q0 = Cosmo.qOfA(p, 1);
    let rt = '—';
    if (p.w < -1 && !(p.wa) && p.OL > 0) rt = (2 / (3 * Math.abs(1 + p.w) * Math.sqrt(Math.max(1 - p.Om, 1e-6))) * Cosmo.GYR_H / p.H0).toFixed(0) + ' Gyr';
    const wp = p.w + 0.5 * (p.wa || 0), kind = Math.abs(p.w + 1) < 1e-3 && Math.abs(p.wa || 0) < 1e-3 ? 'cosmological constant' : p.w + (p.wa || 0) < -1 || p.w < -1 ? 'phantom (crossing)' : 'evolving / quintessence-like';
    document.getElementById('de_stats').innerHTML = UI.stat('w today', p.w.toFixed(2)) + UI.stat('wₐ', (p.wa || 0).toFixed(2)) +
      UI.stat('w at z = 1', wz(1).toFixed(2)) + UI.stat('Type', kind) + UI.stat('q₀', q0.toFixed(2)) + UI.stat('Big Rip in', rt);

    // w0-wa plane
    UI.plot('de_pl', [
      { x: [-1], y: [0], mode: 'markers+text', text: ['ΛCDM'], textposition: 'top right', name: 'ΛCDM', marker: { color: UI.T.ref, size: 12, symbol: 'diamond' }, textfont: { color: UI.T.txt2 }, hoverinfo: 'skip' },
      { x: [-0.73], y: [-1.05], mode: 'markers+text', text: ['DESI-like (approx.)'], textposition: 'bottom right', name: 'DESI-like', marker: { color: UI.COL[2], size: 12, symbol: 'square' }, textfont: { color: UI.T.txt2 }, hoverinfo: 'skip' },
      ...(quint ? [{ x: [quint.w0], y: [quint.wa], mode: 'markers+text', text: ['quintessence field'], textposition: 'top right', name: 'quintessence', marker: { color: UI.COL[1], size: 12 }, textfont: { color: UI.T.txt2 }, hoverinfo: 'skip' }] : []),
      { x: [p.w], y: [p.wa || 0], mode: 'markers', name: 'current model', marker: { color: UI.COL[0], size: 14, line: { color: UI.T.surf, width: 2 } }, hovertemplate: 'w₀=%{x:.2f}<br>wₐ=%{y:.2f}<extra>current</extra>' },
    ], { xaxis: { title: 'w₀', range: [-2, -0.4] }, yaxis: { title: 'wₐ', range: [-3, 2] }, showlegend: true });
  };
  P.dbg = () => ({ solveQuint });
  UI.register(P);
})();
