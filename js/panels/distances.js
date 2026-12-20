/* Panel 2: distances, lookback time and a Hubble diagram with synthetic supernovae */
(() => {
  const P = { id: 'distances', title: 'Distances & Hubble diagram' };
  const TRUTH = { ...Cosmo.PLANCK, H0: 70, Om: 0.3, OL: 0.7, Or: 0 };
  let sn = null, zmax = 3;

  function makeSN(n = 250, seed = 11) {
    const r = Cosmo.rng(seed), out = [];
    for (let i = 0; i < n; i++) {
      const z = 0.01 + 1.7 * Math.pow(r.u(), 1.6);
      const err = 0.12 + 0.05 * z;
      const mu = Cosmo.distMod(Cosmo.distances(TRUTH, z).dl) + err * r.g();
      out.push({ z, mu, err });
    }
    return out.sort((a, b) => a.z - b.z);
  }

  P.init = (root) => {
    sn = makeSN();
    root.innerHTML = `
      <h2>Distances, lookback time &amp; the Hubble diagram</h2>
      <p class="lead">Redshift is not distance: in an expanding universe several distances coexist. Supernovae (standard candles) measure luminosity distance and revealed cosmic acceleration. Tune Ω<sub>m</sub>, Ω<sub>Λ</sub> and H₀ to fit the mock data.</p>
      <div class="explain plain"><h4>How far is a faraway galaxy?</h4><p>Because space stretches while light travels, "distance" has several meanings. Astronomers use <b>standard candles</b>: exploding stars (Type Ia supernovae) whose true brightness is known, so how dim they look reveals their distance. Comparing distance with the redshift of the light tells us how the expansion changed. In 1998, supernovae turned out dimmer than expected, revealing that expansion is accelerating.</p><p><b>Try this:</b></p><ul><li>Set Ω<sub>Λ</sub> to 0 and watch the supernova fit turn "poor": a universe without dark energy cannot explain the data.</li><li>Open the <i>Magnitude residuals</i> chart: the dots should scatter around 0 if your model is right.</li><li>Increase "z range" to see angular-diameter distance <i>shrink</i> at large redshift.</li></ul></div>
      <div class="stats" id="di_stats"></div>
      <div class="row c2">
        <div class="card"><h3>Distance measures</h3><div class="sub">Comoving D<sub>C</sub>, luminosity D<sub>L</sub>, angular-diameter D<sub>A</sub> [Gpc]</div><div class="plain how"><b>How to read this:</b> Three different "rulers" for the same galaxy. <b>Comoving</b>: distance measured today, ignoring expansion. <b>Luminosity</b>: the distance its dimness suggests (it looks farther than it is). <b>Angular-diameter</b>: the distance its apparent size suggests (it levels off, so very distant galaxies look bigger than expected).</div><div class="plot tall" id="di_d"></div>
          <div class="ctrl"><label>z range<b id="di_zv">3</b></label><input type="range" id="di_z" min="0.5" max="10" step="0.5" value="3"></div></div>
        <div class="card"><h3>Lookback time &amp; age of the universe</h3><div class="sub">Light-travel time to redshift z, and the age at that epoch</div><div class="plain how"><b>How to read this:</b> Gold: how long ago the light we see left the galaxy. Purple: how old the universe was at that moment.</div><div class="plot tall" id="di_t"></div></div>
      </div>
      <div class="row c2">
        <div class="card"><h3>Hubble diagram — <span class="tag">synthetic data</span></h3><div class="sub">Mock SN Ia generated from a hidden flat ΛCDM universe (250 SNe, σ≈0.12 mag). Residuals relative to your model.</div>
          <div class="plain how"><b>How to read this:</b> Each dot is a (fake) exploding star: redshift z across, faintness upward (higher = farther away). Lines are predictions of different universes. The right universe passes through the dots.</div><div class="plot tall" id="di_h"></div>
          <div class="btns"><button class="btn" id="di_new">New mock sample</button></div></div>
        <div class="card"><h3>Magnitude residuals Δμ</h3><div class="sub">Data − current model (absolute offset marginalised). Flat line at 0 = good fit.</div><div class="plain how"><b>How to read this:</b> The same data with your model subtracted. A good model leaves dots scattered evenly around zero. The dashed curves show how far off other universes would be.</div><div class="plot tall" id="di_r"></div></div>
      </div>`;
    root.querySelector('#di_z').oninput = e => { zmax = +e.target.value; root.querySelector('#di_zv').textContent = zmax; P.render(UI.state); };
    root.querySelector('#di_new').onclick = () => { sn = makeSN(250, Math.floor(Math.random() * 1e6)); P.render(UI.state); };
  };

  P.render = (p) => {
    const zs = Cosmo.linspace(0, zmax, 220);
    const d = Cosmo.distanceTable(p, zs);
    const gp = x => x.map(v => v / 1000);
    const hov = (n, u) => `z=%{x:.2f}<br>%{y:.3f} ${u}<extra>${n}</extra>`;
    UI.plot('di_d', [
      { x: zs, y: gp(d.dc), name: 'D_C comoving', line: { color: UI.COL[0], width: 2.5 }, hovertemplate: hov('D_C', 'Gpc') },
      { x: zs, y: gp(d.dl), name: 'D_L luminosity', line: { color: UI.COL[1], width: 2.5 }, hovertemplate: hov('D_L', 'Gpc') },
      { x: zs, y: gp(d.da), name: 'D_A angular-diameter', line: { color: UI.COL[2], width: 2.5 }, hovertemplate: hov('D_A', 'Gpc') },
    ], { xaxis: { title: 'redshift z' }, yaxis: { title: 'distance [Gpc]', type: zmax > 4 ? 'log' : 'linear' } });

    // lookback & age
    const lb = zs.map(z => Cosmo.lookback(p, z));
    const h = Cosmo.history(p, 800, 1.0001); const age0 = h ? h.tNow : NaN;
    UI.plot('di_t', [
      { x: zs, y: lb, name: 'lookback time', line: { color: UI.COL[3], width: 2.5 }, hovertemplate: 'z=%{x:.2f}<br>%{y:.2f} Gyr<extra>lookback</extra>' },
      { x: zs, y: lb.map(v => age0 - v), name: 'age at z', line: { color: UI.COL[6], width: 2.5 }, hovertemplate: 'z=%{x:.2f}<br>%{y:.2f} Gyr<extra>age at z</extra>' },
    ], { xaxis: { title: 'redshift z' }, yaxis: { title: 'time [Gyr]', rangemode: 'tozero' } });

    // Hubble diagram
    const zc = Cosmo.logspace(0.01, 2, 120), zcA = [0, ...zc];
    const mu = (pp) => { const t = Cosmo.distanceTable(pp, zcA); return zcA.map((z, i) => i ? Cosmo.distMod(t.dl[i]) : NaN).slice(1); };
    const eds = { ...p, Om: 1, OL: 0, Or: 0 }, empty = { ...p, Om: 0, OL: 0, Or: 0 };
    const muM = mu(p), muE = mu(eds), muO = mu(empty);
    const bandSN = (y) => ({ x: sn.map(s => s.z), y, mode: 'markers', name: 'mock SNe Ia', marker: { color: UI.COL[0], size: 5, opacity: .6 },
      error_y: { type: 'data', array: sn.map(s => s.err), color: 'rgba(51,140,237,.35)', thickness: 1, width: 0 }, hovertemplate: 'z=%{x:.3f}<br>%{y:.2f}<extra>SN</extra>' });
    UI.plot('di_h', [
      bandSN(sn.map(s => s.mu)),
      { x: zc, y: muM, name: 'current model', line: { color: UI.COL[1], width: 2.5 }, hoverinfo: 'skip' },
      { x: zc, y: muE, name: 'EdS (Ωm=1)', line: { color: UI.T.ref, dash: 'dash', width: 1.5 }, hoverinfo: 'skip' },
    ], { xaxis: { title: 'redshift z', type: 'log' }, yaxis: { title: 'distance modulus μ [mag]' } });

    // residuals relative to current model
    const mod = sn.map(s => Cosmo.distMod(Cosmo.distances(p, s.z).dl));
    let sw = 0, sd = 0; sn.forEach((s, i) => { const w = 1 / s.err ** 2; sw += w; sd += w * (s.mu - mod[i]); });
    const off = sd / sw;
    const res = sn.map((s, i) => s.mu - mod[i] - off);
    let chi2 = 0; res.forEach((r, i) => chi2 += (r / sn[i].err) ** 2);
    // reference models drawn relative to the current model, each with its own offset marginalised
    const shift = (curve) => {
      let s1 = 0; sn.forEach((s, i) => s1 += (Cosmo.interp(zc, curve, s.z) - Cosmo.interp(zc, muM, s.z)) / s.err ** 2);
      return s1 / sw;
    };
    const refE = zc.map((z, i) => muE[i] - muM[i] - shift(muE)), refO = zc.map((z, i) => muO[i] - muM[i] - shift(muO));
    UI.plot('di_r', [
      { x: sn.map(s => s.z), y: res, mode: 'markers', name: 'data − model', marker: { color: UI.COL[0], size: 5, opacity: .6 },
        error_y: { type: 'data', array: sn.map(s => s.err), color: 'rgba(51,140,237,.3)', thickness: 1, width: 0 }, hovertemplate: 'z=%{x:.3f}<br>Δμ=%{y:.3f}<extra></extra>' },
      { x: zc, y: refE, name: 'EdS − model', line: { color: UI.T.ref, dash: 'dash', width: 1.5 }, hoverinfo: 'skip' },
      { x: zc, y: refO, name: 'empty − model', line: { color: UI.COL[3], dash: 'dot', width: 1.5 }, hoverinfo: 'skip' },
    ], { xaxis: { title: 'redshift z', type: 'log' }, yaxis: { title: 'Δμ [mag]', range: [-1, 1] } });

    const d1 = Cosmo.distances(p, 1);
    document.getElementById('di_stats').innerHTML =
      UI.stat('D<sub>L</sub>(z=1)', (d1.dl / 1000).toFixed(2), 'Gpc') + UI.stat('D<sub>A</sub>(z=1)', (d1.da / 1000).toFixed(2), 'Gpc') +
      UI.stat('Horizon-ish D<sub>C</sub>(z=1100)', (Cosmo.comoving(p, 1100) / 1000).toFixed(1), 'Gpc') +
      UI.stat('SN fit χ²/N', (chi2 / sn.length).toFixed(2), chi2 / sn.length < 1.2 ? '✓ good' : '✗ poor');
  };
  UI.register(P);
})();
