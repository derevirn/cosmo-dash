"""Verifies the dashboard's JS physics (js/cosmo.js + panels) against astropy/scipy/analytic references.
Run: python verification/verify.py   (writes verification/report.md and report.html)"""
import os, json, math, html
import numpy as np
from scipy.integrate import solve_ivp, quad
from scipy import special
from astropy.cosmology import LambdaCDM, FlatLambdaCDM, w0waCDM, Flatw0waCDM
import astropy.units as u
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
rows = []   # (section, quantity, dashboard, reference, relerr, tol, source)
def add(sec, q, dash, ref, tol, src, absolute=False):
    err = abs(dash-ref) if absolute else (abs(dash-ref)/abs(ref) if ref else abs(dash))
    rows.append(dict(sec=sec, q=q, dash=dash, ref=ref, err=err, tol=tol, ok=bool(err <= tol), src=src, abs=absolute))

MODELS = {
 'Planck ΛCDM': dict(H0=67.7,Om=0.31,OL=0.6899,Or=9e-5,w=-1,wa=0,Ob=0.049,ns=0.965,s8=0.81),
 'Einstein–de Sitter': dict(H0=70,Om=1,OL=0,Or=0,w=-1,wa=0,Ob=0.049,ns=0.965,s8=0.81),
 'Open Ωm=0.3': dict(H0=70,Om=0.3,OL=0,Or=0,w=-1,wa=0,Ob=0.049,ns=0.965,s8=0.81),
 'Closed Ωm=2': dict(H0=70,Om=2,OL=0,Or=0,w=-1,wa=0,Ob=0.049,ns=0.965,s8=0.81),
 'Evolving DE': dict(H0=67.7,Om=0.31,OL=0.6899,Or=9e-5,w=-0.8,wa=-0.8,Ob=0.049,ns=0.965,s8=0.81),
}
def astro(p):
    Ode = p['OL']; Ok = 1-p['Om']-Ode-p['Or']
    # astropy: radiation via Tcmb0/Neutrino off; use Ogamma0 hack -> pass Om,Ode and Tcmb0=0, add radiation analytically below
    return w0waCDM(H0=p['H0'], Om0=p['Om'], Ode0=Ode, w0=p['w'], wa=p['wa'], Tcmb0=0*u.K)
def E2ref(p,a):
    Ok = 1-p['Om']-p['OL']-p['Or']
    return (p['Or']*a**-4+p['Om']*a**-3+Ok*a**-2+p['OL']*a**(-3*(1+p['w']+p['wa']))*np.exp(-3*p['wa']*(1-a)))

with sync_playwright() as pw:
    b = pw.chromium.launch(); pg = b.new_page(); errs=[]
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto("file:///"+ROOT.replace("\\","/")+"/index.html"); pg.wait_for_timeout(1500)
    J = lambda s, a=None: pg.evaluate(s, a)

    # ---- 1. Background: ages, distances, lookback, H(z), growth vs independent integrals
    for name,p in MODELS.items():
        Ok = 1-p['Om']-p['OL']-p['Or']
        dh = 299792.458/p['H0']
        # age: independent quad in a (flat/open only, recollapse excluded)
        if name!='Closed Ωm=2':
            age = quad(lambda a: 1/(a*math.sqrt(E2ref(p,a))),1e-10,1,limit=500,epsabs=0,epsrel=1e-11)[0]*977.792/p['H0']
            # Hubble time conversion: 977.792 Gyr per (km/s/Mpc)^-1
            d = J("p=>Cosmo.ageGyr(p)",p)
            add('Background',f'Age today [Gyr] – {name}',d,age,2e-3,'scipy.quad of ∫da/(aE)')
        for z in (0.5,1,3,1090):
            if name=='Closed Ωm=2' and z>3: continue
            dc = quad(lambda zz: 1/math.sqrt(E2ref(p,1/(1+zz))),0,z,epsrel=1e-11,limit=500)[0]*dh
            dm = dc if abs(Ok)<1e-9 else (dh/math.sqrt(Ok)*math.sinh(math.sqrt(Ok)*dc/dh) if Ok>0 else dh/math.sqrt(-Ok)*math.sin(math.sqrt(-Ok)*dc/dh))
            d = J("([p,z])=>Cosmo.distances(p,z)",[p,z])
            add('Background',f'D_C(z={z}) [Mpc] – {name}',d['dc'],dc,1e-4,'scipy.quad')
            add('Background',f'D_L(z={z}) [Mpc] – {name}',d['dl'],(1+z)*dm,1e-4,'scipy.quad + sinh/sin curvature')
        lb = quad(lambda zz: 1/((1+zz)*math.sqrt(E2ref(p,1/(1+zz)))),0,1,epsrel=1e-11)[0]*977.792/p['H0']
        add('Background',f'Lookback time z=1 [Gyr] – {name}',J("p=>Cosmo.lookback(p,1)",p),lb,1e-4,'scipy.quad')
    # astropy cross-check (matter+Λ+w0wa, no radiation → set Or=0 in JS for like-for-like)
    for name,p in MODELS.items():
        q=dict(p); q['Or']=0
        if name=='Closed Ωm=2': continue
        c=astro(q)
        for z in (0.1,1,2):
            d=J("([p,z])=>Cosmo.distances(p,z)",[q,z])
            add('astropy',f'D_L(z={z}) [Mpc] – {name}, no radiation',d['dl'],c.luminosity_distance(z).value,1e-4,'astropy w0waCDM')
            add('astropy',f'D_A(z={z}) [Mpc] – {name}, no radiation',d['da'],c.angular_diameter_distance(z).value,1e-4,'astropy w0waCDM')
        add('astropy',f'Age [Gyr] – {name}, no radiation',J("p=>Cosmo.ageGyr(p)",q),c.age(0).value,2e-3,'astropy w0waCDM')
        add('astropy',f'Lookback z=1 [Gyr] – {name}',J("p=>Cosmo.lookback(p,1)",q),c.lookback_time(1).value,1e-4,'astropy w0waCDM')
        add('astropy',f'H(z=1) [km/s/Mpc] – {name}',p['H0']*J("([p,a])=>Cosmo.E(p,a)",[q,0.5]),c.H(1).value,1e-9,'astropy w0waCDM')
    # published number: Planck 2018 TT,TE,EE+lowE+lensing (flat; H0=67.66, Om=0.3111) -> 13.787 Gyr
    pl=dict(MODELS['Planck ΛCDM']); pl.update(H0=67.66,Om=0.3111,OL=1-0.3111-9e-5)
    add('Literature','Age, Planck 2018 best-fit [Gyr] (13.787 ± 0.020)',J("p=>Cosmo.ageGyr(p)",pl),13.787,0.01,'Planck 2018 VI, Table 2')

    # ---- 2. Linear growth vs the exact integral solution D ∝ E(a)∫da/(aE)^3 (valid for Λ, any curvature; w=-1, no radiation)
    for name in ('Planck ΛCDM','Open Ωm=0.3','Einstein–de Sitter'):
        p=dict(MODELS[name]); p['Or']=0
        Ef=lambda a: math.sqrt(E2ref(p,a))
        Dun=lambda a: 2.5*p['Om']*Ef(a)*quad(lambda x:1/(x*Ef(x))**3,1e-8,a,epsrel=1e-11,limit=400)[0]
        g=J("p=>{const g=Cosmo.growth(p);return {a:[0.1,0.3,0.5,0.8],D:[0.1,0.3,0.5,0.8].map(g.Dof),f:[0.1,0.5,1].map(g.f)}}",p)
        for a,Dj in zip(g['a'],g['D']):
            add('Growth',f'D(a={a})/D(1) – {name}',Dj,Dun(a)/Dun(1),2e-3,'exact integral solution')
        for a,fj in zip([0.1,0.5,1],g['f']):
            h=1e-4; fd=(math.log(Dun(a*(1+h)))-math.log(Dun(a*(1-h))))/(math.log(1+h)-math.log(1-h))
            add('Growth',f'f(a={a}) = dlnD/dlna – {name}',fj,fd,3e-3,'numeric derivative of exact D')

    # ---- 3. Power spectrum: independent EH98 no-wiggle, σ8 normalisation, shape
    def EH_nw(p):
        h=p['H0']/100; om=p['Om']*h*h; ob=p['Ob']*h*h; fb=p['Ob']/p['Om']; th=2.7255/2.7
        s=44.5*math.log(9.83/om)/math.sqrt(1+10*ob**0.75)
        al=1-0.328*math.log(431*om)*fb+0.38*math.log(22.3*om)*fb**2
        def T(kh):
            k=kh*h; G=p['Om']*h*(al+(1-al)/(1+(0.43*k*s)**4)); q=kh*th**2/G
            L=np.log(2*np.e+1.8*q); C=14.2+731/(1+62.5*q); return L/(L+C*q*q)
        return T
    p=MODELS['Planck ΛCDM']; T=EH_nw(p)
    kk=np.logspace(-4,2,6000); W=lambda x:3*(np.sin(x)-x*np.cos(x))/x**3
    s2=np.trapezoid(kk**3*kk**p['ns']*T(kk)**2*W(kk*8)**2/(2*np.pi**2),np.log(kk)); A=p['s8']**2/s2
    ks=[0.001,0.01,0.1,1,10]
    pj=J("p=>{const P=Cosmo.powerSpectrum(p);return [0.001,0.01,0.1,1,10].map(P)}",p)
    for k,v in zip(ks,pj): add('Power spectrum',f'P(k={k} h/Mpc) [(Mpc/h)³], σ8=0.81',v,A*k**p['ns']*T(k)**2,1e-3,'independent EH98 (Eq. 26-31) + σ8 top-hat')
    # σ8 recovered from JS P(k), tophat via scipy
    Pk=lambda k: np.array(J("([p,ks])=>{const P=Cosmo.powerSpectrum(p);return ks.map(P)}",[p,list(map(float,np.atleast_1d(k)))]))
    kg=np.logspace(-4,2,1500); Pg=Pk(kg)
    add('Power spectrum','σ8 recovered from dashboard P(k)',math.sqrt(np.trapezoid(kg**3*Pg*W(kg*8)**2/(2*np.pi**2),np.log(kg))),0.81,2e-3,'definition of σ8')
    # turnover scale: EH98 peak of P(k) should be at k_eq ~ 0.015-0.02 h/Mpc for Planck
    kpk=float(kg[np.argmax(Pg)]); add('Power spectrum','P(k) turnover position [h/Mpc] (expected ≈0.016–0.020)',kpk,0.018,0.2,'CAMB/EH98 literature')

    # ---- 4. CMB geometry
    g=J("p=>Cosmo.cmbGeometry(p)",p)
    c=FlatLambdaCDM(H0=p['H0'],Om0=p['Om'],Tcmb0=2.7255*u.K,Neff=3.046)  # includes radiation
    add('CMB','Comoving distance to z*=1090 [Mpc] (Planck: ≈13 870 with its params)',g['dm'],c.comoving_distance(1090).value,0.01,'astropy FlatLambdaCDM incl. radiation')
    add('CMB','Sound horizon r_s [Mpc] (Planck 2018: 144.4)',g['rs'],144.43,0.005,'Planck 2018 VI (fit formula at fiducial ωb, ωm)')
    add('CMB','Acoustic scale ℓ_A = π D_M/r_s (Planck 2018: 301.5)',g['lA'],301.5,0.01,'Planck 2018 VI θ*=1.0411e-2')
    pk=J("p=>{const l=Cosmo.linspace(30,1500,1471);const D=Cosmo.cmbSpectrum(p,l);let r=[];for(let i=1;i<D.length-1;i++)if(D[i]>D[i-1]&&D[i]>=D[i+1])r.push([l[i],D[i]]);return r}",p)
    for i,(le,ref_,lab) in enumerate([(220,5720,'1st'),(537,2470,'2nd'),(810,2530,'3rd')]):
        if i<len(pk):
            add('CMB',f'{lab} acoustic peak position ℓ (Planck TT: ≈{le})',pk[i][0],le,0.06 if i<1 else 0.10,'Planck 2018 TT peaks (published)')
            add('CMB',f'{lab} peak height D_ℓ [μK²] (Planck: ≈{ref_}) — STYLISED',pk[i][1],ref_,0.15,'Planck 2018 TT (approximate)')
    # blackbody
    pb=J("()=>[Cosmo.planck(217,2.725),Cosmo.planck(600,2.725)]")
    from scipy.constants import h as hh,k as kb,c as cc
    B=lambda nu,T:2*hh*(nu*1e9)**3/cc**2/np.expm1(hh*nu*1e9/(kb*T))*1e20
    add('CMB','Blackbody B_ν(217 GHz, 2.725 K) [MJy/sr]',pb[0],B(217,2.725),1e-6,'Planck law (scipy.constants)')
    add('CMB','Blackbody B_ν(600 GHz, 2.725 K) [MJy/sr]',pb[1],B(600,2.725),1e-6,'Planck law (scipy.constants)')

    # ---- 5. FFT
    f=J("()=>{const N=64,re=Array.from({length:N},(_, i)=>Math.sin(0.37*i)+0.2*i%3),im=new Array(N).fill(0);const r0=re.slice();Cosmo.fft1(re,im,false);return {r0,re,im}}")
    X=np.fft.fft(np.array(f['r0'])); add('Numerics','1-D FFT max |Δ| vs numpy.fft',float(np.max(np.abs(X-(np.array(f['re'])+1j*np.array(f['im']))))),0.0,1e-9,'numpy.fft',absolute=True)
    f3=J("()=>{const N=8,n=N**3;const re=Array.from({length:n},(_, i)=>Math.cos(i*0.7)+Math.sin(i*0.13)),im=new Array(n).fill(0);const r0=re.slice();Cosmo.fft3(re,im,N,false);return {r0,re,im}}")
    X3=np.fft.fftn(np.array(f3['r0']).reshape(8,8,8)); got=(np.array(f3['re'])+1j*np.array(f3['im'])).reshape(8,8,8)
    add('Numerics','3-D FFT max |Δ| vs numpy.fft.fftn',float(np.max(np.abs(X3-got))),0.0,1e-6,'numpy.fft',absolute=True)

    # ---- 6. Inflation
    inf=J("()=>{const d=UI.panels.find(x=>x.id==='inflation').dbg();const o={};for(const k of ['quad','quart','staro','natural']){o[k]=[50,60].map(N=>d.predict(d.MODELS[k],N))}return o}")
    for N,i in ((50,0),(60,1)):
        add('Inflation',f'φ²: n_s at N={N} (analytic 1−2/N)',inf['quad'][i]['ns'],1-2/N,0.01,'closed form (leading order)')
        add('Inflation',f'φ²: r at N={N} (analytic 8/N)',inf['quad'][i]['r'],8/N,0.04,'closed form (leading order)')
        add('Inflation',f'φ⁴: n_s at N={N} (analytic 1−3/N)',inf['quart'][i]['ns'],1-3/N,0.01,'closed form (leading order)')
        add('Inflation',f'φ⁴: r at N={N} (analytic 16/N)',inf['quart'][i]['r'],16/N,0.04,'closed form (leading order)')
        add('Inflation',f'Starobinsky: n_s at N={N} (analytic 1−2/N)',inf['staro'][i]['ns'],1-2/N,0.01,'closed form (large-N)')
        add('Inflation',f'Starobinsky: r at N={N} (analytic 12/N²)',inf['staro'][i]['r'],12/N**2,0.15,'closed form (large-N; O(1/N) corrections ~13% at N=50, see scipy check below)')
    # independent numerical slow-roll for natural inflation
    f_=7.0
    V=lambda p:1+np.cos(p/f_); dV=lambda p:-np.sin(p/f_)/f_; ddV=lambda p:-np.cos(p/f_)/f_**2
    pend=2*f_*math.atan(math.sqrt(2)*f_)
    sol=solve_ivp(lambda N,p:[dV(p[0])/V(p[0])],[0,60],[pend],rtol=1e-12,atol=1e-12)
    ph=sol.y[0,-1]; e=0.5*(dV(ph)/V(ph))**2; et=ddV(ph)/V(ph)
    add('Inflation','Natural (f=7): n_s at N=60 (scipy ODE)',inf['natural'][1]['ns'],1-6*e+2*et,1e-4,'scipy solve_ivp slow-roll')
    add('Inflation','Natural (f=7): r at N=60 (scipy ODE)',inf['natural'][1]['r'],16*e,1e-4,'scipy solve_ivp slow-roll')

    c23=math.sqrt(2/3); Vs=lambda p:(1-np.exp(-c23*p))**2; dVs=lambda p:2*c23*np.exp(-c23*p)*(1-np.exp(-c23*p)); ddVs=lambda p:2*c23**2*np.exp(-c23*p)*(2*np.exp(-c23*p)-1)
    from scipy.optimize import brentq
    pe=brentq(lambda p:0.5*(dVs(p)/Vs(p))**2-1,0.01,3)
    for N,i in ((50,0),(60,1)):
        ph=solve_ivp(lambda n,p:[dVs(p[0])/Vs(p[0])],[0,N],[pe],rtol=1e-12,atol=1e-12).y[0,-1]; e=0.5*(dVs(ph)/Vs(ph))**2
        add('Inflation',f'Starobinsky: n_s at N={N} (scipy ODE, exact slow-roll)',inf['staro'][i]['ns'],1-6*e+2*ddVs(ph)/Vs(ph),1e-4,'scipy solve_ivp slow-roll')
        add('Inflation',f'Starobinsky: r at N={N} (scipy ODE, exact slow-roll)',inf['staro'][i]['r'],16*e,1e-4,'scipy solve_ivp slow-roll')
    # ---- 7. BBN
    bb=J("""()=>{const d=UI.panels.find(x=>x.id==='bbn').dbg();const c0=d.npCurve(0,d.TAU0);const c1=d.npCurve(1,d.TAU0);
      const Y=(e,c)=>d.Yp(e,c);return {y61:Y(6.1,c0),y61_dN1:Y(6.1,c1),y3:Y(3,c0),y9:Y(9,c0),np:(1-d.Xat(c0,0.08))/d.Xat(c0,0.08),
      fo:d.freezeout(0,d.TAU0),o:d.others(6.1,0),xn1:d.Xat(c0,1.0)}}""")
    add('BBN','Yp at η10=6.1 — CALIBRATED to 0.247 (not independent)',bb['y61'],0.2470,2e-3,'calibration anchor')
    add('BBN','dYp/dΔNeff (literature ≈ +0.013)',bb['y61_dN1']-bb['y61'],0.013,0.35,'Cyburt+ 2016 / Fields+ 2020')
    add('BBN','Yp(9)−Yp(3) sensitivity to baryon density (literature ≈ +0.014) — KNOWN WEAKNESS',bb['y9']-bb['y3'],0.014,0.5,'standard BBN (Yp ∝ ~0.01 ln η)')
    add('BBN','n/p ratio at nucleosynthesis (literature ≈ 1/7)',1/bb['np'],1/7,0.1,'textbook (Weinberg, Kolb&Turner)')
    add('BBN','Weak freeze-out temperature [MeV] (literature ≈ 0.7–0.8)',bb['fo'],0.75,0.25,'textbook')
    add('BBN','Equilibrium n/(n+p) at T=1 MeV: 1/(1+e^{Q/T})',bb['xn1'],1/(1+math.exp(1.293/1.0)),0.2,'Boltzmann factor (freeze-out not yet complete, so loose)')
    add('BBN','D/H at η10=6.1 (observed 2.53e-5 ±0.03) — FIT FORMULA',bb['o']['dh'],2.527e-5,0.05,'Cooke+ 2018')
    add('BBN','⁷Li/H at η10=6.1 (BBN prediction ≈ 5.0e-10) — FIT FORMULA',bb['o']['li'],5.0e-10,0.15,'Cyburt+ 2016')

    # ---- 8. Cosmic web: tidal eigenvalues vs numpy; Sheth–Tormen mass function
    ev=J("()=>{const d=UI.panels.find(x=>x.id==='web').dbg();const M=[[2,0.5,0.3],[0.5,1,-0.2],[0.3,-0.2,-1]];const o=[0,0,0];d.eig(M[0][0],M[1][1],M[2][2],M[0][1],M[0][2],M[1][2],o);return Array.from(o)}")
    M=np.array([[2,.5,.3],[.5,1,-.2],[.3,-.2,-1]]); ref=np.sort(np.linalg.eigvalsh(M))[::-1]
    add('Cosmic web','3×3 symmetric eigenvalues max |Δ| vs numpy.linalg.eigvalsh',float(np.max(np.abs(np.array(ev)-ref))),0.0,1e-9,'numpy.linalg',absolute=True)

    # ---- 9. Dark matter (js/darkphys.js)
    G=4.30091e-6
    rr=[0.5,1,3,6,9,15,30]; Md,Rd=5e10,3.0
    vd=J("([r,Md,Rd])=>r.map(x=>DarkPhys.vDisk2(x,Md,Rd))",[rr,Md,Rd])
    for r,v in zip(rr,vd):
        y=r/(2*Rd); ref=4*np.pi*G*(Md/(2*np.pi*Rd**2))*Rd*y*y*(special.i0(y)*special.k0(y)-special.i1(y)*special.k1(y))
        add('Dark matter',f'Exponential-disk v² at r={r} kpc (Freeman) [(km/s)²]',v,ref,1e-5,'scipy.special Bessel functions')
    ys=np.linspace(0.01,20,4000); fm=(ys**2*(special.i0(ys)*special.k0(ys)-special.i1(ys)*special.k1(ys))).max()
    pk_js=J("()=>{let m=0;for(let r=0.2;r<40;r+=0.005)m=Math.max(m,DarkPhys.vDisk2(r,1e11,3));return m}")
    add('Dark matter','Disk peak v² / (G M/R_d) (Freeman: 0.3866)',pk_js/(G*1e11/3),4*np.pi*fm/(2*np.pi),2e-3,'Freeman 1970 / scipy')
    from scipy.integrate import quad
    hv=J("()=>{const h=DarkPhys.halo(150,10,67.7);return {r200:h.r200,rs:h.rs,M200:h.M200,vr:Math.sqrt(DarkPhys.vHalo2(h.r200,h)),m:[5,30,120].map(r=>DarkPhys.mHaloEnc(r,h)),v:[5,30,120].map(r=>DarkPhys.vHalo2(r,h)**.5),rho:[1,20].map(r=>DarkPhys.rhoNFW(r,h))}}")
    H=0.0677; r200=150/(10*H); M200=150**2*r200/G
    add('Dark matter','r₂₀₀ = V₂₀₀/(10 H₀) [kpc]',hv['r200'],r200,1e-9,'definition of M₂₀₀ = 200 ρ_crit V')
    add('Dark matter','M₂₀₀ = 100 H₀² r₂₀₀³ / G [M☉]',hv['M200'],100*H**2*r200**3/G,1e-9,'definition')
    add('Dark matter','NFW circular speed at r₂₀₀ equals V₂₀₀ [km/s]',hv['vr'],150.0,1e-9,'definition')
    rs=hv['rs']; rhos=hv['M200']/(4*np.pi*rs**3*(np.log(11)-10/11))
    for r,m,v in zip([5,30,120],hv['m'],hv['v']):
        mq=quad(lambda q:4*np.pi*q*q*rhos/((q/rs)*(1+q/rs)**2),0,r,epsrel=1e-12)[0]
        add('Dark matter',f'NFW enclosed mass at r={r} kpc: analytic vs numerical ∫4πr²ρ dr [M☉]',m,mq,1e-8,'scipy.quad of the NFW density')
        add('Dark matter',f'NFW circular speed at r={r} kpc = √(GM/r) [km/s]',v**1,math.sqrt(G*mq/r),1e-8,'scipy.quad of the NFW density')
    mo=J("()=>[100,500,2000].map(r=>DarkPhys.vMond2(r,5e10,3))")
    for r,v in zip([100,500,2000],mo):
        gn=G*5e10/r**2; y=gn/3703; ref=r*gn*(0.5+math.sqrt(0.25+1/y))
        add('Dark matter',f'MOND v² at r={r} kpc vs point-mass ν(y) evaluation [(km/s)²]',v,ref,5e-3,'independent ν(y); finite disk size gives ≲0.3% at 100 kpc')
    add('Dark matter','MOND flat speed⁴ = G M a₀ at r=2000 kpc',mo[2]**2,G*5e10*3703,0.02,'Milgrom 1983 deep-MOND limit')
    # relic: scipy stiff ODE on the same equation
    def relic_ref(m,sv):
        lam=0.264*math.sqrt(90)*m*1.22e19*sv/1.1675e-17
        Yeq=lambda x:0.145*(2/90)*x**1.5*np.exp(-x)
        sol=solve_ivp(lambda t,Y:[-(lam/np.exp(t))*(Y[0]**2-Yeq(np.exp(t))**2)],[0,math.log(1000)],[Yeq(1.0)],method='Radau',rtol=1e-11,atol=1e-30)
        return 2.744e8*m*sol.y[0,-1]
    for m,sv in [(100,2.2e-26),(100,1e-27),(1000,2.2e-26),(30,5e-26),(3000,1e-25)]:
        add('Dark matter',f'Relic Ωh² (m={m} GeV, ⟨σv⟩={sv:g} cm³/s) vs scipy Radau',J("([m,s])=>DarkPhys.relic(m,s).omh2",[m,sv]),relic_ref(m,sv),3e-3,'scipy solve_ivp (Radau) on the same Boltzmann equation')
    add('Dark matter','Relic Ωh² at m=100 GeV, ⟨σv⟩=2.2×10⁻²⁶ cm³/s (target 0.12)',J("()=>DarkPhys.relic(100,2.2e-26).omh2"),0.12,0.15,'Steigman+ 2012 canonical thermal cross-section (simplified g*, s-wave)')
    add('Dark matter','Ωc h² for the Planck preset (Planck 2018: 0.120)',(0.31-0.049)*0.677**2,0.120,0.01,'Planck 2018 VI')
    errs_js=list(errs)
    b.close()

# ---- Write reports
secs=[]; 
for r in rows:
    if r['sec'] not in secs: secs.append(r['sec'])
npass=sum(r['ok'] for r in rows)
def fmt(x): return f"{x:.6g}"
def tolfmt(r): return (f"abs {r['tol']:g}" if r['abs'] else f"{r['tol']*100:g}%")
errfmt=lambda r: (f"{r['err']:.2e}" if r['abs'] else f"{r['err']*100:.3g}%")
md=[f"# Verification report — cosmology dashboard\n",
    f"Automated: `python verification/verify.py`. Dashboard JS is evaluated in headless Chromium and compared with independent references (astropy {__import__('astropy').__version__}, scipy {__import__('scipy').__version__}, numpy {np.__version__}, closed-form limits, published values).\n",
    f"**Result: {npass} / {len(rows)} checks within tolerance.** Console/page errors during run: {len(errs_js)}.\n"]
for s in secs:
    md.append(f"\n## {s}\n\n| Quantity | Dashboard | Reference | Error | Tolerance | Reference source | |\n|---|---|---|---|---|---|---|")
    for r in rows:
        if r['sec']==s: md.append(f"| {r['q']} | {fmt(r['dash'])} | {fmt(r['ref'])} | {errfmt(r)} | {tolfmt(r)} | {r['src']} | {'✅' if r['ok'] else '❌'} |")
md.append("""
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
- *Dark matter:* the numerics are verified, the physical model is simple: one exponential stellar disk with no bulge or gas, a spherical NFW halo with no baryonic back-reaction, a single illustrative MOND acceleration and interpolating function, **synthetic** rotation-curve data, and a **schematic** (not data-based) cluster-collision map. The relic calculation assumes constant g*=90, g=2, s-wave ⟨σv⟩ and no coannihilation, so it lands ≈10% below the canonical 0.12 at 2.2×10⁻²⁶ cm³/s rather than reproducing a full precision calculation (e.g. micrOMEGAs). The candidate table is qualitative.\n- *GW:* leading-order PN chirp and schematic detector sensitivity curves; siren catalogue is synthetic.
- *Radiation* is included via a constant Ω_r with no neutrino-mass or varying-g* treatment.

Reference-code caveat: astropy comparisons turn radiation off on both sides for a like-for-like test; the Planck-age check includes radiation on the dashboard side against the published 13.787 Gyr.
""")
open(os.path.join(HERE,'report.md'),'w',encoding='utf8').write("\n".join(md))
# html
h=["<!doctype html><meta charset=utf-8><title>Verification report</title><style>body{font:14px/1.5 system-ui;max-width:1100px;margin:2em auto;padding:0 1em;color:#222}table{border-collapse:collapse;width:100%;margin:1em 0}td,th{border-bottom:1px solid #ddd;padding:4px 8px;text-align:left}td:nth-child(2),td:nth-child(3),td:nth-child(4),td:nth-child(5){font-variant-numeric:tabular-nums}tr.bad{background:#fde8e8}code{background:#eee;padding:1px 4px}</style>",
   f"<h1>Verification report — cosmology dashboard</h1><p><b>{npass} / {len(rows)}</b> checks within tolerance.</p>"]
for s in secs:
    h.append(f"<h2>{html.escape(s)}</h2><table><tr><th>Quantity<th>Dashboard<th>Reference<th>Error<th>Tol.<th>Source<th>")
    for r in rows:
        if r['sec']==s: h.append(f"<tr class='{'' if r['ok'] else 'bad'}'><td>{html.escape(r['q'])}<td>{fmt(r['dash'])}<td>{fmt(r['ref'])}<td>{errfmt(r)}<td>{tolfmt(r)}<td>{html.escape(r['src'])}<td>{'✅' if r['ok'] else '❌'}")
    h.append("</table>")
tail=md[-1].split("## What this report does and does not establish")[1]
h.append("<h2>What this report does and does not establish</h2>"+"".join(f"<p>{html.escape(l).replace('**','')}</p>" for l in tail.strip().split("\n") if l.strip() and not l.startswith('-'))+"<ul>"+"".join(f"<li>{html.escape(l[2:]).replace('**','')}</li>" for l in tail.split("\n") if l.startswith('- '))+"</ul>")
open(os.path.join(HERE,'report.html'),'w',encoding='utf8').write("\n".join(h))
print(f"{npass}/{len(rows)} pass; page errors: {errs_js}")
for r in rows:
    if not r['ok']: print("FAIL",r['sec'],r['q'],r['dash'],r['ref'],errfmt(r))
