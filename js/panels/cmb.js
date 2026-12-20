/* Panel 3: cosmic microwave background */
(() => {
  const P = { id: 'cmb', title: 'CMB' };
  const N = 256, LDEG = 20, LRAD = LDEG * Math.PI / 180;
  let wRe, wIm, tempK = 2.725, off, octx, cv, seed = 3, lastMap = 0, mapTimer = 0;

  function newNoise() {
    const r = Cosmo.rng(seed); wRe = new Float64Array(N * N); wIm = new Float64Array(N * N);
    for (let i = 0; i < N * N; i++) wRe[i] = r.g();
    Cosmo.fft2(wRe, wIm, N, false);
  }

  P.init = (root) => {
    root.innerHTML = `
      <h2>Cosmic microwave background</h2>
      <p class="lead">Relic radiation from recombination (z≈1090): a near-perfect blackbody whose tiny anisotropies encode the geometry and content of the universe. The angular power spectrum below is a <b>stylised</b> acoustic-oscillation model (peak positions from the sound horizon and angular-diameter distance; heights are tuned to resemble Planck data).</p>
      <div class="explain plain"><h4>The afterglow of the Big Bang</h4><p>About 380,000 years after the Big Bang the universe cooled enough for atoms to form and light could finally travel freely. That ancient light still reaches us as a faint microwave glow, 2.7° above absolute zero. It is almost perfectly uniform, with temperature ripples of only about 1 part in 100,000. Those ripples are sound waves from the early universe, frozen in place, and the pattern of their sizes (the peaks) is a fingerprint of what the universe is made of and how it is shaped.</p><p><b>Try this:</b></p><ul><li>Press <i>Open</i> or <i>Closed</i>: the peaks slide sideways, because curved space distorts apparent sizes. Only a flat universe puts the first peak at ℓ≈220, as observed.</li><li>Raise Ω<sub>b</sub> (baryons): odd peaks get taller than even ones.</li><li>Drag the temperature slider in the blackbody chart.</li></ul></div>
      <div class="stats" id="cm_stats"></div>
      <div class="row c2">
        <div class="card"><h3>Angular power spectrum</h3><div class="sub">D<sub>ℓ</sub> = ℓ(ℓ+1)C<sub>ℓ</sub>/2π. Dashed: Planck-like fiducial. Change Ω<sub>b</sub>, Ω<sub>m</sub>, curvature (Ω<sub>Λ</sub>), H₀ on the left.</div><div class="plain how"><b>How to read this:</b> Left to right: from large patches of sky (small ℓ) to fine detail (large ℓ). Height: how strong the temperature ripples are at that size. The big first peak is the largest sound wave that had time to form. Its apparent size tells us space is flat.</div><div class="plot tall" id="cm_cl"></div></div>
        <div class="card"><h3>Simulated sky patch (20° × 20°)</h3><div class="sub">Gaussian random field drawn from the spectrum, same random phases for every parameter set. ΔT in μK.</div>
          <div class="plain how"><b>How to read this:</b> A map of the ancient sky. Red spots are very slightly hotter than average, blue spots slightly colder (differences of about 1 part in 10,000). The slightly denser patches seeded every galaxy and cluster we see today.</div>
          <canvas id="cm_cv" width="${N}" height="${N}" style="aspect-ratio:1;max-width:480px;margin:auto"></canvas>
          <div class="btns"><button class="btn" id="cm_new">New random sky</button><span class="note" id="cm_rms"></span></div></div>
      </div>
      <div class="row c2">
        <div class="card"><h3>Blackbody spectrum</h3><div class="sub">Planck function for temperature T; points are illustrative FIRAS-like samples of a 2.725 K blackbody (synthetic).</div><div class="plain how"><b>How to read this:</b> A "blackbody" has a rainbow of intensities set only by its temperature. The CMB matches one more perfectly than anything made in a lab, proof the early universe was hot, dense and in equilibrium.</div><div class="plot" id="cm_bb"></div>
          <div class="ctrl" id="cm_tc"></div></div>
        <div class="card"><h3>What sets the peaks?</h3>
          <div class="note" style="font-size:13px;line-height:1.6;color:var(--text)">
          <b>Position</b> ℓ<sub>n</sub> ≈ (π D<sub>M</sub>(z*) / r<sub>s</sub>)(n − φ). A closed universe magnifies the pattern (peaks move to lower ℓ); an open one shrinks it. Observed first peak at ℓ≈220 ⇒ flat.<br><br>
          <b>Odd/even heights</b>: more baryons load the plasma, boosting compression (odd) peaks relative to rarefaction (even) peaks.<br><br>
          <b>Damping tail</b>: photon diffusion (Silk damping) washes out small scales.<br><br>
          <b>Low-ℓ plateau</b>: Sachs–Wolfe effect from super-horizon potentials.</div></div>
      </div>`;
    cv = root.querySelector('#cm_cv'); octx = cv.getContext('2d');
    off = octx.createImageData(N, N);
    root.querySelector('#cm_new').onclick = () => { seed = Math.floor(Math.random() * 1e6); newNoise(); drawMap(UI.state); };
    root.querySelector('#cm_tc').appendChild(UI.ctrl('cm_T', 'Temperature T', 1, 10, 0.025, 2.725, v => v.toFixed(3) + ' K', v => { tempK = v; blackbody(); }));
    newNoise();
  };

  function blackbody() {
    const nu = Cosmo.linspace(1, 1000, 400);
    const r = Cosmo.rng(5), pts = Cosmo.linspace(60, 600, 24);
    UI.plot('cm_bb', [
      { x: nu, y: nu.map(v => Cosmo.planck(v, 2.725)), name: 'reference 2.725 K', line: { color: UI.T.ref, width: 1.5, dash: 'dash' }, hoverinfo: 'skip' },
      { x: nu, y: nu.map(v => Cosmo.planck(v, tempK)), name: `T = ${tempK.toFixed(3)} K`, line: { color: UI.COL[1], width: 2.5 }, hovertemplate: '%{x:.0f} GHz<br>%{y:.0f} MJy/sr<extra></extra>' },
      { x: pts, y: pts.map(v => Cosmo.planck(v, 2.725) * (1 + 0.004 * r.g())), mode: 'markers', name: 'FIRAS-like (synthetic)', marker: { color: UI.COL[0], size: 7, line: { color: UI.T.surf, width: 1.5 } }, hovertemplate: '%{x:.0f} GHz<br>%{y:.0f} MJy/sr<extra>synthetic</extra>' },
    ], { xaxis: { title: 'frequency [GHz]' }, yaxis: { title: 'intensity [MJy/sr]', rangemode: 'tozero' } });
  }

  function drawMap(p) {
    const ells = []; for (let l = 2; l <= 4000; l++) ells.push(l);
    const D = Cosmo.cmbSpectrum(p, ells);
    const re = new Float64Array(N * N), im = new Float64Array(N * N), A = LRAD * LRAD;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const kx = x <= N / 2 ? x : x - N, ky = y <= N / 2 ? y : y - N;
      const l = 2 * Math.PI * Math.hypot(kx, ky) / LRAD;
      if (l < 2 || l > 4000) continue;
      const C = Cosmo.interp(ells, D, l) * 2 * Math.PI / (l * (l + 1));
      const s = N * Math.sqrt(C / A), i = y * N + x;
      re[i] = wRe[i] * s; im[i] = wIm[i] * s;
    }
    Cosmo.fft2(re, im, N, true);
    let ss = 0; for (let i = 0; i < N * N; i++) ss += re[i] * re[i];
    document.getElementById('cm_rms').textContent = `rms ΔT ≈ ${Math.sqrt(ss / (N * N)).toFixed(0)} μK`;
    const d = off.data;
    for (let i = 0; i < N * N; i++) {                      // blue – white – red diverging map
      const t = Math.max(-1, Math.min(1, re[i] / 300)), a = Math.abs(t);
      const [r, g, b] = t < 0 ? [255 - 215 * a, 255 - 115 * a, 255 - 18 * a] : [255 - 18 * a, 255 - 185 * a, 255 - 190 * a];
      d[4 * i] = r; d[4 * i + 1] = g; d[4 * i + 2] = b; d[4 * i + 3] = 255;
    }
    octx.putImageData(off, 0, 0);
  }

  P.render = (p) => {
    const ells = Cosmo.linspace(2, 2500, 1250);
    const D = Cosmo.cmbSpectrum(p, ells), D0 = Cosmo.cmbSpectrum(Cosmo.PLANCK, ells);
    let peaks = [];
    for (let i = 2; i < D.length - 2; i++) if (D[i] > D[i - 1] && D[i] >= D[i + 1] && D[i] > 400) peaks.push(i);
    const g = Cosmo.cmbGeometry(p);
    UI.plot('cm_cl', [
      { x: ells, y: D0, name: 'Planck-like fiducial', line: { color: UI.T.ref, dash: 'dash', width: 1.5 }, hoverinfo: 'skip' },
      { x: ells, y: D, name: 'current model', line: { color: UI.COL[0], width: 2.5 }, hovertemplate: 'ℓ=%{x:.0f}<br>D_ℓ=%{y:.0f} μK²<extra></extra>' },
    ], { xaxis: { title: 'multipole ℓ', type: 'log', range: [Math.log10(2), Math.log10(2500)] }, yaxis: { title: 'D_ℓ [μK²]', rangemode: 'tozero' } });
    const ok = Cosmo.Ok(p);
    document.getElementById('cm_stats').innerHTML =
      UI.stat('Sound horizon r<sub>s</sub>', g.rs.toFixed(1), 'Mpc') + UI.stat('D<sub>M</sub>(z*)', (g.dm / 1000).toFixed(2), 'Gpc') +
      UI.stat('Acoustic scale ℓ<sub>A</sub>', g.lA.toFixed(0)) +
      UI.stat('First peak ℓ', peaks.length ? ells[peaks[0]].toFixed(0) : '—') +
      UI.stat('Peak ratio 2nd/1st', peaks.length > 1 ? (D[peaks[1]] / D[peaks[0]]).toFixed(2) : '—') +
      UI.stat('Geometry', Math.abs(ok) < 0.003 ? 'flat' : ok > 0 ? 'open' : 'closed');
    blackbody();
    clearTimeout(mapTimer); mapTimer = setTimeout(() => drawMap(p), 40);
  };
  UI.register(P);
})();
