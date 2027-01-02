/* Le plan de l'orchestre (29/12/2026, Sébastien : « il faut que le plan de l'orchestre soit clair !! les cordes devant, les instruments graves à droite et aigus à gauche !!! »).
   Vu de derrière le chef, comme depuis la salle : les cordes devant, puis les bois, les cuivres, les percussions au fond ; dans chaque rang, du plus aigu à gauche au plus grave à droite.
   La harpe est au fond, à côté des percussions, et elle reste de la famille des cordes : des cordes pincées (Sébastien, 01/01/2027 : « mets la au fond avec les percus »). Elle ne va jamais dans le rang des bois.
   De vraies photos d'instruments (plan_orchestre.py). Le même ordre sert à la fiche imprimée (outils/support_orchestre.py) et à la page à coller de 6e. */
window.PLANO = (() => {
  const NOIR = "#11110F", ACIDE = "#D6FF00", CREME = "#F5F5E9", ROUGE = "#FF5638", ATTEND = "#8FA31E", IMG = "plan-instruments.png", LS = 1024, HS = 578, S = {"violons":[0,0,67,190],"altos":[71,0,72,190],"violoncelles":[147,0,61,190],"contrebasses":[212,0,64,190],"harpe":[280,0,81,190],"flutes":[365,0,20,190],"hautbois":[389,0,43,190],"cor_anglais":[436,0,28,190],"clarinettes":[468,0,22,190],"bassons":[494,0,71,190],"trompettes":[569,0,60,190],"cors":[633,0,219,156],"trombones":[0,194,220,108],"tuba":[224,194,121,190],"triangle":[349,194,154,190],"caisse_claire":[507,194,220,161],"cymbales":[731,194,220,159],"timbales":[0,388,161,190],"grosse_caisse":[165,388,154,190],"tam_tam":[323,388,172,190]};
  /* rang : clé de famille, titre, instruments ; instrument : id de la page de révision, nom sur une ou deux lignes, photo, musiciens dans un grand orchestre, nombre d'images au plus, article */
  const RANGS = [
    ["percussions", "Harpe et percussions", [["harpe", "Harpe", "harpe", 1, 1, "Où est la harpe ?"], ["triangle", "Triangle", "triangle", 0, 1, "Où est le triangle ?"], ["caisse-claire", "Caisse claire", "caisse_claire", 0, 1, "Où est la caisse claire ?"], ["cymbales", "Cymbales", "cymbales", 0, 1, "Où sont les cymbales ?"], ["timbales", "Timbales", "timbales", 0, 1, "Où sont les timbales ?"], ["grosse-caisse", "Grosse caisse", "grosse_caisse", 0, 1, "Où est la grosse caisse ?"], ["tam-tam", "Tam-tam", "tam_tam", 0, 1, "Où est le tam-tam ?"]]],
    ["cuivres", "Cuivres", [["trompette", "Trompettes", "trompettes", 3, 3, "Où sont les trompettes ?"], ["cor", "Cors", "cors", 4, 2, "Où sont les cors ?"], ["trombone", "Trombones", "trombones", 3, 2, "Où sont les trombones ?"], ["tuba", "Tuba", "tuba", 1, 1, "Où est le tuba ?"]]],
    ["bois", "Bois", [["flute", "Flûtes", "flutes", 3, 3, "Où sont les flûtes ?"], ["hautbois", "Hautbois", "hautbois", 2, 2, "Où sont les hautbois ?"], ["cor-anglais", "Cor anglais", "cor_anglais", 1, 1, "Où est le cor anglais ?"], ["clarinette", "Clarinettes", "clarinettes", 3, 3, "Où sont les clarinettes ?"], ["basson", "Bassons", "bassons", 3, 2, "Où sont les bassons ?"]]],
    ["cordes", "Cordes", [["violon", "Premiers violons", "violons", 16, 4, "Où sont les premiers violons ?"], ["violon", "Seconds violons", "violons", 14, 3, "Où sont les seconds violons ?"], ["alto", "Altos", "altos", 12, 3, "Où sont les altos ?"], ["violoncelle", "Violoncelles", "violoncelles", 10, 3, "Où sont les violoncelles ?"], ["contrebasse", "Contrebasses", "contrebasses", 8, 2, "Où sont les contrebasses ?"]]]
  ];
  const HAUT = { p: [84, 88, 92, 112], g: [118, 126, 132, 168] }, COUPE = n => n.length > 11 || / /.test(n) && n !== "Tam-tam" ? n.split(" ") : [n];

  /* o.joue(id ou « famille-x », élément) : faire entendre ; o.dit(texte) : la phrase sous le plan ; o.info(id) : ce qu'on dit de l'instrument */
  function monter(z, o) {
    let W = 0, fam = "", ici = -1, vides = new Set(), jeu = null, ON = new Set(), SONNE = new Set(); const C = []; RANGS.forEach(([f, , L], r) => L.forEach((q, k) => C.push({ r, k, n: L.length, f: q[0] === "harpe" ? "cordes" : f, id: q[0], nom: q[1], ph: q[2], eff: q[3], max: q[4], ou: q[5], i: C.length })));
    z.classList.add("plano"); z.innerHTML = `<div class="po-scene"></div>`; const sc = z.querySelector(".po-scene");
    function dessiner() {
      W = Math.round(sc.clientWidth || 360); const tel = W < 620, gd = HAUT.g.map(h => Math.round(h * Math.min(1.08, Math.max(.8, W / 1000)))), hm = !tel && o.haut ? o.haut() : 1e4, serre = !tel && gd.reduce((a, b) => a + b, 0) + 120 + Math.min(96, W * .1) + 74 > hm, bande = tel ? 21 : serre ? 25 : 30, creux = tel ? 28 : serre ? 52 : Math.min(96, W * .1), bas = tel ? 64 : serre ? 58 : 74, ks = serre ? (hm - 4 * bande - creux - bas) / HAUT.g.reduce((a, b) => a + b, 0) : 0, hs = tel ? HAUT.p : serre ? HAUT.g.map(h => Math.round(h * ks)) : gd, cx = W / 2,   /* serre : tout le plan tient dans l'écran d'un ordinateur portable */ H = hs.reduce((a, b) => a + b + bande, 0) + creux + bas, a = creux / (cx * cx);
      const y = (x, b) => b + a * (x - cx) * (x - cx), arc = (x0, x1, b, sens) => { const c = a * (x0 - cx) * (x1 - cx) + b, m = (x0 + x1) / 2; return sens ? `L${x1} ${y(x1, b).toFixed(1)}Q${m} ${c.toFixed(1)} ${x0} ${y(x0, b).toFixed(1)}` : `M${x0} ${y(x0, b).toFixed(1)}Q${m} ${c.toFixed(1)} ${x1} ${y(x1, b).toFixed(1)}`; };
      let h = "", b0 = 0;
      RANGS.forEach(([f, t], r) => {
        const hr = hs[r], b = b0 + bande, L = C.filter(c => c.r === r), w = W / L.length; b0 = b + hr;
        h += `<text class="po-t" x="${cx}" y="${(b - bande * .26).toFixed(1)}" text-anchor="middle" font-size="${tel ? 17 : serre ? 21 : 25}" fill="${fam === f ? CREME : ACIDE}">${t}</text>`;
        L.forEach(c => {
          const g = tel ? 2 : 3, x0 = c.k ? c.k * w + g / 2 : 0, x1 = c.k < L.length - 1 ? (c.k + 1) * w - g / 2 : W, m = (x0 + x1) / 2, yc = y(m, b), v = vides.has(c.i), on = !v && (ici === c.i || fam && fam === c.f || ON.has(c.i)), pale = !jeu && (fam || ON.size || ici >= 0) && !on, N = COUPE(c.nom), ft = Math.min(tel ? 14 : 21, (x1 - x0 - (tel ? 5 : 12)) / (Math.max(...N.map(l => l.length)) * .5)), pente = Math.atan(2 * a * (m - cx)) * 180 / Math.PI, hl = N.length * ft * .98 + (tel ? 7 : 11), hp = hr - hl - (tel ? 9 : 16);
          h += `<g class="po-c${v ? " vide" : ""}${pale ? " pale" : ""}" role="button" tabindex="0" aria-pressed="${on}" data-c="${c.i}" aria-label="${v ? `Place vide, rang ${["du fond", "des cuivres", "des bois", "de devant"][r]}, ${c.k + 1} sur ${c.n} en partant de la gauche` : c.nom}"><path d="${arc(x0, x1, b)}${arc(x0, x1, b + hr, 1)}Z" fill="${v ? "#3a3a34" : teinte(c.i, on)}"/>`;
          if (v) h += `<text class="po-t" x="${m}" y="${yc + hr / 2 + (tel ? 13 : 20)}" text-anchor="middle" font-size="${tel ? 36 : 56}" fill="${CREME}">?</text>`;
          else if (serre) {   // plan bas : la photo à gauche sur toute la hauteur, le nombre et le nom à droite
            const s = S[c.ph], lz = (x1 - x0) * .46, hz = hr - 12, e = Math.min(hz / s[3], (lz - 8) / s[2]), wi = s[2] * e, hi = s[3] * e, n = Math.max(1, Math.min(c.max, Math.floor((lz - 6) / (wi * .8) - .25))), pas = wi * .8, mi = x0 + 6 + lz / 2, yi = y(mi, b), mt = x0 + (x1 - x0) * .73, yt = y(mt, b), f2 = Math.min(20, (x1 - x0) * .5 / (Math.max(...N.map(l => l.length)) * .5)), p2 = Math.atan(2 * a * (mt - cx)) * 180 / Math.PI, bi = `transform="translate(${mt.toFixed(1)} ${yt.toFixed(1)}) skewY(${p2.toFixed(2)}) translate(${(-mt).toFixed(1)} ${(-yt).toFixed(1)})"`, ht = N.length * f2 + (c.eff > 1 ? 27 : 0), y0 = yt + (hr - ht) / 2;
            for (let j = 0; j < n; j++) h += `<svg x="${(mi - (wi + (n - 1) * pas) / 2 + j * pas).toFixed(1)}" y="${(yi + (hr - hi) / 2).toFixed(1)}" width="${wi.toFixed(1)}" height="${hi.toFixed(1)}" viewBox="${s.join(" ")}"><image href="${o.base}${IMG}" width="${LS}" height="${HS}"/></svg>`;
            if (c.eff > 1) h += `<text class="po-t" x="${mt}" y="${(y0 + 23).toFixed(1)}" text-anchor="middle" font-size="29" fill="${NOIR}" ${bi}>${c.eff}</text>`;
            N.forEach((l, j) => { h += `<text class="po-t" x="${mt}" y="${(y0 + (c.eff > 1 ? 27 : 0) + (j + .84) * f2).toFixed(1)}" text-anchor="middle" font-size="${f2.toFixed(1)}" fill="${NOIR}" ${bi}>${l}</text>`; });
            if (c.id === "harpe") h += `<text class="po-s" x="${mt - 5}" y="${(y0 + N.length * f2 + 13).toFixed(1)}" text-anchor="middle" font-size="11.5" fill="${NOIR}" ${bi}>corde pincée</text>`;
          }
          else {
            const s = S[c.ph], e = Math.min(hp / s[3], (x1 - x0 - 10) / s[2]), wi = s[2] * e, hi = s[3] * e, chiffre = c.eff > 1 ? tel ? 19 : 44 : 0, n = Math.max(1, Math.min(c.max, Math.floor((x1 - x0 - 14 - chiffre) / (wi * .8) - .25))), pas = wi * .8, tot = wi + (n - 1) * pas;
            for (let j = 0; j < n; j++) h += `<svg x="${(m + Math.max(0, chiffre + tot / 2 - (x1 - x0) / 2 + 4) - tot / 2 + j * pas).toFixed(1)}" y="${(yc + (tel ? 5 : 9) + hp - hi).toFixed(1)}" width="${wi.toFixed(1)}" height="${hi.toFixed(1)}" viewBox="${s.join(" ")}"><image href="${o.base}${IMG}" width="${LS}" height="${HS}"/></svg>`;
            const biais = `transform="translate(${m.toFixed(1)} ${yc.toFixed(1)}) skewY(${pente.toFixed(2)}) translate(${(-m).toFixed(1)} ${(-yc).toFixed(1)})"`;   // le nom suit la pente du rang, l'instrument reste droit
            N.forEach((l, j) => { h += `<text class="po-t" x="${m}" y="${(yc + hr - (tel ? 7 : 11) - (N.length - 1 - j) * ft * .98).toFixed(1)}" text-anchor="middle" font-size="${ft}" fill="${NOIR}" ${biais}>${l}</text>`; });
            if (c.eff > 1) h += `<text class="po-t" x="${x0 + (tel ? 5 : 11)}" y="${(yc + (tel ? 18 : 32)).toFixed(1)}" font-size="${tel ? 17 : 32}" fill="${NOIR}" ${biais}>${c.eff}</text>`;
          }
          h += "</g>";
        });
      });
      const yb = b0 + (tel ? 17 : serre ? 8 : 22), lc = tel ? 74 : 124, hc = tel ? 30 : serre ? 34 : 42, ya = H - (tel ? 14 : 18), fl = tel ? 15 : 22;
      h += `<rect x="${cx - lc / 2}" y="${yb}" width="${lc}" height="${hc}" fill="${ROUGE}"/><text class="po-t" x="${cx}" y="${yb + hc * .76}" text-anchor="middle" font-size="${tel ? 23 : serre ? 26 : 33}" fill="${NOIR}">Le chef</text>`;
      h += `<text class="po-t" x="${tel ? 6 : 14}" y="${ya}" font-size="${fl}" fill="${CREME}">← Aigus</text><text class="po-t" x="${W - (tel ? 6 : 14)}" y="${ya}" text-anchor="end" font-size="${fl}" fill="${CREME}">Graves →</text><text class="po-t" x="${cx}" y="${H - (tel ? 3 : 7)}" text-anchor="middle" font-size="${tel ? 13 : 16}" fill="${CREME}">Le public</text>`;
      sc.innerHTML = `<svg class="po-svg" width="${W}" height="${Math.round(H)}" viewBox="0 0 ${W} ${Math.round(H)}" role="group" aria-label="Plan de l'orchestre : les cordes devant, puis les bois, les cuivres, et au fond la harpe et les percussions. La harpe est une corde pincée. Dans chaque rang, les instruments aigus à gauche, les graves à droite.">${h}</svg>`;
      sc.querySelectorAll(".po-c").forEach(g => { g.onclick = () => toucher(C[+g.dataset.c]); g.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); const k = g.dataset.c; toucher(C[+k]); const n = sc.querySelector(`[data-c="${k}"]`); if (n) n.focus(); } }; });
    }
    const montre = (f, i) => { fam = f || ""; ici = i === undefined ? -1 : i; dessiner(); };
    /* Les instruments empilés : ceux qui jouent sont vifs, ceux qui comptent leurs mesures plus sombres, les autres en retrait. Rien n'est redessiné : une couleur change. */
    const teinte = (i, on) => !on ? CREME : ON.has(i) && ici !== i && !SONNE.has(i) ? ATTEND : ACIDE;
    function allume(on, sonne, seul) { ON = on; SONNE = sonne; ici = seul === undefined || seul === null ? -1 : seul; fam = ""; sc.querySelectorAll(".po-c").forEach(g => { const i = +g.dataset.c, a = ON.has(i) || ici === i; g.classList.toggle("pale", (ON.size > 0 || ici >= 0) && !a); g.setAttribute("aria-pressed", a); g.querySelector("path").setAttribute("fill", teinte(i, a)); }); }
    function toucher(c) {
      if (jeu) return repondre(c); if (o.toucher) return o.toucher(c); if (ici === c.i) { o.taire(); return montre(); }
      o.joue(c.id + "-a", () => { if (ici === c.i) montre(); }); montre("", c.i); o.dit(`${c.nom}. ${o.info(c.id)}`);
    }
    /* Remplir le plan : des places vides, une question à la fois. La place trouvée se remplit ; après deux erreurs, elle se montre. */
    const melange = L => { const a = L.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    function jouer(tout) { o.taire(); fam = ""; ici = -1; const L = melange(C).slice(0, tout ? C.length : 8); vides = new Set(L.map(c => c.i)); jeu = { L, n: 0, bon: 0, rate: 0, tout }; o.etat(1); dessiner(); o.dit(L[0].ou); }
    function repondre(c) {
      const q = jeu.L[jeu.n]; if (!q || !vides.has(c.i)) return; const juste = c.i === q.i || c.id === q.id && c.nom === q.nom;
      if (!juste && ++jeu.rate < 2) return o.dit(c.r !== q.r ? `Pas dans ce rang. ${q.ou} ${q.id === "harpe" ? "C'est une corde pincée, mais elle se tient au fond." : "Pense à sa famille."}` : `Le bon rang. ${q.ou} ${q.id === "harpe" ? "Elle est au bout du rang, à gauche." : c.k > q.k ? "Plus aigu : va vers la gauche." : "Plus grave : va vers la droite."}`);
      if (juste && !jeu.rate) jeu.bon++; vides.delete(q.i); ici = q.i; jeu.n++; const s = jeu.L[jeu.n], a = jeu.rate > 1 ? `C'était là : ${q.nom.toLowerCase()}. ` : "Oui. "; jeu.rate = 0;
      if (s) { dessiner(); return o.dit(a + s.ou); } const { bon, L, tout } = jeu; jeu = null; dessiner(); o.dit(`${a}${bon} sur ${L.length} du premier coup.${bon === L.length ? tout ? " Tu connais tout le plan." : " Essaie avec toutes les places vides." : ""}`); o.etat(0, bon >= L.length - 2);
    }
    const arreter = () => { jeu = null; vides.clear(); montre(); o.etat(0); };
    dessiner(); if (window.ResizeObserver) { const R = new ResizeObserver(() => { if (!document.body.contains(sc)) return R.disconnect(); if (Math.abs(sc.clientWidth - W) > 1) dessiner(); }); R.observe(sc); } if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => document.body.contains(sc) && dessiner());
    return { montre, allume, jouer, arreter, C, enJeu: () => jeu };
  }
  return { monter, RANGS };
})();
