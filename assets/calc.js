(function () {
  const D = window.TR, NJ = D.jours.length, L = NJ - 1;
  const fmt = n => Math.round(n).toLocaleString('fr-FR').replace(/\u202f|\u00a0/g, ' ');
  const dec = (n, d) => n.toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });
  const fcfa = n => fmt(n) + ' FCFA';
  const mfcfa = n => n >= 1e6 ? dec(n / 1e6, 1) + ' M FCFA' : fcfa(n);
  const MOD = Object.fromEntries(D.modeles.map(m => [m.id, m]));
  const CON = Object.fromEntries(D.conc.map(c => [c.id, c]));
  const PRO = Object.fromEntries(D.promoteurs.map(p => [p.id, p]));
  const SEC = Object.fromEntries(D.secteurs.map(s => [s.id, s]));
  const NM = D.modeles.length;
  const sum = a => a.reduce((x, y) => x + y, 0);

  // ventes d'un point sur un jour (unités, montant)
  const dayU = r => r ? sum(r.v) : 0;
  const dayF = r => r ? r.v.reduce((s, u, i) => s + u * D.modeles[i].px, 0) : 0;

  function lastReport(p) { for (let d = L; d >= 0; d--) if (p.rp[d]) return d; return -1; }
  function silence(p) { const d = lastReport(p); return d < 0 ? NJ : L - d; }

  // moyenne par modèle sur les jours renseignés sans rupture
  function baseline(p, mi) {
    let s = 0, n = 0;
    p.rp.forEach(r => { if (r && !r.r.includes(mi)) { s += r.v[mi]; n++; } });
    return n ? s / n : 0;
  }

  // ventes perdues pendant les ruptures : moyenne hors rupture x jours en rupture x prix
  function lost(p) {
    let f = 0, u = 0;
    for (let mi = 0; mi < NM; mi++) {
      const b = baseline(p, mi); let k = 0;
      p.rp.forEach(r => { if (r && r.r.includes(mi)) k++; });
      u += b * k; f += b * k * D.modeles[mi].px;
    }
    return { u, f };
  }

  // prix concurrent par commune : moyenne des 7 premiers jours vs 3 derniers jours
  function prixCommune(z, cid, d0, d1) {
    const v = [];
    D.points.forEach(p => { if (p.z !== z) return; for (let d = d0; d <= d1; d++) { const r = p.rp[d]; if (r && r.c[cid]) v.push(r.c[cid]); } });
    return v.length ? sum(v) / v.length : null;
  }
  // premier jour où le prix relevé dans la commune passe 5 % sous la référence
  function premierJourBaisse(z, cid) {
    const ref = CON[cid].px;
    for (let d = 0; d <= L; d++) {
      const m = prixCommune(z, cid, d, d);
      if (m && m < ref * 0.95) return d;
    }
    return -1;
  }
  function baisses() {
    const out = [];
    D.zones.forEach(Z => D.conc.forEach(c => {
      const a = prixCommune(Z.z, c.id, 0, 6), b = prixCommune(Z.z, c.id, L - 2, L);
      if (a && b && b < a * 0.95) {
        const d0 = premierJourBaisse(Z.z, c.id);
        out.push({ z: Z.z, g: Z.g, c, avant: a, apres: b, pct: (b - a) / a * 100, d0 });
      }
    }));
    return out.sort((x, y) => x.pct - y.pct);
  }
  // jours d'avance vs consolidation Excel hebdomadaire du lundi suivant
  // le fichier Excel de la semaine est consolidé le lundi suivant ; l'alerte part le soir même
  function avance(d0) { return Math.ceil((d0 + 1) / 7) * 7 - d0; }

  function etat(p) {
    const s = silence(p), r = p.rp[L];
    if (s >= 2) return 'silence';
    if (r && r.r.length) return 'rupture';
    if (BZ.has(p.z)) return 'prix';
    return 'ok';
  }
  let BZ = new Set();

  function alertes() {
    const A = [];
    const B = baisses(); BZ = new Set(B.map(b => b.z));
    D.points.forEach(p => {
      const s = silence(p), r = p.rp[L];
      if (s >= 2) A.push({ k: 'silence', p, s, txt: `Aucun rapport depuis ${s} jours`, prio: 1 + s });
      if (r && r.r.length) {
        const ms = r.r.map(i => D.modeles[i]);
        const val = r.r.reduce((x, i) => x + baseline(p, i) * D.modeles[i].px, 0);
        A.push({ k: 'rupture', p, ms, val, txt: 'Rupture : ' + ms.map(m => m.m + ' ' + m.n).join(', '), prio: val / 1e5 });
      }
      if (r && !r.plv) A.push({ k: 'plv', p, txt: 'PLV absente au dernier passage', prio: 0.5 });
    });
    B.forEach(b => A.push({ k: 'prix', b, txt: `${b.c.m} ${b.c.n} à ${fcfa(Math.round(b.apres / 500) * 500)} à ${b.z}, ${dec(b.pct, 0)} %`, prio: 6 - b.pct / 3 }));
    return A;
  }

  function scorePromoteur(prId) {
    const pts = D.points.filter(p => p.pr === prId);
    let rec = 0, tot = 0, ph = 0, plv = 0, u7 = 0, u7p = 0, f7 = 0;
    pts.forEach(p => p.rp.forEach((r, d) => {
      tot++; if (!r) return; rec++; ph += r.ph; plv += r.plv;
      if (d > L - 7) { u7 += dayU(r); f7 += dayF(r); } else u7p += dayU(r);
    }));
    const ass = rec / tot, phr = rec ? ph / rec : 0, plvr = rec ? plv / rec : 0;
    const ev = u7p ? (u7 - u7p) / u7p * 100 : 0;
    const score = Math.round(45 * ass + 20 * phr + 15 * plvr + 20 * Math.max(0, Math.min(1, (ev + 30) / 60)));
    return { pts, ass, phr, plvr, u7, f7, ev, score, sil: Math.min(...pts.map(silence)) };
  }

  function impact() {
    let lf = 0, lu = 0;
    D.points.forEach(p => { const x = lost(p); lf += x.f; lu += x.u; });
    const B = baisses(), av = B.filter(b => b.d0 >= 0).map(b => avance(b.d0));
    const sil = D.points.filter(p => silence(p) >= 2);
    let rec = 0, tot = 0; D.points.forEach(p => p.rp.forEach(r => { tot++; if (r) rec++; }));
    const tu = sum(D.points.map(p => sum(p.rp.map(dayU))));
    const tf = sum(D.points.map(p => sum(p.rp.map(dayF))));
    return { lf, lu, B, avMoy: av.length ? sum(av) / av.length : 0, sil, taux: rec / tot * 100, tu, tf, n: D.points.length };
  }

  window.CALC = { D, NJ, L, fmt, dec, fcfa, mfcfa, MOD, CON, PRO, SEC, sum, dayU, dayF, lastReport, silence, baseline, lost, baisses, avance, etat, alertes, scorePromoteur, impact, prixCommune };
  window.__K = () => { const I = impact(); return { perdu: Math.round(I.lf), unites: Math.round(I.lu), baisses: I.B.length, avance: I.avMoy, silencieux: I.sil.length, taux: I.taux, ventes: I.tf }; };
})();
