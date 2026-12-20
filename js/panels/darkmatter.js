/* Panel: dark matter. Galaxy rotation curves (exact Freeman exponential disk + NFW halo + MOND comparison),
   enclosed mass, the cosmic matter budget, a schematic cluster collision, and thermal-relic (WIMP) freeze-out. */
(() => {
  const P = { id: 'darkmatter', title: 'Dark matter' };
  let Md = 5e10, Rd = 3, V200 = 150, conc = 10, showMond = true, logm = 2, logsv = -25.66;
  const { G, A0, I0, I1, K0, K1, vDisk2, mDiskEnc, mfun, halo, vHalo2, mHaloEnc, rhoNFW, nuMond, vMond2, Yeq, relic } = DarkPhys;

  const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
  const fmtM = m => { const e = Math.floor(Math.log10(m)); return (m / 10 ** e).toFixed(1) + '×10' + String(e).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).replace('-', '⁻'); };

  P.init = (root) => {
    root.innerHTML = `
      <h2>Dark matter</h2>
      <p class="lead">About 85% of all matter does not shine, absorb or reflect light, yet its gravity shapes galaxies, clusters and the cosmic web. Explore the evidence, build a galaxy, and see how a relic particle could have been left over from the Big Bang.</p>
      <div class="explain plain"><h4>The invisible scaffolding of the universe</h4>
        <p>Stars at the edge of a galaxy orbit as fast as stars near the centre, which can't happen if only the visible stuff is pulling on them. Something unseen, spread out in a huge halo, adds extra gravity. The same story repeats for clusters of galaxies, for the way light bends around them, and for the pattern in the cosmic microwave background. We call that unseen stuff <b>dark matter</b>.</p>
        <p>We still don't know what it is. The leading idea is a heavy particle that barely interacts with anything. In the first moments of the universe it would have been made and destroyed constantly; as space expanded and cooled, it "froze out" with just the right leftover amount to match what we see.</p>
        <p><b>Try this:</b></p><ul><li>Set the halo speed to 0 in the first chart: the galaxy's outer stars should be falling behind, so the observed flat curve vanishes.</li><li>Turn on the MOND curve: it shows the main alternative, changing gravity instead of adding matter.</li><li>In the freeze-out chart, raise the "interaction strength": particles annihilate longer, fewer survive, and the leftover density drops.</li></ul></div>
      <div class="stats" id="dm_stats"></div>
      <div class="row c2">
        <div class="card"><h3>Galaxy rotation curve</h3><div class="sub">Orbital speed v(r) of stars and gas versus distance from the centre.</div>
          <div class="plain how"><b>How to read this:</b> The orange curve is what the visible disk alone would give: speeds fall off with distance, like planets orbiting the Sun. Real galaxies show a flat curve (the dots). The blue halo curve supplies the missing pull; the black curve is the sum. The dashed curve shows what modified gravity (MOND) predicts from the visible disk alone. Dots are <b>synthetic</b> data with 5% scatter around the total curve.</div>
          <div class="plot tall" id="dm_rc"></div>
          <div class="row c2" style="margin:6px 0 0"><div id="dm_c1"></div><div id="dm_c2"></div><div id="dm_c3"></div><div id="dm_c4"></div></div>
          <div class="btns"><button class="btn" id="dm_mond">MOND curve: on</button></div></div>
        <div class="card"><h3>Where is the mass?</h3><div class="sub">Mass enclosed within radius r, for stars and for the dark-matter halo.</div>
          <div class="plain how"><b>How to read this:</b> Near the centre the stars (orange) dominate. Out past roughly ten kiloparsecs the halo (blue) takes over and keeps growing with radius, long after the visible disk has ended. The dotted lines mark the halo's scale radius and the virial radius r<sub>200</sub>.</div>
          <div class="plot tall" id="dm_mass"></div>
          <div class="note">Stars are shown as a spherical-equivalent enclosed mass (a visual guide). The rotation-curve chart uses the exact exponential-disk formula.</div></div>
      </div>
      <div class="row c2">
        <div class="card"><h3>The cosmic matter budget</h3><div class="sub">Today's energy content for the model chosen in the left panel.</div>
          <div class="plain how"><b>How to read this:</b> Ordinary matter (atoms) is a small slice; dark matter is several times larger. Change Ω<sub>m</sub> and Ω<sub>b</sub> on the left to see how the split moves. The CMB and nucleosynthesis fix Ω<sub>b</sub> independently, so the dark-matter share is a genuine measurement rather than a leftover.</div>
          <div class="plot tall" id="dm_bud"></div></div>
        <div class="card"><h3>A cluster collision <span class="tag">schematic</span></h3><div class="sub">Gas versus total mass after two galaxy clusters pass through each other (Bullet-Cluster-style).</div>
          <div class="plain how"><b>How to read this:</b> When clusters collide, their hot gas (pink) piles up in the middle because gas feels friction. Stars and dark matter pass through almost untouched. Gravitational lensing shows most of the mass (blue) sitting <i>away</i> from the gas, which a simple "we're missing some gas" explanation cannot do. This picture is illustrative, not a data map.</div>
          <canvas id="dm_bc" width="480" height="285" style="width:100%;height:auto;max-height:380px;border-radius:6px"></canvas></div>
      </div>
      <div class="row c2">
        <div class="card"><h3>Thermal relic: freeze-out in the early universe</h3><div class="sub">Comoving number density Y = n/s versus x = m/T (time runs to the right).</div>
          <div class="plain how"><b>How to read this:</b> While the universe is hot, particles and antiparticles are made and destroyed in balance (dashed curve). As it cools, the balance drops fast; around x ≈ 20 the expansion outruns the annihilation and the number "freezes" at a constant level (solid). A stronger interaction keeps annihilating for longer and leaves less behind.</div>
          <div class="plot tall" id="dm_fo"></div>
          <div class="row c2" style="margin:6px 0 0"><div id="dm_f1"></div><div id="dm_f2"></div></div></div>
        <div class="card"><h3>Leftover density versus interaction strength</h3><div class="sub">Relic density Ω h² as a function of the annihilation cross-section ⟨σv⟩, for the chosen mass.</div>
          <div class="plain how"><b>How to read this:</b> Weaker interaction means more dark matter survives (curve goes up to the left). The green band is the measured dark-matter density; the point where the curve crosses it is the cross-section a simple thermal particle would need: about 2×10<sup>−26</sup> cm³/s, remarkably close to what weak-force-strength physics gives (the "WIMP miracle").</div>
          <div class="plot tall" id="dm_rel"></div></div>
      </div>
      <div class="card"><h3>What could dark matter be?</h3><div class="sub">Leading candidates. Mass ranges are typical values, not sharp bounds.</div>
        <div style="overflow-x:auto"><table class="dmtab"><thead><tr><th>Candidate</th><th>Typical mass</th><th>Idea</th></tr></thead><tbody>
          <tr><td><b>WIMP</b> (weakly interacting massive particle)</td><td>~1 GeV – 10 TeV</td><td>A heavy particle that annihilates only through weak-force-strength interactions. Its thermal freeze-out gives the right abundance (the chart above).</td></tr>
          <tr><td><b>Axion</b></td><td>~10<sup>−6</sup> – 10<sup>−3</sup> eV</td><td>A very light particle originally proposed for a different problem in particle physics; produced non-thermally and behaves as cold matter.</td></tr>
          <tr><td><b>Sterile neutrino</b></td><td>~keV</td><td>A heavier, non-interacting cousin of the neutrino. Warm rather than cold, which smooths out small structures.</td></tr>
          <tr><td><b>Primordial black holes</b></td><td>many orders of magnitude</td><td>Black holes formed in the first second of the universe. Strongly constrained over most of the mass range.</td></tr>
          <tr><td><b>Modified gravity (MOND)</b></td><td>none (no particle)</td><td>Changes the law of gravity at very low accelerations. Fits galaxy rotation curves well but struggles with clusters, the CMB and the Bullet Cluster.</td></tr>
        </tbody></table></div>
        <div class="note">No dark-matter particle has been detected in the laboratory so far. All the evidence on this page is gravitational.</div></div>`;
    const add = (id, c) => root.querySelector(id).appendChild(c);
    add('#dm_c1', UI.ctrl('', 'Disk (stellar) mass', 9, 11.5, 0.02, Math.log10(Md), v => fmtM(10 ** v) + ' M☉', v => { Md = 10 ** v; P.render(UI.state); }));
    add('#dm_c2', UI.ctrl('', 'Disk scale length R_d', 1, 6, 0.1, Rd, v => v.toFixed(1) + ' kpc', v => { Rd = v; P.render(UI.state); }));
    add('#dm_c3', UI.ctrl('', 'Halo speed V₂₀₀', 0, 250, 1, V200, v => v.toFixed(0) + ' km/s', v => { V200 = v; P.render(UI.state); }));
    add('#dm_c4', UI.ctrl('', 'Halo concentration c', 3, 25, 0.5, conc, v => v.toFixed(1), v => { conc = v; P.render(UI.state); }));
    add('#dm_f1', UI.ctrl('', 'Particle mass m', 1, 4, 0.02, logm, v => (10 ** v < 1000 ? (10 ** v).toFixed(0) + ' GeV' : (10 ** v / 1000).toFixed(1) + ' TeV'), v => { logm = v; P.render(UI.state); }));
    add('#dm_f2', UI.ctrl('', 'Interaction strength ⟨σv⟩', -28, -24, 0.02, logsv, v => (10 ** v).toExponential(1).replace('e', '×10^') + ' cm³/s', v => { logsv = v; P.render(UI.state); }));
    root.querySelector('#dm_mond').onclick = e => { showMond = !showMond; e.target.textContent = 'MOND curve: ' + (showMond ? 'on' : 'off'); P.render(UI.state); };
  };

  P.render = (p) => {
    const hh = halo(V200, conc, p.H0), h = p.H0 / 100;
    const Ob = p.Ob, Oc = Math.max(p.Om - p.Ob, 0), omc = Oc * h * h;
    const rel = relic(10 ** logm, 10 ** logsv);
    const v8 = Math.sqrt(vDisk2(8, Md, Rd) + (V200 > 0 ? vHalo2(8, hh) : 0));
    const mbar30 = mDiskEnc(30, Md, Rd), mdm30 = V200 > 0 ? mHaloEnc(30, hh) : 0;
    document.getElementById('dm_stats').innerHTML =
      UI.stat('Dark : ordinary matter', (Oc / Math.max(Ob, 1e-9)).toFixed(1), '(universe)') + UI.stat('Dark-matter density Ωc h²', omc.toFixed(4), '') +
      UI.stat('Halo mass M₂₀₀', V200 > 0 ? fmtM(hh.M200) : '0', 'M☉') + UI.stat('Virial radius r₂₀₀', V200 > 0 ? hh.r200.toFixed(0) : '0', 'kpc') +
      UI.stat('Speed at 8 kpc', v8.toFixed(0), 'km/s') + UI.stat('Dark share inside 30 kpc', (100 * mdm30 / (mdm30 + mbar30)).toFixed(0), '%') +
      UI.stat('Relic density Ω h²', rel.omh2.toFixed(3), '(chart below)');

    // rotation curve
    const rs = Cosmo.linspace(0.3, 40, 160), vd = rs.map(r => Math.sqrt(vDisk2(r, Md, Rd))), vh = rs.map(r => V200 > 0 ? Math.sqrt(vHalo2(r, hh)) : 0);
    const vt = rs.map((r, i) => Math.hypot(vd[i], vh[i])), vm = rs.map(r => Math.sqrt(vMond2(r, Md, Rd)));
    const g = Cosmo.rng(11), dr = [1, 2, 3, 4.5, 6, 8, 10, 13, 16, 20, 25, 30, 36], dv = dr.map(r => Math.hypot(Math.sqrt(vDisk2(r, Md, Rd)), V200 > 0 ? Math.sqrt(vHalo2(r, hh)) : 0) * (1 + 0.05 * g.g()));
    UI.plot('dm_rc', [
      { x: rs, y: vd, name: 'visible disk only', line: { color: UI.COL[1], width: 2.4 }, hovertemplate: 'r=%{x:.1f} kpc<br>v=%{y:.0f} km/s<extra>disk</extra>' },
      { x: rs, y: vh, name: 'dark-matter halo', line: { color: UI.COL[0], width: 2.4 }, hovertemplate: 'r=%{x:.1f} kpc<br>v=%{y:.0f} km/s<extra>halo</extra>' },
      { x: rs, y: vt, name: 'total', line: { color: UI.T.txt, width: 3 }, hovertemplate: 'r=%{x:.1f} kpc<br>v=%{y:.0f} km/s<extra>total</extra>' },
      ...(showMond ? [{ x: rs, y: vm, name: 'MOND (disk only)', line: { color: UI.COL[3], width: 2.2, dash: 'dash' }, hovertemplate: 'r=%{x:.1f} kpc<br>v=%{y:.0f} km/s<extra>MOND</extra>' }] : []),
      { x: dr, y: dv, mode: 'markers', name: 'synthetic data', marker: { color: UI.COL[2], size: 8, line: { color: UI.T.surf, width: 1.5 } }, hovertemplate: 'r=%{x:.1f} kpc<br>v=%{y:.0f} km/s<extra>data</extra>' },
    ], { xaxis: { title: 'distance from centre r [kpc]' }, yaxis: { title: 'orbital speed v [km/s]', rangemode: 'tozero' } });

    // enclosed mass
    const rm = Cosmo.logspace(0.3, Math.max(hh.r200, 60), 120);
    UI.plot('dm_mass', [
      { x: rm, y: rm.map(r => mDiskEnc(r, Md, Rd)), name: 'stars (disk)', line: { color: UI.COL[1], width: 2.4 }, hovertemplate: 'r=%{x:.1f} kpc<br>M=%{y:.2e} M☉<extra>stars</extra>' },
      { x: rm, y: rm.map(r => V200 > 0 ? mHaloEnc(r, hh) : 1), name: 'dark-matter halo', line: { color: UI.COL[0], width: 2.4 }, hovertemplate: 'r=%{x:.1f} kpc<br>M=%{y:.2e} M☉<extra>halo</extra>' },
    ], { xaxis: { title: 'radius r [kpc]', type: 'log' }, yaxis: { title: 'enclosed mass [M☉]', type: 'log', range: [8, 13] },
      shapes: V200 > 0 ? [hh.rs, hh.r200].map(x => ({ type: 'line', xref: 'x', yref: 'paper', x0: x, x1: x, y0: 0, y1: 1, line: { color: UI.T.txt2, dash: 'dot', width: 1.4 } })) : [],
      annotations: V200 > 0 ? [{ x: Math.log10(hh.rs), xref: 'x', yref: 'paper', y: 0.04, text: 'scale radius', showarrow: false, xanchor: 'left', font: { size: 11, color: UI.T.txt } },
        { x: Math.log10(hh.r200), xref: 'x', yref: 'paper', y: 0.04, text: 'r₂₀₀', showarrow: false, xanchor: 'right', font: { size: 11, color: UI.T.txt } }] : [] });

    // cosmic budget
    const OL = p.OL, Or = p.Or, lab = ['Dark matter', 'Ordinary matter (atoms)', 'Dark energy', 'Radiation'];
    UI.plot('dm_bud', [{ type: 'pie', hole: 0.55, sort: false, labels: lab, values: [Oc, Ob, Math.max(OL, 0), Or], marker: { colors: [UI.COL[0], UI.COL[1], UI.COL[2], UI.COL[3]], line: { color: UI.T.surf, width: 2 } },
      textinfo: 'label+percent', textfont: { color: UI.T.txt, size: 12 }, insidetextorientation: 'horizontal', hovertemplate: '%{label}: Ω=%{value:.4f}<extra></extra>', automargin: true }],
      { showlegend: false, margin: { t: 10, b: 10, l: 10, r: 10 },
        annotations: [{ text: `Ω<sub>c</sub>h² = ${omc.toFixed(3)}<br><span style="font-size:11px">Planck: 0.120</span>`, showarrow: false, font: { size: 14, color: UI.T.txt } }] });

    // schematic cluster collision (canvas: the basic Plotly bundle has no heatmap)
    {
      const cv = document.getElementById('dm_bc'), ctx = cv.getContext('2d'), W = cv.width, H = cv.height;
      const rgb = c => { const t = document.createElement('canvas').getContext('2d'); t.fillStyle = c; t.fillRect(0, 0, 1, 1); return Array.from(t.getImageData(0, 0, 1, 1).data); };
      const bg = rgb(UI.T.surf), cDM = rgb(UI.COL[0]), cGas = rgb(UI.COL[4]);
      const blob = (x, y, cx, cy, sx, sy) => Math.exp(-((x - cx) ** 2 / (2 * sx * sx) + (y - cy) ** 2 / (2 * sy * sy)));
      const img = ctx.createImageData(W, H);
      for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
        const x = -3 + 6 * i / (W - 1), y = 2 - 4 * j / (H - 1);
        const dm = Math.min(1, blob(x, y, -1.6, 0.1, 0.45, 0.4) + 0.75 * blob(x, y, 1.7, -0.05, 0.4, 0.36)), gas = Math.min(1, blob(x, y, -0.15, 0, 0.42, 0.34) + 0.55 * blob(x, y, 0.35, 0, 0.3, 0.27));
        const k = 4 * (j * W + i); let col = [bg[0], bg[1], bg[2]];
        for (const [a, c] of [[0.85 * gas, cGas], [0.8 * dm, cDM]]) for (let q = 0; q < 3; q++) col[q] = col[q] * (1 - a) + c[q] * a;
        img.data[k] = col[0]; img.data[k + 1] = col[1]; img.data[k + 2] = col[2]; img.data[k + 3] = 255;
      }
      ctx.putImageData(img, 0, 0); ctx.font = '13px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = UI.T.txt;
      const px = x => (x + 3) / 6 * W, py = y => (2 - y) / 4 * H;
      ctx.fillText('dark matter + galaxies', px(-1.6), py(1.0)); ctx.fillText('dark matter + galaxies', px(1.7), py(0.95)); ctx.fillText('hot gas (X-rays)', px(0.1), py(-1.3));
      ctx.fillStyle = UI.T.txt2; ctx.font = '12px system-ui, sans-serif'; ctx.fillText('colliding clusters (schematic)', W / 2, H - 8);
    }

    // freeze-out
    const stride = 16, ix = []; for (let i = 0; i < rel.xs.length; i += stride) ix.push(i);
    UI.plot('dm_fo', [
      { x: ix.map(i => rel.xs[i]), y: ix.map(i => rel.Es[i]), name: 'equilibrium', line: { color: UI.T.ref, dash: 'dash', width: 1.8 }, hoverinfo: 'skip' },
      { x: ix.map(i => rel.xs[i]), y: ix.map(i => rel.Ys[i]), name: 'actual abundance', line: { color: UI.COL[0], width: 2.8 }, hovertemplate: 'x=%{x:.1f}<br>Y=%{y:.2e}<extra></extra>' },
    ], { xaxis: { title: 'x = m / T   (time →)', type: 'log' }, yaxis: { title: 'Y = n / s', type: 'log', range: [-18, -1] },
      shapes: [{ type: 'line', xref: 'x', yref: 'paper', x0: rel.xf, x1: rel.xf, y0: 0, y1: 1, line: { color: UI.T.txt2, dash: 'dot', width: 1.5 } }],
      annotations: [{ x: Math.log10(rel.xf), xref: 'x', yref: 'paper', y: 0.96, text: `freeze-out x ≈ ${rel.xf.toFixed(0)}`, showarrow: false, xanchor: 'left', font: { size: 11, color: UI.T.txt } }] });

    // relic density vs sigma v
    const sv = Cosmo.logspace(1e-28, 1e-24, 60), om = sv.map(s => relic(10 ** logm, s, 500).omh2);
    UI.plot('dm_rel', [
      { x: sv, y: om, name: 'relic density', line: { color: UI.COL[0], width: 2.8 }, hovertemplate: '⟨σv⟩=%{x:.2e} cm³/s<br>Ωh²=%{y:.3f}<extra></extra>' },
      { x: [10 ** logsv], y: [rel.omh2], mode: 'markers', name: 'your choice', marker: { color: UI.COL[1], size: 11, line: { color: UI.T.surf, width: 2 } }, hoverinfo: 'skip' },
    ], { xaxis: { title: 'annihilation cross-section ⟨σv⟩ [cm³/s]', type: 'log' }, yaxis: { title: 'Ω h²', type: 'log', range: [-3, 2] },
      shapes: [{ type: 'rect', xref: 'paper', yref: 'y', x0: 0, x1: 1, y0: 0.118, y1: 0.122, fillcolor: UI.COL[2], opacity: 0.4, line: { width: 0 } }],
      annotations: [{ x: 0.98, xref: 'paper', y: Math.log10(0.12), yref: 'y', text: 'measured dark matter', showarrow: false, xanchor: 'right', yshift: 12, font: { size: 11, color: UI.T.txt } }] });
  };

  P.dbg = () => DarkPhys;
  UI.register(P);
})();
