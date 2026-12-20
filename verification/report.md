# Verification report — cosmology dashboard

Automated: `python verification/verify.py`. Dashboard JS is evaluated in headless Chromium and compared with independent references (astropy 8.0.3, scipy 1.18.1, numpy 2.4.4, closed-form limits, published values).

**Result: 179 / 180 checks within tolerance.** Console/page errors during run: 0.


## Background

| Quantity | Dashboard | Reference | Error | Tolerance | Reference source | |
|---|---|---|---|---|---|---|
| Age today [Gyr] – Planck ΛCDM | 13.7917 | 13.7915 | 0.0016% | 0.2% | scipy.quad of ∫da/(aE) | ✅ |
| D_C(z=0.5) [Mpc] – Planck ΛCDM | 1945.97 | 1945.97 | 5.17e-07% | 0.01% | scipy.quad | ✅ |
| D_L(z=0.5) [Mpc] – Planck ΛCDM | 2918.95 | 2918.95 | 5.17e-07% | 0.01% | scipy.quad + sinh/sin curvature | ✅ |
| D_C(z=1) [Mpc] – Planck ΛCDM | 3395.7 | 3395.7 | 4.48e-07% | 0.01% | scipy.quad | ✅ |
| D_L(z=1) [Mpc] – Planck ΛCDM | 6791.41 | 6791.41 | 4.48e-07% | 0.01% | scipy.quad + sinh/sin curvature | ✅ |
| D_C(z=3) [Mpc] – Planck ΛCDM | 6506.64 | 6506.64 | 2.21e-07% | 0.01% | scipy.quad | ✅ |
| D_L(z=3) [Mpc] – Planck ΛCDM | 26026.7 | 26026.7 | 2.21e-07% | 0.01% | scipy.quad + sinh/sin curvature | ✅ |
| D_C(z=1090) [Mpc] – Planck ΛCDM | 13892.6 | 13892.6 | 1.01e-07% | 0.01% | scipy.quad | ✅ |
| D_L(z=1090) [Mpc] – Planck ΛCDM | 1.5157e+07 | 1.5157e+07 | 1.01e-07% | 0.01% | scipy.quad + sinh/sin curvature | ✅ |
| Lookback time z=1 [Gyr] – Planck ΛCDM | 7.93517 | 7.93517 | 5.85e-08% | 0.01% | scipy.quad | ✅ |
| Age today [Gyr] – Einstein–de Sitter | 9.31302 | 9.3123 | 0.0077% | 0.2% | scipy.quad of ∫da/(aE) | ✅ |
| D_C(z=0.5) [Mpc] – Einstein–de Sitter | 1571.8 | 1571.8 | 6.5e-06% | 0.01% | scipy.quad | ✅ |
| D_L(z=0.5) [Mpc] – Einstein–de Sitter | 2357.7 | 2357.7 | 6.5e-06% | 0.01% | scipy.quad + sinh/sin curvature | ✅ |
| D_C(z=1) [Mpc] – Einstein–de Sitter | 2508.78 | 2508.78 | 4.64e-06% | 0.01% | scipy.quad | ✅ |
| D_L(z=1) [Mpc] – Einstein–de Sitter | 5017.55 | 5017.55 | 4.64e-06% | 0.01% | scipy.quad + sinh/sin curvature | ✅ |
| D_C(z=3) [Mpc] – Einstein–de Sitter | 4282.75 | 4282.75 | 2.84e-06% | 0.01% | scipy.quad | ✅ |
| D_L(z=3) [Mpc] – Einstein–de Sitter | 17131 | 17131 | 2.84e-06% | 0.01% | scipy.quad + sinh/sin curvature | ✅ |
| D_C(z=1090) [Mpc] – Einstein–de Sitter | 8306.18 | 8306.18 | 1.47e-06% | 0.01% | scipy.quad | ✅ |
| D_L(z=1090) [Mpc] – Einstein–de Sitter | 9.06204e+06 | 9.06204e+06 | 1.47e-06% | 0.01% | scipy.quad + sinh/sin curvature | ✅ |
| Lookback time z=1 [Gyr] – Einstein–de Sitter | 6.01991 | 6.01991 | 4.96e-07% | 0.01% | scipy.quad | ✅ |
| Age today [Gyr] – Open Ωm=0.3 | 11.2981 | 11.2976 | 0.00484% | 0.2% | scipy.quad of ∫da/(aE) | ✅ |
| D_C(z=0.5) [Mpc] – Open Ωm=0.3 | 1679.81 | 1679.81 | 3.17e-06% | 0.01% | scipy.quad | ✅ |
| D_L(z=0.5) [Mpc] – Open Ωm=0.3 | 2565.19 | 2565.19 | 3.29e-06% | 0.01% | scipy.quad + sinh/sin curvature | ✅ |
| D_C(z=1) [Mpc] – Open Ωm=0.3 | 2795.16 | 2795.16 | 2.23e-06% | 0.01% | scipy.quad | ✅ |
| D_L(z=1) [Mpc] – Open Ωm=0.3 | 5872.29 | 5872.29 | 2.45e-06% | 0.01% | scipy.quad + sinh/sin curvature | ✅ |
| D_C(z=3) [Mpc] – Open Ωm=0.3 | 5178.39 | 5178.39 | 1.28e-06% | 0.01% | scipy.quad | ✅ |
| D_L(z=3) [Mpc] – Open Ωm=0.3 | 24431.8 | 24431.8 | 1.69e-06% | 0.01% | scipy.quad + sinh/sin curvature | ✅ |
| D_C(z=1090) [Mpc] – Open Ωm=0.3 | 11913.7 | 11913.7 | 5.57e-07% | 0.01% | scipy.quad | ✅ |
| D_L(z=1090) [Mpc] – Open Ωm=0.3 | 2.83529e+07 | 2.83529e+07 | 1.32e-06% | 0.01% | scipy.quad + sinh/sin curvature | ✅ |
| Lookback time z=1 [Gyr] – Open Ωm=0.3 | 6.62532 | 6.62532 | 3.09e-07% | 0.01% | scipy.quad | ✅ |
| D_C(z=0.5) [Mpc] – Closed Ωm=2 | 1455.44 | 1455.44 | 2.09e-05% | 0.01% | scipy.quad | ✅ |
| D_L(z=0.5) [Mpc] – Closed Ωm=2 | 2141.38 | 2141.37 | 2.01e-05% | 0.01% | scipy.quad + sinh/sin curvature | ✅ |
| D_C(z=1) [Mpc] – Closed Ωm=2 | 2242.44 | 2242.44 | 1.46e-05% | 0.01% | scipy.quad | ✅ |
| D_L(z=1) [Mpc] – Closed Ωm=2 | 4282.75 | 4282.75 | 1.32e-05% | 0.01% | scipy.quad + sinh/sin curvature | ✅ |
| D_C(z=3) [Mpc] – Closed Ωm=2 | 3632.04 | 3632.04 | 9.17e-06% | 0.01% | scipy.quad | ✅ |
| D_L(z=3) [Mpc] – Closed Ωm=2 | 12848.2 | 12848.2 | 6.85e-06% | 0.01% | scipy.quad + sinh/sin curvature | ✅ |
| Lookback time z=1 [Gyr] – Closed Ωm=2 | 5.44245 | 5.44245 | 1.06e-06% | 0.01% | scipy.quad | ✅ |
| Age today [Gyr] – Evolving DE | 13.7425 | 13.7421 | 0.00236% | 0.2% | scipy.quad of ∫da/(aE) | ✅ |
| D_C(z=0.5) [Mpc] – Evolving DE | 1914.09 | 1914.09 | 3.56e-06% | 0.01% | scipy.quad | ✅ |
| D_L(z=0.5) [Mpc] – Evolving DE | 2871.14 | 2871.14 | 3.56e-06% | 0.01% | scipy.quad + sinh/sin curvature | ✅ |
| D_C(z=1) [Mpc] – Evolving DE | 3357.85 | 3357.85 | 2.08e-06% | 0.01% | scipy.quad | ✅ |
| D_L(z=1) [Mpc] – Evolving DE | 6715.71 | 6715.71 | 2.08e-06% | 0.01% | scipy.quad + sinh/sin curvature | ✅ |
| D_C(z=3) [Mpc] – Evolving DE | 6501.72 | 6501.72 | 1.07e-06% | 0.01% | scipy.quad | ✅ |
| D_L(z=3) [Mpc] – Evolving DE | 26007 | 26007 | 1.07e-06% | 0.01% | scipy.quad + sinh/sin curvature | ✅ |
| D_C(z=1090) [Mpc] – Evolving DE | 13900 | 13900 | 5.03e-07% | 0.01% | scipy.quad | ✅ |
| D_L(z=1090) [Mpc] – Evolving DE | 1.51651e+07 | 1.51651e+07 | 5.04e-07% | 0.01% | scipy.quad + sinh/sin curvature | ✅ |
| Lookback time z=1 [Gyr] – Evolving DE | 7.83949 | 7.83949 | 2.12e-07% | 0.01% | scipy.quad | ✅ |

## astropy

| Quantity | Dashboard | Reference | Error | Tolerance | Reference source | |
|---|---|---|---|---|---|---|
| D_L(z=0.1) [Mpc] – Planck ΛCDM, no radiation | 475.581 | 475.581 | 3.47e-10% | 0.01% | astropy w0waCDM | ✅ |
| D_A(z=0.1) [Mpc] – Planck ΛCDM, no radiation | 393.042 | 393.042 | 3.47e-10% | 0.01% | astropy w0waCDM | ✅ |
| D_L(z=1) [Mpc] – Planck ΛCDM, no radiation | 6791.94 | 6791.94 | 4.48e-07% | 0.01% | astropy w0waCDM | ✅ |
| D_A(z=1) [Mpc] – Planck ΛCDM, no radiation | 1697.98 | 1697.98 | 4.48e-07% | 0.01% | astropy w0waCDM | ✅ |
| D_L(z=2) [Mpc] – Planck ΛCDM, no radiation | 15931.6 | 15931.6 | 2.81e-07% | 0.01% | astropy w0waCDM | ✅ |
| D_A(z=2) [Mpc] – Planck ΛCDM, no radiation | 1770.18 | 1770.18 | 2.81e-07% | 0.01% | astropy w0waCDM | ✅ |
| Age [Gyr] – Planck ΛCDM, no radiation | 13.7969 | 13.7967 | 0.00157% | 0.2% | astropy w0waCDM | ✅ |
| Lookback z=1 [Gyr] – Planck ΛCDM | 7.93563 | 7.93563 | 2.26e-05% | 0.01% | astropy w0waCDM | ✅ |
| H(z=1) [km/s/Mpc] – Planck ΛCDM | 120.542 | 120.542 | 0% | 1e-07% | astropy w0waCDM | ✅ |
| D_L(z=0.1) [Mpc] – Einstein–de Sitter, no radiation | 438.478 | 438.478 | 1.71e-08% | 0.01% | astropy w0waCDM | ✅ |
| D_A(z=0.1) [Mpc] – Einstein–de Sitter, no radiation | 362.378 | 362.378 | 1.71e-08% | 0.01% | astropy w0waCDM | ✅ |
| D_L(z=1) [Mpc] – Einstein–de Sitter, no radiation | 5017.55 | 5017.55 | 4.64e-06% | 0.01% | astropy w0waCDM | ✅ |
| D_A(z=1) [Mpc] – Einstein–de Sitter, no radiation | 1254.39 | 1254.39 | 4.64e-06% | 0.01% | astropy w0waCDM | ✅ |
| D_L(z=2) [Mpc] – Einstein–de Sitter, no radiation | 10860.6 | 10860.6 | 3.34e-06% | 0.01% | astropy w0waCDM | ✅ |
| D_A(z=2) [Mpc] – Einstein–de Sitter, no radiation | 1206.74 | 1206.74 | 3.34e-06% | 0.01% | astropy w0waCDM | ✅ |
| Age [Gyr] – Einstein–de Sitter, no radiation | 9.31302 | 9.31231 | 0.00768% | 0.2% | astropy w0waCDM | ✅ |
| Lookback z=1 [Gyr] – Einstein–de Sitter | 6.01991 | 6.01991 | 2.22e-05% | 0.01% | astropy w0waCDM | ✅ |
| H(z=1) [km/s/Mpc] – Einstein–de Sitter | 197.99 | 197.99 | 0% | 1e-07% | astropy w0waCDM | ✅ |
| D_L(z=0.1) [Mpc] – Open Ωm=0.3, no radiation | 446.209 | 446.209 | 8.35e-09% | 0.01% | astropy w0waCDM | ✅ |
| D_A(z=0.1) [Mpc] – Open Ωm=0.3, no radiation | 368.767 | 368.767 | 8.35e-09% | 0.01% | astropy w0waCDM | ✅ |
| D_L(z=1) [Mpc] – Open Ωm=0.3, no radiation | 5872.29 | 5872.29 | 2.45e-06% | 0.01% | astropy w0waCDM | ✅ |
| D_A(z=1) [Mpc] – Open Ωm=0.3, no radiation | 1468.07 | 1468.07 | 2.45e-06% | 0.01% | astropy w0waCDM | ✅ |
| D_L(z=2) [Mpc] – Open Ωm=0.3, no radiation | 14242.6 | 14242.6 | 1.88e-06% | 0.01% | astropy w0waCDM | ✅ |
| D_A(z=2) [Mpc] – Open Ωm=0.3, no radiation | 1582.51 | 1582.51 | 1.88e-06% | 0.01% | astropy w0waCDM | ✅ |
| Age [Gyr] – Open Ωm=0.3, no radiation | 11.2981 | 11.2976 | 0.00482% | 0.2% | astropy w0waCDM | ✅ |
| Lookback z=1 [Gyr] – Open Ωm=0.3 | 6.62532 | 6.62532 | 2.24e-05% | 0.01% | astropy w0waCDM | ✅ |
| H(z=1) [km/s/Mpc] – Open Ωm=0.3 | 159.625 | 159.625 | 0% | 1e-07% | astropy w0waCDM | ✅ |
| D_L(z=0.1) [Mpc] – Evolving DE, no radiation | 471.691 | 471.691 | 1.17e-08% | 0.01% | astropy w0waCDM | ✅ |
| D_A(z=0.1) [Mpc] – Evolving DE, no radiation | 389.827 | 389.827 | 1.17e-08% | 0.01% | astropy w0waCDM | ✅ |
| D_L(z=1) [Mpc] – Evolving DE, no radiation | 6716.22 | 6716.22 | 2.08e-06% | 0.01% | astropy w0waCDM | ✅ |
| D_A(z=1) [Mpc] – Evolving DE, no radiation | 1679.06 | 1679.06 | 2.08e-06% | 0.01% | astropy w0waCDM | ✅ |
| D_L(z=2) [Mpc] – Evolving DE, no radiation | 15879 | 15879 | 1.31e-06% | 0.01% | astropy w0waCDM | ✅ |
| D_A(z=2) [Mpc] – Evolving DE, no radiation | 1764.34 | 1764.34 | 1.31e-06% | 0.01% | astropy w0waCDM | ✅ |
| Age [Gyr] – Evolving DE, no radiation | 13.7476 | 13.7473 | 0.00234% | 0.2% | astropy w0waCDM | ✅ |
| Lookback z=1 [Gyr] – Evolving DE | 7.83994 | 7.83994 | 2.25e-05% | 0.01% | astropy w0waCDM | ✅ |
| H(z=1) [km/s/Mpc] – Evolving DE | 119.93 | 119.93 | 0% | 1e-07% | astropy w0waCDM | ✅ |

## Literature

| Quantity | Dashboard | Reference | Error | Tolerance | Reference source | |
|---|---|---|---|---|---|---|
| Age, Planck 2018 best-fit [Gyr] (13.787 ± 0.020) | 13.7862 | 13.787 | 0.00561% | 1% | Planck 2018 VI, Table 2 | ✅ |

## Growth

| Quantity | Dashboard | Reference | Error | Tolerance | Reference source | |
|---|---|---|---|---|---|---|
| D(a=0.1)/D(1) – Planck ΛCDM | 0.127362 | 0.127361 | 0.000846% | 0.2% | exact integral solution | ✅ |
| D(a=0.3)/D(1) – Planck ΛCDM | 0.378166 | 0.378163 | 0.000784% | 0.2% | exact integral solution | ✅ |
| D(a=0.5)/D(1) – Planck ΛCDM | 0.608422 | 0.608419 | 0.000444% | 0.2% | exact integral solution | ✅ |
| D(a=0.8)/D(1) – Planck ΛCDM | 0.876568 | 0.876567 | 6.79e-05% | 0.2% | exact integral solution | ✅ |
| f(a=0.1) = dlnD/dlna – Planck ΛCDM | 0.99877 | 0.99877 | 1.27e-05% | 0.3% | numeric derivative of exact D | ✅ |
| f(a=0.5) = dlnD/dlna – Planck ΛCDM | 0.874236 | 0.874244 | 0.000947% | 0.3% | numeric derivative of exact D | ✅ |
| f(a=1) = dlnD/dlna – Planck ΛCDM | 0.522368 | 0.522367 | 0.000151% | 0.3% | numeric derivative of exact D | ✅ |
| D(a=0.1)/D(1) – Open Ωm=0.3 | 0.193598 | 0.193597 | 0.000282% | 0.2% | exact integral solution | ✅ |
| D(a=0.3)/D(1) – Open Ωm=0.3 | 0.475821 | 0.47582 | 0.000251% | 0.2% | exact integral solution | ✅ |
| D(a=0.5)/D(1) – Open Ωm=0.3 | 0.676031 | 0.676031 | 3.74e-05% | 0.2% | exact integral solution | ✅ |
| D(a=0.8)/D(1) – Open Ωm=0.3 | 0.891389 | 0.891389 | 1.06e-05% | 0.2% | exact integral solution | ✅ |
| f(a=0.1) = dlnD/dlna – Open Ωm=0.3 | 0.88652 | 0.886521 | 0.00014% | 0.3% | numeric derivative of exact D | ✅ |
| f(a=0.5) = dlnD/dlna – Open Ωm=0.3 | 0.637293 | 0.637294 | 0.000137% | 0.3% | numeric derivative of exact D | ✅ |
| f(a=1) = dlnD/dlna – Open Ωm=0.3 | 0.491729 | 0.491729 | 4.29e-05% | 0.3% | numeric derivative of exact D | ✅ |
| D(a=0.1)/D(1) – Einstein–de Sitter | 0.1 | 0.1 | 7.2e-07% | 0.2% | exact integral solution | ✅ |
| D(a=0.3)/D(1) – Einstein–de Sitter | 0.3 | 0.3 | 2.77e-08% | 0.2% | exact integral solution | ✅ |
| D(a=0.5)/D(1) – Einstein–de Sitter | 0.5 | 0.5 | 6.81e-09% | 0.2% | exact integral solution | ✅ |
| D(a=0.8)/D(1) – Einstein–de Sitter | 0.8 | 0.8 | 4.38e-09% | 0.2% | exact integral solution | ✅ |
| f(a=0.1) = dlnD/dlna – Einstein–de Sitter | 1 | 1 | 2.66e-10% | 0.3% | numeric derivative of exact D | ✅ |
| f(a=0.5) = dlnD/dlna – Einstein–de Sitter | 1 | 1 | 4.44e-11% | 0.3% | numeric derivative of exact D | ✅ |
| f(a=1) = dlnD/dlna – Einstein–de Sitter | 1 | 1 | 2.62e-11% | 0.3% | numeric derivative of exact D | ✅ |

## Power spectrum

| Quantity | Dashboard | Reference | Error | Tolerance | Reference source | |
|---|---|---|---|---|---|---|
| P(k=0.001 h/Mpc) [(Mpc/h)³], σ8=0.81 | 3733.17 | 3733.17 | 8.41e-13% | 0.1% | independent EH98 (Eq. 26-31) + σ8 top-hat | ✅ |
| P(k=0.01 h/Mpc) [(Mpc/h)³], σ8=0.81 | 21628.7 | 21628.7 | 7.91e-13% | 0.1% | independent EH98 (Eq. 26-31) + σ8 top-hat | ✅ |
| P(k=0.1 h/Mpc) [(Mpc/h)³], σ8=0.81 | 5748.84 | 5748.84 | 8.07e-13% | 0.1% | independent EH98 (Eq. 26-31) + σ8 top-hat | ✅ |
| P(k=1 h/Mpc) [(Mpc/h)³], σ8=0.81 | 64.726 | 64.726 | 8.34e-13% | 0.1% | independent EH98 (Eq. 26-31) + σ8 top-hat | ✅ |
| P(k=10 h/Mpc) [(Mpc/h)³], σ8=0.81 | 0.217503 | 0.217503 | 8.42e-13% | 0.1% | independent EH98 (Eq. 26-31) + σ8 top-hat | ✅ |
| σ8 recovered from dashboard P(k) | 0.81 | 0.81 | 1.64e-08% | 0.2% | definition of σ8 | ✅ |
| P(k) turnover position [h/Mpc] (expected ≈0.016–0.020) | 0.0161984 | 0.018 | 10% | 20% | CAMB/EH98 literature | ✅ |

## CMB

| Quantity | Dashboard | Reference | Error | Tolerance | Reference source | |
|---|---|---|---|---|---|---|
| Comoving distance to z*=1090 [Mpc] (Planck: ≈13 870 with its params) | 13892.8 | 13891.7 | 0.00787% | 1% | astropy FlatLambdaCDM incl. radiation | ✅ |
| Sound horizon r_s [Mpc] (Planck 2018: 144.4) | 144.609 | 144.43 | 0.124% | 0.5% | Planck 2018 VI (fit formula at fiducial ωb, ωm) | ✅ |
| Acoustic scale ℓ_A = π D_M/r_s (Planck 2018: 301.5) | 301.817 | 301.5 | 0.105% | 1% | Planck 2018 VI θ*=1.0411e-2 | ✅ |
| 1st acoustic peak position ℓ (Planck TT: ≈220) | 217 | 220 | 1.36% | 6% | Planck 2018 TT peaks (published) | ✅ |
| 1st peak height D_ℓ [μK²] (Planck: ≈5720) — STYLISED | 5460.9 | 5720 | 4.53% | 15% | Planck 2018 TT (approximate) | ✅ |
| 2nd acoustic peak position ℓ (Planck TT: ≈537) | 514 | 537 | 4.28% | 10% | Planck 2018 TT peaks (published) | ✅ |
| 2nd peak height D_ℓ [μK²] (Planck: ≈2470) — STYLISED | 2571.28 | 2470 | 4.1% | 15% | Planck 2018 TT (approximate) | ✅ |
| 3rd acoustic peak position ℓ (Planck TT: ≈810) | 811 | 810 | 0.123% | 10% | Planck 2018 TT peaks (published) | ✅ |
| 3rd peak height D_ℓ [μK²] (Planck: ≈2530) — STYLISED | 2679.19 | 2530 | 5.9% | 15% | Planck 2018 TT (approximate) | ✅ |
| Blackbody B_ν(217 GHz, 2.725 K) [MJy/sr] | 337.176 | 337.176 | 6.58e-06% | 0.0001% | Planck law (scipy.constants) | ✅ |
| Blackbody B_ν(600 GHz, 2.725 K) [MJy/sr] | 8.20085 | 8.20085 | 2.17e-05% | 0.0001% | Planck law (scipy.constants) | ✅ |

## Numerics

| Quantity | Dashboard | Reference | Error | Tolerance | Reference source | |
|---|---|---|---|---|---|---|
| 1-D FFT max |Δ| vs numpy.fft | 3.29585e-14 | 0 | 3.30e-14 | abs 1e-09 | numpy.fft | ✅ |
| 3-D FFT max |Δ| vs numpy.fft.fftn | 9.09939e-14 | 0 | 9.10e-14 | abs 1e-06 | numpy.fft | ✅ |

## Inflation

| Quantity | Dashboard | Reference | Error | Tolerance | Reference source | |
|---|---|---|---|---|---|---|
| φ²: n_s at N=50 (analytic 1−2/N) | 0.960396 | 0.96 | 0.0413% | 1% | closed form (leading order) | ✅ |
| φ²: r at N=50 (analytic 8/N) | 0.158416 | 0.16 | 0.99% | 4% | closed form (leading order) | ✅ |
| φ⁴: n_s at N=50 (analytic 1−3/N) | 0.941176 | 0.94 | 0.125% | 1% | closed form (leading order) | ✅ |
| φ⁴: r at N=50 (analytic 16/N) | 0.313725 | 0.32 | 1.96% | 4% | closed form (leading order) | ✅ |
| Starobinsky: n_s at N=50 (analytic 1−2/N) | 0.96157 | 0.96 | 0.164% | 1% | closed form (large-N) | ✅ |
| Starobinsky: r at N=50 (analytic 12/N²) | 0.00419231 | 0.0048 | 12.7% | 15% | closed form (large-N; O(1/N) corrections ~13% at N=50, see scipy check below) | ✅ |
| φ²: n_s at N=60 (analytic 1−2/N) | 0.966942 | 0.966667 | 0.0285% | 1% | closed form (leading order) | ✅ |
| φ²: r at N=60 (analytic 8/N) | 0.132231 | 0.133333 | 0.826% | 4% | closed form (leading order) | ✅ |
| φ⁴: n_s at N=60 (analytic 1−3/N) | 0.95082 | 0.95 | 0.0863% | 1% | closed form (leading order) | ✅ |
| φ⁴: r at N=60 (analytic 16/N) | 0.262295 | 0.266667 | 1.64% | 4% | closed form (leading order) | ✅ |
| Starobinsky: n_s at N=60 (analytic 1−2/N) | 0.967827 | 0.966667 | 0.12% | 1% | closed form (large-N) | ✅ |
| Starobinsky: r at N=60 (analytic 12/N²) | 0.00296389 | 0.00333333 | 11.1% | 15% | closed form (large-N; O(1/N) corrections ~13% at N=50, see scipy check below) | ✅ |
| Natural (f=7): n_s at N=60 (scipy ODE) | 0.962844 | 0.962844 | 1.03e-07% | 0.01% | scipy solve_ivp slow-roll | ✅ |
| Natural (f=7): r at N=60 (scipy ODE) | 0.0669903 | 0.0669903 | 5.89e-06% | 0.01% | scipy solve_ivp slow-roll | ✅ |
| Starobinsky: n_s at N=50 (scipy ODE, exact slow-roll) | 0.96157 | 0.96157 | 5.59e-07% | 0.01% | scipy solve_ivp slow-roll | ✅ |
| Starobinsky: r at N=50 (scipy ODE, exact slow-roll) | 0.00419231 | 0.00419231 | 2.72e-05% | 0.01% | scipy solve_ivp slow-roll | ✅ |
| Starobinsky: n_s at N=60 (scipy ODE, exact slow-roll) | 0.967827 | 0.967827 | 8.33e-07% | 0.01% | scipy solve_ivp slow-roll | ✅ |
| Starobinsky: r at N=60 (scipy ODE, exact slow-roll) | 0.00296389 | 0.00296389 | 4.9e-05% | 0.01% | scipy solve_ivp slow-roll | ✅ |

## BBN

| Quantity | Dashboard | Reference | Error | Tolerance | Reference source | |
|---|---|---|---|---|---|---|
| Yp at η10=6.1 — CALIBRATED to 0.247 (not independent) | 0.247 | 0.247 | 7.26e-12% | 0.2% | calibration anchor | ✅ |
| dYp/dΔNeff (literature ≈ +0.013) | 0.0115134 | 0.013 | 11.4% | 35% | Cyburt+ 2016 / Fields+ 2020 | ✅ |
| Yp(9)−Yp(3) sensitivity to baryon density (literature ≈ +0.014) — KNOWN WEAKNESS | 0.00458729 | 0.014 | 67.2% | 50% | standard BBN (Yp ∝ ~0.01 ln η) | ❌ |
| n/p ratio at nucleosynthesis (literature ≈ 1/7) | 0.136854 | 0.142857 | 4.2% | 10% | textbook (Weinberg, Kolb&Turner) | ✅ |
| Weak freeze-out temperature [MeV] (literature ≈ 0.7–0.8) | 0.57563 | 0.75 | 23.2% | 25% | textbook | ✅ |
| Equilibrium n/(n+p) at T=1 MeV: 1/(1+e^{Q/T}) | 0.248015 | 0.215345 | 15.2% | 20% | Boltzmann factor (freeze-out not yet complete, so loose) | ✅ |
| D/H at η10=6.1 (observed 2.53e-5 ±0.03) — FIT FORMULA | 2.5e-05 | 2.527e-05 | 1.07% | 5% | Cooke+ 2018 | ✅ |
| ⁷Li/H at η10=6.1 (BBN prediction ≈ 5.0e-10) — FIT FORMULA | 5.04603e-10 | 5e-10 | 0.921% | 15% | Cyburt+ 2016 | ✅ |

## Cosmic web

| Quantity | Dashboard | Reference | Error | Tolerance | Reference source | |
|---|---|---|---|---|---|---|
| 3×3 symmetric eigenvalues max |Δ| vs numpy.linalg.eigvalsh | 2.22045e-16 | 0 | 2.22e-16 | abs 1e-09 | numpy.linalg | ✅ |

## Dark matter

| Quantity | Dashboard | Reference | Error | Tolerance | Reference source | |
|---|---|---|---|---|---|---|
| Exponential-disk v² at r=0.5 kpc (Freeman) [(km/s)²] | 2107.23 | 2107.23 | 5.75e-08% | 0.001% | scipy.special Bessel functions | ✅ |
| Exponential-disk v² at r=1 kpc (Freeman) [(km/s)²] | 5800.07 | 5800.07 | 9.25e-07% | 0.001% | scipy.special Bessel functions | ✅ |
| Exponential-disk v² at r=3 kpc (Freeman) [(km/s)²] | 19924.6 | 19924.6 | 1.11e-05% | 0.001% | scipy.special Bessel functions | ✅ |
| Exponential-disk v² at r=6 kpc (Freeman) [(km/s)²] | 27650.7 | 27650.7 | 1.62e-05% | 0.001% | scipy.special Bessel functions | ✅ |
| Exponential-disk v² at r=9 kpc (Freeman) [(km/s)²] | 25733.3 | 25733.3 | 1.32e-05% | 0.001% | scipy.special Bessel functions | ✅ |
| Exponential-disk v² at r=15 kpc (Freeman) [(km/s)²] | 17159.9 | 17159.9 | 3.67e-05% | 0.001% | scipy.special Bessel functions | ✅ |
| Exponential-disk v² at r=30 kpc (Freeman) [(km/s)²] | 7586.75 | 7586.73 | 0.000202% | 0.001% | scipy.special Bessel functions | ✅ |
| Disk peak v² / (G M/R_d) (Freeman: 0.3866) | 0.387045 | 0.387045 | 8.15e-06% | 0.2% | Freeman 1970 / scipy | ✅ |
| r₂₀₀ = V₂₀₀/(10 H₀) [kpc] | 221.566 | 221.566 | 0% | 1e-07% | definition of M₂₀₀ = 200 ρ_crit V | ✅ |
| M₂₀₀ = 100 H₀² r₂₀₀³ / G [M☉] | 1.15911e+12 | 1.15911e+12 | 2.11e-14% | 1e-07% | definition | ✅ |
| NFW circular speed at r₂₀₀ equals V₂₀₀ [km/s] | 150 | 150 | 0% | 1e-07% | definition | ✅ |
| NFW enclosed mass at r=5 kpc: analytic vs numerical ∫4πr²ρ dr [M☉] | 1.50785e+10 | 1.50785e+10 | 1.14e-13% | 1e-06% | scipy.quad of the NFW density | ✅ |
| NFW circular speed at r=5 kpc = √(GM/r) [km/s] | 113.887 | 113.887 | 6.24e-14% | 1e-06% | scipy.quad of the NFW density | ✅ |
| NFW enclosed mass at r=30 kpc: analytic vs numerical ∫4πr²ρ dr [M☉] | 2.18714e+11 | 2.18714e+11 | 9.77e-14% | 1e-06% | scipy.quad of the NFW density | ✅ |
| NFW circular speed at r=30 kpc = √(GM/r) [km/s] | 177.075 | 177.075 | 3.21e-14% | 1e-06% | scipy.quad of the NFW density | ✅ |
| NFW enclosed mass at r=120 kpc: analytic vs numerical ∫4πr²ρ dr [M☉] | 7.89961e+11 | 7.89961e+11 | 1.55e-14% | 1e-06% | scipy.quad of the NFW density | ✅ |
| NFW circular speed at r=120 kpc = √(GM/r) [km/s] | 168.264 | 168.264 | 0% | 1e-06% | scipy.quad of the NFW density | ✅ |
| MOND v² at r=100 kpc vs point-mass ν(y) evaluation [(km/s)²] | 29379 | 29314.7 | 0.219% | 0.5% | independent ν(y); finite disk size gives ≲0.3% at 100 kpc | ✅ |
| MOND v² at r=500 kpc vs point-mass ν(y) evaluation [(km/s)²] | 28434.9 | 28434.9 | 0% | 0.5% | independent ν(y); finite disk size gives ≲0.3% at 100 kpc | ✅ |
| MOND v² at r=2000 kpc vs point-mass ν(y) evaluation [(km/s)²] | 28272.8 | 28272.8 | 0% | 0.5% | independent ν(y); finite disk size gives ≲0.3% at 100 kpc | ✅ |
| MOND flat speed⁴ = G M a₀ at r=2000 kpc | 7.99353e+08 | 7.96313e+08 | 0.382% | 2% | Milgrom 1983 deep-MOND limit | ✅ |
| Relic Ωh² (m=100 GeV, ⟨σv⟩=2.2e-26 cm³/s) vs scipy Radau | 0.107008 | 0.107015 | 0.00593% | 0.3% | scipy solve_ivp (Radau) on the same Boltzmann equation | ✅ |
| Relic Ωh² (m=100 GeV, ⟨σv⟩=1e-27 cm³/s) vs scipy Radau | 2.02419 | 2.02429 | 0.00514% | 0.3% | scipy solve_ivp (Radau) on the same Boltzmann equation | ✅ |
| Relic Ωh² (m=1000 GeV, ⟨σv⟩=2.2e-26 cm³/s) vs scipy Radau | 0.118271 | 0.118279 | 0.0065% | 0.3% | scipy solve_ivp (Radau) on the same Boltzmann equation | ✅ |
| Relic Ωh² (m=30 GeV, ⟨σv⟩=5e-26 cm³/s) vs scipy Radau | 0.0462626 | 0.0462653 | 0.00583% | 0.3% | scipy solve_ivp (Radau) on the same Boltzmann equation | ✅ |
| Relic Ωh² (m=3000 GeV, ⟨σv⟩=1e-25 cm³/s) vs scipy Radau | 0.0288503 | 0.0288524 | 0.00712% | 0.3% | scipy solve_ivp (Radau) on the same Boltzmann equation | ✅ |
| Relic Ωh² at m=100 GeV, ⟨σv⟩=2.2×10⁻²⁶ cm³/s (target 0.12) | 0.107008 | 0.12 | 10.8% | 15% | Steigman+ 2012 canonical thermal cross-section (simplified g*, s-wave) | ✅ |
| Ωc h² for the Planck preset (Planck 2018: 0.120) | 0.119624 | 0.12 | 0.313% | 1% | Planck 2018 VI | ✅ |

## What this report does and does not establish

**Verified to numerical precision (compared with independent code):** Friedmann background E(z), ages, lookback times, comoving / luminosity / angular-diameter distances (flat, open, closed, evolving w₀–w_a), linear growth factor and growth rate, the Eisenstein–Hu no-wiggle P(k) and σ8 normalisation, FFTs, 3×3 eigen-solver, blackbody law, exponential-disk rotation curve (Bessel functions vs scipy.special), NFW enclosed mass and circular speed (vs numerical integration), MOND formula, and the thermal-relic Boltzmann solution (vs scipy's Radau stiff solver).

**Verified against analytic or published values with stated tolerance:** inflationary n_s and r (leading slow-roll; the dashboard integrates the exact e-fold relation, so differences are O(1/N²) corrections), CMB sound horizon, acoustic scale and peak positions, BBN freeze-out and abundances.

**Not independent / approximate by construction (be sceptical):**
- *CMB peak heights and the damping tail* are a **stylised** model tuned to look like Planck TT; only the peak *positions* respond physically (via D_M(z*) and r_s). It is not a Boltzmann-code result (CAMB/CLASS). Polarisation and lensing are absent.
- *r_s* uses a fitting formula, not a baryon-photon integral.
- *BBN:* the freeze-out ODE is real but uses simplified weak rates; deuterium-bottleneck threshold is **calibrated** so Yp(η10=6.1)=0.247; D/H, ³He, ⁷Li are fit formulas — not a nuclear-network code (PArthENoPE/AlterBBN). The cosmological lithium problem is therefore not tested.
- *Dark energy:* the w₀–w_a plane marker for DESI is approximate; the quintessence potential is a toy mass term.
- *N-body:* 32³ particle-mesh, Zel'dovich ICs. Qualitatively right (linear growth, clustering) but resolution-limited: no halos at kpc scales, P(k) accurate only for k ≲ 0.3 h/Mpc. Not validated against Gadget/RAMSES.
- *Cosmic web:* Zel'dovich-approximation tidal classification; class fractions depend on smoothing and threshold choice. Sheth–Tormen mass function not cross-checked against a reference code (colossus/hmf).
- *Dark matter:* the numerics are verified, the physical model is simple: one exponential stellar disk with no bulge or gas, a spherical NFW halo with no baryonic back-reaction, a single illustrative MOND acceleration and interpolating function, **synthetic** rotation-curve data, and a **schematic** (not data-based) cluster-collision map. The relic calculation assumes constant g*=90, g=2, s-wave ⟨σv⟩ and no coannihilation, so it lands ≈10% below the canonical 0.12 at 2.2×10⁻²⁶ cm³/s rather than reproducing a full precision calculation (e.g. micrOMEGAs). The candidate table is qualitative.
- *GW:* leading-order PN chirp and schematic detector sensitivity curves; siren catalogue is synthetic.
- *Radiation* is included via a constant Ω_r with no neutrino-mass or varying-g* treatment.

Reference-code caveat: astropy comparisons turn radiation off on both sides for a like-for-like test; the Planck-age check includes radiation on the dashboard side against the published 13.787 Gyr.
