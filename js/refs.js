/* Bibliography (IEEE style). Every entry carries a link (DOI, arXiv, ADS or ISBN catalogue).
   Citations are numbered globally across the whole dashboard, in order of first appearance (tab order, then reading order). */
const Refs = (() => {
  const doi = d => 'https://doi.org/' + d;
  const isbn = n => 'https://openlibrary.org/isbn/' + n;
  const B = {
    planck18: ['Planck Collaboration, "Planck 2018 results. VI. Cosmological parameters," <i>Astron. Astrophys.</i>, vol. 641, p. A6, 2020.', doi('10.1051/0004-6361/201833910'), 'doi:10.1051/0004-6361/201833910'],
    planck18x: ['Planck Collaboration, "Planck 2018 results. X. Constraints on inflation," <i>Astron. Astrophys.</i>, vol. 641, p. A10, 2020.', doi('10.1051/0004-6361/201833887'), 'doi:10.1051/0004-6361/201833887'],
    hogg: ['D. W. Hogg, "Distance measures in cosmology," arXiv:astro-ph/9905116, 1999.', 'https://arxiv.org/abs/astro-ph/9905116', 'arXiv:astro-ph/9905116'],
    weinberg: ['S. Weinberg, <i>Cosmology</i>. Oxford, U.K.: Oxford Univ. Press, 2008.', isbn('9780198526827'), 'ISBN 978-0-19-852682-7'],
    eh98: ['D. J. Eisenstein and W. Hu, "Baryonic features in the matter transfer function," <i>Astrophys. J.</i>, vol. 496, no. 2, pp. 605–614, 1998.', doi('10.1086/305424'), 'doi:10.1086/305424'],
    eh99: ['D. J. Eisenstein and W. Hu, "Power spectra for cold dark matter and its variants," <i>Astrophys. J.</i>, vol. 511, no. 1, pp. 5–15, 1999.', doi('10.1086/306640'), 'doi:10.1086/306640'],
    hudod: ['W. Hu and S. Dodelson, "Cosmic microwave background anisotropies," <i>Annu. Rev. Astron. Astrophys.</i>, vol. 40, pp. 171–216, 2002.', doi('10.1146/annurev.astro.40.060401.093926'), 'doi:10.1146/annurev.astro.40.060401.093926'],
    fixsen: ['D. J. Fixsen, "The temperature of the cosmic microwave background," <i>Astrophys. J.</i>, vol. 707, no. 2, pp. 916–920, 2009.', doi('10.1088/0004-637X/707/2/916'), 'doi:10.1088/0004-637X/707/2/916'],
    riess98: ['A. G. Riess <i>et al.</i>, "Observational evidence from supernovae for an accelerating universe and a cosmological constant," <i>Astron. J.</i>, vol. 116, no. 3, pp. 1009–1038, 1998.', doi('10.1086/300499'), 'doi:10.1086/300499'],
    perl99: ['S. Perlmutter <i>et al.</i>, "Measurements of Ω and Λ from 42 high-redshift supernovae," <i>Astrophys. J.</i>, vol. 517, no. 2, pp. 565–586, 1999.', doi('10.1086/307221'), 'doi:10.1086/307221'],
    riess22: ['A. G. Riess <i>et al.</i>, "A comprehensive measurement of the local value of the Hubble constant with 1 km s<sup>−1</sup> Mpc<sup>−1</sup> uncertainty from the Hubble Space Telescope and the SH0ES team," <i>Astrophys. J. Lett.</i>, vol. 934, no. 1, p. L7, 2022.', doi('10.3847/2041-8213/ac5c5b'), 'doi:10.3847/2041-8213/ac5c5b'],
    cpl1: ['M. Chevallier and D. Polarski, "Accelerating universes with scaling dark matter," <i>Int. J. Mod. Phys. D</i>, vol. 10, no. 2, pp. 213–223, 2001.', doi('10.1142/S0218271801000822'), 'doi:10.1142/S0218271801000822'],
    cpl2: ['E. V. Linder, "Exploring the expansion history of the universe," <i>Phys. Rev. Lett.</i>, vol. 90, no. 9, p. 091301, 2003.', doi('10.1103/PhysRevLett.90.091301'), 'doi:10.1103/PhysRevLett.90.091301'],
    desi: ['DESI Collaboration, "DESI 2024 VI: Cosmological constraints from the measurements of baryon acoustic oscillations," <i>J. Cosmol. Astropart. Phys.</i>, vol. 2025, no. 2, p. 021, 2025.', doi('10.1088/1475-7516/2025/02/021'), 'doi:10.1088/1475-7516/2025/02/021'],
    ratra: ['B. Ratra and P. J. E. Peebles, "Cosmological consequences of a rolling homogeneous scalar field," <i>Phys. Rev. D</i>, vol. 37, no. 12, pp. 3406–3427, 1988.', doi('10.1103/PhysRevD.37.3406'), 'doi:10.1103/PhysRevD.37.3406'],
    carroll: ['S. M. Carroll, W. H. Press, and E. L. Turner, "The cosmological constant," <i>Annu. Rev. Astron. Astrophys.</i>, vol. 30, pp. 499–542, 1992.', doi('10.1146/annurev.aa.30.090192.002435'), 'doi:10.1146/annurev.aa.30.090192.002435'],
    guth: ['A. H. Guth, "Inflationary universe: A possible solution to the horizon and flatness problems," <i>Phys. Rev. D</i>, vol. 23, no. 2, pp. 347–356, 1981.', doi('10.1103/PhysRevD.23.347'), 'doi:10.1103/PhysRevD.23.347'],
    staro: ['A. A. Starobinsky, "A new type of isotropic cosmological models without singularity," <i>Phys. Lett. B</i>, vol. 91, no. 1, pp. 99–102, 1980.', doi('10.1016/0370-2693(80)90670-X'), 'doi:10.1016/0370-2693(80)90670-X'],
    freese: ['K. Freese, J. A. Frieman, and A. V. Olinto, "Natural inflation with pseudo-Nambu-Goldstone bosons," <i>Phys. Rev. Lett.</i>, vol. 65, no. 26, pp. 3233–3236, 1990.', doi('10.1103/PhysRevLett.65.3233'), 'doi:10.1103/PhysRevLett.65.3233'],
    linde83: ['A. D. Linde, "Chaotic inflation," <i>Phys. Lett. B</i>, vol. 129, no. 3–4, pp. 177–181, 1983.', doi('10.1016/0370-2693(83)90837-7'), 'doi:10.1016/0370-2693(83)90837-7'],
    rubin: ['V. C. Rubin, W. K. Ford, Jr., and N. Thonnard, "Rotational properties of 21 SC galaxies with a large range of luminosities and radii, from NGC 4605 (R = 4 kpc) to UGC 2885 (R = 122 kpc)," <i>Astrophys. J.</i>, vol. 238, pp. 471–487, 1980.', doi('10.1086/158003'), 'doi:10.1086/158003'],
    zwicky33: ['F. Zwicky, "Die Rotverschiebung von extragalaktischen Nebeln," <i>Helv. Phys. Acta</i>, vol. 6, pp. 110–127, 1933.', 'https://ui.adsabs.harvard.edu/abs/1933AcHPh...6..110Z', 'ADS 1933AcHPh...6..110Z'],
    freeman: ['K. C. Freeman, "On the disks of spiral and S0 galaxies," <i>Astrophys. J.</i>, vol. 160, pp. 811–830, 1970.', doi('10.1086/150474'), 'doi:10.1086/150474'],
    nfw: ['J. F. Navarro, C. S. Frenk, and S. D. M. White, "A universal density profile from hierarchical clustering," <i>Astrophys. J.</i>, vol. 490, no. 2, pp. 493–508, 1997.', doi('10.1086/304888'), 'doi:10.1086/304888'],
    milgrom: ['M. Milgrom, "A modification of the Newtonian dynamics as a possible alternative to the hidden mass hypothesis," <i>Astrophys. J.</i>, vol. 270, pp. 365–370, 1983.', doi('10.1086/161130'), 'doi:10.1086/161130'],
    clowe: ['D. Clowe <i>et al.</i>, "A direct empirical proof of the existence of dark matter," <i>Astrophys. J. Lett.</i>, vol. 648, no. 2, pp. L109–L113, 2006.', doi('10.1086/508162'), 'doi:10.1086/508162'],
    bertone: ['G. Bertone, D. Hooper, and J. Silk, "Particle dark matter: Evidence, candidates and constraints," <i>Phys. Rep.</i>, vol. 405, no. 5–6, pp. 279–390, 2005.', doi('10.1016/j.physrep.2004.08.031'), 'doi:10.1016/j.physrep.2004.08.031'],
    steigman: ['G. Steigman, B. Dasgupta, and J. F. Beacom, "Precise relic WIMP abundance and its impact on searches for dark matter annihilation," <i>Phys. Rev. D</i>, vol. 86, no. 2, p. 023506, 2012.', doi('10.1103/PhysRevD.86.023506'), 'doi:10.1103/PhysRevD.86.023506'],
    kolb: ['E. W. Kolb and M. S. Turner, <i>The Early Universe</i>. Reading, MA, USA: Addison-Wesley, 1990.', isbn('9780201626742'), 'ISBN 978-0-201-62674-2'],
    ll: ['A. R. Liddle and D. H. Lyth, <i>Cosmological Inflation and Large-Scale Structure</i>. Cambridge, U.K.: Cambridge Univ. Press, 2000.', isbn('9780521575980'), 'ISBN 978-0-521-57598-0'],
    bk18: ['P. A. R. Ade <i>et al.</i> (BICEP/Keck Collaboration), "Improved constraints on primordial gravitational waves using Planck, WMAP, and BICEP/Keck observations through the 2018 observing season," <i>Phys. Rev. Lett.</i>, vol. 127, no. 15, p. 151301, 2021.', doi('10.1103/PhysRevLett.127.151301'), 'doi:10.1103/PhysRevLett.127.151301'],
    abg: ['R. A. Alpher, H. Bethe, and G. Gamow, "The origin of chemical elements," <i>Phys. Rev.</i>, vol. 73, no. 7, pp. 803–804, 1948.', doi('10.1103/PhysRev.73.803'), 'doi:10.1103/PhysRev.73.803'],
    cyburt: ['R. H. Cyburt, B. D. Fields, K. A. Olive, and T.-H. Yeh, "Big bang nucleosynthesis: Present status," <i>Rev. Mod. Phys.</i>, vol. 88, no. 1, p. 015004, 2016.', doi('10.1103/RevModPhys.88.015004'), 'doi:10.1103/RevModPhys.88.015004'],
    cooke: ['R. J. Cooke, M. Pettini, and C. C. Steidel, "One percent determination of the primordial deuterium abundance," <i>Astrophys. J.</i>, vol. 855, no. 2, p. 102, 2018.', doi('10.3847/1538-4357/aaab53'), 'doi:10.3847/1538-4357/aaab53'],
    zeld: ['Ya. B. Zel\'dovich, "Gravitational instability: An approximate theory for large density perturbations," <i>Astron. Astrophys.</i>, vol. 5, pp. 84–89, 1970.', 'https://ui.adsabs.harvard.edu/abs/1970A&A.....5...84Z', 'ADS 1970A&amp;A.....5...84Z'],
    he81: ['R. W. Hockney and J. W. Eastwood, <i>Computer Simulation Using Particles</i>. New York, NY, USA: McGraw-Hill, 1981.', isbn('9780070291089'), 'ISBN 978-0-07-029108-9'],
    peebles: ['P. J. E. Peebles, <i>The Large-Scale Structure of the Universe</i>. Princeton, NJ, USA: Princeton Univ. Press, 1980.', isbn('9780691082400'), 'ISBN 978-0-691-08240-0'],
    bond: ['J. R. Bond, L. Kofman, and D. Pogosyan, "How filaments of galaxies are woven into the cosmic web," <i>Nature</i>, vol. 380, pp. 603–606, 1996.', doi('10.1038/380603a0'), 'doi:10.1038/380603a0'],
    fr09: ['J. E. Forero-Romero, Y. Hoffman, S. Gottlöber, A. Klypin, and G. Yepes, "A dynamical classification of the cosmic web," <i>Mon. Not. R. Astron. Soc.</i>, vol. 396, no. 3, pp. 1815–1824, 2009.', doi('10.1111/j.1365-2966.2009.14885.x'), 'doi:10.1111/j.1365-2966.2009.14885.x'],
    st99: ['R. K. Sheth and G. Tormen, "Large-scale bias and the peak background split," <i>Mon. Not. R. Astron. Soc.</i>, vol. 308, no. 1, pp. 119–126, 1999.', doi('10.1046/j.1365-8711.1999.02692.x'), 'doi:10.1046/j.1365-8711.1999.02692.x'],
    schutz: ['B. F. Schutz, "Determining the Hubble constant from gravitational wave observations," <i>Nature</i>, vol. 323, pp. 310–311, 1986.', doi('10.1038/323310a0'), 'doi:10.1038/323310a0'],
    gw170817: ['B. P. Abbott <i>et al.</i>, "A gravitational-wave standard siren measurement of the Hubble constant," <i>Nature</i>, vol. 551, pp. 85–88, 2017.', doi('10.1038/nature24471'), 'doi:10.1038/nature24471'],
    gw150914: ['B. P. Abbott <i>et al.</i>, "Observation of gravitational waves from a binary black hole merger," <i>Phys. Rev. Lett.</i>, vol. 116, no. 6, p. 061102, 2016.', doi('10.1103/PhysRevLett.116.061102'), 'doi:10.1103/PhysRevLett.116.061102'],
    maggiore: ['M. Maggiore, <i>Gravitational Waves, Vol. 1: Theory and Experiments</i>. Oxford, U.K.: Oxford Univ. Press, 2007.', isbn('9780198570745'), 'ISBN 978-0-19-857074-5'],
    caprini: ['C. Caprini and D. G. Figueroa, "Cosmological backgrounds of gravitational waves," <i>Class. Quantum Grav.</i>, vol. 35, no. 16, p. 163001, 2018.', doi('10.1088/1361-6382/aac608'), 'doi:10.1088/1361-6382/aac608'],
    moore: ['C. J. Moore, R. H. Cole, and C. P. L. Berry, "Gravitational-wave sensitivity curves," <i>Class. Quantum Grav.</i>, vol. 32, no. 1, p. 015014, 2015.', doi('10.1088/0264-9381/32/1/015014'), 'doi:10.1088/0264-9381/32/1/015014'],
    eds32: ['A. Einstein and W. de Sitter, "On the relation between the expansion and the mean density of the universe," <i>Proc. Natl. Acad. Sci. U.S.A.</i>, vol. 18, no. 3, pp. 213–214, 1932.', doi('10.1073/pnas.18.3.213'), 'doi:10.1073/pnas.18.3.213'],
    fried22: ['A. Friedmann, "Über die Krümmung des Raumes," <i>Z. Phys.</i>, vol. 10, no. 1, pp. 377–386, 1922.', doi('10.1007/BF01332580'), 'doi:10.1007/BF01332580'],
    fried24: ['A. Friedmann, "Über die Möglichkeit einer Welt mit konstanter negativer Krümmung des Raumes," <i>Z. Phys.</i>, vol. 21, no. 1, pp. 326–332, 1924.', doi('10.1007/BF01328280'), 'doi:10.1007/BF01328280'],
  };
  const plain = k => B[k][0].replace(/<[^>]+>/g, '');

  /* ---- "For scientists" blocks. Math is LaTeX (KaTeX); [@key] becomes an inline numbered citation. ---- */
  const SCI = {
    overview: String.raw`<p>All background quantities follow from the Friedmann equation for a possibly curved universe with CPL dark energy [@weinberg][@cpl1][@cpl2]:
      \[E^2(a)=\Omega_r a^{-4}+\Omega_m a^{-3}+\Omega_k a^{-2}+\Omega_{\rm DE}\,f(a).\]
      Default parameters are rounded values close to the Planck results [@planck18]; distance definitions follow [@hogg]. Calculations are checked against astropy and scipy in <a href="verification/report.html" target="_blank">the verification report</a>, and approximate components are listed in the "what's real and what's simplified" card.</p>`,
    expansion: String.raw`<p><b>Equations.</b> With \(\Omega_k=1-\Omega_m-\Omega_\Lambda-\Omega_r\) [@weinberg],
      \[E^2(a)=\Omega_r a^{-4}+\Omega_m a^{-3}+\Omega_k a^{-2}+\Omega_{\rm DE}f(a).\]
      Dark energy follows the CPL form [@cpl1][@cpl2]
      \[w(a)=w_0+w_a(1-a),\qquad f(a)=a^{-3(1+w_0+w_a)}\,e^{-3w_a(1-a)},\]
      and the deceleration parameter is \(q=-1-\mathrm{d}\ln E/\mathrm{d}\ln a\).</p>
      <p><b>Numerics.</b> \(t(a)=H_0^{-1}\!\int \mathrm{d}a/(aE)\), by the trapezoid rule in \(\ln a\) (1500 points); closed models are continued past turnaround by time symmetry. <b>Assumptions:</b> \(\Omega_r\) is constant (no change in \(g_*\), no massive neutrinos) and dark energy is homogeneous. The fate-of-the-universe classification is the standard one [@carroll]. Ages agree with scipy quadrature to ≲ 0.2 %.</p>`,
    distances: String.raw`<p><b>Equations</b> [@hogg]. With \(D_H=c/H_0\):
      \[D_C=D_H\!\int_0^z\!\frac{\mathrm{d}z'}{E(z')},\quad D_M=\frac{D_H}{\sqrt{|\Omega_k|}}\,\mathrm{sinh}\Big(\sqrt{|\Omega_k|}\,\frac{D_C}{D_H}\Big)\ \ (\mathrm{sin}\text{ for }\Omega_k<0),\]
      \[D_L=(1+z)D_M,\quad D_A=\frac{D_M}{1+z},\quad \mu=5\log_{10}\!\frac{D_L}{\rm Mpc}+25,\quad t_{\rm lb}=\frac1{H_0}\!\int_0^z\!\frac{\mathrm{d}z'}{(1+z')E(z')}.\]</p>
      <p><b>Data.</b> The supernova points are <i>synthetic</i> (fiducial model plus Gaussian scatter), mimicking the discovery Hubble diagrams [@riess98][@perl99]. The \(H_0\) comparison contrasts the local distance ladder [@riess22] with the CMB-inferred value [@planck18]. Distances agree with astropy to &lt; 0.01 %.</p>`,
    cmb: String.raw`<p><b>Geometry (physical).</b> The acoustic scale is
      \[\ell_A=\frac{\pi D_M(z_*)}{r_s},\qquad z_*=1090,\qquad r_s=144.4\Big(\frac{\omega_m}{0.1432}\Big)^{-1/4}\Big(\frac{\omega_b}{0.02237}\Big)^{-0.13}\,{\rm Mpc},\]
      where the sound-horizon fit is normalised to [@planck18]. Peaks sit near \(\ell_n\approx\ell_A\,(n-0.27)\), so curvature and \(\Omega_m\) shift them in the right direction and by about the right amount [@hudod].</p>
      <p><b>Spectrum (stylised).</b>
      \[\mathcal D_\ell\;\propto\;\Big[\frac{\delta-\cos(\pi\ell/\ell_A+\varphi)}{1+\delta}\Big]^2 e^{-(\ell/\ell_D)^2}+\text{Sachs–Wolfe plateau},\qquad \ell_D=4.5\,\ell_A,\ \ \delta\propto\omega_b^{0.9}.\]
      This reproduces the qualitative physics (odd/even baryon loading, Silk damping) [@hudod], but <b>peak heights are tuned</b>, not solved from a Boltzmann hierarchy; use CAMB or CLASS for quantitative work. Polarisation and lensing are absent, and the sky patch is a flat-sky Gaussian random field with this spectrum. The blackbody is the Planck law at \(T_0=2.7255\) K [@fixsen].</p>`,
    inflation: String.raw`<p><b>Slow roll</b> (\(M_{\rm Pl}=1\)) [@ll]:
      \[\epsilon=\tfrac12\Big(\frac{V'}{V}\Big)^2,\quad \eta=\frac{V''}{V},\quad n_s=1-6\epsilon+2\eta,\quad r=16\epsilon,\quad \frac{\mathrm{d}\phi}{\mathrm{d}N}=\frac{V'}{V},\]
      with \(N\) the number of e-folds before the end (integrated back from \(\epsilon=1\)). The scale is \(H_{\rm inf}=\pi M_{\rm Pl}\sqrt{A_s r/2}\) with \(A_s=2.1\times10^{-9}\) [@planck18]. The animation integrates the full (non-slow-roll) equation \(\phi''=-(3-\phi'^2/2)\,(\phi'+V'/V)\) in \(N\).</p>
      <p><b>Models:</b> \(\phi^2\) and \(\phi^4\) chaotic inflation [@linde83][@ll], Starobinsky \(R^2\) [@staro], and natural inflation with \(f=7M_{\rm Pl}\) [@freese]. The horizon and flatness motivation is from [@guth]. The observational bands (\(n_s\approx0.965\pm0.004\), \(r<0.036\)) are approximate renderings of [@planck18x][@bk18]. Predictions agree with independent scipy integrations to \(10^{-4}\).</p>`,
    darkmatter: String.raw`<p><b>Evidence.</b> Missing mass in clusters was first inferred from galaxy motions [@zwicky33]; flat galaxy rotation curves followed [@rubin], and a cluster merger separates the lensing mass from the hot gas [@clowe]. The CMB fixes the cold-dark-matter density, \(\Omega_c h^2\approx0.120\) [@planck18]; the dashboard shows \(\Omega_c=\Omega_m-\Omega_b\).</p>
      <p><b>Galaxy model.</b> The stellar disk is an exact exponential disk in its plane [@freeman], with \(\Sigma_0=M_d/2\pi R_d^2\) and \(y=r/2R_d\):
      \[v_d^2(r)=4\pi G\Sigma_0R_d\,y^2\big[I_0(y)K_0(y)-I_1(y)K_1(y)\big].\]
      The halo is NFW [@nfw]:
      \[\rho(r)=\frac{\rho_s}{(r/r_s)(1+r/r_s)^2},\qquad M(<r)=4\pi\rho_s r_s^3\Big[\ln(1+x)-\frac{x}{1+x}\Big],\ x=\frac r{r_s}.\]
      It is parametrised by \(V_{200}\) and the concentration \(c=r_{200}/r_s\): with \(M_{200}=100H_0^2r_{200}^3/G\) one has \(r_{200}=V_{200}/10H_0\) and \(v_h^2=V_{200}^2\,(r_{200}/r)\,m(x)/m(c)\) with \(m(x)=\ln(1+x)-x/(1+x)\). The total speed is \(v^2=v_d^2+v_h^2\). The alternative is MOND [@milgrom]: \(g=\nu(g_N/a_0)\,g_N\) with \(\nu(y)=\tfrac12+\sqrt{\tfrac14+1/y}\) and \(a_0=1.2\times10^{-10}\) m s⁻², giving \(v^4\to GMa_0\) far out.
      <b>Limits:</b> a single stellar disk (no bulge or gas), a spherical halo with no baryonic contraction, a fixed illustrative \(a_0\) and interpolating function; the data points are synthetic. The enclosed-mass chart uses a spherical-equivalent disk. The cluster-collision map is a drawing, not data [@clowe].</p>
      <p><b>Thermal relic</b> [@kolb]. With \(Y=n/s\) and \(x=m/T\), \(\ \dfrac{\mathrm{d}Y}{\mathrm{d}x}=-\dfrac{\lambda}{x^2}\,(Y^2-Y_{\rm eq}^2)\) with \(\lambda=0.264\sqrt{g_*}\,m\,M_{\rm Pl}\langle\sigma v\rangle\) and \(Y_{\rm eq}=0.145\,(g/g_{*})\,x^{3/2}e^{-x}\), solved with a stable implicit step in \(\ln x\). The relic density is \(\Omega h^2\simeq2.74\times10^{8}\,(m/{\rm GeV})\,Y_\infty\). <b>Assumptions:</b> constant \(g_*=90\), \(g=2\), a constant s-wave \(\langle\sigma v\rangle\), no coannihilation or Sommerfeld effects. Precise treatments find \(\langle\sigma v\rangle\approx2\times10^{-26}\ {\rm cm^3\,s^{-1}}\) for \(\Omega h^2=0.12\) [@steigman]; the dashboard lands within about 10 % of that. The candidate list follows the review [@bertone].</p>`,
    bbn: String.raw`<p><b>Weak freeze-out.</b> The neutron fraction obeys
      \[\frac{\mathrm{d}X_n}{\mathrm{d}t}=-\lambda_{np}\,(X_n-X_{\rm eq})-\frac{X_n}{\tau_n},\qquad X_{\rm eq}=\frac1{1+e^{Q/T}},\]
      with \(Q=1.293\) MeV, \(\tau_n=879.4\) s and the massless-electron approximation \(\lambda_{np}=\dfrac{255}{\tau_n x^5}(12+6x+x^2)\), \(x=Q/T\), cut off below 0.4 MeV where the closed form fails. Strictly the relaxation rate is \(\lambda_{np}+\lambda_{pn}=\lambda_{np}(1+e^{-Q/T})\); using \(\lambda_{np}\) alone is a simplification (it makes the freeze-out slightly early, at \(T_{\rm fo}\approx0.6\) MeV against the usual 0.7–0.8 MeV). Time and temperature are related by \(t=1.32\,{\rm s}\,\sqrt{10.75/g_*}\,T_{\rm MeV}^{-2}\), with \(g_*=10.75+1.75\,\Delta N_{\rm eff}\); this is the standard textbook treatment [@weinberg].</p>
      <p><b>Abundances.</b> \(Y_p=2X_n\) at the deuterium-bottleneck temperature (Saha), with the threshold <b>calibrated</b> so that \(Y_p(\eta_{10}=6.1)=0.247\) [@cyburt]. D/H, \(^3\)He/H and \(^7\)Li/H are <b>fitting formulas</b>, not a nuclear network; D/H is compared with the observed value [@cooke]. Known limitation: the sensitivity of \(Y_p\) to the baryon density is only about one third of the true one, whereas the \(\Delta N_{\rm eff}\) sensitivity (≈ +0.012 per species) is close to [@cyburt]. The original idea is [@abg].</p>`,
    darkenergy: String.raw`<p><b>Parametrisation.</b> \(w(a)=w_0+w_a(1-a)\) [@cpl1][@cpl2], with \(\rho_{\rm DE}\propto f(a)\). The observable panels show the distance-modulus difference \(\Delta\mu\) and the growth ratio relative to ΛCDM, where growth solves
      \[\delta''+\big(2+\tfrac{\mathrm{d}\ln E}{\mathrm{d}\ln a}\big)\delta'-\tfrac32\,\Omega_m(a)\,\delta=0\]
      with <i>smooth</i> dark energy (no dark-energy perturbations). Acceleration was discovered with supernovae [@riess98][@perl99].</p>
      <p><b>Quintessence</b> [@ratra]: for \(V=\tfrac12\mu^2\phi^2\) (units \(M_{\rm Pl}=1\))
      \[\phi''+\Big(3+\frac{\mathrm{d}\ln H}{\mathrm{d}\ln a}\Big)\phi'+\frac{V_{,\phi}}{H^2}=0,\]
      integrated in \(\ln a\) with the initial \(\phi\) shot so that \(H(a{=}1)=1\). The CPL fit uses \(w_0=w(1)\), \(w_a=2\,[\,w(\tfrac12)-w_0]\). This is a toy potential, not a fit to data. The marker in the \(w_0\)–\(w_a\) plane is an <b>approximate</b> rendering of the evolving-dark-energy preference reported by [@desi].</p>`,
    structure: String.raw`<p><b>Method.</b> 32³ dark-matter particles on a 32³ mesh: cloud-in-cell mass assignment, FFT Poisson solve
      \[\nabla^2\Phi=\tfrac32\,\Omega_m H_0^2\,\delta/a,\]
      and kick–drift–kick leapfrog in \(\ln a\) [@he81]. Initial conditions use the Zel'dovich displacement \(\mathbf x=\mathbf q+D(a)\,\boldsymbol\Psi(\mathbf q)\), \(\nabla_q\!\cdot\boldsymbol\Psi=-\delta_0\), with the Eisenstein–Hu \(P(k)\) [@zeld][@eh99], normalised to \(\sigma_8\). Linear theory (growth factor \(D\), rate \(f=\mathrm{d}\ln D/\mathrm{d}\ln a\)) follows [@peebles].</p>
      <p><b>Limits.</b> Resolution is coarse: the simulated \(P(k)\) is reliable only for \(k\lesssim0.3\,h\,{\rm Mpc}^{-1}\), and there is no baryonic physics or halo finder. It illustrates structure growth qualitatively and matches linear theory at early times; it is not a substitute for production codes.</p>`,
    web: String.raw`<p><b>Classification</b> [@fr09]. From the linear (Zel'dovich [@zeld]) density field smoothed with a Gaussian of radius \(R_s\), the tidal tensor
      \[T_{ij}=\partial_i\partial_j\Phi\;\leftrightarrow\;\frac{k_ik_j}{k^2}\,\delta_{\mathbf k}\]
      is computed by FFT on a 64³ grid. Each cell counts the eigenvalues with \(D(a)\lambda_i>\lambda_{\rm th}\): 0 = void, 1 = sheet, 2 = filament, 3 = node. Volume fractions weight cells by \(\prod_i\max(1-D\lambda_i,0.05)\); mass fractions are Lagrangian counts. The picture of a web of sheets and filaments is from [@bond].</p>
      <p><b>Halo mass function</b> [@st99]:
      \[\frac{\mathrm{d}n}{\mathrm{d}\ln M}=\frac{\bar\rho}{M}\,f(\nu)\Big|\frac{\mathrm{d}\ln\sigma}{\mathrm{d}\ln M}\Big|,\quad f(\nu)=A\sqrt{\tfrac{2a\nu^2}{\pi}}\Big[1+(a\nu^2)^{-p}\Big]e^{-a\nu^2/2},\quad \nu=\frac{\delta_c}{\sigma(M)},\]
      with \(\delta_c=1.686\), \(A=0.3222\), \(a=0.707\), \(p=0.3\). <b>Limits:</b> class fractions depend on \(R_s\) and \(\lambda_{\rm th}\) (here \(R_s=3\) Mpc/h, \(\lambda_{\rm th}=0.25\)), and the Zel'dovich approximation breaks down after shell crossing.</p>`,
    gw: String.raw`<p><b>Standard sirens.</b> A compact-binary waveform gives the luminosity distance directly [@schutz]; an electromagnetic counterpart gives \(z\); together they measure \(H_0\) without a distance ladder [@gw170817]. Here \(D_L(z)\propto1/H_0\) is fitted linearly in \(u=1/H_0\) to <i>synthetic</i> events. The chirp uses the leading-order post-Newtonian relations [@maggiore]
      \[f(\tau)=\frac1\pi\Big(\frac{5}{256\,\tau}\Big)^{3/8}\Big(\frac{G\mathcal M_z}{c^3}\Big)^{-5/8},\qquad h\propto\frac{\mathcal M_z^{5/3}f^{2/3}}{D_L},\qquad \mathcal M_z=(1+z)\mathcal M,\]
      and the ringdown is a schematic damped sinusoid (cf. [@gw150914]).</p>
      <p><b>Primordial background</b> [@caprini]:
      \[\Omega_{\rm gw}h^2=\frac{\Omega_r h^2}{24}\;r\,A_s\Big(\frac{k}{0.05\,{\rm Mpc^{-1}}}\Big)^{n_t},\qquad n_t=-\frac r8,\]
      a leading-order radiation-era estimate that ignores \(g_*\) corrections and transfer-function details. The detector curves (pulsar timing, LISA-like, LIGO-like, BBO-like) are <b>schematic</b> V-shaped envelopes in the spirit of [@moore], not instrument models.</p>`,
  };
  /* short inline citations on card subtitles: [card heading substring, key] */
  const ATTACH = {
    expansion: [['Hubble parameter', 'weinberg'], ['Density parameters', 'weinberg']],
    distances: [['Distance measures', 'hogg'], ['Hubble diagram', 'riess98'], ['Hubble diagram', 'perl99']],
    cmb: [['Angular power spectrum', 'hudod'], ['Blackbody', 'fixsen'], ['What sets the peaks', 'hudod'], ['What sets the peaks', 'planck18']],
    inflation: [['The inflaton rolls', 'linde83'], ['The inflaton rolls', 'll'], ['horizon problem', 'guth'], ['Predictions vs observations', 'planck18x'], ['Predictions vs observations', 'bk18'], ['Primordial power', 'll']],
    bbn: [['Neutron fraction', 'weinberg'], ['Primordial helium', 'cyburt'], ['Deuterium', 'cyburt'], ['Deuterium', 'cooke']],
    darkmatter: [['Galaxy rotation curve', 'rubin'], ['Galaxy rotation curve', 'nfw'], ['Where is the mass', 'nfw'], ['cosmic matter budget', 'planck18'], ['cluster collision', 'clowe'], ['Thermal relic', 'kolb'], ['Leftover density', 'steigman'], ['What could dark matter be', 'bertone']],
    darkenergy: [['Equation of state', 'cpl1'], ['Equation of state', 'cpl2'], ['Quintessence', 'ratra'], ['w₀–wₐ', 'desi']],
    structure: [['Dark-matter particles', 'he81'], ['Matter power spectrum', 'eh99'], ['Linear growth', 'peebles']],
    web: [['A slice through', 'fr09'], ['Halo mass function', 'st99']],
    gw: [['Standard sirens', 'schutz'], ['Standard sirens', 'gw170817'], ['Primordial gravitational', 'caprini']],
  };
  /* citations for the five reference universes (Start here) */
  const MODELS = {
    'Planck ΛCDM': ['planck18'],
    'Einstein–de Sitter': ['eds32', 'weinberg'],
    'Open (Ωm=0.3)': ['fried24', 'riess98', 'perl99', 'planck18'],
    'Closed (Ωm=2)': ['fried22', 'weinberg'],
    'Evolving DE (DESI-like)': ['desi', 'cpl1', 'cpl2'],
  };
  const sub = t => t.replace(/\[@(\w+)\]/g, '<cite data-r="$1"></cite>');
  const citeAt = (host, key) => host.insertAdjacentHTML('beforeend', ` <cite data-r="${key}"></cite>`);

  const num = {}; let nextNo = 1;                       // global numbering: key -> number
  function apply(panel, id) {
    // inline citations on card subtitles
    for (const [txt, key] of (ATTACH[id] || [])) {
      const h3 = [...panel.querySelectorAll('h3')].find(h => h.textContent.includes(txt));
      if (!h3) continue;
      citeAt(h3.nextElementSibling && h3.nextElementSibling.classList.contains('sub') ? h3.nextElementSibling : h3, key);
    }
    if (id === 'overview') for (const d of panel.querySelectorAll('#ov_ref [data-preset]')) {
      const host = d.querySelector('p'); (MODELS[d.dataset.preset] || []).forEach(k => citeAt(host, k));
    }
    // "For scientists" block sits just above the footer
    if (SCI[id]) panel.insertAdjacentHTML('beforeend', `<details class="sci"><summary>For scientists: equations, assumptions, limits &amp; references</summary><div class="sci-body">${sub(SCI[id])}</div></details>`);
    // number globally by first appearance in reading order
    const cites = [...panel.querySelectorAll('cite[data-r]')], order = [];
    for (const c of cites) { const k = c.dataset.r; if (!num[k]) num[k] = nextNo++; if (!order.includes(k)) order.push(k); }
    const anchor = k => `ref_${num[k]}`;
    cites.forEach(c => {
      const k = c.dataset.r;
      c.innerHTML = `<a href="#${anchor(k)}" title="${plain(k).replace(/"/g, '&quot;')}">[${num[k]}]</a>`;
      c.firstChild.onclick = e => {
        e.preventDefault();
        const t = panel.querySelector('#' + anchor(k)); if (!t) return;
        const d = t.closest('details'); if (d) d.open = true;
        t.scrollIntoView({ block: 'center', behavior: 'smooth' }); t.classList.add('flash'); setTimeout(() => t.classList.remove('flash'), 1500);
      };
    });
    // footer: exactly what this tab cites, with its global numbers, each entry linked
    const items = order.slice().sort((a, b) => num[a] - num[b]).map(k =>
      `<li id="${anchor(k)}"><span class="rn">[${num[k]}]</span> ${B[k][0]} <a href="${B[k][1]}" target="_blank" rel="noopener">${B[k][2]}</a></li>`).join('');
    const sciBox = panel.querySelector('details.sci');
    if (items) (sciBox || panel).insertAdjacentHTML('beforeend', `<footer class="refs"><h4>References</h4><ol>${items}</ol>
      <p class="note">Numbers are global: the same source has the same number on every tab. Calculations are checked against astropy/scipy in <a href="verification/report.html" target="_blank">the verification report</a>; stylised or approximate components are labelled on each page.</p></footer>`);
    // typeset math
    if (window.renderMathInElement) renderMathInElement(panel, { delimiters: [{ left: '\\[', right: '\\]', display: true }, { left: '\\(', right: '\\)', display: false }], throwOnError: false });
  }
  return { B, apply };
})();
