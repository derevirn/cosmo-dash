/* Overview / "Start here": the story of the universe and a glossary, for newcomers. */
(() => {
  const P = { id: 'overview', title: 'Start here' };
  const STORY = [
    ['expansion', 'all of time', 'Expansion', 'Space keeps stretching. Radiation, matter and dark energy take turns controlling how fast.'],
    ['distances', 'today', 'Measuring the cosmos', 'Exploding stars and other "standard candles" let us measure distance and track the expansion history.'],
    ['darkmatter', 'since the beginning', 'Dark matter', 'Invisible matter, about five times more abundant than atoms, whose gravity holds galaxies together and gave structure a head start. We have only seen it through gravity so far.'],
    ['darkenergy', '~9 billion years →', 'Dark energy takes over', 'Roughly 5 billion years ago the expansion began to speed up, driven by something we call dark energy, and we don\'t yet know what it is.'],
    ['bbn', '1 s – 20 min', 'Big Bang nucleosynthesis', 'The universe is a nuclear furnace. Protons and neutrons fuse into helium, deuterium and a pinch of lithium, in amounts we can still measure today.'],
    ['cmb', '380,000 years', 'The cosmic microwave background', 'Atoms form and light is set free. That first light still reaches us as a faint microwave glow carrying a snapshot of the infant universe.'],
    ['inflation', '10⁻³⁶ s', 'Cosmic inflation', 'A burst of near-instant, exponential expansion stretches a microscopic patch of space to enormous size. Quantum jitters become the seeds of all future structure.'],
    ['structure', '100 million years →', 'Gravity builds structure', 'Gravity amplifies the tiny seed ripples into clumps, simulated here in 3D.'],
    ['web', 'today', 'The cosmic web', 'Matter ends up in a vast network of filaments and sheets around giant empty voids, with galaxy clusters at the knots.'],
    ['gw', 'since 2015', 'Gravitational-wave cosmology', 'Colliding black holes ripple spacetime, and those ripples give a brand-new, independent way to measure how fast the universe expands. Inflation should also have left a faint gravitational-wave background.'],
  ];
  const GLOSS = [
    ['Redshift (z)', 'How much light has been stretched on its journey. Higher z means farther away and further back in time.'],
    ['Scale factor (a)', 'The relative size of the universe. a = 1 today; a = 0.5 when all distances were half as big (z = 1).'],
    ['Hubble constant (H₀)', 'The present expansion rate: ~68–73 km/s of recession per megaparsec of distance.'],
    ['Megaparsec (Mpc)', 'About 3.26 million light-years.'],
    ['Dark matter', 'Invisible matter that pulls with gravity but doesn\'t shine. About 5× more than ordinary matter.'],
    ['Dark energy', 'The unknown cause of accelerating expansion. About 70% of today\'s energy budget.'],
    ['Ω (omega)', 'A fraction of the universe\'s total energy budget (Ω_m for matter, Ω_Λ for dark energy, …). They add up to 1 in a flat universe.'],
    ['Flat / open / closed', 'The geometry of space. Flat means parallel lines stay parallel. Our universe is flat to within about 0.2%.'],
  ];
  P.init = (root) => {
    root.innerHTML = `
      <h2>Welcome: a tour of the universe in eleven interactive pages</h2>
      <p class="lead">This dashboard lets you experiment with the physics of the entire universe, from its first split-second to its far future. You don't need any background: every page begins with a short explanation, and every chart has a "How to read this" note. You can hide those once you're comfortable with the 💡 button in the top bar.</p>
      <div class="row c2">
        <div class="card"><h3>A tour of the universe (click any step)</h3><div class="sub">Steps follow the tab order, the way a cosmology course introduces the topics.</div>
          <div class="tl">${STORY.map(s => `<div data-go="${s[0]}"><b>${s[2]}</b><p>${s[3]}</p></div>`).join('')}</div></div>
        <div style="display:grid;gap:14px;align-content:start">
          <div class="card"><h3>How to use the dashboard</h3>
            <div style="font-size:13.5px;line-height:1.6">
              <p style="margin:4px 0"><b>1. Pick a universe.</b> The panel on the left sets the ingredients (matter, dark energy, expansion rate…). Every page reacts instantly. Try the five reference universes below.</p>
              <p style="margin:4px 0"><b>2. Explore a page.</b> Each tab covers one chapter. Use its own sliders and buttons, hover over plots to read values.</p>
              <p style="margin:4px 0"><b>3. Compare.</b> Dashed grey lines usually show a reference universe so you can see what changed.</p>
              <p style="margin:4px 0"><b>4. Switch themes.</b> Use the button in the top bar for light or dark mode.</p></div></div>
          <div class="card"><h3>The five reference universes (left panel presets)</h3>
            <div class="sub">Each button on the left loads one of these. Pages then show how that universe behaves.</div>
            <div class="ref" id="ov_ref">${Object.entries(UI.PRESETS).map(([n, pr]) => `<div data-preset="${n}"><b>${n}</b><p>${pr.desc}</p><button class="btn">Load this universe</button></div>`).join('')}</div></div>
        </div>
      </div>
      <div class="row c2" style="align-items:start">
        <div class="card"><h3>Mini-glossary</h3><dl class="gloss">${GLOSS.map(g => `<dt>${g[0]}</dt><dd>${g[1]}</dd>`).join('')}</dl></div>
        <div class="card"><h3>What's real and what's simplified?</h3>
            <div class="note" style="font-size:12.5px;line-height:1.55">Expansion, distances, growth of structure, the matter power spectrum and the n/p freeze-out in BBN use real equations. The CMB peaks, N-body gravity (coarse 32³), the dark-matter galaxy model (a single disk plus a spherical halo, synthetic data, a schematic cluster collision, and a constant-g* thermal relic),, the cosmic-web classification (Zel'dovich approximation), gravitational-wave waveforms and detector curves, and the BBN abundance of D, ³He and ⁷Li are <b>simplified models</b> that capture the right behaviour but aren't research-grade. Each panel says which is which. "Synthetic" data are generated from a model, not real observations.</div></div>
      </div>`;
    root.querySelectorAll('[data-preset] button').forEach(b => b.onclick = () => { UI.applyPreset(b.parentElement.dataset.preset); P.render(); });
    root.querySelectorAll('[data-go]').forEach(d => d.onclick = () => UI.go(d.dataset.go));
  };
  P.render = () => { const a = UI.activePreset(); document.querySelectorAll('#ov_ref > div').forEach(d => d.classList.toggle('active', d.dataset.preset === a)); };
  UI.register(P);
})();
