/* Panel: the cosmic web — Zel'dovich web classification (voids, sheets, filaments, nodes) and the halo mass function */
(() => {
  const P = { id: 'web', title: 'Cosmic web' };
  const N = 64, DC = 1.686, NA = 40;
  let lbox = 200, Rs = 3, seed = 5, lna = 0, thr = 0.25, sl = 32, zh = 0, field = null, key = '', timer = 0;
  let cvD, cvC, ctxD, ctxC, imgD, imgC, G = null;
  const W3 = 620; let cv3, ctx3, img3, accR, accG, accB;
  let yaw = 0.7, pitch = 0.5, zoom = 1, auto = true, dirty3 = true, viewOn = false, raf = 0, drag = null, show3 = [true, true, true];
  const el = id => document.getElementById(id);
  const idx = (x, y, z) => (z * N + y) * N + x;
  const hex = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  const classCol = () => [[16, 21, 31], hex(UI.COL[0]), hex(UI.COL[1]), hex(UI.COL[3])];       // void, sheet, filament, node
  const NAMES = ['void', 'sheet', 'filament', 'node'];

  P.init = (root) => {
    root.innerHTML = `
      <h2>The cosmic web</h2>
      <div class="explain plain"><h4>The skeleton of the universe</h4>
        <p>On the largest scales galaxies are not scattered randomly. They line up along enormous <b>filaments</b>, wrap around giant <b>voids</b> that are almost empty, and gather where filaments cross in dense <b>nodes</b> (galaxy clusters). Between them are flattened <b>sheets</b> (walls). This pattern, the <b>cosmic web</b>, grew from the same tiny ripples seen in the CMB.</p>
        <p>Why a web? Gravity doesn't collapse a lump equally in every direction. A slightly stretched blob collapses along its shortest direction first into a <i>sheet</i>, then along the second direction into a <i>filament</i>, and finally along the third into a <i>node</i>. Counting how many directions have collapsed gives the four web elements below. (This is the Zel'dovich picture, a simplified but remarkably accurate guide to the web's shape.)</p>
        <p><b>Try this:</b></p><ul><li>Drag the epoch slider from early to late: voids open up while matter drains into filaments and nodes.</li><li>Look at the two "fraction" charts: voids fill most of the <i>volume</i> but hold only a small share of the <i>matter</i>, which gathers in sheets, filaments and nodes. (Exact shares depend on the collapse threshold and smoothing.)</li><li>Drag the 3D view to rotate it, and toggle sheets, filaments and nodes to peel back the layers.</li><li>Add dark energy (or remove it) on the left and watch the web growth change, and the number of clusters in the halo chart.</li></ul></div>
      <div class="stats" id="wb_stats"></div>
      <div class="row"><div class="card"><h3>A slice through the web <span class="tag">Zel'dovich approximation</span></h3><div class="sub" id="wb_sub"></div>
        <div class="plain how"><b>How to read this:</b> Left: how crowded each spot is (brighter = denser), with thin bright lines where matter piles up. Right: the same slice sorted into the four elements by how many directions have collapsed. Move the epoch slider to watch the web form; use the slice slider to cut through different depths.</div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:12px">
          <div><canvas id="wb_d" width="${N}" height="${N}" style="aspect-ratio:1;max-width:520px;margin:auto"></canvas><div class="note" style="text-align:center">Density</div></div>
          <div><canvas id="wb_c" width="${N}" height="${N}" style="aspect-ratio:1;max-width:520px;margin:auto;image-rendering:pixelated"></canvas><div class="note" style="text-align:center">Web classification</div></div></div>
        <div class="btns" id="wb_leg" style="justify-content:center"></div>
        <div class="row c3" style="margin:8px 0 0"><div id="wb_c1"></div><div id="wb_c2"></div><div id="wb_c3"></div></div>
        <div class="row c3" style="margin:0"><div id="wb_c4"></div><div id="wb_c5"></div><div class="btns"><button class="btn" id="wb_seed">New random universe</button><span class="note" id="wb_busy"></span></div></div></div></div>
      <div class="row"><div class="card"><h3>The web in 3D <span class="tag">Zel'dovich approximation</span></h3><div class="sub">Matter parcels moved along the gravitational flow to the chosen epoch, coloured by web element. Voids are left empty.</div>
        <div class="plain how"><b>How to read this:</b> Each dot is a parcel of matter carried by gravity from its starting position. Watch the epoch slider above: matter streams out of the voids (the dark gaps) into flat <span style="color:var(--s1)">sheets</span>, then thin <span style="color:var(--s2)">filaments</span> and finally dense <span style="color:var(--s4)">nodes</span>. Drag to rotate, scroll to zoom, and use the buttons to peel away layers.</div>
        <canvas id="wb_3" width="${W3}" height="${W3}" style="aspect-ratio:1;max-width:700px;margin:auto;cursor:grab;touch-action:none"></canvas>
        <div class="btns" style="justify-content:center"><button class="btn on" id="wb_t1">sheets</button><button class="btn on" id="wb_t2">filaments</button><button class="btn on" id="wb_t3">nodes</button><button class="btn on" id="wb_auto">⟳ Auto-rotate</button></div></div></div>
      <div class="row c2">
        <div class="card"><h3>Where is the volume?</h3><div class="sub">Fraction of space in each web element over cosmic time (Lagrangian volume weights)</div>
          <div class="plain how"><b>How to read this:</b> As time passes the empty void fraction grows to dominate almost all of space while sheets, filaments and nodes shrink to a tiny share of the volume. The dotted line is the epoch chosen above.</div>
          <div class="plot" id="wb_fv"></div></div>
        <div class="card"><h3>Where is the matter?</h3><div class="sub">Fraction of all matter in each web element</div>
          <div class="plain how"><b>How to read this:</b> The same classification by mass: a few percent of the volume (filaments and nodes) holds a large share of all matter, and the densest parts of it are where galaxies and clusters form.</div>
          <div class="plot" id="wb_fm"></div></div>
      </div>
      <div class="row c2">
        <div class="card"><h3>Halo mass function: where galaxies and clusters sit in the nodes</h3><div class="sub">Number of dark-matter halos per unit volume per ln(mass), Sheth–Tormen form</div>
          <div class="plain how"><b>How to read this:</b> Many small halos (dwarf galaxies) and exponentially fewer giant ones (clusters). Look at high redshift: the heaviest clusters disappear because there hasn't been time to build them. How fast they appear is very sensitive to dark energy, which is why cluster counts are a cosmology test.</div>
          <div class="plot" id="wb_h"></div><div id="wb_c6"></div></div>
        <div class="card"><h3>The four elements of the web</h3>
          <div class="note" style="font-size:13px;line-height:1.6;color:var(--text)">
          <b>Voids</b> (dark): enormous, nearly empty bubbles tens of Mpc across that fill most of the volume.<br><br>
          <b>Sheets / walls</b>: flattened structures where matter has collapsed along one direction.<br><br>
          <b>Filaments</b>: long threads, collapsed along two directions, that funnel matter toward clusters. They carry a large share of all galaxies.<br><br>
          <b>Nodes</b>: where filaments meet; the densest places, hosting galaxy clusters.<br><br>
          <span class="tag">approximation</span> Real structure is multi-stream and non-linear; the Zel'dovich picture (collapse when a stretching eigenvalue λ × growth factor D exceeds a threshold) captures where matter flows, not the detailed inner structure.</div></div>
      </div>`;
    cvD = el('wb_d'); cvC = el('wb_c'); ctxD = cvD.getContext('2d'); ctxC = cvC.getContext('2d');
    imgD = ctxD.createImageData(N, N); imgC = ctxC.createImageData(N, N);
    const add = (id, c) => el(id).appendChild(c);
    add('wb_c1', UI.ctrl('', 'Epoch (scale factor a)', Math.log(0.1), Math.log(3), 0.01, lna, v => { const a = Math.exp(v); return `a = ${a.toFixed(2)} (z = ${(1 / a - 1).toFixed(2)})`; }, v => { lna = v; draw(); }));
    add('wb_c2', UI.ctrl('', 'Slice depth', 0, N - 1, 1, sl, v => v + ' / ' + (N - 1), v => { sl = v; drawSlice(); }));
    add('wb_c3', UI.ctrl('', 'Collapse threshold', 0.2, 1, 0.05, thr, v => v.toFixed(2), v => { thr = v; draw(); }));
    add('wb_c4', UI.ctrl('', 'Box size', 100, 500, 10, lbox, v => v + ' Mpc/h', v => { lbox = v; schedule(); }));
    add('wb_c5', UI.ctrl('', 'Smoothing scale', 2, 15, 0.5, Rs, v => v.toFixed(1) + ' Mpc/h', v => { Rs = v; schedule(); }));
    add('wb_c6', UI.ctrl('', 'Halo redshift z', 0, 6, 0.25, zh, v => 'z = ' + v.toFixed(2), v => { zh = v; halos(UI.state); }));
    cv3 = el('wb_3'); ctx3 = cv3.getContext('2d'); img3 = ctx3.createImageData(W3, W3);
    accR = new Float32Array(W3 * W3); accG = new Float32Array(W3 * W3); accB = new Float32Array(W3 * W3);
    [1, 2, 3].forEach(k => el('wb_t' + k).onclick = e => { show3[k - 1] = !show3[k - 1]; e.target.classList.toggle('on', show3[k - 1]); dirty3 = true; });
    el('wb_auto').onclick = e => { auto = !auto; e.target.classList.toggle('on', auto); };
    cv3.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY }; cv3.setPointerCapture(e.pointerId); cv3.style.cursor = 'grabbing'; });
    cv3.addEventListener('pointermove', e => { if (!drag) return; yaw += (e.clientX - drag.x) * 0.008; pitch = Math.max(-1.5, Math.min(1.5, pitch + (e.clientY - drag.y) * 0.008)); drag = { x: e.clientX, y: e.clientY }; dirty3 = true; });
    cv3.addEventListener('pointerup', () => { drag = null; cv3.style.cursor = 'grab'; });
    cv3.addEventListener('wheel', e => { e.preventDefault(); zoom = Math.max(0.5, Math.min(3, zoom * (e.deltaY < 0 ? 1.08 : 0.92))); dirty3 = true; }, { passive: false });
    el('wb_seed').onclick = () => { seed = Math.floor(Math.random() * 1e6); schedule(); };
    el('wb_leg').innerHTML = NAMES.map((n, i) => `<span class="note"><span class="lg" data-i="${i}" style="display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:4px;vertical-align:-2px;border:1px solid var(--border)"></span>${n}</span>`).join('&nbsp;&nbsp;&nbsp;');
  };

  function schedule() { clearTimeout(timer); el('wb_busy').textContent = 'computing…'; timer = setTimeout(() => build(UI.state), 60); }

  /* ---------- Gaussian field -> tidal tensor eigenvalues (collapse eigenvalues) ---------- */
  function build(p) {
    const q = { ...p, Om: Math.max(p.Om, 0.02) };
    G = Cosmo.growth(q); const Pk = Cosmo.powerSpectrum(q), n3 = N ** 3, V = lbox ** 3, r = Cosmo.rng(seed);
    const wr = new Float64Array(n3), wi = new Float64Array(n3);
    for (let i = 0; i < n3; i++) wr[i] = r.g();
    Cosmo.fft3(wr, wi, N, false);
    const A = [0, 1, 2].map(() => ({ re: new Float64Array(n3), im: new Float64Array(n3) }));
    const B1r = new Float64Array(n3), B1i = new Float64Array(n3), B2r = new Float64Array(n3), B2i = new Float64Array(n3);   // Zel'dovich displacement (Psi_x + i Psi_y, Psi_z)
    for (let z = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const nx = x <= N / 2 ? x : x - N, ny = y <= N / 2 ? y : y - N, nz = z <= N / 2 ? z : z - N, n2 = nx * nx + ny * ny + nz * nz;
      if (!n2) continue;
      const i = idx(x, y, z), k = 2 * Math.PI * Math.sqrt(n2) / lbox, amp = Math.sqrt(n3 * Pk(k) / V) * Math.exp(-0.5 * (k * Rs) ** 2);
      const dr = wr[i] * amp, di = wi[i] * amp;
      const c = [nx * nx / n2, ny * ny / n2, nz * nz / n2, nx * ny / n2, nx * nz / n2, ny * nz / n2];     // tidal tensor: k_i k_j / k^2 * delta_k
      A[0].re[i] = c[0] * dr - c[1] * di; A[0].im[i] = c[0] * di + c[1] * dr;
      A[1].re[i] = c[2] * dr - c[3] * di; A[1].im[i] = c[2] * di + c[3] * dr;
      A[2].re[i] = c[4] * dr - c[5] * di; A[2].im[i] = c[4] * di + c[5] * dr;
      const kx = 2 * Math.PI * nx / N, ky = 2 * Math.PI * ny / N, kz = 2 * Math.PI * nz / N, k2 = kx * kx + ky * ky + kz * kz;
      B1r[i] = (-kx * di - ky * dr) / k2; B1i[i] = (kx * dr - ky * di) / k2; B2r[i] = -kz * di / k2; B2i[i] = kz * dr / k2;
    }
    Cosmo.fft3(B1r, B1i, N, true); Cosmo.fft3(B2r, B2i, N, true);
    for (const a of A) Cosmo.fft3(a.re, a.im, N, true);
    const l1 = new Float32Array(n3), l2 = new Float32Array(n3), l3 = new Float32Array(n3), e = [0, 0, 0];
    let s2 = 0;
    for (let i = 0; i < n3; i++) {
      eig(A[0].re[i], A[0].im[i], A[1].re[i], A[1].im[i], A[2].re[i], A[2].im[i], e);
      l1[i] = e[0]; l2[i] = e[1]; l3[i] = e[2]; const dl = e[0] + e[1] + e[2]; s2 += dl * dl;
    }
    field = { l1, l2, l3, sigma: Math.sqrt(s2 / n3), px: Float32Array.from(B1r), py: Float32Array.from(B1i), pz: Float32Array.from(B2r) };
    el('wb_busy').textContent = '';
    draw();
  }
  function eig(a, b, c, d, f, g, out) {                         // symmetric 3x3 [[a,d,f],[d,b,g],[f,g,c]]; eigenvalues descending
    const p1 = d * d + f * f + g * g;
    if (p1 < 1e-24) { const s = [a, b, c].sort((x, y) => y - x); out[0] = s[0]; out[1] = s[1]; out[2] = s[2]; return; }
    const q = (a + b + c) / 3, p2 = (a - q) ** 2 + (b - q) ** 2 + (c - q) ** 2 + 2 * p1, p = Math.sqrt(p2 / 6);
    const b11 = (a - q) / p, b22 = (b - q) / p, b33 = (c - q) / p, b12 = d / p, b13 = f / p, b23 = g / p;
    const det = b11 * (b22 * b33 - b23 * b23) - b12 * (b12 * b33 - b23 * b13) + b13 * (b12 * b23 - b22 * b13);
    const phi = Math.acos(Math.max(-1, Math.min(1, det / 2))) / 3;
    const e1 = q + 2 * p * Math.cos(phi), e3 = q + 2 * p * Math.cos(phi + 2 * Math.PI / 3);
    out[0] = e1; out[2] = e3; out[1] = 3 * q - e1 - e3;
  }

  /* ---------- classification ---------- */
  function fractions(D) {                                       // [void, sheet, filament, node] by volume and by mass
    const { l1, l2, l3 } = field, c = thr / D, mass = [0, 0, 0, 0], vol = [0, 0, 0, 0]; let wsum = 0;
    for (let i = 0; i < l1.length; i++) {
      const n = (l1[i] > c) + (l2[i] > c) + (l3[i] > c);
      const w = Math.max(1 - D * l1[i], 0.05) * Math.max(1 - D * l2[i], 0.05) * Math.max(1 - D * l3[i], 0.05);   // Eulerian volume of the cell
      mass[n]++; vol[n] += w; wsum += w;
    }
    const nc = l1.length; return { mass: mass.map(m => m / nc), vol: vol.map(v => v / wsum) };
  }

  function drawSlice() {
    if (!field || !G) return;
    const D = G.Dof(Math.exp(lna)), c = thr / D, { l1, l2, l3 } = field, cols = classCol();
    const dd = imgD.data, dc = imgC.data;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const i = idx(x, y, sl), o = 4 * (y * N + x), a1 = l1[i], a2 = l2[i], a3 = l3[i];
      const n = (a1 > c) + (a2 > c) + (a3 > c), k = cols[n];
      dc[o] = k[0]; dc[o + 1] = k[1]; dc[o + 2] = k[2]; dc[o + 3] = 255;
      const rho = 1 / Math.max(Math.abs((1 - D * a1) * (1 - D * a2) * (1 - D * a3)), 0.02);
      const t = Math.max(0, Math.min(1, (Math.log10(rho) + 0.8) / 2.4)), s = t * t * (3 - 2 * t);
      dd[o] = 6 + 249 * Math.max(0, s * 1.6 - 0.6); dd[o + 1] = 10 + 190 * s + 55 * Math.max(0, s * 1.6 - 0.6); dd[o + 2] = 20 + 235 * s; dd[o + 3] = 255;
    }
    ctxD.putImageData(imgD, 0, 0); ctxC.putImageData(imgC, 0, 0);
    const a = Math.exp(lna);
    el('wb_sub').textContent = `${lbox} Mpc/h box, 64³ cells, smoothed at ${Rs} Mpc/h. Epoch a = ${a.toFixed(2)} (z = ${(1 / a - 1).toFixed(2)}), linear growth D = ${D.toFixed(2)}.`;
    document.querySelectorAll('#wb_leg .lg').forEach(s => { const k = cols[+s.dataset.i]; s.style.background = `rgb(${k[0]},${k[1]},${k[2]})`; });
  }

  function fractionPlots() {
    const as = Cosmo.logspace(0.1, 3, NA), F = as.map(a => fractions(G.Dof(a)));
    const names = ['void', 'sheet', 'filament', 'node'], colr = [UI.T.txt2, UI.COL[0], UI.COL[1], UI.COL[3]];
    const mk = key => names.map((n, i) => ({ x: as, y: F.map(f => 100 * f[key][i]), name: n, line: { color: colr[i], width: 2.6 }, hovertemplate: `${n}<br>a=%{x:.2f}<br>%{y:.1f}%<extra></extra>` }));
    const sh = [{ type: 'line', xref: 'x', yref: 'paper', x0: Math.exp(lna), x1: Math.exp(lna), y0: 0, y1: 1, line: { color: UI.T.txt2, dash: 'dot' } },
      { type: 'line', xref: 'x', yref: 'paper', x0: 1, x1: 1, y0: 0, y1: 1, line: { color: UI.COL[2], dash: 'dash', width: 1 } }];
    const ax = { xaxis: { title: 'scale factor a  (dashed green = today)', type: 'log' }, shapes: sh };
    UI.plot('wb_fv', mk('vol'), { ...ax, yaxis: { title: 'share of volume [%]', range: [0, 100] } });
    UI.plot('wb_fm', mk('mass'), { ...ax, yaxis: { title: 'share of matter [%]', range: [0, 100] } });
    const t = fractions(G.Dof(1));
    el('wb_stats').innerHTML = UI.stat('Voids: volume', (100 * t.vol[0]).toFixed(0), '%') + UI.stat('Voids: matter', (100 * t.mass[0]).toFixed(0), '%') +
      UI.stat('Filaments + nodes: volume', (100 * (t.vol[2] + t.vol[3])).toFixed(1), '%') + UI.stat('Filaments + nodes: matter', (100 * (t.mass[2] + t.mass[3])).toFixed(0), '%') +
      UI.stat('Field rms δ', (field.sigma).toFixed(2), '(smoothed)');
  }
  function draw() { if (!field || !G) return; drawSlice(); fractionPlots(); dirty3 = true; }

  /* ---------- 3D view ---------- */
  function project(x, y, z) {
    const u = x / N - 0.5, v = y / N - 0.5, w = z / N - 0.5;
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const x1 = cy * u + sy * w, z1 = -sy * u + cy * w, y2 = cp * v - sp * z1, z2 = sp * v + cp * z1, persp = 1 / (1 - 0.35 * z2);
    return [W3 / 2 + x1 * persp * W3 * 0.62 * zoom, W3 / 2 + y2 * persp * W3 * 0.62 * zoom, z2];
  }
  function draw3D() {
    if (!field || !G) return;
    accR.fill(0); accG.fill(0); accB.fill(0);
    const D = G.Dof(Math.exp(lna)), c = thr / D, { l1, l2, l3, px, py, pz } = field;
    const col = [null, hex(UI.COL[0]), hex(UI.COL[1]), hex(UI.COL[3])], wt = [0, 0.45, 0.9, 2.2];
    let i = 0;
    for (let z = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++, i++) {
      const n = (l1[i] > c) + (l2[i] > c) + (l3[i] > c);
      if (n === 0 || !show3[n - 1]) continue;
      if (n === 1 && ((x + y + z) & 1)) continue;                              // thin out the (numerous) sheet cells
      let X = x + D * px[i], Y = y + D * py[i], Z = z + D * pz[i];
      X -= N * Math.floor(X / N); Y -= N * Math.floor(Y / N); Z -= N * Math.floor(Z / N);
      const [sx, sy, sz] = project(X, Y, Z), ix = sx | 0, iy = sy | 0;
      if (ix < 0 || iy < 0 || ix >= W3 - 1 || iy >= W3 - 1) continue;
      const w = wt[n] * (0.65 + 0.35 * (0.5 - sz)), k = col[n], fx = sx - ix, fy = sy - iy, o = iy * W3 + ix;
      const w00 = (1 - fx) * (1 - fy) * w, w10 = fx * (1 - fy) * w, w01 = (1 - fx) * fy * w, w11 = fx * fy * w;
      const r = k[0] / 255, g = k[1] / 255, b = k[2] / 255;
      accR[o] += r * w00; accR[o + 1] += r * w10; accR[o + W3] += r * w01; accR[o + W3 + 1] += r * w11;
      accG[o] += g * w00; accG[o + 1] += g * w10; accG[o + W3] += g * w01; accG[o + W3 + 1] += g * w11;
      accB[o] += b * w00; accB[o + 1] += b * w10; accB[o + W3] += b * w01; accB[o + W3 + 1] += b * w11;
    }
    const d = img3.data, kt = 1.5;
    for (let j = 0; j < W3 * W3; j++) {
      d[4 * j] = 6 + 249 * (1 - Math.exp(-accR[j] * kt)); d[4 * j + 1] = 9 + 246 * (1 - Math.exp(-accG[j] * kt));
      d[4 * j + 2] = 15 + 240 * (1 - Math.exp(-accB[j] * kt)); d[4 * j + 3] = 255;
    }
    ctx3.putImageData(img3, 0, 0);
    const cc = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]].map(v => project(v[0] * N, v[1] * N, v[2] * N));
    ctx3.strokeStyle = 'rgba(160,170,190,.45)'; ctx3.lineWidth = 1; ctx3.beginPath();
    for (const [a, b] of [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]]) { ctx3.moveTo(cc[a][0], cc[a][1]); ctx3.lineTo(cc[b][0], cc[b][1]); }
    ctx3.stroke();
    const a = Math.exp(lna); ctx3.fillStyle = '#9c9c9c'; ctx3.font = '12px system-ui';
    ctx3.fillText(`box side ${lbox} Mpc/h  ·  a = ${a.toFixed(2)} (z = ${(1 / a - 1).toFixed(2)})`, 12, W3 - 12);
  }
  function viewLoop() {
    if (!viewOn) return;
    if (auto) { yaw += 0.004; dirty3 = true; }
    if (dirty3 && field) { dirty3 = false; draw3D(); }
    raf = requestAnimationFrame(viewLoop);
  }

  /* ---------- halo mass function (Sheth–Tormen) ---------- */
  function sigmaTable(p, Ms) {
    const Pk = Cosmo.powerSpectrum(p), rho = 2.775e11 * p.Om, ks = [], n = 500, l0 = Math.log(1e-4), l1 = Math.log(60);
    for (let i = 0; i <= n; i++) ks.push(Math.exp(l0 + (l1 - l0) * i / n));
    const P3 = ks.map(k => k ** 3 * Pk(k) / (2 * Math.PI ** 2)), dl = (l1 - l0) / n;
    return Ms.map(M => {
      const R = Math.cbrt(3 * M / (4 * Math.PI * rho)); let s2 = 0;
      for (let i = 0; i <= n; i++) { const x = ks[i] * R, W = x < 1e-3 ? 1 : 3 * (Math.sin(x) - x * Math.cos(x)) / x ** 3; s2 += (i === 0 || i === n ? 0.5 : 1) * P3[i] * W * W * dl; }
      return Math.sqrt(s2);
    });
  }
  function hmf(p, z) {
    const q = { ...p, Om: Math.max(p.Om, 0.02) }, Ms = Cosmo.logspace(1e9, 1e16, 48), sg = sigmaTable(q, Ms), Dz = Cosmo.growth(q).Dof(1 / (1 + z)), rho = 2.775e11 * q.Om;
    const A = 0.3222, a = 0.707, pp = 0.3, dlnM = Math.log(Ms[1] / Ms[0]);
    return { Ms, n: Ms.map((M, i) => {
      const i0 = Math.max(0, i - 1), i1 = Math.min(Ms.length - 1, i + 1), dls = Math.log(sg[i1] / sg[i0]) / ((i1 - i0) * dlnM), s = sg[i] * Dz, nu = DC / s;
      const f = A * Math.sqrt(2 * a / Math.PI) * (1 + Math.pow(a * nu * nu, -pp)) * nu * Math.exp(-a * nu * nu / 2);
      return rho / M * f * Math.abs(dls);
    }) };
  }
  function halos(p) {
    const h = hmf(p, zh), h0 = hmf(Cosmo.PLANCK, zh);
    UI.plot('wb_h', [
      { x: h0.Ms, y: h0.n, name: 'Planck-like fiducial', line: { color: UI.T.ref, dash: 'dash', width: 1.6 }, hoverinfo: 'skip' },
      { x: h.Ms, y: h.n, name: 'current model', line: { color: UI.COL[0], width: 2.8 }, hovertemplate: 'M=%{x:.2e} M☉/h<br>dn/dlnM=%{y:.2e}<extra></extra>' },
    ], { xaxis: { title: 'halo mass M [M☉/h]', type: 'log' }, yaxis: { title: 'dn/dlnM  [h³ Mpc⁻³]', type: 'log', range: [-12, 0] },
      annotations: [{ x: 0.98, xref: 'paper', xanchor: 'right', y: 0.94, yref: 'paper', text: 'dwarf galaxies ← → clusters', showarrow: false, font: { size: 11, color: UI.T.txt2 } }] });
  }

  P.render = (p) => {
    halos(p);
    const k = JSON.stringify([p.H0, p.Om, p.OL, p.w, p.wa, p.Or, p.Ob]);
    if (k !== key || !field) { key = k; schedule(); } else draw();
  };
  P.dbg = () => ({ eig, hmf, field: () => field });
  P.show = () => { viewOn = true; cancelAnimationFrame(raf); viewLoop(); };
  P.hide = () => { viewOn = false; cancelAnimationFrame(raf); };
  UI.register(P);
})();
