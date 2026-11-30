(function () {
  const C = window.CALC, I = C.impact();
  document.querySelectorAll('.asof').forEach(e => e.textContent = C.D.date);
  document.getElementById('h-asof').textContent = `${C.D.points.length} points de vente suivis, rapports arrêtés au ${C.D.date}.`;
  const ic = {
    perdu: '<svg viewBox="0 0 24 24"><path d="M3 3v18h18"/><path d="M7 9l4 4 3-3 6 6"/></svg>',
    temps: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    taux: '<svg viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5"/></svg>'
  };
  const K = [
    { i: 'perdu', v: C.mfcfa(I.lf), l: 'de ventes perdues en rupture, vues en 14 jours',
      m: `Pour chaque point et chaque modèle, la moyenne vendue les jours sans rupture, multipliée par le nombre de jours où le promoteur a signalé la rupture, puis par le prix public. Soit ${C.fmt(I.lu)} téléphones sur ${C.fmt(I.tu)} vendus (${C.dec(I.lu / I.tu * 100, 1)} %). Une rupture déclarée le soir déclenche le réassort le lendemain.` },
    { i: 'temps', v: C.dec(I.avMoy, 0) + ' jours', l: "d'avance sur une baisse de prix concurrent",
      m: `${I.B.length} baisses de prix repérées (Samsung, Xiaomi, Honor) : prix moyen relevé dans la commune sur les 3 derniers jours, au moins 5 % sous celui des 7 premiers. L'alerte part le soir où le premier promoteur la relève ; avec le fichier Excel consolidé chaque lundi, elle arrivait en moyenne ${C.dec(I.avMoy, 0)} jours plus tard.` },
    { i: 'taux', v: C.dec(I.taux, 0) + ' %', l: 'des rapports attendus reçus chaque soir',
      m: `Rapports reçus sur ${C.fmt(I.n)} points x 14 jours. Les ${I.sil.length} points sans rapport depuis 2 jours ou plus sont listés en alerte pour le superviseur, au lieu d'être découverts en fin de mois.` }
  ];
  document.getElementById('impacts').innerHTML = K.map(k => `<div class="imp"><span class="ic">${ic[k.i]}</span><div class="v">${k.v}</div><div class="l">${k.l}</div><details><summary>Méthode</summary><p>${k.m}</p></details></div>`).join('');
})();
