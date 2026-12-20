/* Dark-matter physics (pure functions, no DOM): exponential-disk + NFW rotation curves, MOND, thermal-relic freeze-out. */
const DarkPhys = (() => {
  const G = 4.30091e-6;                         // kpc (km/s)^2 / Msun
  const A0 = 3703;                              // MOND a0 = 1.2e-10 m/s^2 in (km/s)^2/kpc
  const MPL = 1.22e19, GSTAR = 90, GDOF = 2, CM3S_TO_GEV2 = 1 / 1.1675e-17, OMH2_PER_MY = 2.744e8;

  /* ---- modified Bessel functions (Abramowitz & Stegun 9.8 polynomial fits, rel. error ~1e-7) ---- */
  function I0(x) { const a = Math.abs(x); if (a < 3.75) { const y = (x / 3.75) ** 2; return 1 + y * (3.5156229 + y * (3.0899424 + y * (1.2067492 + y * (0.2659732 + y * (0.0360768 + y * 0.0045813))))); }
    const y = 3.75 / a; return Math.exp(a) / Math.sqrt(a) * (0.39894228 + y * (0.01328592 + y * (0.00225319 + y * (-0.00157565 + y * (0.00916281 + y * (-0.02057706 + y * (0.02635537 + y * (-0.01647633 + y * 0.00392377)))))))); }
  function I1(x) { const a = Math.abs(x); let r; if (a < 3.75) { const y = (x / 3.75) ** 2; r = a * (0.5 + y * (0.87890594 + y * (0.51498869 + y * (0.15084934 + y * (0.02658733 + y * (0.00301532 + y * 0.00032411)))))); }
    else { const y = 3.75 / a; r = Math.exp(a) / Math.sqrt(a) * (0.39894228 + y * (-0.03988024 + y * (-0.00362018 + y * (0.00163801 + y * (-0.01031555 + y * (0.02282967 + y * (-0.02895312 + y * (0.01787654 - y * 0.00420059)))))))); }
    return x < 0 ? -r : r; }
  function K0(x) { if (x <= 2) { const y = x * x / 4; return -Math.log(x / 2) * I0(x) + (-0.57721566 + y * (0.4227842 + y * (0.23069756 + y * (0.0348859 + y * (0.00262698 + y * (0.0001075 + y * 0.0000074)))))); }
    const y = 2 / x; return Math.exp(-x) / Math.sqrt(x) * (1.25331414 + y * (-0.07832358 + y * (0.02189568 + y * (-0.01062446 + y * (0.00587872 + y * (-0.0025154 + y * 0.00053208)))))); }
  function K1(x) { if (x <= 2) { const y = x * x / 4; return Math.log(x / 2) * I1(x) + (1 / x) * (1 + y * (0.15443144 + y * (-0.67278579 + y * (-0.18156897 + y * (-0.01919402 + y * (-0.00110404 + y * -0.00004686)))))); }
    const y = 2 / x; return Math.exp(-x) / Math.sqrt(x) * (1.25331414 + y * (0.23498619 + y * (-0.0365562 + y * (0.01504268 + y * (-0.00780353 + y * (0.00325614 + y * -0.00068245)))))); }

  /* ---- galaxy models ---- */
  // Freeman (1970) exponential disk, exact in the plane: v^2 = 4 pi G Sigma0 Rd y^2 [I0K0 - I1K1], y = r/2Rd
  const vDisk2 = (r, md, rd) => { const y = r / (2 * rd); if (y > 25) return G * md / r;          // far field (point mass); the Bessel difference below loses precision there
    const s0 = md / (2 * Math.PI * rd * rd); return 4 * Math.PI * G * s0 * rd * y * y * (I0(y) * K0(y) - I1(y) * K1(y)); };
  const mDiskEnc = (r, md, rd) => md * (1 - (1 + r / rd) * Math.exp(-r / rd));          // spherical-equivalent enclosed mass (for the mass plot only)
  const mfun = x => Math.log(1 + x) - x / (1 + x);
  const halo = (v200, c, h0) => { const H = h0 / 1000, r200 = v200 / (10 * H), rs = r200 / c; return { r200, rs, M200: v200 * v200 * r200 / G, c, v200 }; };
  const vHalo2 = (r, hh) => hh.v200 ** 2 * (hh.r200 / r) * mfun(r / hh.rs) / mfun(hh.c);
  const mHaloEnc = (r, hh) => hh.M200 * mfun(r / hh.rs) / mfun(hh.c);
  const rhoNFW = (r, hh) => { const rhos = hh.M200 / (4 * Math.PI * hh.rs ** 3 * mfun(hh.c)), x = r / hh.rs; return rhos / (x * (1 + x) ** 2); };
  const nuMond = y => 0.5 + Math.sqrt(0.25 + 1 / y);
  const vMond2 = (r, md, rd) => { const gn = vDisk2(r, md, rd) / r; return gn <= 0 ? 0 : r * gn * nuMond(gn / A0); };

  /* ---- thermal relic freeze-out: dY/dx = -(lam/x^2)(Y^2 - Yeq^2), solved with an implicit (backward-Euler) step in ln x ---- */
  const Yeq = x => 0.145 * (GDOF / GSTAR) * x ** 1.5 * Math.exp(-x);
  function relic(mGeV, sigmaVcm3s, nPts = 1400) {
    const lam = 0.264 * Math.sqrt(GSTAR) * mGeV * MPL * sigmaVcm3s * CM3S_TO_GEV2, x0 = 1, x1 = 1000;
    const run = n => {                                              // implicit (backward-Euler) steps in ln x: stable through the stiff phase
      const dl = Math.log(x1 / x0) / n, xs = [x0], Ys = [Yeq(x0)], Es = [Yeq(x0)];
      let Y = Yeq(x0);
      for (let i = 1; i <= n; i++) {
        const xp = x0 * Math.exp(dl * (i - 1)), x = x0 * Math.exp(dl * i), h = x - xp, ye = Yeq(x), a = h * lam / (x * x);
        Y = (-1 + Math.sqrt(1 + 4 * a * (Y + a * ye * ye))) / (2 * a);
        xs.push(x); Ys.push(Y); Es.push(ye);
      }
      return { xs, Ys, Es };
    };
    const c = run(nPts), f = run(2 * nPts);
    const Yinf = 2 * f.Ys[f.Ys.length - 1] - c.Ys[c.Ys.length - 1];   // Richardson extrapolation: first-order scheme -> second-order result
    let xf = x1; for (let i = 0; i < f.xs.length; i++) if (f.Ys[i] > 1.5 * f.Es[i]) { xf = f.xs[i]; break; }
    return { xs: f.xs, Ys: f.Ys, Es: f.Es, lam, xf, Yinf, omh2: OMH2_PER_MY * mGeV * Yinf };
  }

  return { G, A0, I0, I1, K0, K1, vDisk2, mDiskEnc, mfun, halo, vHalo2, mHaloEnc, rhoNFW, nuMond, vMond2, Yeq, relic };
})();
