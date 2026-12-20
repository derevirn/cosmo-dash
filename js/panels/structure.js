/* Panel: structure formation — 3D particle-mesh N-body, P(k), linear growth */
(() => {
  const P = { id: 'structure', title: 'Structure formation' };
  const NG = 32, NP = NG * NG * NG, A_INI = 0.02, A_END = 1.0, DLNA = 0.02;
  let cv, ctx, sim = null, playing = false, raf = 0, key = '', seed = 21, lbox = 200, boost = 1, spf = 1, zk = 0, rebuildTimer = 0;
  let yaw = 0.6, pitch = 0.45, zoom = 1, auto = true, dirty = true, viewOn = false, drag = null;
  let sx = [], sy = [];
  const W = 560;
  let accR, accG, accB, img;

  P.init = (root) => {
    root.innerHTML = `
      <h2>Structure formation</h2>
      <div class="explain plain"><h4>How galaxies and the cosmic web grew</h4>
        <p>The early universe was almost perfectly smooth, but with tiny ripples in density (the same ripples seen in the CMB). Gravity pulls extra matter into slightly denser regions, which pull in still more, so the ripples grow into sheets, filaments and clumps: the <b>cosmic web</b>, with galaxies sitting at the knots.</p>
        <p>The box below is a miniature chunk of the universe simulated in 3D with 32,768 particles of dark matter. Each particle feels the gravity of all the others, while the box itself expands. Press <b>Run</b> and drag the cube to look around.</p>
        <p><b>Try this:</b></p><ul><li>Switch to <i>Einstein–de Sitter</i> or give the universe more dark energy and compare how clumpy it gets.</li><li>Make the box smaller: the same ripples cover a smaller region, so structure is more evolved.</li><li>Boost the ripple strength to see what a "lumpier" early universe would do.</li></ul></div>
      <div class="row c2">
        <div class="card"><h3>Dark-matter particles in an expanding 3D box</h3><div class="sub" id="st_sub"></div>
          <div class="plain how"><b>How to read this:</b> Each dot is a clump of dark matter (bright = in a dense region). At first the dots form a near-uniform grid; as time runs they collapse into filaments and dense knots. Drag to rotate, scroll to zoom.</div>
          <canvas id="st_cv" width="${W}" height="${W}" style="aspect-ratio:1;max-width:620px;margin:auto;cursor:grab;touch-action:none"></canvas>
          <div class="btns"><button class="btn" id="st_play">▶ Run</button><button class="btn" id="st_reset">⟲ Reset</button><button class="btn" id="st_seed">New seed</button><button class="btn on" id="st_auto">⟳ Auto-rotate</button><span class="note" id="st_info"></span></div>
          <div class="row c2" style="margin:6px 0 0"><div id="st_c1"></div><div id="st_c2"></div></div>
          <div class="row c2" style="margin:0"><div id="st_c3"></div><div id="st_c4"></div></div>
        </div>
        <div style="display:grid;gap:14px;align-content:start">
          <div class="card"><h3>Density contrast: simulation vs linear theory</h3><div class="sub">rms δ on the mesh grows like the linear growth factor until collapse makes it non-linear</div>
            <div class="plain how"><b>How to read this:</b> "Clumpiness" over time. The dashed line is the simple textbook prediction for small ripples. The solid line is the simulation; when it rises above the dashed line, gravity has become non-linear and structures are collapsing.</div><div class="plot" id="st_sig"></div></div>
          <div class="card"><h3>Matter power spectrum P(k)</h3><div class="sub">Eisenstein–Hu (no-wiggle), normalised to σ₈ = 0.81. Dashed: Planck-like fiducial</div>
            <div class="plain how"><b>How to read this:</b> How much structure there is at each size (right = small scales, left = huge scales). The bend is the size of the horizon when matter began to dominate. Move the redshift slider to see the spectrum grow with time.</div><div class="plot" id="st_pk"></div></div>
        </div>
      </div>
      <div class="row c2">
        <div class="card"><h3>Linear growth factor D(a)/a</h3><div class="sub">Equal to 1 for Einstein–de Sitter; dark energy and curvature freeze the growth</div>
          <div class="plain how"><b>How to read this:</b> How efficiently gravity builds structure compared with a matter-only universe (flat line at 1). When the curve falls, dark energy is stretching space too fast for clumps to keep growing.</div><div class="plot" id="st_gd"></div></div>
        <div class="card"><h3>Growth rate f = dlnD/dlna</h3><div class="sub">Compared with the Ω<sub>m</sub>(a)<sup>0.55</sup> approximation (a test of gravity itself)</div>
          <div class="plain how"><b>How to read this:</b> How fast structure is growing right now. Surveys measure this from galaxy motions; any mismatch with the dotted curve would hint that gravity differs from Einstein's theory.</div><div class="plot" id="st_gf"></div></div>
      </div>`;
    cv = root.querySelector('#st_cv'); ctx = cv.getContext('2d');
    accR = new Float32Array(W * W); accG = new Float32Array(W * W); accB = new Float32Array(W * W);
    img = ctx.createImageData(W, W);
    const add = (id, c) => root.querySelector(id).appendChild(c);
    add('#st_c1', UI.ctrl('st_L', 'Box size', 50, 600, 10, lbox, v => v + ' Mpc/h', v => { lbox = v; scheduleRebuild(); }));
    add('#st_c2', UI.ctrl('st_s', 'Initial ripple strength', 0.5, 2.5, 0.1, boost, v => '×' + v.toFixed(1), v => { boost = v; scheduleRebuild(); }));
    add('#st_c3', UI.ctrl('st_f', 'Steps / frame', 1, 6, 1, spf, v => v, v => { spf = v; }));
    add('#st_c4', UI.ctrl('st_z', 'P(k) redshift', 0, 10, 0.5, zk, v => 'z = ' + v, v => { zk = v; powerPlot(UI.state); }));
    root.querySelector('#st_play').onclick = () => { if (sim && sim.a >= A_END) build(UI.state); playing = !playing; setPlay(); };
    root.querySelector('#st_reset').onclick = () => { build(UI.state); };
    root.querySelector('#st_seed').onclick = () => { seed = Math.floor(Math.random() * 1e6); build(UI.state); };
    root.querySelector('#st_auto').onclick = (e) => { auto = !auto; e.target.classList.toggle('on', auto); };
    cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY }; cv.setPointerCapture(e.pointerId); cv.style.cursor = 'grabbing'; });
    cv.addEventListener('pointermove', e => { if (!drag) return; yaw += (e.clientX - drag.x) * 0.008; pitch = Math.max(-1.5, Math.min(1.5, pitch + (e.clientY - drag.y) * 0.008)); drag = { x: e.clientX, y: e.clientY }; dirty = true; });
    cv.addEventListener('pointerup', () => { drag = null; cv.style.cursor = 'grab'; });
    cv.addEventListener('wheel', e => { e.preventDefault(); zoom = Math.max(0.5, Math.min(3, zoom * (e.deltaY < 0 ? 1.08 : 0.92))); dirty = true; }, { passive: false });
  };

  function setPlay() { document.getElementById('st_play').textContent = playing ? '❚❚ Pause' : '▶ Run'; }
  function scheduleRebuild() { clearTimeout(rebuildTimer); rebuildTimer = setTimeout(() => build(UI.state), 120); }

  /* ---------- simulation ---------- */
  const idx3 = (x, y, z) => (z * NG + y) * NG + x;
  function build(p) {
    const q = { ...p, Om: Math.max(p.Om, 0.02) };               // no matter => no structure; keep numerics finite
    const G = Cosmo.growth(q), Pk = Cosmo.powerSpectrum(q);
    const r = Cosmo.rng(seed), n = NG, n3 = NP, V = lbox ** 3;
    const wr = new Float64Array(n3), wi = new Float64Array(n3);
    for (let i = 0; i < n3; i++) wr[i] = r.g();
    Cosmo.fft3(wr, wi, n, false);
    const dr = new Float64Array(n3), di = new Float64Array(n3);
    for (let z = 0; z < n; z++) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const nx = x <= n / 2 ? x : x - n, ny = y <= n / 2 ? y : y - n, nz = z <= n / 2 ? z : z - n, i = idx3(x, y, z);
      if (!nx && !ny && !nz) continue;
      const kph = 2 * Math.PI * Math.sqrt(nx * nx + ny * ny + nz * nz) / lbox;     // h/Mpc
      const s = boost * Math.sqrt(n3 * Pk(kph) / V);
      dr[i] = wr[i] * s; di[i] = wi[i] * s;
    }
    const tr = Float64Array.from(dr), ti = Float64Array.from(di);
    Cosmo.fft3(tr, ti, n, true);
    let s2 = 0; for (let i = 0; i < n3; i++) s2 += tr[i] * tr[i];
    const sig0 = Math.sqrt(s2 / n3);                                          // linear rms delta at a = 1
    // Zel'dovich displacement: Psi_k = i k delta_k / k^2
    const ar = new Float64Array(n3), ai_ = new Float64Array(n3), br = new Float64Array(n3), bi = new Float64Array(n3);
    gradField(dr, di, ar, ai_, br, bi);
    Cosmo.fft3(ar, ai_, n, true); Cosmo.fft3(br, bi, n, true);                // ar+i*ai_ = Psi_x + i Psi_y ; br = Psi_z
    const aI = A_INI, Di = G.Dof(aI), pf = aI * aI * Cosmo.E(q, aI) * G.dDof(aI);
    const px = new Float32Array(n3), py = new Float32Array(n3), pz = new Float32Array(n3),
      vx = new Float32Array(n3), vy = new Float32Array(n3), vz = new Float32Array(n3);
    for (let z = 0; z < n; z++) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const i = idx3(x, y, z);
      px[i] = ((x + Di * ar[i]) % n + n) % n; py[i] = ((y + Di * ai_[i]) % n + n) % n; pz[i] = ((z + Di * br[i]) % n + n) % n;
      if (px[i] >= n) px[i] = 0; if (py[i] >= n) py[i] = 0; if (pz[i] >= n) pz[i] = 0;
      vx[i] = pf * ar[i]; vy[i] = pf * ai_[i]; vz[i] = pf * br[i];
    }
    sim = { p: q, G, a: aI, px, py, pz, vx, vy, vz, steps: 0, sig0, rms: 0,
      rho: new Float32Array(n3), f1r: new Float64Array(n3), f1i: new Float64Array(n3), f2r: new Float64Array(n3), f2i: new Float64Array(n3) };
    deposit(); computeForce();
    sim.sig0 = sim.rms / Di;                                   // linear reference anchored to the measured start (same mesh smoothing)
    sx = [sim.a]; sy = [sim.rms];
    playing = false; setPlay(); sigPlot(); info(); dirty = true;
  }
  // gradient-of-inverse-Laplacian in k-space: out1 = i(kx + i ky) d/k^2 (packs gx + i gy), out2 = i kz d/k^2 (gz)
  function gradField(dr, di, o1r, o1i, o2r, o2i) {
    const n = NG;
    o1r.fill(0); o1i.fill(0); o2r.fill(0); o2i.fill(0);
    for (let z = 0; z < n; z++) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      if (x === n / 2 || y === n / 2 || z === n / 2) continue;
      const nx = x <= n / 2 ? x : x - n, ny = y <= n / 2 ? y : y - n, nz = z <= n / 2 ? z : z - n;
      if (!nx && !ny && !nz) continue;
      const i = idx3(x, y, z), kx = 2 * Math.PI * nx / n, ky = 2 * Math.PI * ny / n, kz = 2 * Math.PI * nz / n, k2 = kx * kx + ky * ky + kz * kz;
      const a = dr[i], b = di[i];
      o1r[i] = (-kx * b - ky * a) / k2; o1i[i] = (kx * a - ky * b) / k2;
      o2r[i] = -kz * b / k2; o2i[i] = kz * a / k2;
    }
  }
  function deposit() {
    const { rho, px, py, pz } = sim, n = NG; rho.fill(0);
    for (let i = 0; i < NP; i++) {
      const x = px[i], y = py[i], z = pz[i], ix = x | 0, iy = y | 0, iz = z | 0, fx = x - ix, fy = y - iy, fz = z - iz;
      const x1 = (ix + 1) % n, y1 = (iy + 1) % n, z1 = (iz + 1) % n, gx = 1 - fx, gy = 1 - fy, gz = 1 - fz;
      rho[idx3(ix, iy, iz)] += gx * gy * gz; rho[idx3(x1, iy, iz)] += fx * gy * gz;
      rho[idx3(ix, y1, iz)] += gx * fy * gz; rho[idx3(x1, y1, iz)] += fx * fy * gz;
      rho[idx3(ix, iy, z1)] += gx * gy * fz; rho[idx3(x1, iy, z1)] += fx * gy * fz;
      rho[idx3(ix, y1, z1)] += gx * fy * fz; rho[idx3(x1, y1, z1)] += fx * fy * fz;
    }
  }
  function computeForce() {
    const { rho, f1r, f1i, f2r, f2i } = sim, n = NG; let s2 = 0;
    const dr = new Float64Array(NP), di = new Float64Array(NP);
    for (let i = 0; i < NP; i++) { const d = rho[i] - 1; dr[i] = d; s2 += d * d; }
    sim.rms = Math.sqrt(s2 / NP);
    Cosmo.fft3(dr, di, n, false);
    gradField(dr, di, f1r, f1i, f2r, f2i);
    Cosmo.fft3(f1r, f1i, n, true); Cosmo.fft3(f2r, f2i, n, true);      // f1r = g_x, f1i = g_y, f2r = g_z
  }
  function kick(coef) {
    const { px, py, pz, vx, vy, vz, f1r, f1i, f2r } = sim, n = NG;
    for (let i = 0; i < NP; i++) {
      const x = px[i], y = py[i], z = pz[i], ix = x | 0, iy = y | 0, iz = z | 0, fx = x - ix, fy = y - iy, fz = z - iz;
      const x1 = (ix + 1) % n, y1 = (iy + 1) % n, z1 = (iz + 1) % n, gx = 1 - fx, gy = 1 - fy, gz = 1 - fz;
      const c = [idx3(ix, iy, iz), idx3(x1, iy, iz), idx3(ix, y1, iz), idx3(x1, y1, iz), idx3(ix, iy, z1), idx3(x1, iy, z1), idx3(ix, y1, z1), idx3(x1, y1, z1)];
      const w = [gx * gy * gz, fx * gy * gz, gx * fy * gz, fx * fy * gz, gx * gy * fz, fx * gy * fz, gx * fy * fz, fx * fy * fz];
      let ax = 0, ay = 0, az = 0;
      for (let k = 0; k < 8; k++) { ax += w[k] * f1r[c[k]]; ay += w[k] * f1i[c[k]]; az += w[k] * f2r[c[k]]; }
      vx[i] += coef * ax; vy[i] += coef * ay; vz[i] += coef * az;
    }
  }
  function drift(coef) {
    const { px, py, pz, vx, vy, vz } = sim, n = NG;
    for (let i = 0; i < NP; i++) {
      let x = px[i] + coef * vx[i], y = py[i] + coef * vy[i], z = pz[i] + coef * vz[i];
      px[i] = x - n * Math.floor(x / n); py[i] = y - n * Math.floor(y / n); pz[i] = z - n * Math.floor(z / n);
      // Float32 rounding can turn 31.99999999 into 32.0, which would index outside the mesh
      if (px[i] >= n) px[i] = 0; if (py[i] >= n) py[i] = 0; if (pz[i] >= n) pz[i] = 0;
    }
  }
  // dp/dlna = (3/2) Om /(a E) g ;  dx/dlna = p /(a^2 E)   (H0 = 1, time variable ln a)
  function step() {
    const p = sim.p, a0 = sim.a, a1 = a0 * Math.exp(DLNA), a05 = Math.sqrt(a0 * a1);
    if (!(Cosmo.E2(p, a1) > 0)) { playing = false; setPlay(); return false; }
    const Kc = a => 1.5 * p.Om / (a * Cosmo.E(p, a));
    kick(Kc(a0) * DLNA / 2);
    drift(DLNA / (a05 * a05 * Cosmo.E(p, a05)));
    sim.a = a1; deposit(); computeForce();
    kick(Kc(a1) * DLNA / 2);
    sim.steps++; return true;
  }

  /* ---------- 3D rendering ---------- */
  function project(x, y, z) {
    const u = (x / NG - 0.5), v = (y / NG - 0.5), w = (z / NG - 0.5);
    const cy = Math.cos(yaw), sy_ = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const x1 = cy * u + sy_ * w, z1 = -sy_ * u + cy * w;
    const y2 = cp * v - sp * z1, z2 = sp * v + cp * z1;
    const persp = 1 / (1 - 0.35 * z2);
    return [W / 2 + x1 * persp * W * 0.62 * zoom, W / 2 + y2 * persp * W * 0.62 * zoom, z2];
  }
  function drawParticles() {
    const { px, py, pz, rho } = sim, n = NG;
    accR.fill(0); accG.fill(0); accB.fill(0);
    for (let i = 0; i < NP; i++) {
      const [sx_, sy_, sz] = project(px[i], py[i], pz[i]);
      const X = sx_ | 0, Y = sy_ | 0; if (X < 0 || Y < 0 || X >= W - 1 || Y >= W - 1) continue;
      const cell = idx3(px[i] | 0, py[i] | 0, pz[i] | 0), d = rho[cell];
      const t = Math.max(0, Math.min(1, Math.log(1 + d) / 2.6));         // 0 = void, 1 = dense knot
      const depth = 0.65 + 0.35 * (0.5 - sz);                             // nearer = brighter
      const wgt = (0.35 + 1.2 * t) * depth;
      const r = (0.18 + 0.82 * t) * wgt, g = (0.45 + 0.4 * t) * wgt, b = (0.95 - 0.15 * t) * wgt;
      const fx = sx_ - X, fy = sy_ - Y;
      const i0 = Y * W + X, w00 = (1 - fx) * (1 - fy), w10 = fx * (1 - fy), w01 = (1 - fx) * fy, w11 = fx * fy;
      accR[i0] += r * w00; accR[i0 + 1] += r * w10; accR[i0 + W] += r * w01; accR[i0 + W + 1] += r * w11;
      accG[i0] += g * w00; accG[i0 + 1] += g * w10; accG[i0 + W] += g * w01; accG[i0 + W + 1] += g * w11;
      accB[i0] += b * w00; accB[i0 + 1] += b * w10; accB[i0 + W] += b * w01; accB[i0 + W + 1] += b * w11;
    }
    const d = img.data, k = 1.6;
    for (let i = 0; i < W * W; i++) {
      d[4 * i] = 5 + 250 * (1 - Math.exp(-accR[i] * k)); d[4 * i + 1] = 7 + 248 * (1 - Math.exp(-accG[i] * k));
      d[4 * i + 2] = 11 + 244 * (1 - Math.exp(-accB[i] * k)); d[4 * i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    // box wireframe
    const c = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]].map(v => project(v[0] * n, v[1] * n, v[2] * n));
    ctx.strokeStyle = 'rgba(160,170,190,.45)'; ctx.lineWidth = 1; ctx.beginPath();
    for (const [a, b] of [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]]) { ctx.moveTo(c[a][0], c[a][1]); ctx.lineTo(c[b][0], c[b][1]); }
    ctx.stroke();
    ctx.fillStyle = '#9c9c9c'; ctx.font = '12px system-ui';
    ctx.fillText(`box side ${lbox} Mpc/h  ·  z = ${(1 / sim.a - 1).toFixed(2)}`, 12, W - 12);
  }
  function info() {
    document.getElementById('st_info').textContent = `a = ${sim.a.toFixed(3)} · z = ${(1 / sim.a - 1).toFixed(2)} · rms δ = ${sim.rms.toFixed(2)}`;
    document.getElementById('st_sub').textContent = `Comoving box ${lbox} Mpc/h, 32³ particles on a 32³ mesh, a: ${A_INI} → ${A_END} (z = ${(1 / A_INI - 1).toFixed(0)} → 0). Real 3D gravity, but coarse resolution.`;
  }

  function viewLoop() {
    if (!viewOn) return;
    if (sim) {
      let stepped = false;
      if (playing) {
        for (let s = 0; s < spf && sim.a < A_END; s++) if (!step()) break;
        stepped = true;
        sx.push(sim.a); sy.push(sim.rms);
        if (sim.a >= A_END) { playing = false; setPlay(); }
        if (sim.steps % 3 === 0 || !playing) sigPlot();
        info();
      }
      if (auto) { yaw += 0.004; dirty = true; }
      if (stepped || dirty) { drawParticles(); dirty = false; }
    }
    raf = requestAnimationFrame(viewLoop);
  }

  /* ---------- plots ---------- */
  function sigPlot() {
    if (!sim) return;
    const G = sim.G, aa = Cosmo.logspace(A_INI, 1.2, 120);
    UI.plot('st_sig', [
      { x: aa, y: aa.map(a => sim.sig0 * G.Dof(a)), name: 'linear theory', line: { color: UI.COL[1], width: 2, dash: 'dash' }, hoverinfo: 'skip' },
      { x: sx, y: sy, name: 'simulation (mesh rms δ)', line: { color: UI.COL[0], width: 2.5 }, hovertemplate: 'a=%{x:.3f}<br>rms δ=%{y:.2f}<extra></extra>' },
    ], { xaxis: { title: 'scale factor a', type: 'log', range: [Math.log10(A_INI), 0.08] }, yaxis: { title: 'rms δ', type: 'log' } });
  }
  function powerPlot(p) {
    const q = { ...p, Om: Math.max(p.Om, 0.02) };
    const Pk = Cosmo.powerSpectrum(q), P0 = Cosmo.powerSpectrum(Cosmo.PLANCK);
    const G = Cosmo.growth(q), G0 = Cosmo.growth(Cosmo.PLANCK), a = 1 / (1 + zk);
    const ks = Cosmo.logspace(1e-3, 10, 250);
    UI.plot('st_pk', [
      { x: ks, y: ks.map(k => P0(k) * G0.Dof(a) ** 2), name: 'Planck-like fiducial', line: { color: UI.T.ref, dash: 'dash', width: 1.5 }, hoverinfo: 'skip' },
      { x: ks, y: ks.map(k => Pk(k) * G.Dof(a) ** 2), name: 'current model', line: { color: UI.COL[0], width: 2.5 }, hovertemplate: 'k=%{x:.3g} h/Mpc<br>P=%{y:.3g}<extra></extra>' },
    ], { xaxis: { title: 'k [h/Mpc]', type: 'log' }, yaxis: { title: 'P(k) [(Mpc/h)³]', type: 'log' } });
  }
  function growthPlots(p) {
    const q = { ...p, Om: Math.max(p.Om, 0.02) };
    const G = Cosmo.growth(q), aa = Cosmo.logspace(0.01, 1, 200);
    UI.plot('st_gd', [
      { x: aa, y: aa.map(() => 1), name: 'Einstein–de Sitter', line: { color: UI.T.ref, dash: 'dash', width: 1.5 }, hoverinfo: 'skip' },
      { x: aa, y: aa.map(a => G.Dof(a) / a), name: 'current model', line: { color: UI.COL[0], width: 2.5 }, hovertemplate: 'a=%{x:.3f}<br>D/a=%{y:.3f}<extra></extra>' },
    ], { xaxis: { title: 'scale factor a', type: 'log' }, yaxis: { title: 'D(a)/a  (normalised to D(1)=1)' } });
    UI.plot('st_gf', [
      { x: aa, y: aa.map(a => Cosmo.omegas(q, a).m ** 0.55), name: 'Ω_m(a)^0.55', line: { color: UI.COL[3], dash: 'dot', width: 2 }, hoverinfo: 'skip' },
      { x: aa, y: aa.map(a => G.f(a)), name: 'f (numerical)', line: { color: UI.COL[2], width: 2.5 }, hovertemplate: 'a=%{x:.3f}<br>f=%{y:.3f}<extra></extra>' },
    ], { xaxis: { title: 'scale factor a', type: 'log' }, yaxis: { title: 'growth rate f', range: [0, 1.1] } });
  }

  P.render = (p) => {
    const k = JSON.stringify([p.H0, p.Om, p.OL, p.w, p.wa, p.Or, p.Ob]);
    powerPlot(p); growthPlots(p);
    if (k !== key || !sim) { key = k; scheduleRebuild(); } else sigPlot();
    dirty = true;
  };
  P.dbg = () => ({ sim, step, build, deposit, computeForce, NG });
  P.show = () => { viewOn = true; cancelAnimationFrame(raf); viewLoop(); };
  P.hide = () => { viewOn = false; cancelAnimationFrame(raf); if (playing) { playing = false; setPlay(); } };
  UI.register(P);
})();
