(function () {
  const C = window.CALC, D = C.D, J = C.L, $ = id => document.getElementById(id);
  const fmt = C.fmt, fcfa = C.fcfa, esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const IC = {
    rapport: '<path d="M9 3h6l1 2h3v16H5V5h3z"/><path d="M9 12l2 2 4-4"/>',
    carte: '<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/><path d="M9 4v14M15 6v14"/>',
    alertes: '<path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10 20a2 2 0 0 0 4 0"/>',
    ventes: '<path d="M5 20V10M12 20V4M19 20v-7"/>',
    classement: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
    rupture: '<path d="M21 8l-9-5-9 5v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/><path d="M15 4.5l-9 5"/>',
    silence: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    prix: '<path d="M20 12l-8 8-9-9V3h8z"/><circle cx="7.5" cy="7.5" r="1.5"/><path d="M14 14l3 3"/>',
    plv: '<rect x="4" y="3" width="16" height="12" rx="1"/><path d="M12 15v6M8 21h8"/>',
    pts: '<path d="M4 9l1-5h14l1 5M4 9v11h16V9M4 9h16M9 20v-6h6v6"/>',
    cash: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="3"/>',
    unit: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
    ok: '<path d="M20 6L9 17l-5-5"/>'
  };
  const ico = k => `<svg viewBox="0 0 24 24">${IC[k]}</svg>`;
  const LOGO = { TECNO: 'tecno', Infinix: 'infinix', itel: 'itel' };
  const logo = m => `<img src="assets/logos/${LOGO[m]}.svg" alt="${m}"${m === 'itel' ? ' class="l"' : ''}>`;
  const MARQ = ['TECNO', 'Infinix', 'itel'], MCOL = { TECNO: '#0064FE', Infinix: '#111827', itel: '#FF073C' };
  const ETAT = { ok: 'Rapport reçu', rupture: 'Rupture signalée', silence: 'Sans rapport', prix: 'Prix concurrent en baisse' };
  const AL = C.alertes(); // fixe BZ pour etat()
  const sevenLast = r => r, d7 = J - 6;

  const TABS = [['rapport', 'Mon rapport', 'Rapport'], ['carte', 'Carte', 'Carte'], ['alertes', 'Alertes', 'Alertes'], ['ventes', 'Ventes', 'Ventes'], ['classement', 'Classement', 'Classement']];
  const nAl = AL.filter(a => a.k !== 'plv').length;
  $('tabs').innerHTML = `<span class="grp">Promoteur</span>` + TABS.map(([k, l], i) => (i === 1 ? '<span class="grp">Superviseur</span>' : '') + `<a href="#${k}" data-v="${k}">${ico(k)}${l}${k === 'alertes' ? `<span class="badge">${nAl}</span>` : ''}</a>`).join('');
  $('tabbar').innerHTML = TABS.map(([k, , s]) => `<a href="#${k}" data-v="${k}">${ico(k)}<span>${s}</span>${k === 'alertes' ? `<span class="badge">${nAl}</span>` : ''}</a>`).join('');

  const done = {};
  function show() {
    let v = location.hash.slice(1); if (!TABS.some(t => t[0] === v)) v = 'rapport';
    document.querySelectorAll('.view').forEach(e => e.classList.toggle('on', e.id === 'v-' + v));
    document.querySelectorAll('[data-v]').forEach(e => e.classList.toggle('on', e.dataset.v === v));
    document.body.dataset.v = v; closeD();
    if (!done[v]) { done[v] = 1; R[v](); }
    if (v === 'carte' && map) setTimeout(() => { map.invalidateSize(); declutter(); }, 50);
    window.scrollTo(0, 0);
  }

  /* ---------- fiche latérale ---------- */
  function openD(html) { $('d-body').innerHTML = html; $('drawer').classList.add('on'); $('drawer').setAttribute('aria-hidden', 'false'); $('scrim').classList.add('on'); $('drawer').scrollTop = 0; }
  function closeD() { $('drawer').classList.remove('on'); $('drawer').setAttribute('aria-hidden', 'true'); $('scrim').classList.remove('on'); }
  $('d-x').onclick = closeD; $('scrim').onclick = closeD;
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeD(); });

  function fichePoint(id) {
    const p = D.points.find(x => x.id === id), pr = C.PRO[p.pr], e = C.etat(p), r = p.rp[J], ld = C.lastReport(p);
    const u7 = C.sum(p.rp.slice(d7).map(C.dayU)), f7 = C.sum(p.rp.slice(d7).map(C.dayF)), lo = C.lost(p);
    const days = p.rp.map((x, d) => ({ u: C.dayU(x), d, x }));
    const mx = Math.max(1, ...days.map(x => x.u));
    const last = ld >= 0 ? p.rp[ld] : null;
    const tg = [`<i class="tg ${e}">${ETAT[e]}</i>`]; if (last && !last.plv) tg.push('<i class="tg plv">PLV absente</i>');
    const top = last ? last.v.map((u, i) => [u, i]).filter(x => x[0]).sort((a, b) => b[0] - a[0]) : [];
    openD(`<div class="fh"><div class="pt">${esc(p.t)}, ${esc(p.z)}</div><h2>${esc(p.n)}</h2><div class="tgs">${tg.join('')}</div></div>
    <div class="g3"><div><b>${u7}</b><span>téléphones, 7 jours</span></div><div><b>${C.mfcfa(f7)}</b><span>ventes, 7 jours</span></div><div><b>${C.mfcfa(lo.f)}</b><span>perdus en rupture</span></div></div>
    <dl class="dl"><dt>Promoteur</dt><dd>${esc(pr.n)}</dd><dt>Superviseur</dt><dd>${esc(C.SEC[p.s].sup)}, ${esc(C.SEC[p.s].n)}</dd><dt>Dernier rapport</dt><dd>${ld < 0 ? 'aucun' : (ld === J ? "aujourd'hui" : D.jsem[ld] + ' ' + D.jours[ld]) + (last ? ' à ' + last.h + (last.wa ? ', par WhatsApp' : '') : '')}</dd></dl>
    <div class="sec"><h4>Ventes par jour</h4><div class="bars">${days.map(x => `<div class="b${x.d === J ? ' we' : ''}"><em>${x.x ? x.u : ''}</em><div class="stk" style="height:${x.x ? Math.max(3, x.u / mx * 100) : 0}%"><i style="height:100%;background:${x.x ? '#2457F5' : 'transparent'}"></i></div><span>${D.jours[x.d].slice(0, 2)}</span></div>`).join('')}</div></div>
    ${last ? `<div class="sec"><h4>Dernier rapport</h4><table class="mini-t">${top.map(([u, i]) => `<tr><td><span class="br ${D.modeles[i].m}"></span>${D.modeles[i].m} ${D.modeles[i].n}</td><td class="r">${u}</td></tr>`).join('') || '<tr><td class="muted">Aucune vente</td></tr>'}
      ${last.r.length ? `<tr><td colspan="2"><i class="tg rupture">Rupture</i> ${last.r.map(i => D.modeles[i].m + ' ' + D.modeles[i].n).join(', ')}</td></tr>` : ''}
      ${Object.entries(last.c).map(([c, px]) => `<tr><td class="muted">${C.CON[c].m} ${C.CON[c].n}</td><td class="r">${fcfa(px)}</td></tr>`).join('')}</table></div>
      ${last.ph ? `<div class="sec ph"><h4>Photo du linéaire</h4><img src="assets/lineaire.jpg?v=20261130a" alt="Linéaire du point de vente"></div>` : ''}` : ''}`);
  }
  function fichePromoteur(id) {
    const pr = C.PRO[id], s = C.scorePromoteur(id);
    openD(`<div class="fh"><div class="pt">Promoteur, ${esc(C.SEC[pr.s].n)}</div><h2>${esc(pr.n)}</h2><div class="tgs"><i class="tg ${s.sil >= 2 ? 'silence' : 'ok'}">${s.sil >= 2 ? 'Sans rapport depuis ' + s.sil + ' jours' : 'Actif'}</i></div></div>
    <div class="g3"><div><b>${s.score}/100</b><span>score</span></div><div><b>${C.mfcfa(s.f7)}</b><span>ventes, 7 jours</span></div><div><b class="${s.ev >= 0 ? 'up' : 'down'}">${s.ev >= 0 ? '+' : ''}${C.dec(s.ev, 0)} %</b><span>sur 7 jours</span></div></div>
    <dl class="dl"><dt>Rapports reçus</dt><dd>${C.dec(s.ass * 100, 0)} %</dd><dt>Photo jointe</dt><dd>${C.dec(s.phr * 100, 0)} % des rapports</dd><dt>PLV en place</dt><dd>${C.dec(s.plvr * 100, 0)} % des passages</dd></dl>
    <div class="sec"><h4>Ses points de vente</h4><table class="mini-t">${s.pts.map(p => `<tr data-p="${p.id}" style="cursor:pointer"><td><span class="dot d-${C.etat(p)}"></span> ${esc(p.n)}</td><td class="r">${C.sum(p.rp.slice(d7).map(C.dayU))} tél.</td></tr>`).join('')}</table></div>`);
    $('d-body').querySelectorAll('[data-p]').forEach(t => t.onclick = () => fichePoint(t.dataset.p));
  }

  /* ---------- vue promoteur ---------- */
  const ME = D.points.find(p => p.id === 'PV001') || D.points[0];
  const st = { v: D.modeles.map(() => 0), r: new Set(), c: {}, ph: false, plv: null };
  function rapport() {
    const pr = C.PRO[ME.pr];
    $('who').innerHTML = `<span class="av">${pr.n.split(' ').map(x => x[0]).join('').slice(0, 2)}</span><div><b>${esc(pr.n)}</b><small>${esc(ME.n)}, ${esc(ME.z)}</small></div><div class="tm">Rapport du<br><b>${D.jsem[J]} ${D.jours[J]}</b></div>`;
    $('wa-name').textContent = pr.n;
    document.querySelector('.wa-av').textContent = pr.n[0];
    $('r-ventes').innerHTML = MARQ.map(m => `<div class="bh">${logo(m)}</div>` + D.modeles.map((x, i) => [x, i]).filter(([x]) => x.m === m).map(([x, i]) => `<div class="vr" data-i="${i}"><div><b>${x.n}</b><small>${fcfa(x.px)}</small></div><div class="stp"><button type="button" data-d="-1" aria-label="Moins">−</button><span>0</span><button type="button" data-d="1" aria-label="Plus">+</button></div></div>`).join('')).join('');
    $('r-ventes').querySelectorAll('.stp button').forEach(b => b.onclick = () => {
      const i = +b.closest('.vr').dataset.i; st.v[i] = Math.max(0, st.v[i] + +b.dataset.d);
      b.parentNode.querySelector('span').textContent = st.v[i]; tot();
    });
    $('r-rupt').innerHTML = D.modeles.map((x, i) => `<button type="button" data-i="${i}"><span class="br ${x.m}"></span>${x.n}</button>`).join('');
    $('r-rupt').querySelectorAll('button').forEach(b => b.onclick = () => {
      const i = +b.dataset.i; st.r.has(i) ? st.r.delete(i) : st.r.add(i); b.classList.toggle('on');
      document.querySelector(`.vr[data-i="${i}"]`).classList.toggle('ko', st.r.has(i));
    });
    $('r-prix').innerHTML = D.conc.map(c => `<div class="pr"><div><b>${c.m} ${c.n}</b><small>Face à ${c.face.map(f => C.MOD[f].n).slice(0, 2).join(', ')}</small><span class="dn" data-c="${c.id}"></span></div><label><input inputmode="numeric" data-c="${c.id}" placeholder="${fmt(c.px)}" aria-label="Prix ${c.m} ${c.n}"><span>FCFA</span></label></div>`).join('');
    $('r-prix').querySelectorAll('input').forEach(inp => inp.oninput = () => {
      const n = +inp.value.replace(/\D/g, ''), c = C.CON[inp.dataset.c], dn = document.querySelector(`.dn[data-c="${c.id}"]`);
      if (n) st.c[c.id] = n; else delete st.c[c.id];
      dn.textContent = n && n < c.px * 0.95 ? `${C.dec((n - c.px) / c.px * 100, 0)} % sous le prix habituel` : '';
    });
    $('ph-add').onclick = () => { st.ph = true; const ph = $('r-photo'); ph.classList.add('done'); ph.innerHTML = `<img src="assets/lineaire.jpg?v=20261130a" alt="Photo du linéaire"><span class="pc">Photo jointe, ${D.jours[J]} 19 h 10</span>`; };
    $('r-plv').querySelectorAll('button').forEach(b => b.onclick = () => { st.plv = +b.dataset.v; $('r-plv').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); });
    $('r-send').onclick = send;
    $('mode').querySelectorAll('button').forEach(b => b.onclick = () => {
      $('mode').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
      $('m-form').hidden = b.dataset.m !== 'form'; $('m-wa').hidden = b.dataset.m !== 'wa';
    });
    const msg = "Bonsoir chef. Aujourd'hui 3 spark 40, 2 hot 60i, 1 note 50 pro et 4 itel A90. Plus de pop 10 depuis ce matin. Chez le voisin le redmi 14c est à 64500 et A06 à 57000. Affiche ok. Photo envoyée.";
    $('wa-txt').textContent = msg; $('wa-edit').value = msg;
    $('wa-edit').oninput = () => $('wa-txt').textContent = $('wa-edit').value;
    $('wa-go').onclick = () => $('wa-out').innerHTML = fiche(parseWA($('wa-edit').value));
    tot();
  }
  function tot() { const u = C.sum(st.v), f = st.v.reduce((s, x, i) => s + x * D.modeles[i].px, 0); $('r-tot').textContent = u ? `${u} tél., ${C.mfcfa(f)}` : ''; }
  function send() {
    const u = C.sum(st.v), miss = [];
    if (!u && !st.r.size) miss.push('les ventes du jour (ou 0 vente)');
    if (st.plv === null) miss.push('la PLV');
    if (miss.length) { $('r-ok').innerHTML = `<div class="okbox" style="background:var(--warn2);color:#7C2D12"><b>Il manque ${miss.join(' et ')}.</b>Complétez puis renvoyez.</div>`; return; }
    const f = st.v.reduce((s, x, i) => s + x * D.modeles[i].px, 0), al = [];
    if (st.r.size) al.push(`Rupture de ${[...st.r].map(i => D.modeles[i].n).join(', ')} : réassort demandé au superviseur.`);
    Object.entries(st.c).forEach(([c, n]) => { if (n < C.CON[c].px * 0.95) al.push(`${C.CON[c].m} ${C.CON[c].n} à ${fcfa(n)} : signalé au superviseur.`); });
    if (st.plv === 0) al.push('PLV absente : kit à prévoir au prochain passage.');
    $('r-ok').innerHTML = `<div class="okbox"><b>Rapport envoyé à ${esc(C.SEC[ME.s].sup)}.</b>${u} téléphones, ${fcfa(f)}${st.ph ? ', photo jointe' : ''}.${al.length ? '<ul>' + al.map(a => `<li>${esc(a)}</li>`).join('') + '</ul>' : ''}</div>`;
  }

  // lecture d'un message libre : modèles, quantités, ruptures, prix
  function norm(s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  const NUMW = { un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10 };
  function parseWA(txt) {
    const t = norm(txt).replace(/(\d)[ .](\d{3})\b/g, '$1$2');
    const out = { v: [], r: [], c: [], plv: null, ph: /photo/.test(t), unk: [] };
    const names = D.modeles.map((m, i) => ({ i, k: norm(m.n), m })).sort((a, b) => b.k.length - a.k.length);
    const used = [];
    names.forEach(({ i, k, m }) => {
      const re = new RegExp('(?:(\\d+|' + Object.keys(NUMW).join('|') + ')\\s+)?(?:' + norm(m.m) + '\\s+)?' + k.replace(/\s+/g, '\\s*') + '(?![\\w+])', 'g');
      let x; while ((x = re.exec(t))) {
        if (used.some(([a, b]) => x.index < b && x.index + x[0].length > a)) continue;
        used.push([x.index, x.index + x[0].length]);
        const before = t.slice(Math.max(0, x.index - 30), x.index);
        if (/(plus de|pas de|rupture|manque|fini)\s*$/.test(before) || /^\s*(fini|termine|en rupture)/.test(t.slice(x.index + x[0].length, x.index + x[0].length + 14))) out.r.push(i);
        else if (x[1]) out.v.push([i, NUMW[x[1]] || +x[1]]);
      }
    });
    D.conc.forEach(c => {
      const k = norm(c.n).replace(/^galaxy\s+/, '(?:galaxy\\s+)?').replace(/\s+/g, '\\s*');
      const re = new RegExp(k + '[^\\d]{0,14}(\\d{4,6})'), x = re.exec(t);
      if (x) out.c.push([c, +x[1]]);
    });
    if (/(affiche|plv|kakemono|banderole)[^.]{0,12}(ok|en place|oui|bien)/.test(t)) out.plv = 1;
    if (/(pas d'affiche|plv absente|affiche (?:abimee|absente|arrachee)|sans plv)/.test(t)) out.plv = 0;
    if (!out.v.length) out.unk.push('aucune vente reconnue');
    if (out.plv === null) out.unk.push('PLV non précisée');
    return out;
  }
  function fiche(o) {
    const u = C.sum(o.v.map(x => x[1])), f = o.v.reduce((s, [i, n]) => s + n * D.modeles[i].px, 0);
    return `<div class="fiche"><h3>${ico('ok')}Fiche créée</h3><dl>
      <dt>Point</dt><dd>${esc(ME.n)}</dd>
      <dt>Ventes</dt><dd>${o.v.map(([i, n]) => `${n} ${D.modeles[i].m} ${D.modeles[i].n}`).join('<br>') || '<span class="muted">aucune</span>'}${u ? `<br><b>${u} téléphones, ${fcfa(f)}</b>` : ''}</dd>
      <dt>Rupture</dt><dd>${o.r.map(i => `<i class="tg rupture">${D.modeles[i].n}</i>`).join(' ') || 'aucune'}</dd>
      <dt>Concurrence</dt><dd>${o.c.map(([c, n]) => `${c.m} ${c.n} : ${fcfa(n)}${n < c.px * 0.95 ? ` <i class="tg prix">${C.dec((n - c.px) / c.px * 100, 0)} %</i>` : ''}`).join('<br>') || 'aucun prix'}</dd>
      <dt>PLV</dt><dd>${o.plv === null ? '?' : o.plv ? 'en place' : 'absente'}</dd>
      <dt>Photo</dt><dd>${o.ph ? 'jointe au rapport' : 'non'}</dd></dl>
      ${o.unk.length ? `<p class="unk">À confirmer avec le promoteur : ${o.unk.join(', ')}.</p>` : ''}</div>`;
  }

  /* ---------- carte ---------- */
  let map, layer, fG = 'Abidjan', fE = 'all';
  function carte() {
    const ps = D.points, n = k => ps.filter(p => C.etat(p) === k).length;
    const ab = ps.filter(p => p.g === 'Abidjan').length;
    $('ms-s').textContent = `${ps.length} points de vente, ${ab} à Abidjan et ${ps.length - ab} à l'intérieur. Rapports du ${D.maj}.`;
    const recus = ps.filter(p => p.rp[J]).length;
    $('k-carte').innerHTML = [['gr', 'ok', recus + '/' + ps.length, 'rapports ce soir'], ['red', 'rupture', n('rupture'), 'points en rupture'], ['', 'silence', n('silence'), 'sans rapport'], ['vi', 'prix', AL.filter(a => a.k === 'prix').length, 'baisses de prix']]
      .map(([c, i, b, s]) => `<div class="kpi ${c}"><span class="ic">${ico(i)}</span><div><b>${b}</b><span>${s}</span></div></div>`).join('');
    $('legend').innerHTML = Object.entries(ETAT).map(([k, l]) => `<span><i class="dot d-${k}"></i>${l}</span>`).join('');
    const top = AL.filter(a => a.k !== 'plv').sort((a, b) => b.prio - a.prio).slice(0, 6);
    $('ms-al').innerHTML = top.map(alLi).join(''); bindAl($('ms-al'));
    $('f-g').innerHTML = [['all', 'Tout le pays'], ['Abidjan', 'Abidjan'], ['Intérieur', 'Intérieur']].map(([k, l]) => `<button data-k="${k}" class="${k === fG ? 'on' : ''}">${l}</button>`).join('');
    $('f-e').innerHTML = [['all', 'Tous'], ...Object.entries(ETAT).map(([k, l]) => [k, l.split(' ')[0] === 'Rapport' ? 'Reçus' : k === 'rupture' ? 'Ruptures' : k === 'silence' ? 'Silencieux' : 'Prix']) ].map(([k, l]) => `<button data-k="${k}" class="${k === fE ? 'on' : ''}">${k !== 'all' ? `<i class="dot d-${k}"></i>` : ''}${l}</button>`).join('');
    $('f-g').querySelectorAll('button').forEach(b => b.onclick = () => { fG = b.dataset.k; $('f-g').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); draw(true); });
    $('f-e').querySelectorAll('button').forEach(b => b.onclick = () => { fE = b.dataset.k; $('f-e').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); draw(false); });
    map = L.map('map', { zoomControl: !matchMedia('(max-width:900px)').matches }).setView([5.35, -4.0], 11);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '© OpenStreetMap' }).addTo(map);
    map.createPane('zoneLabels');
    map.getPane('zoneLabels').style.zIndex = 640;
    layer = L.layerGroup().addTo(map);
    map.on('zoomend moveend resize', declutter);
    draw(true);
  }
  /* étiquettes de communes : chacune essaie le dessus, le dessous, la droite puis la gauche de son point ;
     si aucune place n'est libre, elle se masque et revient en zoomant (les communes qui ont le plus de points passent d'abord) */
  const POS = ['haut', 'bas', 'droite', 'gauche'];
  function declutter() {
    const pane = map && map.getPane('zoneLabels'); if (!pane || !map.getContainer().offsetWidth) return;
    const els = [...pane.querySelectorAll('.zl')].sort((a, b) => b.dataset.n - a.dataset.n);
    const C0 = map.getContainer().getBoundingClientRect();
    const dedans = r => r.left >= C0.left + 4 && r.right <= C0.right - 4 && r.top >= C0.top + 4 && r.bottom <= C0.bottom - 4;
    const kept = [], over = (r, k) => r.left < k.right + 4 && r.right > k.left - 4 && r.top < k.bottom + 3 && r.bottom > k.top - 3;
    els.forEach(e => {
      e.style.visibility = '';
      const ord = e.dataset.p ? [e.dataset.p, ...POS.filter(x => x !== e.dataset.p)] : POS;
      for (const p of ord) {
        e.className = 'zl ' + p;
        const r = e.getBoundingClientRect();
        if (dedans(r) && !kept.some(k => over(r, k))) { kept.push(r); return; }
      }
      e.style.visibility = 'hidden';
    });
  }

  function draw(fit) {
    layer.clearLayers();
    const ps = D.points.filter(p => (fG === 'all' || p.g === fG) && (fE === 'all' || C.etat(p) === fE));
    const col = { ok: '#15803D', rupture: '#DC2626', silence: '#94A3B8', prix: '#7C3AED' };
    ps.forEach(p => {
      const e = C.etat(p), sz = 12 + Math.round(p.f * 6);
      const m = L.marker([p.la, p.lo], { icon: L.divIcon({ className: 'pm', html: `<i style="background:${col[e]}"></i>`, iconSize: [sz, sz] }), keyboard: false });
      m.bindTooltip(`<b>${esc(p.n)}</b><br>${ETAT[e]}`, { direction: 'top', offset: [0, -6] });
      m.on('click', () => fichePoint(p.id)); m.addTo(layer);
    });
    const zs = D.zones.filter(z => fG === 'all' || z.g === fG);
    if (fG !== 'all') {
      const nb = {}; D.points.forEach(p => { nb[p.z] = (nb[p.z] || 0) + 1; });
      const PREF = { Marcory: 'bas', Cocody: 'droite', 'Port-Bouët': 'bas' };
      zs.forEach(z => L.marker([z.la, z.lo], { pane: 'zoneLabels', icon: L.divIcon({ className: 'zlw', html: `<span class="zl ${PREF[z.z] || 'haut'}" data-p="${PREF[z.z] || ''}" data-n="${nb[z.z] || 0}">${z.z}</span>`, iconSize: [0, 0] }), interactive: false }).addTo(layer));
    }
    setTimeout(declutter, 0);
    if (fit) {
      const pts = D.points.filter(p => fG === 'all' || p.g === fG).map(p => [p.la, p.lo]);
      if (pts.length) map.fitBounds(pts, { padding: [30, 30] });
    }
  }

  /* ---------- alertes ---------- */
  function alLi(a) {
    if (a.k === 'prix') {
      const b = a.b, j = b.d0 >= 0 ? D.jsem[b.d0] + ' ' + D.jours[b.d0] : '';
      return `<li data-z="${esc(b.z)}"><span class="ai prix">${ico('prix')}</span><div><b>${esc(b.c.m)} ${esc(b.c.n)} en baisse à ${esc(b.z)}</b><small>${fcfa(Math.round(b.avant / 500) * 500)} → ${fcfa(Math.round(b.apres / 500) * 500)}, face à ${b.c.face.slice(0, 3).map(f => C.MOD[f].n).join(', ')}</small></div><div class="rv"><span class="down">${C.dec(b.pct, 0)} %</span><small>depuis le ${j}</small></div></li>`;
    }
    const p = a.p, pr = C.PRO[p.pr];
    const rv = a.k === 'rupture' ? `<b>${C.mfcfa(a.val)}</b><small>par jour en jeu</small>` : a.k === 'silence' ? `<b>${a.s} jours</b><small>${esc(pr.n)}</small>` : `<small>${esc(pr.n)}</small>`;
    return `<li data-p="${p.id}"><span class="ai ${a.k}">${ico(a.k)}</span><div><b>${esc(a.txt)}</b><small>${esc(p.n)}, ${esc(p.z)}</small></div><div class="rv">${rv}</div></li>`;
  }
  function bindAl(ul) {
    ul.querySelectorAll('li[data-p]').forEach(li => li.onclick = () => fichePoint(li.dataset.p));
    ul.querySelectorAll('li[data-z]').forEach(li => li.onclick = () => ficheZone(li.dataset.z));
  }
  function ficheZone(z) {
    const B = C.baisses().filter(b => b.z === z), ps = D.points.filter(p => p.z === z);
    const rows = D.conc.map(c => {
      const ser = D.jours.map((_, d) => C.prixCommune(z, c.id, d, d));
      return { c, ser };
    });
    openD(`<div class="fh"><div class="pt">Commune, ${ps.length} points de vente</div><h2>Prix concurrents à ${esc(z)}</h2><div class="tgs">${B.map(b => `<i class="tg prix">${b.c.n} ${C.dec(b.pct, 0)} %</i>`).join('')}</div></div>
    <p class="sub">Moyenne des prix relevés chaque soir par les promoteurs de la commune.</p>
    <div class="sec"><table class="mini-t"><tr><td></td><td class="r muted">${D.jours[0]}</td><td class="r muted">${D.jours[7]}</td><td class="r muted">${D.jours[J]}</td></tr>${rows.map(({ c, ser }) => {
      const f = ser.find(x => x), l = [...ser].reverse().find(x => x), m = ser[7];
      const r5 = x => x ? fmt(Math.round(x / 500) * 500) : '-';
      return `<tr><td>${c.m} ${c.n}</td><td class="r">${r5(f)}</td><td class="r">${r5(m)}</td><td class="r ${l && f && l < f * 0.95 ? 'down' : ''}">${r5(l)}</td></tr>`;
    }).join('')}</table></div>
    <div class="sec"><h4>Modèles exposés</h4><p style="margin:0;font-size:13.5px">${[...new Set(B.flatMap(b => b.c.face))].map(f => `<span class="br ${C.MOD[f].m}"></span>${C.MOD[f].m} ${C.MOD[f].n} (${fcfa(C.MOD[f].px)})`).join('<br>')}</p></div>
    <div class="sec"><h4>Points de la commune</h4><table class="mini-t">${ps.slice(0, 12).map(p => `<tr data-p="${p.id}" style="cursor:pointer"><td><span class="dot d-${C.etat(p)}"></span> ${esc(p.n)}</td><td class="r">${esc(C.PRO[p.pr].n)}</td></tr>`).join('')}</table></div>`);
    $('d-body').querySelectorAll('[data-p]').forEach(t => t.onclick = () => fichePoint(t.dataset.p));
  }
  let aF = 'all', aS = 'all';
  function alertes() {
    const cnt = k => AL.filter(a => a.k === k).length;
    $('a-s').textContent = `Calculées sur les rapports du ${D.maj}. Touchez une alerte pour ouvrir le point ou la commune.`;
    $('k-al').innerHTML = [['red', 'rupture', cnt('rupture'), 'ruptures'], ['', 'silence', cnt('silence'), 'points sans rapport'], ['vi', 'prix', cnt('prix'), 'baisses de prix'], ['or', 'plv', cnt('plv'), 'PLV absentes']]
      .map(([c, i, b, s]) => `<div class="kpi ${c}"><span class="ic">${ico(i)}</span><div><b>${b}</b><span>${s}</span></div></div>`).join('');
    $('a-f').innerHTML = [['all', 'Toutes'], ['rupture', 'Ruptures'], ['silence', 'Sans rapport'], ['prix', 'Prix'], ['plv', 'PLV']].map(([k, l]) => `<button data-k="${k}" class="${k === aF ? 'on' : ''}">${l}</button>`).join('');
    $('a-sec').innerHTML = '<option value="all">Tous</option>' + D.secteurs.map(s => `<option value="${s.id}">${esc(s.n)}</option>`).join('');
    $('a-f').querySelectorAll('button').forEach(b => b.onclick = () => { aF = b.dataset.k; $('a-f').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); listA(); });
    $('a-sec').onchange = () => { aS = $('a-sec').value; listA(); };
    listA();
  }
  function listA() {
    const zs = s => D.points.find(p => p.z === s);
    const l = AL.filter(a => (aF === 'all' || a.k === aF) && (aS === 'all' || (a.p ? a.p.s : zs(a.b.z).s) === aS)).sort((a, b) => b.prio - a.prio);
    $('a-list').innerHTML = l.map(alLi).join('') || '<li class="empty">Aucune alerte pour ce filtre.</li>'; bindAl($('a-list'));
  }

  /* ---------- ventes ---------- */
  function ventes() {
    const ps = D.points;
    const byDay = D.jours.map((_, d) => { const o = { TECNO: 0, Infinix: 0, itel: 0, f: 0 }; ps.forEach(p => { const r = p.rp[d]; if (!r) return; r.v.forEach((u, i) => { o[D.modeles[i].m] += u; o.f += u * D.modeles[i].px; }); }); return o; });
    const u7 = C.sum(byDay.slice(d7).map(o => o.TECNO + o.Infinix + o.itel)), u7p = C.sum(byDay.slice(0, d7).map(o => o.TECNO + o.Infinix + o.itel));
    const f7 = C.sum(byDay.slice(d7).map(o => o.f));
    $('v-s').textContent = `Ventes déclarées par les promoteurs, du ${D.jours[0]} au ${D.date}, en unités et en FCFA au prix public.`;
    const ev = (u7 - u7p) / u7p * 100;
    $('k-v').innerHTML = [['', 'unit', fmt(u7), 'téléphones, 7 jours'], ['gr', 'cash', C.mfcfa(f7), 'au prix public, 7 jours'], [ev >= 0 ? 'gr' : 'red', 'ventes', (ev >= 0 ? '+' : '') + C.dec(ev, 1) + ' %', 'sur les 7 jours d\'avant']]
      .map(([c, i, b, s]) => `<div class="kpi ${c}"><span class="ic">${ico(i)}</span><div><b>${b}</b><span>${s}</span></div></div>`).join('');
    $('v-lgd').innerHTML = MARQ.map(m => `<span><i class="br ${m}"></i>${m}</span>`).join('');
    const mx = Math.max(...byDay.map(o => o.TECNO + o.Infinix + o.itel));
    $('v-days').innerHTML = byDay.map((o, d) => { const t = o.TECNO + o.Infinix + o.itel; return `<div class="b${D.jsem[d] === 'sam.' || D.jsem[d] === 'dim.' ? ' we' : ''}"><em>${fmt(t)}</em><div class="stk" style="height:${t / mx * 100}%">${MARQ.map(m => `<i style="height:${o[m] / t * 100}%;background:${MCOL[m]}"></i>`).join('')}</div><span>${D.jsem[d].slice(0, 2)} ${D.jours[d].slice(0, 2)}</span></div>`; }).join('');
    const bm = MARQ.map(m => { let u = 0, f = 0; byDay.slice(d7).forEach((o, k) => { u += o[m]; }); ps.forEach(p => p.rp.slice(d7).forEach(r => r && r.v.forEach((x, i) => { if (D.modeles[i].m === m) f += x * D.modeles[i].px; }))); return { m, u, f }; });
    const bmx = Math.max(...bm.map(x => x.u));
    $('v-brand').innerHTML = bm.map(x => `<div class="hb">${logo(x.m)}<div class="tr"><i style="width:${x.u / bmx * 100}%;background:${MCOL[x.m]}"></i></div><b>${fmt(x.u)} tél.<small>${C.mfcfa(x.f)}</small></b></div>`).join('') + `<p class="note">Part en unités : ${bm.map(x => x.m + ' ' + C.dec(x.u / u7 * 100, 0) + ' %').join(', ')}.</p>`;
    const mod = D.modeles.map((m, i) => { let a = 0, b = 0, rr = 0; ps.forEach(p => p.rp.forEach((r, d) => { if (!r) return; if (d >= d7) { a += r.v[i]; if (r.r.includes(i)) rr++; } else b += r.v[i]; })); return { m, a, b, rr }; }).sort((x, y) => y.a * y.m.px - x.a * x.m.px);
    $('v-mod').innerHTML = `<thead><tr><th>Modèle</th><th class="hm">Gamme</th><th class="r">Prix public</th><th class="r">Unités</th><th class="r">Ventes</th><th class="r">Évolution</th><th class="r hm">Jours de rupture</th></tr></thead><tbody>${mod.map(x => { const e = x.b ? (x.a - x.b) / x.b * 100 : 0; return `<tr><td><span class="br ${x.m.m}"></span>${x.m.m} ${x.m.n}</td><td class="hm muted">${x.m.seg}</td><td class="r">${fcfa(x.m.px)}</td><td class="r">${fmt(x.a)}</td><td class="r">${C.mfcfa(x.a * x.m.px)}</td><td class="r ${e >= 0 ? 'up' : 'down'}">${e >= 0 ? '+' : ''}${C.dec(e, 0)} %</td><td class="r hm">${x.rr ? `<i class="tg rupture">${x.rr}</i>` : '-'}</td></tr>`; }).join('')}</tbody>`;
    const sec = D.secteurs.map(s => { const pp = ps.filter(p => p.s === s.id); let u = 0, f = 0; pp.forEach(p => p.rp.slice(d7).forEach(r => { u += C.dayU(r); f += C.dayF(r); })); const lo = C.sum(pp.map(p => C.lost(p).f)); return { s, n: pp.length, u, f, lo }; }).sort((a, b) => b.f - a.f);
    $('v-sec').innerHTML = `<thead><tr><th>Secteur</th><th class="hm">Superviseur</th><th class="r">Points</th><th class="r">Unités, 7 j</th><th class="r">Ventes, 7 j</th><th class="r">Perdu en rupture, 14 j</th></tr></thead><tbody>${sec.map(x => `<tr><td>${esc(x.s.n)}</td><td class="hm muted">${esc(x.s.sup)}</td><td class="r">${x.n}</td><td class="r">${fmt(x.u)}</td><td class="r">${C.mfcfa(x.f)}</td><td class="r down">${C.mfcfa(x.lo)}</td></tr>`).join('')}</tbody>`;
  }

  /* ---------- classement ---------- */
  let cG = 'all';
  function classement() {
    $('c-s').textContent = `${D.promoteurs.length} promoteurs, rapports du ${D.jours[0]} au ${D.date}.`;
    $('c-g').innerHTML = [['all', 'Tous'], ['Abidjan', 'Abidjan'], ['Intérieur', 'Intérieur']].map(([k, l]) => `<button data-k="${k}" class="${k === cG ? 'on' : ''}">${l}</button>`).join('');
    $('c-g').querySelectorAll('button').forEach(b => b.onclick = () => { cG = b.dataset.k; $('c-g').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); tblC(); });
    $('c-crit').onchange = tblC; tblC();
  }
  function tblC() {
    const k = $('c-crit').value, ZG = Object.fromEntries(D.zones.map(z => [z.z, z.g]));
    const rows = D.promoteurs.filter(p => cG === 'all' || ZG[p.z] === cG).map(p => ({ p, s: C.scorePromoteur(p.id) })).sort((a, b) => b.s[k] - a.s[k]);
    const md = ['#D4A017', '#94A3B8', '#B87333'];
    $('c-tbl').innerHTML = `<thead><tr><th>#</th><th>Promoteur</th><th class="hm">Commune</th><th>Score</th><th class="r">Ventes 7 j</th><th class="r">Évolution</th><th class="r hm">Rapports</th><th class="r hm">Photo</th></tr></thead><tbody>${rows.map((x, i) => `<tr data-pr="${x.p.id}"><td class="rk">${i < 3 ? `<span class="medal" style="background:${md[i]}">${i + 1}</span>` : i + 1}</td><td><b>${esc(x.p.n)}</b>${x.s.sil >= 2 ? ' <i class="tg silence">silencieux</i>' : ''}</td><td class="hm muted">${esc(x.p.z)}</td><td><span class="sc"><i><em style="width:${x.s.score}%"></em></i>${x.s.score}</span></td><td class="r">${C.mfcfa(x.s.f7)}</td><td class="r ${x.s.ev >= 0 ? 'up' : 'down'}">${x.s.ev >= 0 ? '+' : ''}${C.dec(x.s.ev, 0)} %</td><td class="r hm">${C.dec(x.s.ass * 100, 0)} %</td><td class="r hm">${C.dec(x.s.phr * 100, 0)} %</td></tr>`).join('')}</tbody>`;
    $('c-tbl').querySelectorAll('tr[data-pr]').forEach(t => t.onclick = () => fichePromoteur(t.dataset.pr));
  }

  const R = { rapport, carte, alertes, ventes, classement };
  window.addEventListener('hashchange', show);
  window.__parseWA = parseWA;
  show();
})();
