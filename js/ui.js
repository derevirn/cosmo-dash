/* Shell: shared state, sliders, presets, tabs, theme, Plotly helpers. */
const UI = (() => {
  // categorical palette, in fixed order (validated dark / light variants)
  const PAL = {
    dark: ['#338ced', '#e76624', '#00a888', '#d28e05', '#e24d8b', '#0aac23', '#9887ef', '#eb6263'],
    light: ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#008a17', '#6a4ce2', '#ec4647'],
  };
  const THEMES = {
    dark: { txt: '#efefef', txt2: '#9c9c9c', grid: '#2a2e35', axis: '#3a3f48', surf: '#191919', tipbg: '#22252b', ref: '#9c9c9c' },
    light: { txt: '#191919', txt2: '#666666', grid: '#e4e6ea', axis: '#c5c9d0', surf: '#ffffff', tipbg: '#ffffff', ref: '#808080' },
  };
  const COL = PAL.dark.slice();           // mutated in place on theme change, so panels can read UI.COL[i] at render time
  const T = { ...THEMES.dark, name: 'dark' };
  const state = { ...Cosmo.PLANCK };
  const panels = [];
  let current = null, pending = false;

  const PRESETS = {
    'Planck ΛCDM': { vals: { ...Cosmo.PLANCK }, desc: 'Our universe, as best measured: ~5% atoms, ~26% dark matter, ~69% dark energy, flat space. Expansion slowed for billions of years, then began speeding up about 5 billion years ago.' },
    'Einstein–de Sitter': { vals: { Om: 1, OL: 0, Or: 0 }, desc: 'The simplest textbook universe: flat and made only of matter. Gravity always wins, so expansion keeps slowing but never stops. It is a useful baseline, and it is too young (9.6 billion years) to match what we observe.' },
    'Open (Ωm=0.3)': { vals: { Om: 0.3, OL: 0, Or: 0 }, desc: 'Not enough matter to flatten space: it curves like a saddle (hyperbolic) and expands forever. It fits many measurements of matter alone, but fails the supernova data and the CMB peak positions.' },
    'Closed (Ωm=2)': { vals: { Om: 2, OL: 0, Or: 0 }, desc: 'So much matter that space curves back on itself like a sphere. Expansion halts and reverses, ending in a "Big Crunch". Try it on the Expansion tab.' },
    'Evolving DE (DESI-like)': { vals: { ...Cosmo.PLANCK, H0: 67.4, Om: 0.316, OL: 1 - 0.316 - 9e-5, w: -0.73, wa: -1.05 }, desc: 'Dark energy that changes over time instead of staying constant (w₀ = −0.73, wₐ = −1.05, an illustrative point in the region preferred by recent fits). Combined galaxy, CMB and supernova data hint at this at the 2.5–3.9σ level depending on the datasets, which is not yet conclusive.' },
  };
  const SLIDERS = [
    { k: 'H0', label: 'H<sub>0</sub>', name: 'Hubble constant', unit: 'km/s/Mpc', min: 40, max: 100, step: 0.1, fmt: v => v.toFixed(1), help: 'How fast space is expanding today. A galaxy 1 Mpc (3.3 million light-years) away recedes at H₀ km/s.' },
    { k: 'Om', label: 'Ω<sub>m</sub>', name: 'Matter', unit: '', min: 0, max: 2.5, step: 0.005, fmt: v => v.toFixed(3), help: 'Fraction of the cosmic energy budget in matter (mostly invisible dark matter). Its gravity slows expansion and builds galaxies.' },
    { k: 'OL', label: 'Ω<sub>Λ</sub>', name: 'Dark energy', unit: '', min: 0, max: 2, step: 0.005, fmt: v => v.toFixed(3), help: 'Fraction in dark energy, the mysterious stuff that makes expansion speed up.' },
    { k: 'w', label: 'w<sub>0</sub>', name: 'Dark-energy pressure', unit: '', min: -2, max: -0.4, step: 0.01, fmt: v => v.toFixed(2), help: 'Dark energy "stiffness" today. −1 is a true cosmological constant; below −1 ("phantom") it grows over time.' },
    { k: 'wa', label: 'w<sub>a</sub>', name: 'Dark-energy evolution', unit: '', min: -3, max: 2, step: 0.01, fmt: v => v.toFixed(2), help: 'How w changes with time: w(a) = w₀ + wₐ(1−a). Zero means dark energy never changes.' },
    { k: 'Or', label: 'Ω<sub>r</sub>', name: 'Radiation', unit: '', min: 0, max: 0.01, step: 0.00005, fmt: v => v.toExponential(1), help: 'Light and neutrinos. Tiny today but it dominated the first ~50,000 years.' },
    { k: 'Ob', label: 'Ω<sub>b</sub>', name: 'Baryons (atoms)', unit: '', min: 0.01, max: 0.15, step: 0.001, fmt: v => v.toFixed(3), help: 'Ordinary atoms-stuff (protons, neutrons): only ~5% of the universe. Sets the CMB peaks and the amount of helium and deuterium.' },
  ];

  const $ = (sel, root = document) => root.querySelector(sel);
  function el(html) { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; }

  /* ---------- theme & preferences ---------- */
  function applyTheme(name, rerender) {
    Object.assign(T, THEMES[name], { name });
    PAL[name].forEach((c, i) => COL[i] = c);
    document.documentElement.dataset.theme = name;
    try { localStorage.setItem('cosmo-theme-v3', name); } catch (e) { }
    const b = $('#themeBtn'); if (b) b.innerHTML = name === 'dark' ? '<span class="ico">☀</span><span class="lbl"> Light mode</span>' : '<span class="ico">🌙</span><span class="lbl"> Dark mode</span>';
    if (rerender && current) current.render(state);
  }
  function applyExplain(on) {
    document.body.classList.toggle('noplain', !on);
    try { localStorage.setItem('cosmo-explain-v3', on ? '1' : '0'); } catch (e) { }
    const b = $('#explainBtn'); if (b) { b.innerHTML = '<span class="ico">💡</span><span class="lbl"> Explanations: ' + (on ? 'on' : 'off') + '</span>'; b.classList.toggle('on', on); }
  }

  function buildSide() {
    const pb = $('#presets');
    for (const [name, pr] of Object.entries(PRESETS)) {
      const b = el(`<button class="btn">${name}</button>`);
      b.onclick = () => applyPreset(name);
      pb.appendChild(b);
    }
    activePreset = 'Planck ΛCDM';
    const hint = $('#presetHint'); if (hint) hint.querySelector('a').onclick = e => { e.preventDefault(); go('overview'); };
    const sl = $('#sliders');
    for (const s of SLIDERS) {
      const c = el(`<div class="ctrl"><label><span class="sym">${s.label}</span><span class="nm">${s.name}</span><b><span id="v_${s.k}"></span>${s.unit ? `<span class="unit">${s.unit}</span>` : ''}</b></label>
        <input type="range" id="r_${s.k}" min="${s.min}" max="${s.max}" step="${s.step}">
        <div class="plain help">${s.help}</div></div>`);
      sl.appendChild(c);
      $('#r_' + s.k, c).addEventListener('input', e => { state[s.k] = +e.target.value; activePreset = null; syncSliders(true); changed(); });
    }
    syncSliders();
    $('#sideBtn').onclick = () => { const o = document.body.classList.toggle('side-open'); $('#sideBtn').textContent = o ? '⚙ Universe ▴' : '⚙ Universe ▾'; };
    $('#themeBtn').onclick = () => applyTheme(T.name === 'dark' ? 'light' : 'dark', true);
    $('#explainBtn').onclick = () => applyExplain(document.body.classList.contains('noplain'));
  }
  let activePreset = null;
  function applyPreset(name) {
    const vals = PRESETS[name].vals;
    Object.assign(state, Cosmo.PLANCK, vals); if (vals.Om !== undefined && vals.OL === undefined) state.OL = 0;
    activePreset = name; syncSliders(); changed();
  }
  function syncSliders(skipInput) {
    for (const s of SLIDERS) {
      $('#v_' + s.k).textContent = s.fmt(state[s.k]);
      if (!skipInput) $('#r_' + s.k).value = state[s.k];
    }
    const ok = Cosmo.Ok(state);
    $('#okv').textContent = ok.toFixed(3);
    $('#geom').textContent = Math.abs(ok) < 0.003 ? 'flat' : ok > 0 ? 'open (hyperbolic)' : 'closed (spherical)';
  }

  // debounced redraw of the visible panel
  function changed() {
    if (pending) return; pending = true;
    requestAnimationFrame(() => { pending = false; if (current) current.render(state); });
  }

  /* ---------- Plotly helpers ---------- */
  function layout(extra = {}) {
    const ax = { gridcolor: T.grid, zerolinecolor: T.axis, linecolor: T.axis, tickfont: { color: T.txt2, size: 11 },
      titlefont: { color: T.txt2, size: 12 }, automargin: true };
    const l = {
      paper_bgcolor: 'rgba(0,0,0,0)', plot_bgcolor: 'rgba(0,0,0,0)', font: { color: T.txt, size: 12 },
      margin: { l: 56, r: 14, t: 8, b: 44 }, xaxis: { ...ax }, yaxis: { ...ax },
      legend: { orientation: 'h', y: 1.12, x: 0, font: { size: 11, color: T.txt2 }, bgcolor: 'rgba(0,0,0,0)' },
      hovermode: 'closest', hoverlabel: { bgcolor: T.tipbg, bordercolor: T.axis, font: { color: T.txt } },
    };
    for (const k of Object.keys(extra)) {
      if ((k === 'xaxis' || k === 'yaxis' || /^[xy]axis\d$/.test(k))) l[k] = { ...ax, ...(l[k] || {}), ...extra[k] };
      else l[k] = extra[k];
    }
    return l;
  }
  function plot(div, data, extra) {
    if (typeof div === 'string') div = document.getElementById(div);
    const L = layout(extra);
    if (window.innerWidth < 600 && !(extra && extra.margin)) {                 // phones: put the legend above the plot, with room for its wrapped rows
      const n = data.filter(t => t.showlegend !== false && t.name && t.type !== 'pie').length;
      L.margin = { ...L.margin, t: 12 + 17 * Math.ceil(n / 2) }; L.legend = { ...L.legend, y: 1.0, yanchor: 'bottom' };
    }
    return Plotly.react(div, data, L, { displayModeBar: false, responsive: true });
  }

  /* ---------- panel registry ---------- */
  function register(p) { panels.push(p); }
  function show(id) {
    if (current && current.hide) current.hide();
    current = panels.find(p => p.id === id);
    document.querySelectorAll('.panel').forEach(d => d.classList.toggle('active', d.id === 'panel_' + id));
    document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('active', b.dataset.id === id));
    history.replaceState(null, '', '#' + id);
    $('#main').scrollTop = 0; window.scrollTo(0, 0);
    requestAnimationFrame(() => {
      current.render(state);
      if (current.show) current.show(state);
      current.el.querySelectorAll('.plot').forEach(d => d.data && Plotly.Plots.resize(d));
    });
  }
  function start() {
    let theme = 'light', ex = '0';
    try { theme = localStorage.getItem('cosmo-theme-v3') || 'light'; ex = localStorage.getItem('cosmo-explain-v3') ?? '0'; } catch (e) { }
    buildSide(); applyTheme(theme, false); applyExplain(ex === '1');
    const main = $('#main'), tabs = $('#tabs');
    for (const p of panels) {
      const d = el(`<section class="panel" id="panel_${p.id}"></section>`);
      main.appendChild(d); p.el = d; p.init(d, state);
      if (typeof Refs !== 'undefined') Refs.apply(d, p.id);
      const b = el(`<button data-id="${p.id}">${p.title}</button>`);
      b.onclick = () => show(p.id); tabs.appendChild(b);
    }
    window.addEventListener('resize', () => current && current.el.querySelectorAll('.plot').forEach(d => d.data && Plotly.Plots.resize(d)));
    const id = location.hash.slice(1);
    show(panels.some(p => p.id === id) ? id : panels[0].id);
  }
  function go(id) { show(id); }

  // small helpers for panels
  function ctrl(id, label, min, max, step, val, fmt, onInput) {
    const c = el(`<div class="ctrl"><label>${label}<b></b></label><input type="range" min="${min}" max="${max}" step="${step}" value="${val}"></div>`);
    const inp = c.querySelector('input'), out = c.querySelector('b');
    const upd = () => { out.textContent = fmt(+inp.value); };
    inp.addEventListener('input', () => { upd(); onInput(+inp.value); }); upd();
    c.set = v => { inp.value = v; upd(); }; c.get = () => +inp.value;
    return c;
  }
  const stat = (k, v, u = '') => `<div class="stat"><div class="k">${k}</div><div class="v">${v}<span class="u"> ${u}</span></div></div>`;

  return { COL, T, state, panels, PRESETS, applyPreset, activePreset: () => activePreset, register, start, go, plot, layout, ctrl, stat, el, changed,
    get TXT() { return T.txt; }, get TXT2() { return T.txt2; }, get GRID() { return T.grid; } };
})();
