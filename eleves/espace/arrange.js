/* Arranger de vrais enregistrements (28/12/2026) : chaque ligne est un musicien, chaque colonne une phrase, un doigt suffit.
   « orchestre » : un choral de Bach, quatre voix, trois familles d'instruments, on choisit qui chante quoi. « boucles » : un disque de 1925 et des machines, on choisit qui joue quand.
   Sons : les pistes des ensembles (outils/ensembles.js). Même parti que la toile : du trait, du noir, peu de réglages. */
window.ARRANGE = (() => {
  const COUL = ["", "#D6FF00", "#FF5638", "#8fa0ff"], CREME = "#F5F5E9", GRIS = "#A8A89C", borne = (v, a, b) => Math.max(a, Math.min(b, v));
  const P = {
    orchestre: { groupe: "choral", lignes: [["s", "Soprano"], ["a", "Alto"], ["t", "Ténor"], ["b", "Basse"]], etats: [["", "silence"], ["bois", "bois"], ["cuivres", "cuivres"], ["saxos", "saxophones"]], phrases: [0, 6.5, 12.9, 19.2, 25.05, 30.95, 36.95, 44.88], noms: ["Phrase 1", "Phrase 2", "Phrase 1, reprise", "Phrase 2, reprise", "Phrase 3", "Phrase 4", "La dernière phrase"], bouton: "Lancer l'orchestre", vide: "Tout le monde se tait",
      depart: [[1, 1, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0], [1, 1, 0, 0, 0, 0, 0]], aide: "Touche une case : elle passe du silence aux bois, puis aux cuivres, puis aux saxophones.",
      buts: [["Commence à un ou deux pupitres, finis à quatre", (g, n) => { const q = c => g.filter(l => l[c]).length; return q(0) > 0 && q(0) < 3 && q(n - 1) === 4; }], ["Mets la mélodie en lumière : elle seule change de famille", (g, n) => Array.from({ length: n }, (_, c) => c).some(c => g[0][c] && g[1][c] && g[1][c] === g[2][c] && g[2][c] === g[3][c] && g[0][c] !== g[1][c])], ["Fais entendre la même phrase deux fois, avec deux couleurs", g => [0, 1].some(c => g.some(l => l[c]) && g.some(l => l[c + 2]) && g.some(l => l[c] !== l[c + 2] && l[c] && l[c + 2]))]] },
    boucles: { groupe: "platines", lignes: [["disque", "Le disque de 1925"], ["scratch", "Scratch"], ["batterie", "Batterie"], ["basse", "Basse"], ["piano", "Piano électrique"], ["cordes", "Cordes"]], etats: [["", "silence"], ["1", "joue"]], phrases: [0, 5.217, 10.435, 15.652, 20.87, 26.087, 31.304, 36.522, 41.739, 46.957, 52.174, 57.391, 62.609, 67.826, 74.04], bouton: "Lancer la musique", vide: "Tout le monde se tait",
      depart: [[1, 1, 1, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 1, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0]], aide: "Touche une case pour faire entrer ou sortir une couche.",
      buts: [["Un début avec une seule couche", (g, n) => g.filter(l => l[0]).length === 1], ["Un vrai trou : presque plus rien, puis tout revient", (g, n) => { const q = c => g.filter(l => l[c]).length; return Array.from({ length: n - 2 }, (_, c) => c + 1).some(c => q(c) <= 1 && q(c - 1) >= 3 && q(c + 1) >= 3); }], ["Une fin où les couches s'en vont une par une", (g, n) => { const q = c => g.filter(l => l[c]).length; return q(n - 3) > q(n - 2) && q(n - 2) > q(n - 1) && q(n - 1) > 0; }]] }
  };

  function monter(z, K, id, sorte, o) {
    const G = P[sorte], L = G.lignes, NL = L.length, NP = G.phrases.length - 1, deux = G.etats.length === 2; o = { liens: [], ...o };
    const v0 = K.lire()[id], S = v0 && v0.v === 2 && v0.g && v0.g.length === NL && v0.g[0].length === G.depart[0].length ? v0 : { v: 2, g: G.depart.map(l => l.slice()) }, garder = () => K.garder(id, S), NC = S.g[0].length;
    z.innerHTML = `<div class="ar" style="--n:${NC}"><div class="ar-vue"><canvas class="ar-c" aria-hidden="true"></canvas><div class="ar-cases">${L.map((l, r) => Array.from({ length: NC }, (_, c) => `<button type="button" data-l="${r}" data-c="${c}"></button>`).join("")).join("")}</div>${L.map((l, r) => `<b class="ar-nom" style="top:${r / NL * 100}%">${l[1]}</b>`).join("")}</div>
      <p class="ar-dit" aria-live="polite">${G.aide}</p>
      <div class="ar-go"><button type="button" class="ar-lance" id="ea-lance" data-t="${G.bouton}">${G.bouton}</button><button type="button" id="ea-vide">Tout effacer</button></div>
      ${deux ? "" : `<p class="ar-cle">${G.etats.slice(1).map((e, i) => `<span style="--q:${COUL[i + 1]}">${e[1]}</span>`).join("")}</p>`}<ul class="im-buts ar-buts"></ul>
      <p class="im-qui">${sorte === "orchestre" ? "Bach, Ich steh an deiner Krippe hier, 1736. Douze vrais enregistrements : chaque voix a été jouée par trois instruments différents (ChoraleBricks, CC BY 4.0)." : "Bessie Smith, Yellow Dog Blues, 1925, domaine public. Le disque a été découpé temps par temps ; les gestes du batteur viennent du Groove MIDI Dataset, CC BY 4.0."}</p>${o.liens.length ? `<p class="th-liens">${o.liens.map(([h, t]) => `<a href="${h}">${t}</a>`).join("")}</p>` : ""}</div>`;
    const $ = s => z.querySelector(s), cv = $(".ar-c"), x = cv.getContext("2d"), go = $(".ar-lance"), dit = $(".ar-dit"), BT = [...z.querySelectorAll(".ar-cases button")];
    let N = null, E = null, W = 1, H = 1, joue = 0, t0 = 0, pos0 = 0, GA = {}, SR = [], bus = null, AC = null, img = 0, tour = 0, phr = -1;
    /* « boucles » : quatorze phrases enregistrées pour huit cases. Chaque case joue, pour chaque couche, un passage où elle est vraiment là, et sur le même accord : une case sur quatre va sur ré bémol, dans toutes les couches. */
    const ou = (r, c) => deux ? CARTE[r][c % CARTE[r].length] : c, CARTE = [[0, 1, 2, 3, 4, 5, 6, 7], [1, 5, 1, 3, 5, 1, 5, 7], [2, 4, 5, 3, 6, 10, 12, 7], [4, 5, 6, 7, 10, 12, 4, 11], [6, 10, 12, 7, 6, 10, 12, 11], [10, 12, 13, 11, 10, 12, 13, 11]];
    const cle = (r, e) => deux ? L[r][0] : L[r][0] + "-" + G.etats[e][0], DUR = c => deux ? 5.217 : G.phrases[c + 1] - G.phrases[c], DEB = Array.from({ length: NC + 1 }, (_, c) => { let s = 0; for (let k = 0; k < c; k++) s += DUR(k); return s; }), TOT = DEB[NC];

    /* ---------- Dessiner : l'enveloppe de chaque piste, un trait par instant ---------- */
    function taille() { const r = cv.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1); W = r.width; H = r.height; cv.width = Math.round(W * d); cv.height = Math.round(H * d); x.setTransform(d, 0, 0, d, 0, 0); peindre(); }
    const temps = () => joue ? borne(AC.currentTime - t0 - (AC.outputLatency || AC.baseLatency || 0) + pos0, 0, TOT) : -1;
    function peindre() {
      const hl = H / NL, wc = W / NC, t = temps(); x.fillStyle = "#11110F"; x.fillRect(0, 0, W, H);
      for (let r = 0; r < NL; r++) for (let c = 0; c < NC; c++) {
        const e = S.g[r][c], X = c * wc, y = r * hl + hl * .6, col = e ? COUL[e] : "#3a3a35", env = E && E.e[cle(r, e || 1)], a = G.phrases[ou(r, c)], n = Math.max(4, Math.floor((wc - 6) / 3)); x.fillStyle = col;
        for (let i = 0; i < n; i++) { const v = env ? (env[Math.floor((a + DUR(c) * i / n) * E.p)] || 0) / 100 : .1, h = Math.max(1.5, v * v * hl * (e ? .72 : .3)), q = DEB[c] + DUR(c) * i / n; x.globalAlpha = e && t >= 0 && q > t ? .45 : 1; x.fillRect(X + 3 + i * 3, y - h / 2, 1.6, h); } x.globalAlpha = 1;
      }
      x.fillStyle = "#34342f"; for (let r = 1; r < NL; r++) x.fillRect(0, Math.round(r * hl), W, 1);
      if (t >= 0) { const c = Math.max(0, DEB.findIndex(d => d > t) - 1); x.fillStyle = CREME; x.fillRect((c + (t - DEB[c]) / DUR(c)) * wc - 1, 0, 2.5, H); }
    }
    function cases() { BT.forEach(b => { const r = +b.dataset.l, c = +b.dataset.c, e = S.g[r][c]; b.setAttribute("aria-label", `${L[r][1]}, ${G.noms ? G.noms[c] : "partie " + (c + 1)} : ${G.etats[e][1]}`); if (deux) b.setAttribute("aria-pressed", !!e); }); $(".ar-buts").innerHTML = G.buts.map(([t, f]) => `<li class="${f(S.g, NC) ? "ok" : ""}">${t}</li>`).join(""); peindre(); }

    /* ---------- Jouer : toutes les prises tournent, on n'ouvre que celles qui sont choisies ---------- */
    function regler(c, t) { if (!GA[c]) return; for (let r = 0; r < NL; r++) for (let e = 1; e < G.etats.length; e++) { const g = GA[c][r + "," + e]; if (g) { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(S.g[r][c] === e ? 1 : 0, t, .012); } } }
    function programmer(c, t, d) {   // une phrase : les prises de cette phrase, chacune avec son robinet
      GA[c] = {}; const fin = t + DUR(c) - d, F = .012;
      for (let r = 0; r < NL; r++) for (let e = 1; e < G.etats.length; e++) { const b = N.b[cle(r, e)]; if (!b) continue; const s = AC.createBufferSource(), g = AC.createGain(), h = AC.createGain(), de = G.phrases[ou(r, c)] + d; s.buffer = b; g.gain.setValueAtTime(S.g[r][c] === e ? 1 : 0, t); h.gain.setValueAtTime(0, t); h.gain.linearRampToValueAtTime(1, t + F); h.gain.setValueAtTime(1, fin); h.gain.linearRampToValueAtTime(0, fin + F); s.h = h; s.connect(h); h.connect(g); g.connect(bus); s.start(t, de, DUR(c) - d + F); SR.push(s); GA[c][r + "," + e] = g; s.onended = () => { try { g.disconnect(); } catch (_) {} }; }
    }
    function arreter() { tour++; joue = 0; phr = -1; const tq = AC ? AC.currentTime : 0; SR.forEach(s => { try { s.h.gain.cancelScheduledValues(tq); s.h.gain.setTargetAtTime(0, tq, .008); s.stop(tq + .05); } catch (_) {} }); SR = []; GA = {}; go.textContent = G.bouton; cancelAnimationFrame(img); if (document.body.contains(cv)) peindre(); }
    async function partir(c) {
      arreter(); K.stop(); const n = ++tour; K.deverrouiller(); AC = K.audio(); go.textContent = "Arrêter"; go.setAttribute("aria-busy", "true"); dit.textContent = "Les musiciens arrivent.";
      try { N = await enCharger(enGroupe(G.groupe)); E = N; } catch (_) { go.removeAttribute("aria-busy"); go.textContent = G.bouton; dit.textContent = "Le son n'est pas arrivé. Vérifie la connexion et réessaie."; return; } go.removeAttribute("aria-busy"); if (n !== tour || !document.body.contains(cv)) return;
      if (!bus) { bus = AC.createGain(); bus.gain.value = 1; bus.connect(K.sortie()); } t0 = AC.currentTime + .12; pos0 = DEB[c]; joue = 1; programmer(c, t0, 0); let s = c + 1; phr = -1;
      (function vue() { if (n !== tour) return; if (!document.body.contains(cv)) return arreter(); const t = AC.currentTime - t0 + pos0; while (s < NC && DEB[s] - t < .6) { programmer(s, t0 + DEB[s] - pos0, 0); s++; } if (t > TOT + .15) { arreter(); dit.textContent = "Fini. Change une case et réécoute."; return; }
        const q = Math.max(0, DEB.findIndex(d => d > t) - 1); if (q !== phr && t < TOT) { phr = q; const M = L.map((l, r) => [l[1], S.g[r][q]]).filter(m => m[1]); dit.textContent = `${G.noms ? G.noms[q] : "Partie " + (q + 1) + " sur " + NC} : ${M.length ? M.map(m => deux ? m[0].toLowerCase() : `${m[0].toLowerCase()} aux ${G.etats[m[1]][1]}`).join(", ") : G.vide.toLowerCase()}.`; } peindre(); img = requestAnimationFrame(vue); })();
    }
    BT.forEach(b => b.onclick = () => { const r = +b.dataset.l, c = +b.dataset.c; S.g[r][c] = (S.g[r][c] + 1) % G.etats.length; garder(); cases(); if (joue) regler(c, AC.currentTime); else { const e = S.g[r][c], qui = enGroupe(G.groupe), T = !deux && e && qui.tim.find(y => y[0] === G.etats[e][0]); dit.textContent = `${L[r][1]}, ${G.noms ? G.noms[c].toLowerCase() : "partie " + (c + 1)} : ${T ? T[2][L[r][0]].toLowerCase() : G.etats[e][1]}.`; } });
    go.onclick = () => joue || go.textContent === "Arrêter" ? (arreter(), dit.textContent = G.aide) : partir(0);
    $("#ea-vide").onclick = () => { S.g = S.g.map(l => l.map(() => 0)); garder(); cases(); if (joue) for (const c in GA) regler(+c, AC.currentTime); dit.textContent = G.vide + ". " + G.aide; };
    if (window.ResizeObserver) new ResizeObserver(() => document.body.contains(cv) && taille()).observe(cv); K.quitter(arreter); cases(); taille(); requestAnimationFrame(taille);
    machineFichier(`faust/banque/ensembles/${G.groupe}.json`).then(r => r.json()).then(j => { E = j; if (document.body.contains(cv)) peindre(); }).catch(() => {});
  }
  return { monter };
})();
