/* Core cosmology physics. Pure functions, no DOM.
   Units: H0 in km/s/Mpc, distances in Mpc, times in Gyr unless stated. */
const Cosmo = (() => {
  const C_KMS = 299792.458;
  const GYR_H = 977.792;            // 1/H0 in Gyr for H0 = 1 km/s/Mpc

  /* ---------- parameter handling ---------- */
  const PLANCK = { H0: 67.7, Om: 0.31, OL: 0.6899, Or: 9.0e-5, w: -1, wa: 0, Ob: 0.049, ns: 0.965, s8: 0.81 };
  const Ok = p => 1 - p.Om - p.OL - p.Or;

  // dark energy: CPL equation of state w(a) = w0 + wa (1 - a); density relative to today
  const wOf = (p, a) => p.w + (p.wa || 0) * (1 - a);
  const deF = (p, a) => { const wa = p.wa || 0; return a ** (-3 * (1 + p.w + wa)) * Math.exp(-3 * wa * (1 - a)); };
  // dimensionless E(a)^2
  function E2(p, a) {
    return p.Or * a ** -4 + p.Om * a ** -3 + Ok(p) * a ** -2 + p.OL * deF(p, a);
  }
  const E = (p, a) => Math.sqrt(E2(p, a));
  // d ln E / d ln a
  function dlnE(p, a) {
    const d = -4 * p.Or * a ** -4 - 3 * p.Om * a ** -3 - 2 * Ok(p) * a ** -2 - 3 * (1 + wOf(p, a)) * p.OL * deF(p, a);
    return 0.5 * d / E2(p, a);
  }
  const qOfA = (p, a) => -1 - dlnE(p, a);           // deceleration parameter
  function omegas(p, a) {                            // density parameters at a
    const e2 = E2(p, a);
    return {
      m: p.Om * a ** -3 / e2, r: p.Or * a ** -4 / e2,
      L: p.OL * deF(p, a) / e2, k: Ok(p) * a ** -2 / e2,
    };
  }

  /* ---------- helpers ---------- */
  const linspace = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * i / (n - 1));
  const logspace = (a, b, n) => linspace(Math.log10(a), Math.log10(b), n).map(x => 10 ** x);
  function simpson(f, a, b, n = 200) {
    if (n % 2) n++;
    const h = (b - a) / n; let s = f(a) + f(b);
    for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2);
    return s * h / 3;
  }
  function interp(xs, ys, x) {                       // xs ascending
    if (x <= xs[0]) return ys[0];
    const n = xs.length; if (x >= xs[n - 1]) return ys[n - 1];
    let lo = 0, hi = n - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; xs[m] <= x ? lo = m : hi = m; }
    return ys[lo] + (ys[hi] - ys[lo]) * (x - xs[lo]) / (xs[hi] - xs[lo]);
  }
  // seeded RNG + gaussian
  function rng(seed) {
    let s = seed >>> 0;
    const u = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const g = () => Math.sqrt(-2 * Math.log(u() + 1e-300)) * Math.cos(2 * Math.PI * u());
    return { u, g };
  }

  /* ---------- background evolution: a(t) ---------- */
  // Returns {t[], a[]} in Gyr since the big bang, plus tNow, age, aMax, bounded.
  function history(p, nPts = 1500, aCap = 50) {
    const h0 = GYR_H / p.H0;
    const lnA = []; const aGrid = [];
    const a0 = 1e-7;
    let aEnd = aCap, bounded = false;
    if (E2(p, a0) <= 0) return null;
    // find first a where E^2 <= 0 (turnaround)
    let prev = a0;
    for (let la = Math.log(a0); la <= Math.log(aCap); la += 0.01) {
      const a = Math.exp(la);
      if (E2(p, a) <= 0) {
        let lo = prev, hi = a;
        for (let i = 0; i < 60; i++) { const m = 0.5 * (lo + hi); E2(p, m) > 0 ? lo = m : hi = m; }
        aEnd = lo; bounded = true; break;
      }
      prev = a;
    }
    const top = bounded ? aEnd * (1 - 1e-9) : aEnd;
    for (let i = 0; i < nPts; i++) {
      // denser near turnaround so the integrable singularity is resolved
      let u = i / (nPts - 1);
      let la = Math.log(a0) + (Math.log(top) - Math.log(a0)) * u;
      lnA.push(la); aGrid.push(Math.exp(la));
    }
    const dom = (a) => (p.Or * a ** -4 > p.Om * a ** -3) ? 0.5 : 2 / 3;
    const t = [dom(a0) * h0 / E(p, a0)];
    for (let i = 1; i < nPts; i++) {
      const f0 = 1 / E(p, aGrid[i - 1]), f1 = 1 / E(p, aGrid[i]);
      t.push(t[i - 1] + 0.5 * (f0 + f1) * (lnA[i] - lnA[i - 1]) * h0);
    }
    let ta = t, aa = aGrid;
    if (bounded) {                                     // add recollapse branch
      const tmax = t[t.length - 1] + 0; // time at turnaround
      const t2 = [], a2 = [];
      for (let i = nPts - 2; i >= 0; i--) { t2.push(2 * tmax - t[i]); a2.push(aGrid[i]); }
      ta = t.concat(t2); aa = aGrid.concat(a2);
    }
    // find today (a=1) on expanding branch
    let tNow = interp(aGrid, t, 1);
    if (aGrid[aGrid.length - 1] < 1) tNow = NaN;       // never reaches a=1
    return { t: ta, a: aa, tNow, age: tNow, aMax: bounded ? aEnd : Infinity, bounded, nExp: nPts };
  }

  const ageGyr = p => { const h = history(p, 800, 1.0001); return h ? h.tNow : NaN; };
  function lookback(p, z) {
    const h0 = GYR_H / p.H0;
    return h0 * simpson(zz => 1 / ((1 + zz) * E(p, 1 / (1 + zz))), 0, z, 100);
  }

  /* ---------- distances ---------- */
  // cumulative comoving distance table (Mpc) on z grid zs (ascending, zs[0]=0)
  function comovingTable(p, zs, sub = 8) {
    const out = [0]; const dh = C_KMS / p.H0;
    for (let i = 1; i < zs.length; i++) {
      const s = simpson(z => 1 / E(p, 1 / (1 + z)), zs[i - 1], zs[i], sub);
      out.push(out[i - 1] + dh * s);
    }
    return out;
  }
  const comoving = (p, z) => (C_KMS / p.H0) * simpson(zz => 1 / E(p, 1 / (1 + zz)), 0, z, Math.max(20, Math.ceil(z * 40)));
  function transverse(p, dc) {
    const ok = Ok(p), dh = C_KMS / p.H0;
    if (Math.abs(ok) < 1e-6) return dc;
    const s = Math.sqrt(Math.abs(ok));
    return ok > 0 ? dh / s * Math.sinh(s * dc / dh) : dh / s * Math.sin(s * dc / dh);
  }
  function distances(p, z) {
    const dc = comoving(p, z), dm = transverse(p, dc);
    return { dc, dm, dl: (1 + z) * dm, da: dm / (1 + z) };
  }
  // table of distances for many z (fast)
  function distanceTable(p, zs) {
    const dc = comovingTable(p, zs);
    const dm = dc.map(x => transverse(p, x));
    return { dc, dm, dl: dm.map((x, i) => x * (1 + zs[i])), da: dm.map((x, i) => x / (1 + zs[i])) };
  }
  const distMod = dl => 5 * Math.log10(Math.max(dl, 1e-12)) + 25;

  /* ---------- linear growth ---------- */
  // Solves delta'' + (2 + dlnE)delta' - 1.5 Om(a) delta = 0 in ln a. Returns normalised table.
  function growth(p) {
    const lnA0 = Math.log(1e-3), lnA1 = Math.log(3.0), n = 900;      // integrate to a = 3 (future); normalised to D(1) = 1
    const h = (lnA1 - lnA0) / n;
    const deriv = (x, y, d) => {
      const a = Math.exp(x);
      const om = omegas(p, a).m;
      return [d, -(2 + dlnE(p, a)) * d + 1.5 * om * y];
    };
    let x = lnA0, y = Math.exp(lnA0), d = y;
    const L = [x], D = [y], F = [d];
    for (let i = 0; i < n; i++) {
      if (!(E2(p, Math.exp(x + h)) > 1e-8)) break;                  // universe has stopped expanding (closed models)
      const k1 = deriv(x, y, d), k2 = deriv(x + h / 2, y + h / 2 * k1[0], d + h / 2 * k1[1]);
      const k3 = deriv(x + h / 2, y + h / 2 * k2[0], d + h / 2 * k2[1]), k4 = deriv(x + h, y + h * k3[0], d + h * k3[1]);
      y += h / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]);
      d += h / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
      x += h; L.push(x); D.push(y); F.push(d);
    }
    const a = L.map(Math.exp);
    const norm = interp(a, D, 1);
    const Dn = D.map(v => v / norm), dDn = F.map(v => v / norm);
    return {
      a, D: Dn, dD: dDn,                                  // dD = dD/dln a
      Dof: aa => interp(a, Dn, aa), dDof: aa => interp(a, dDn, aa),
      f: aa => interp(a, dDn, aa) / Math.max(interp(a, Dn, aa), 1e-30),
    };
  }

  /* ---------- matter power spectrum (Eisenstein & Hu 1998, no-wiggle) ---------- */
  function transfer(p) {
    const h = p.H0 / 100, omh2 = Math.max(p.Om * h * h, 1e-3), obh2 = p.Ob * h * h, fb = Math.min(p.Ob / Math.max(p.Om, 0.02), 1);
    const theta = 2.7255 / 2.7;
    const s = 44.5 * Math.log(9.83 / omh2) / Math.sqrt(1 + 10 * obh2 ** 0.75);
    const alpha = 1 - 0.328 * Math.log(431 * omh2) * fb + 0.38 * Math.log(22.3 * omh2) * fb * fb;
    return kh => {                                         // k in h/Mpc
      const k = kh * h;
      const gam = p.Om * h * (alpha + (1 - alpha) / (1 + (0.43 * k * s) ** 4));
      const q = kh * theta * theta / gam;
      const L0 = Math.log(2 * Math.E + 1.8 * q), C0 = 14.2 + 731 / (1 + 62.5 * q);
      return L0 / (L0 + C0 * q * q);
    };
  }
  // returns P(k) at z=0, k in h/Mpc, P in (Mpc/h)^3, normalised to sigma8
  function powerSpectrum(p) {
    const T = transfer(p);
    const raw = k => k ** p.ns * T(k) ** 2;
    const R = 8, n = 1500, lk0 = Math.log(1e-4), lk1 = Math.log(1e2), dl = (lk1 - lk0) / n;
    let s2 = 0;
    for (let i = 0; i <= n; i++) {
      const k = Math.exp(lk0 + i * dl), x = k * R;
      const W = x < 1e-3 ? 1 : 3 * (Math.sin(x) - x * Math.cos(x)) / x ** 3;
      const wgt = (i === 0 || i === n) ? 0.5 : 1;
      s2 += wgt * k ** 3 * raw(k) * W * W / (2 * Math.PI ** 2) * dl;
    }
    const A = p.s8 * p.s8 / s2;
    return k => A * raw(k);
  }

  /* ---------- CMB ---------- */
  function planck(nuGHz, T) {                              // MJy/sr
    const h = 6.62607e-34, k = 1.380649e-23, c = 2.99792458e8, nu = nuGHz * 1e9;
    const x = h * nu / (k * T);
    return 2 * h * nu ** 3 / c ** 2 / Math.expm1(x) * 1e20;
  }
  // z* ~ 1090. Returns acoustic scale etc.
  function cmbGeometry(p) {
    const h = p.H0 / 100, wm = Math.max(p.Om * h * h, 1e-3), wb = p.Ob * h * h;
    const rs = 144.4 * (wm / 0.1432) ** -0.25 * (wb / 0.02237) ** -0.13;     // Mpc (fitting formula)
    const zs = 1090;
    const dm = transverse(p, comoving(p, zs));
    return { rs, dm, lA: Math.PI * dm / rs, wm, wb, zs };
  }
  // Stylised acoustic-peak spectrum D_l = l(l+1)C_l/2pi in uK^2.
  function cmbSpectrum(p, ells) {
    const g = cmbGeometry(p);
    const phi = 0.267 * Math.PI;
    const delta = 0.2 * (g.wb / 0.02237) ** 0.9;           // baryon loading: odd/even peak asymmetry
    const lD = 4.5 * g.lA;                                  // damping scale
    const ampl = (g.wm / 0.1432) ** -0.5;
    return ells.map(l => {
      const th = Math.PI * l / g.lA + phi;
      const ac = ((delta - Math.cos(th)) / (1 + delta)) ** 2;
      const damp = Math.exp(-((l / lD) ** 2));
      const sw = 1000 / (1 + (l / 900) ** 2);
      const rise = 1 - Math.exp(-((l / 60) ** 1.5));
      return rise * (sw * 0.9 * damp + 4900 * ampl * damp * (0.2 + 0.8 * ac) / (1 + (l / 1200) ** 2));
    });
  }

  /* ---------- FFT (radix-2) ---------- */
  function fft1(re, im, inv) {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) {
      let bit = n >> 1;
      for (; j & bit; bit >>= 1) j ^= bit;
      j ^= bit;
      if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; }
    }
    for (let len = 2; len <= n; len <<= 1) {
      const ang = 2 * Math.PI / len * (inv ? 1 : -1), wr = Math.cos(ang), wi = Math.sin(ang);
      for (let i = 0; i < n; i += len) {
        let cr = 1, ci = 0;
        for (let k = 0; k < len / 2; k++) {
          const a = i + k, b = i + k + len / 2;
          const xr = re[b] * cr - im[b] * ci, xi = re[b] * ci + im[b] * cr;
          re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi;
          const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t;
        }
      }
    }
    if (inv) for (let i = 0; i < n; i++) { re[i] /= n; im[i] /= n; }
  }
  // 2D FFT on N x N arrays (row-major); inverse is normalised by N^2
  function fft2(re, im, N, inv) {
    const rr = new Float64Array(N), ri = new Float64Array(N);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) { rr[x] = re[y * N + x]; ri[x] = im[y * N + x]; }
      fft1(rr, ri, inv);
      for (let x = 0; x < N; x++) { re[y * N + x] = rr[x]; im[y * N + x] = ri[x]; }
    }
    for (let x = 0; x < N; x++) {
      for (let y = 0; y < N; y++) { rr[y] = re[y * N + x]; ri[y] = im[y * N + x]; }
      fft1(rr, ri, inv);
      for (let y = 0; y < N; y++) { re[y * N + x] = rr[y]; im[y * N + x] = ri[y]; }
    }
  }

  // 3D FFT on N x N x N arrays, index (z*N + y)*N + x; inverse normalised by N^3
  function fft3(re, im, N, inv) {
    const rr = new Float64Array(N), ri = new Float64Array(N), N2 = N * N;
    for (let axis = 0; axis < 3; axis++) {
      const stride = axis === 0 ? 1 : axis === 1 ? N : N2;
      for (let u = 0; u < N; u++) for (let v = 0; v < N; v++) {
        const base = axis === 0 ? (u * N + v) * N : axis === 1 ? u * N2 + v : u * N + v;
        for (let k = 0; k < N; k++) { rr[k] = re[base + k * stride]; ri[k] = im[base + k * stride]; }
        fft1(rr, ri, inv);
        for (let k = 0; k < N; k++) { re[base + k * stride] = rr[k]; im[base + k * stride] = ri[k]; }
      }
    }
  }

  return {
    C_KMS, GYR_H, PLANCK, Ok, wOf, deF, E2, E, dlnE, qOfA, omegas, linspace, logspace, simpson, interp, rng,
    history, ageGyr, lookback, comoving, transverse, distances, distanceTable, distMod,
    growth, transfer, powerSpectrum, planck, cmbGeometry, cmbSpectrum, fft1, fft2, fft3,
  };
})();
