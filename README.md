<div align="center">

![Cosmology Dashboard: the dark matter tab in light mode](docs/screenshot.png)

# Cosmology Dashboard

**Interactive simulations and plots of the main ideas in modern cosmology, in plain HTML and JavaScript.**

![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES2020-F7DF1E?logo=javascript&logoColor=black)
![Plotly](https://img.shields.io/badge/Plotly.js-2.35-3F4F75?logo=plotly&logoColor=white)
![KaTeX](https://img.shields.io/badge/KaTeX-0.16-329894?logo=latex&logoColor=white)
![Python](https://img.shields.io/badge/Python-checks_only-3776AB?logo=python&logoColor=white)
![NumPy](https://img.shields.io/badge/NumPy-013243?logo=numpy&logoColor=white)
![SciPy](https://img.shields.io/badge/SciPy-8CAAE6?logo=scipy&logoColor=white)
![Astropy](https://img.shields.io/badge/Astropy-reference-FF8A00)
![Playwright](https://img.shields.io/badge/Playwright-tests-2EAD33?logo=playwright&logoColor=white)

</div>

---

## 1. Overview

The dashboard is a static website: open `index.html` and it works, with no build step, no server and no internet connection. Plotly and KaTeX are bundled in `js/vendor/`. Python appears only in the verification scripts, never in the dashboard itself.

It is meant for both curious newcomers and people who work with the physics. Every tab has short explanations you can switch on for beginners, and a "For scientists" box with the equations, assumptions, limits and references.

### The eleven tabs

The tabs follow the order in which a cosmology course usually introduces the topics.

| Tab | What you can do |
|---|---|
| **Start here** | A guided tour, the five reference universes, a glossary, and a plain list of what is real and what is simplified |
| **Expansion** | Solve the Friedmann equation for any universe. Watch the scale factor, density parameters, H(z) and deceleration, with an animated expanding grid |
| **Distances & Hubble diagram** | Comoving, luminosity and angular-diameter distance, lookback time, and a supernova Hubble diagram with residuals |
| **Dark matter** | Build a galaxy (exponential disk plus NFW halo, with MOND for comparison), see enclosed mass and the cosmic matter budget, and explore thermal-relic freeze-out |
| **Dark energy** | CPL dark-energy models, a quintessence field rolling in a potential, and the w₀–wₐ plane |
| **Nucleosynthesis** | Neutron–proton freeze-out and the primordial abundances of helium, deuterium and lithium |
| **CMB** | The acoustic-peak spectrum, a simulated sky patch, and the blackbody spectrum |
| **Inflation** | Slow-roll dynamics for four potentials, the horizon problem, and the n<sub>s</sub>–r plane |
| **Structure formation** | A live 3D particle-mesh N-body simulation, the matter power spectrum and linear growth |
| **Cosmic web** | Voids, sheets, filaments and nodes from the tidal tensor, a 3D web view, and the halo mass function |
| **GW cosmology** | Standard sirens, the Hubble tension, chirp waveforms and the primordial gravitational-wave background |

---

## 2. Brief tutorial

**Running it.** Double-click `index.html`. Any modern browser works.

**1. Pick a universe.** The left panel holds the cosmological parameters: H₀, Ω<sub>m</sub>, Ω<sub>Λ</sub>, w₀, wₐ, Ω<sub>r</sub> and Ω<sub>b</sub>. The five buttons at the top load reference universes:

| Preset | Why it is there |
|---|---|
| **Planck ΛCDM** | Our universe as best measured, and the baseline for most comparisons |
| **Einstein–de Sitter** | Flat and matter-only: the textbook baseline, with exact solutions |
| **Open (Ωm = 0.3)** | The pre-1998 favourite: negative curvature, expands forever |
| **Closed (Ωm = 2)** | Positive curvature: expansion halts and the universe recollapses |
| **Evolving DE (DESI-like)** | Dark energy that changes with time, the current open question |

Every tab reacts immediately when you change a parameter or load a preset.

**2. Explore a tab.** Each tab has its own sliders and buttons (for example the halo speed on the Dark matter tab, or the number of e-folds on Inflation). Hover over any plot to read values. Dashed grey lines usually show the Planck reference universe so you can see what changed.

**3. Turn on the explanations.** The 💡 button in the top bar shows or hides the plain-language boxes and the "How to read this" notes. They are off by default and the choice is remembered.

**4. Open "For scientists".** At the bottom of each tab, expand *For scientists: equations, assumptions, limits & references*. It lists the equations, the numerical method, what is approximated, and the numbered references. Click an inline citation such as [12] to jump to its entry. Citation numbers are global, so a source has the same number on every tab.

**5. Switch themes.** The button at the top right toggles light and dark mode.

**Tips**
- Drag the 3D views (N-body box, cosmic web) to rotate and use the wheel to zoom.
- On the **Dark matter** tab, set the halo speed to 0 and the disk's rotation curve falls away, which is the original evidence for unseen mass.
- On **Nucleosynthesis**, raise ΔN<sub>eff</sub> to see helium increase as the universe expands faster.
- On **Dark energy**, press "Use this field in the dashboard" to push a quintessence model into the shared parameters.

---

## 3. Scientific rigour

The dashboard aims to be accurate where that is cheap and honest where it is not. Each component falls into one of three groups.

### Real equations, numerically solved

- **Background cosmology:** the full Friedmann equation with matter, radiation, curvature and CPL dark energy; ages, lookback times and all distance measures, for flat, open and closed universes.
- **Linear growth** of perturbations (solved as an ODE in ln a) and the growth rate.
- **Matter power spectrum:** the Eisenstein–Hu no-wiggle transfer function, normalised to σ₈.
- **Inflation:** slow-roll predictions of n<sub>s</sub> and r for four potentials, plus full non-slow-roll field evolution.
- **Dark matter:** exact exponential-disk rotation curve, NFW halo, MOND formula, and the thermal-relic Boltzmann equation.
- **Neutron–proton freeze-out** in BBN.

### Deliberately simplified models (labelled in the dashboard)

| Component | What is simplified |
|---|---|
| **CMB spectrum** | Peak *positions* respond physically (through D<sub>M</sub>(z*) and r<sub>s</sub>), but peak *heights* and damping are tuned to look like Planck. This is not a Boltzmann-code result, and there is no polarisation or lensing |
| **N-body simulation** | 32³ particles on a 32³ mesh. Qualitatively right, but resolution-limited, with no baryons and no halo finder |
| **Cosmic web** | Tidal-tensor classification in the Zel'dovich approximation. Class fractions depend on the smoothing and threshold |
| **BBN abundances** | Y<sub>p</sub> comes from a freeze-out model with a calibrated deuterium threshold. D/H, ³He and ⁷Li are fitting formulas, not a nuclear network |
| **Dark-matter model** | One disk and a spherical halo. The rotation-curve data points are synthetic and the cluster-collision picture is a schematic |
| **Thermal relic** | Constant g\*, s-wave cross-section, no coannihilation. It lands about 10 % below the canonical 0.12 for the standard cross-section |
| **Gravitational waves** | Leading-order post-Newtonian chirp, schematic ringdown and schematic detector sensitivity curves. The siren catalogue is synthetic |

### Known weaknesses

- The helium abundance responds to the baryon density with about a third of the true strength. The ΔN<sub>eff</sub> response is close to the literature.
- The DESI marker on the w₀–wₐ plane and the observational bands on the n<sub>s</sub>–r plot are approximate.

### Transparency

- Synthetic data and schematic graphics are labelled where they appear.
- Every tab cites its sources in IEEE style, with a DOI, arXiv, ADS or ISBN link for each entry. The 47 cited sources were checked against Crossref and arXiv for title, authors, volume, pages and year.
- Equations are typeset from the same formulas the code uses, and were checked against the implementation.

---

## 4. Verification

Two layers of checking, for different purposes.

| | `tests.html` | `verification/` |
|---|---|---|
| **Purpose** | Quick tripwire for broken formulas | Audit against independent code |
| **How to run** | Open the file in a browser | `python verification/verify.py` |
| **Needs** | Nothing | Python with numpy, scipy, astropy and playwright |
| **Compares with** | Closed-form answers and well-known numbers | astropy, scipy, numpy, analytic limits, published values |
| **Checks** | 23 | 180 |
| **Tolerances** | Loose (a few percent) | Tight (often 0.01 % to 0.3 %) |
| **Output** | PASS or FAIL on the page | `report.md` and `report.html` with value, reference, error and source |

### Latest result

`tests.html` passes all 23 checks. The verification report passes **179 of 180** checks, with no page or console errors. Open [verification/report.html](verification/report.html) for the full table.

### What the report covers

| Area | Reference used |
|---|---|
| Ages, lookback times and distances (all five reference universes) | astropy `w0waCDM` and scipy quadrature, to better than 0.01 % |
| Planck age | The published 13.787 Gyr |
| Linear growth and growth rate | The exact closed-form solution |
| Power spectrum and σ₈ | An independent Eisenstein–Hu implementation |
| CMB acoustic scale, sound horizon, peak positions and blackbody | Published Planck values and `scipy.constants` |
| FFTs and eigenvalue solver | `numpy.fft` and `numpy.linalg` |
| Inflation n<sub>s</sub> and r | Closed-form limits and independent scipy slow-roll integrations (to 10⁻⁴) |
| BBN | The calibration point, ΔN<sub>eff</sub> sensitivity and published abundances |
| Dark matter | `scipy.special` Bessel functions, numerical NFW integration, and scipy's Radau stiff solver for the relic density |

### The one failing check

*Yp(η₁₀=9) − Yp(η₁₀=3)* is about 0.0046 against a literature value near 0.014. This is the known BBN weakness described above. It is left failing on purpose rather than loosened.

### What verification does not show

The report checks that the **numbers are computed correctly**. It does not turn simplified models into full ones. The tuned CMB heights, the coarse N-body, the Zel'dovich web and the schematic GW and dark-matter graphics are listed in the report's final section as "not independently verified". Use CAMB or CLASS, Gadget or RAMSES, PArthENoPE and similar production codes for quantitative research.

### Running the checks

```bash
# one-time: tools used only for verification
pip install -r verification/requirements.txt
playwright install chromium

python verification/verify.py     # rewrites verification/report.md and report.html
```

---

## How this was built

This dashboard was built with [Claude Code](https://claude.com/claude-code), Anthropic's AI coding assistant, working with a human who set the goals and reviewed the results. Because AI-written physics deserves extra scrutiny, every precaution was taken to make the calculations, citations and results trustworthy:

- **Calculations** are checked against independent implementations (astropy, scipy, numpy, closed-form limits and published values), not just against the dashboard's own code. See [Verification](#4-verification) and the [full report](verification/report.html).
- **Citations** were looked up record by record in Crossref, arXiv and the Open Library catalogue, checking title, authors, volume, pages, year and that each link resolves. Four book links and two ADS links could not be fully machine-checked, and the report's notes say so.
- **Equations** shown in the "For scientists" boxes were checked against the code that computes them, and against standard forms in the literature.
- **Limitations are stated openly:** simplified models are labelled on the page, and the one known failing check is left visible rather than hidden.

Even so, this is software, not a peer-reviewed publication. If you find an error in a number, an equation or a reference, please report it. For research use, cross-check against production codes such as CAMB or CLASS, Gadget or RAMSES, and PArthENoPE.

---

## Project layout

```
index.html              the dashboard
tests.html              in-browser physics checks
css/style.css           themes and layout
js/cosmo.js             background cosmology, distances, growth, P(k), CMB, FFTs
js/darkphys.js          dark-matter physics (disk, NFW, MOND, relic density)
js/refs.js              bibliography and "For scientists" boxes
js/ui.js                shared controls, themes, panel registry
js/panels/*.js          one file per tab
js/vendor/              Plotly and KaTeX, bundled for offline use
verification/           verify.py, requirements.txt and the generated report
docs/                   screenshot used in this README
```

## Libraries

Plotly.js (charts), KaTeX (equations), and, for verification only, Python with NumPy, SciPy, Astropy and Playwright.
