/* « Fabrique un rythme » (29/12/2026, « les jeux de soi-disant création sont à revoir ») : dix vrais batteurs, une mesure chacun, posée sur seize cases
   avec sa force et son placement exacts (boite_rythmes.js). On cherche le signe qui fait reconnaître le style, on l'enlève, puis on écrit le sien.
   Même parti que la toile : du trait nu sur fond noir. Une touche : un coup fort, puis doux, puis rien. */
window.BOITE = (() => {
  const ROUGE = "#FF5638", ACIDE = "#D6FF00", CREME = "#F5F5E9", borne = (v, a, b) => Math.max(a, Math.min(b, v));
  const L = [["kick", "Grosse caisse"], ["snare", "Caisse claire"], ["rim", "Bord de caisse"], ["hatc", "Charleston"], ["hato", "Charleston ouvert"], ["ride", "Cymbale"], ["tom", "Tom"], ["cow", "Cloche"]], NL = 8;
  const VOL = { kick: .95, snare: .8, rim: .75, hatc: .5, hato: .5, ride: .5, tom: .85, cow: .5 }, PAN = { hatc: .28, hato: .28, ride: -.3, tom: -.25, cow: .35, rim: -.12 };
  /* volume de chaque style, réglé sur la mesure (outils/tests/boite.js) ; un limiteur commun retient les empilements */
  const FORCE = { rock: 1.4, funk: 1.5, disco: .95, reggae: 1.4, bossa: 2.3, samba: 1, afrobeat: 1, fanfare: 1, swing: 1, boombap: 1.8, trap: 1.2, moi: 1.1 };
  const KITS = [["batterie", "Studio"], ["swirly", "Claire"], ["brute", "Brute"], ["jazz", "Jazz"], ["balais", "Balais"], ["perc", "Percussions"], ["tabla", "Tabla"], ["hiphop", "Hip-hop"], ["tr808", "TR-808"], ["club", "Club"]];
  const T = (p, s) => [...s].map((c, i) => c === "." ? 0 : [p, i, c === "x" ? 85 : 42, 0]).filter(Boolean);
  /* nom, tempo, batterie, photo, signe : les cases qui font reconnaître le style, ce qu'on entend, ce qui reste sans lui, page de l'Atlas */
  const R = {
    rock: ["Rock", 120, "brute", "kinks", [["snare", 4], ["snare", 12]], "La caisse claire claque sur les temps 2 et 4. C'est le backbeat, celui sur lequel le public frappe dans ses mains.", "Le tempo est toujours là, mais plus rien ne répond à la grosse caisse.", "rock"],
    funk: ["Funk", 100, "swirly", 0, [["snare", 1], ["snare", 5], ["snare", 7], ["snare", 9], ["snare", 13], ["snare", 15]], "Entre ses deux grands coups, la caisse claire murmure. Ces coups presque inaudibles s'appellent des notes fantômes.", "Le rythme devient carré. Ce qui faisait danser, c'étaient les petits coups qu'on entend à peine.", "funk"],
    disco: ["Disco", 120, "batterie", "mozartdisco", [["hato", 2], ["hato", 6], ["hato", 10], ["hato", 14]], "La grosse caisse tombe sur les quatre temps et le charleston s'ouvre exactement entre eux, à contretemps. La house a gardé cette formule.", "Il ne reste qu'une marche : la grosse caisse avance, plus rien ne rebondit.", "disco"],
    reggae: ["Reggae", 156, "batterie", "redemption", [["kick", 8], ["rim", 8]], "Rien d'important sur le premier temps. Tout le poids tombe sur le troisième : c'est le one drop.", "Sans ce coup, le charleston tourne dans le vide : on ne sait plus où est la mesure.", "reggae"],
    bossa: ["Bossa nova", 127, "balais", "bossa", [["rim", 0], ["rim", 4], ["rim", 10]], "Le bord de la caisse claire dessine un rythme irrégulier, posé sur une grosse caisse et un charleston très réguliers.", "Tout devient lisse. Le balancement venait de ces trois coups inégalement espacés.", "bossa-nova"],
    samba: ["Samba", 89, "batterie", 0, [["tom", 4], ["tom", 12]], "Un tambour grave pèse sur les temps 2 et 4. Dans une école de samba, c'est le rôle du surdo, le plus gros tambour.", "Les petits coups courent encore, mais la mesure a perdu son poids.", "samba"],
    afrobeat: ["Afrobeat", 114, "batterie", "fela", [["snare", 11], ["snare", 13], ["snare", 14]], "La caisse claire ne tombe pas sur le quatrième temps : elle l'entoure, juste avant et juste après.", "La fin de la mesure se vide, et la boucle repart sans élan.", "afrobeat"],
    fanfare: ["Fanfare", 99, "swirly", "orleans", [["kick", 0], ["kick", 3], ["kick", 6], ["kick", 8], ["kick", 11], ["kick", 14]], "La grosse caisse groupe les cases par 3, 3 et 2, deux fois par mesure. C'est la marche des fanfares de La Nouvelle-Orléans.", "La caisse claire roule encore, comme à l'armée. La danse était dans la grosse caisse.", "jazz"],
    swing: ["Swing", 185, "jazz", "bigband", [["ride", 7], ["ride", 15]], "Sur la cymbale, un petit coup arrive juste avant le temps. Le temps se partage en trois, pas en deux : long, bref.", "La cymbale marche au pas. Le swing tenait dans ces deux petits coups.", "jazz"],
    boombap: ["Rap boom bap", 75, "hiphop", "bronx", [["kick", 3], ["kick", 6], ["kick", 9]], "La caisse claire est fidèle aux temps 2 et 4, la grosse caisse tombe à côté des temps : trois syncopes.", "Il reste un coup grave, un coup sec, et beaucoup de place pour la voix. Mais plus de balancement.", "boom-bap"],
    trap: ["Trap", 140, "tr808", "boite", [["snare", 8]], "Un seul grand coup, sur le troisième temps : la musique paraît deux fois plus lente que ses charlestons.", "On ne sait plus si c'est lent ou rapide. C'est ce coup qui décidait.", "trap"],
    moi: ["Page blanche", 100, "batterie", "boite", [], "Commence par la grosse caisse, écoute, puis ajoute une seule ligne à la fois.", "", ""]
  };
  const RYTHME = k => k === "trap" ? [].concat(T("kick", "x......x..x....."), T("snare", "........x......."), T("hatc", "x.x.x.xxx.x.xxxx"), T("hato", "..............o.").map(q => [q[0], q[1], 60, 0])) : k === "moi" ? [] : BOITE_R[k];
  const grille = Q => { const g = L.map(() => Array(16).fill(0)); Q.forEach(([p, i, v]) => { g[L.findIndex(l => l[0] === p)][i] = v; }); return g; };

  const BUTS = [
    ["Frappe les temps 2 et 4", "La caisse claire ou le bord de caisse, forts sur 2 et 4, muets sur 1 et 3 : le backbeat du rock, de la soul et du rap.", g => [1, 2].some(r => g[r][4] > 55 && g[r][12] > 55) && [1, 2].every(r => g[r][0] < 56 && g[r][8] < 56)],
    ["Fais une syncope", "Un coup fort entre deux temps, puis rien sur la même ligne au temps suivant : l'accent arrive avant l'heure.", g => [0, 1, 2, 6, 7].some(r => g[r].some((v, i) => v > 55 && i % 4 && g[r].slice(i + 1, i - i % 4 + 4).every(x => !x) && !g[r][(i - i % 4 + 4) % 16]))],
    ["Vide le premier temps", "Aucun coup dans la première case, et pourtant ça tourne. Il faut au moins cinq coups ailleurs.", g => g.every(l => !l[0]) && g.reduce((a, l) => a + l.filter(Boolean).length, 0) >= 5],
    ["Superpose deux comptes", "Une ligne frappe toutes les trois cases, une autre sur chaque temps : c'est une polyrythmie.", g => g.some(l => [0, 3, 6, 9, 12].every(i => l[i]) && l.every((v, i) => !v || i % 3 === 0)) && g.some(l => [0, 4, 8, 12].every(i => l[i]) && l.every((v, i) => !v || i % 4 === 0))]
  ];

  function monter(z, K, id, o) {
    let S = K.lire()[id]; if (!S || S.v !== 2) { const a = S; S = { v: 2, s: "rock", G: {}, f: {}, p: "main" }; if (a && a.g && a.g.some(l => l.length)) { S.s = "moi"; S.G.moi = grille([]); a.g.forEach((l, r) => l.forEach(i => { S.G.moi[[0, 1, 3, 6, 7][r]][2 * i] = 85; })); } }   /* le rythme d'avant (huit cases) est gardé, sur la page blanche */
    const garder = () => K.garder(id, S), base = () => grille(RYTHME(S.s)), G = () => S.G[S.s] || base(), change = () => !!S.G[S.s] && JSON.stringify(S.G[S.s]) !== JSON.stringify(base());
    z.innerHTML = `<div class="bo bt"><div class="bo-styles" role="group" aria-label="Style">${Object.keys(R).map(k => `<button type="button" data-s="${k}">${R[k][0]}</button>`).join("")}</div>
      <div class="bo-tete"><div class="bo-photo"></div><div class="bo-mots"><p class="bo-dit" aria-live="polite"></p></div></div>
      <div class="bo-mur"><canvas aria-hidden="true"></canvas><div class="bo-noms">${L.map((l, r) => `<button type="button" data-m="${r}" aria-label="${l[1]} : faire taire">${l[1]}</button>`).join("")}</div><div class="bo-cases">${L.map((l, r) => Array.from({ length: 16 }, (_, i) => `<button type="button" data-l="${r}" data-c="${i}"></button>`).join("")).join("")}</div></div>
      <div class="bo-pads"><div class="bo-ligne"><p>${L[0][1]}</p><button type="button" class="bo-toutes" aria-expanded="false">Autres sons</button></div><div>${Array.from({ length: 16 }, (_, i) => `<button type="button" data-p="${i}">${i % 4 ? "" : i / 4 + 1}</button>`).join("")}</div><small>1 touche\u00a0: fort. 2\u00a0: doux. 3\u00a0: rien.</small></div>
      <div class="bo-go"><button type="button" class="bo-lance" id="ea-lance" data-t="Lancer la boucle">Lancer la boucle</button><button type="button" class="bo-sans" aria-pressed="false">Enlever le signe</button><button type="button" class="bo-refaire">Revenir au batteur</button></div>
      <div class="bo-reg"><label><span>Tempo</span><b class="bo-bpm"></b><input type="range" min="60" max="200" step="1" aria-label="Tempo, en battements par minute"></label>
        <div role="group" aria-label="Placement"><span>Placement</span><button type="button" data-f="main">Comme le batteur</button><button type="button" data-f="droit">Sur la grille</button><button type="button" data-f="balance">Balancé</button></div><p class="bo-place" aria-live="polite"></p>
        <div role="group" aria-label="Batterie"><span>Batterie</span>${KITS.map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join("")}</div></div>
      <div class="bo-emporte"></div>
      <div class="bo-corps"><section><h2>À réussir</h2><ul class="bo-buts"></ul></section><section class="bo-notion"><h2>Les mots</h2><dl><dt>Temps</dt><dd>Les quatre colonnes les plus claires. C'est là que le pied tape.</dd><dt>Contretemps</dt><dd>Le milieu exact entre deux temps, la troisième case de chaque groupe.</dd><dt>Nuance</dt><dd>La force de chaque coup, la hauteur du trait. Un batteur ne frappe jamais deux fois pareil.</dd><dt>Ostinato</dt><dd>Un motif qui se répète sans changer. Ici, chaque ligne en est un.</dd></dl></section></div>
      <p class="im-qui">Les batteurs du Groove MIDI Dataset, Google Magenta, CC BY 4.0 : une mesure de chacun, avec sa force et son placement. Le trap est écrit sur la grille, comme avec une machine. Sons : batteries enregistrées et boîtes à rythmes, crédits dans « À propos ».</p><p class="th-liens"></p></div>`;
    const $ = s => z.querySelector(s), $$ = s => [...z.querySelectorAll(s)], cv = $("canvas"), x = cv.getContext("2d"), go = $(".bo-lance"), dit = $(".bo-dit"), CS = $$(".bo-cases button"), PD = $$("[data-p]"), tempo = $(".bo-reg input");
    let joue = 0, tour = 0, minut = 0, img = 0, AC = null, bus = null, NN = new Set(), pas = 0, tpas = 0, FILE = [], ligne = 0, sans = 0, toutes = 0, W = 1, H = 1, propre = 1; const muet = new Set(), la = () => document.body.contains(cv);

    const kit = () => S.k || R[S.s][2], bpm = () => S.b || R[S.s][1], P = () => 15 / bpm(), signe = (r, i) => R[S.s][4].some(q => q[0] === L[r][0] && q[1] === i);
    const ECART = () => { const e = {}, m = {}; RYTHME(S.s).forEach(([p, i, , d]) => { e[p + i] = d / 100; (m[i] = m[i] || []).push(d / 100); }); return (r, i) => { const v = e[L[r][0] + i]; return v !== undefined ? v : m[i] ? m[i].reduce((a, b) => a + b, 0) / m[i].length : 0; }; };
    let ec = ECART(); const ecart = (r, i) => S.p === "main" ? ec(r, i) : S.p === "balance" ? (i % 2 ? 1 / 3 : 0) : 0, sonne = (g, r, i) => g[r][i] && !muet.has(r) && !(sans && signe(r, i)) ? g[r][i] : 0;

    /* Sur téléphone, le mur ne montre que les lignes qui servent (au moins trois) : elles sont assez hautes pour le doigt, et tout tient dans l'écran. */
    const tel = () => innerWidth < 860, vues = () => { const g = G(), T0 = L.map((_, r) => r); if (!tel() || toutes) return T0; const V = T0.filter(r => g[r].some(Boolean) || r === ligne); for (const r of [0, 1, 3]) if (V.length < 3 && !V.includes(r)) V.push(r); return V.sort((a, b) => a - b); };
    let VU = "";
    function ranger() { const V = vues(), n = V.join() + tel(); if (VU === n) return; VU = n; $$("[data-m]").forEach((b, r) => b.hidden = !V.includes(r)); CS.forEach(b => b.hidden = !V.includes(+b.dataset.l)); $(".bo-mur").style.height = tel() ? V.length * (innerHeight < 720 ? 29 : 40) + 4 + "px" : ""; const t = $(".bo-toutes"); t.textContent = toutes ? "Moins de sons" : "Autres sons"; t.setAttribute("aria-expanded", !!toutes); taille(); }

    /* ---------- Dessiner : un trait par coup, haut comme sa force, posé là où il tombe vraiment ---------- */
    function taille() { const r = cv.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1); W = r.width; H = r.height; cv.width = Math.round(W * d); cv.height = Math.round(H * d); x.setTransform(d, 0, 0, d, 0, 0); peindre(); }
    function peindre() {
      const g = G(), V = vues(), nl = V.length, hl = H / nl, wc = W / 16, t = joue && AC ? AC.currentTime - (AC.outputLatency || AC.baseLatency || 0) : 0; let c = -1, q = 0; for (const f of FILE) if (f[1] <= t) { c = f[0]; q = Math.min(1, (t - f[1]) / P()); }
      x.fillStyle = "#11110F"; x.fillRect(0, 0, W, H); for (let b = 0; b < 4; b++) { x.fillStyle = "#24241f"; x.fillRect(b * 4 * wc, 0, wc, H); } x.fillStyle = "#3a3a34"; for (let r = 1; r < nl; r++) x.fillRect(0, Math.round(r * hl), W, 1); for (let i = 1; i < 16; i++) x.fillRect(Math.round(i * wc), 0, i % 4 ? 1 : 2, H);
      if (innerWidth < 860) { x.fillStyle = "rgba(143,160,255,.28)"; x.fillRect(0, V.indexOf(ligne) * hl, W, hl); }
      for (let n = 0; n < nl; n++) for (let i = 0; i < 16; i++) { const r = V[n], v = g[r][i]; if (!v) continue; const s = sonne(g, r, i), h = (.16 + .7 * v / 100) * hl, l = borne(wc * .2, 4, 11), X = (i + .5 + ecart(r, i)) * wc; x.fillStyle = s ? (signe(r, i) ? ROUGE : ACIDE) : "#55554c"; if (c === i && s) { x.fillStyle = CREME; x.fillRect(X - l, n * hl + (hl - h) / 2, 2 * l, h); } else if (s) x.fillRect(X - l / 2, n * hl + (hl - h) / 2, l, h); else x.fillRect(X - 1, n * hl + (hl - h) / 2, 2, h); }
      if (c >= 0) { x.fillStyle = CREME; x.fillRect((c + q) * wc - 1, 0, 2, H); PD.forEach((b, i) => b.classList.toggle("joue", i === c)); }
    }
    function cases() {
      const g = G(), n = v => !v ? "rien" : v > 55 ? "coup fort" : "coup doux"; CS.forEach(b => { const r = +b.dataset.l, i = +b.dataset.c; b.setAttribute("aria-label", `${L[r][1]}, temps ${Math.floor(i / 4) + 1}, case ${i % 4 + 1} : ${n(g[r][i])}`); });
      PD.forEach((b, i) => { const v = g[ligne][i]; b.className = v ? (v > 55 ? "fort" : "doux") + (signe(ligne, i) ? " signe" : "") : ""; b.setAttribute("aria-label", `${L[ligne][1]}, temps ${Math.floor(i / 4) + 1}, case ${i % 4 + 1} : ${n(v)}`); }); $(".bo-pads p").textContent = L[ligne][1];
      $$("[data-m]").forEach((b, r) => { b.setAttribute("aria-pressed", muet.has(r)); b.classList.toggle("ici", r === ligne); b.classList.toggle("vide", !g[r].some(Boolean)); }); $(".bo-refaire").hidden = !change(); $(".bo-refaire").textContent = S.s === "moi" ? "Tout effacer" : "Revenir au batteur"; $(".bo-sans").hidden = !R[S.s][4].length; $(".bo-sans").textContent = sans ? "Remettre le signe" : "Enlever le signe"; $(".bo-sans").setAttribute("aria-pressed", !!sans); ranger(); peindre();
    }
    function buts() { $(".bo-buts").innerHTML = BUTS.map(([t, d], i) => `<li class="${S.f[i] ? "ok" : ""}"><b>${t}</b><span>${d}</span></li>`).join(""); }
    function reglages() {
      tempo.value = bpm(); $(".bo-bpm").textContent = bpm(); $$("[data-k]").forEach(b => b.setAttribute("aria-pressed", b.dataset.k === kit())); $$("[data-f]").forEach(b => b.setAttribute("aria-pressed", b.dataset.f === S.p));
      const Q = RYTHME(S.s), m = Q.length ? Math.round(Q.reduce((a, q) => a + Math.abs(q[3]), 0) / Q.length / 100 * P() * 1000) : 0; $(".bo-place").textContent = S.p === "droit" ? "Chaque coup tombe au milieu exact de sa case, comme une machine." : S.p === "balance" ? "Une case sur deux arrive en retard : le temps se partage en trois, comme dans le jazz." : m > 5 ? `Ses coups s'écartent de la grille de ${m} millièmes de seconde en moyenne. Regarde les traits : ils ne sont pas au milieu des cases.` : m ? "Ce batteur est presque une horloge : ses coups tombent à quelques millièmes de seconde de la grille." : "Ici, personne n'a joué : tout est déjà sur la grille.";
    }
    function style(k) {
      if (k) { S.s = k; S.b = S.k = 0; garder(); } sans = toutes = 0; propre = 1; muet.clear(); ec = ECART(); const q = R[S.s]; $$("[data-s]").forEach(b => b.setAttribute("aria-pressed", b.dataset.s === S.s)); { const f = $(".bo-styles"), b = f.querySelector("[aria-pressed=true]"); f.scrollLeft = b.offsetLeft - f.offsetLeft - (f.clientWidth - b.offsetWidth) / 2; } dit.textContent = q[5];
      const f = q[3] && o.photo ? o.photo(q[3]) : ""; $(".bo-photo").innerHTML = f; $(".bo-tete").classList.toggle("nue", !f); $(".th-liens").innerHTML = o.liens(q[7], q[0]).map(([h, t]) => `<a href="${h}">${t}</a>`).join(""); if (!G()[ligne].some(Boolean)) ligne = Math.max(0, G().findIndex(l => l.some(Boolean))); cases(); reglages(); if (joue) { table(); charger(); }
    }

    /* ---------- Jouer : les coups sont programmés un cinquième de seconde à l'avance, on peut tout changer pendant que ça tourne ---------- */
    const charger = () => RC.batterie(kit(), L.map(l => l[0]).concat(["crash"]));
    function coup(A, sortie, p, t, v, garde) {
      const M = RC.tamb[kit()]; if (!M) return; const e = M[p] || M[{ rim: "snare", cow: "rim", ride: "hatc", hato: "hatc" }[p]]; if (!e) return; const fort = v > 55, b = fort ? (Math.random() < .5 && e.y) || e.x || e.m : e.m || e.x; if (!b) return;
      const s = A.createBufferSource(), g = A.createGain(); s.buffer = b; s.playbackRate.value = .988 + Math.random() * .024; g.gain.value = VOL[p] * (fort ? .42 + .58 * v / 100 : .18 + v / 100); let q = g; if (PAN[p] && A.createStereoPanner) { q = A.createStereoPanner(); q.pan.value = PAN[p]; g.connect(q); } s.connect(g); q.connect(sortie); s.start(Math.max(0, t));
      if (garde) { const n = { s, g, p, t }; NN.add(n); s.onended = () => NN.delete(n); if (p === "hatc") NN.forEach(k => { if (k.p === "hato" && k.t < t) { k.g.gain.setTargetAtTime(0, t, .02); } }); }   /* le charleston fermé coupe l'ouvert, comme au pied */
    }
    function avancer(n) {
      if (n !== tour) return; if (!la()) return arreter(); const g = G();
      while (tpas < AC.currentTime + .2) { for (let r = 0; r < NL; r++) { const v = sonne(g, r, pas); if (v) coup(AC, bus, L[r][0], Math.max(AC.currentTime, tpas + ecart(r, pas) * P()), v, 1); } FILE.push([pas, tpas]); if (FILE.length > 40) FILE.shift(); if (pas === 15) { if (!propre && !sans && !muet.size) gagner(g); propre = 0; } tpas += P(); pas = (pas + 1) % 16; }
    }
    function gagner(g) { if (!change()) return; BUTS.forEach((b, i) => { if (S.f[i] || !b[2](g)) return; S.f[i] = 1; garder(); dit.textContent = b[0] + " : réussi. " + b[1]; buts(); }); }
    function table() { if (!bus || bus.context !== AC) { const l = AC.createDynamicsCompressor(), g = AC.createGain(); bus = AC.createGain(); l.threshold.value = -9; l.knee.value = 0; l.ratio.value = 20; l.attack.value = .002; l.release.value = .08; g.gain.value = .86; bus.connect(l); l.connect(g); g.connect(K.sortie()); } bus.gain.setTargetAtTime(1.15 * FORCE[S.s], AC.currentTime, .01); }
    async function lancer() {
      const n = ++tour; AC = K.audio(); K.deverrouiller(); go.textContent = "Arrêter"; go.setAttribute("aria-busy", "true"); await charger(); if (n !== tour || !la()) return; go.removeAttribute("aria-busy");
      if (!RC.tamb[kit()]) { arreter(); dit.textContent = "Le son n'est pas arrivé. Vérifie la connexion et réessaie."; return; }
      table(); joue = 1; pas = 0; propre = 1; FILE = []; tpas = AC.currentTime + .12; clearInterval(minut); avancer(n); propre = 0; minut = setInterval(() => avancer(n), 45); (function vue() { if (n !== tour || !la()) return; peindre(); img = requestAnimationFrame(vue); })();
    }
    function arreter() { tour++; joue = 0; clearInterval(minut); cancelAnimationFrame(img); go.textContent = go.dataset.t; go.removeAttribute("aria-busy"); if (AC) NN.forEach(k => { try { k.g.gain.setTargetAtTime(0, AC.currentTime, .015); k.s.stop(AC.currentTime + .1); } catch (_) {} }); NN.clear(); FILE = []; PD.forEach(b => b.classList.remove("joue")); if (la()) peindre(); }

    async function toucher(r, i) {
      const g = G().map(l => l.slice()), v = g[r][i]; g[r][i] = !v ? 85 : v > 55 ? 36 : 0; S.G[S.s] = g; garder(); ligne = r; muet.delete(r); propre = 1; cases();
      if (g[r][i] && !joue) { AC = K.audio(); K.deverrouiller(); await charger(); if (!la() || joue) return; table(); coup(AC, bus, L[r][0], AC.currentTime + .01, g[r][i], 1); }
    }
    CS.forEach(b => b.onclick = () => { if (innerWidth < 860) { ligne = +b.dataset.l; return cases(); } toucher(+b.dataset.l, +b.dataset.c); }); PD.forEach((b, i) => b.onclick = () => toucher(ligne, i));
    $$("[data-m]").forEach((b, r) => b.onclick = () => { if (innerWidth < 860 && r !== ligne) { ligne = r; return cases(); } muet.has(r) ? muet.delete(r) : muet.add(r); cases(); });
    $$("[data-s]").forEach(b => b.onclick = () => style(b.dataset.s)); $$("[data-k]").forEach(b => b.onclick = () => { S.k = b.dataset.k; garder(); reglages(); charger(); }); $$("[data-f]").forEach(b => b.onclick = () => { S.p = b.dataset.f; garder(); reglages(); cases(); });
    $(".bo-toutes").onclick = () => { toutes = toutes ? 0 : 1; cases(); };
    tempo.oninput = () => { S.b = +tempo.value; reglages(); }; tempo.onchange = garder; go.onclick = () => go.textContent === "Arrêter" ? arreter() : lancer();
    $(".bo-sans").onclick = () => { sans = sans ? 0 : 1; dit.textContent = R[S.s][sans ? 6 : 5]; cases(); if (!joue) lancer(); }; $(".bo-refaire").onclick = () => { delete S.G[S.s]; garder(); cases(); };
    EMPORTER.monter($(".bo-emporte"), { nom: () => "Rythme : " + R[S.s][0], fichier: "mon-rythme", audio: () => { const a = K.audio(); K.deverrouiller(); return a; }, pret: charger, vide: () => !G().some(l => l.some(Boolean)), duree: () => 32 * P(), jouer: (A, s, t) => { const g = G(); for (let m = 0; m < 2; m++) for (let i = 0; i < 16; i++) for (let r = 0; r < NL; r++) { const v = sonne(g, r, i); if (v) coup(A, s, L[r][0], t + (m * 16 + i + ecart(r, i)) * P(), v); } } });
    if (window.ResizeObserver) new ResizeObserver(() => la() && taille()).observe(cv.parentNode); K.quitter(arreter); buts(); style(); taille(); requestAnimationFrame(() => la() && taille());
    return { S, arreter };
  }
  return { monter, R };
})();
