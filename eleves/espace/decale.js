/* « Fais glisser deux rythmes » (29/12/2026) : le procédé de Steve Reich, joué par deux vraies personnes (outils/banque_mains.py).
   Le tableau montre la pièce entière d'un coup : une ligne par décalage, les frappes communes en blanc. L'élève écrit le motif,
   choisit comment la deuxième voix avance (un saut, Clapping Music ; ou elle glisse, Piano Phase), puis tient lui-même la première voix. */
window.DECALE = (() => {
  const borne = (v, a, b) => Math.max(a, Math.min(b, v)), ACIDE = "#D6FF00", ROUGE = "#FF5638", CREME = "#F5F5E9", lire = s => [...s].map((c, i) => c === "x" ? i : -1).filter(i => i >= 0);
  const M = {
    reich: ["Clapping Music", lire("xxx.xx.x.xx."), "Le motif que Steve Reich écrit en 1972 : huit frappes, groupées par 3, 2, 1 et 2, séparées chaque fois par un seul silence."],
    cloche: ["La cloche ouest-africaine", lire("x.x.xx.x.x.x"), "Sept frappes sur douze : la cloche qui guide les tambours au Ghana, au Togo, au Bénin, puis à Cuba dans le bembé. Reich est allé étudier au Ghana en 1970."],
    trois: ["Trois coups", [0, 3, 7], "Trois frappes espacées de 3, 4 et 5 cases. Presque rien, et pourtant chaque décalage donne un rythme différent."],
    moi: ["Mon motif", [0, 1, 3, 6, 8, 9], "Touche les douze cases pour écrire ton motif. Tu peux le changer pendant qu'il tourne."]
  };
  const SONS = { mains: ["Mains"], clavier: ["Deux pianos", "clavier", .62], marimba: ["Deux marimbas", "marimba", .32], vibraphone: ["Deux vibraphones", "vibraphone", .34] }, NOTES = [62, 64, 69, 71, 72, 64, 62, 74, 69, 65, 76, 71];

  /* la note la plus proche déjà chargée, et la vitesse de lecture qui la met à la bonne hauteur */
  const note = (n, m) => { const f = 440 * 2 ** ((m - 69) / 12); let b = null; (BANQUE.cat || []).forEach(e => { if (e.i !== n || !e.f || !BANQUE.tampons[e.id]) return; const d = Math.abs(Math.log2(f / e.f)); if (!b || d < b.d) b = { d, e }; }); if (!b) return null; const T = BANQUE.tampons[b.e.id]; return { buf: T.buf, off: T.off || 0, taux: f / b.e.f }; };
  function monter(z, K, id, o) {
    let S = K.lire()[id]; if (!S || S.v !== 2) { S = { v: 2, m: Array.isArray(S) && S.length ? "moi" : "reich", moi: Array.isArray(S) && S.length ? S : M.moi[1].slice(), s: "mains", d: "saut", t: 2, b: 96, f: {} }; }
    const garder = () => K.garder(id, S), X = () => S.m === "moi" ? S.moi : M[S.m][1], P = () => 60 / S.b / 3, a = i => X().includes(((i % 12) + 12) % 12), commun = k => X().filter(i => a(i + k)).length, periode = () => [1, 2, 3, 4, 6].find(k => commun(k) === X().length) || 12;
    z.innerHTML = `<div class="bo de"><div class="bo-styles" role="group" aria-label="Motif">${Object.keys(M).map(k => `<button type="button" data-m="${k}">${M[k][0]}</button>`).join("")}</div>
      <div class="bo-tete"><div class="bo-photo">${o.photo}</div><div class="bo-mots"><p class="bo-dit" aria-live="polite"></p></div></div>
      <div class="de-motif" role="group" aria-label="Le motif, douze cases">${Array.from({ length: 12 }, (_, i) => `<button type="button" data-i="${i}"></button>`).join("")}</div>
      <div class="de-mur"><canvas role="img" aria-label="La pièce entière : une ligne par décalage"></canvas></div><p class="de-cle"><span style="--q:#D6FF00">voix 1</span><span style="--q:#FF5638">voix 2</span><span style="--q:#F5F5E9">ensemble</span><span class="n">à gauche le décalage, à droite les frappes communes</span></p>
      <button type="button" class="de-tape" hidden>Frappe ici<small>ou la barre d'espace</small></button>
      <div class="bo-go"><button type="button" class="bo-lance" id="ea-lance" data-t="Écouter le décalage">Écouter le décalage</button><button type="button" class="de-moi">Je tiens la voix 1</button></div>
      <div class="bo-reg"><div role="group" aria-label="Qui joue"><span>Qui joue</span>${Object.keys(SONS).map(k => `<button type="button" data-s="${k}">${SONS[k][0]}</button>`).join("")}</div>
        <div role="group" aria-label="La voix 2"><span>La voix 2</span><button type="button" data-d="saut">saute d'une case</button><button type="button" data-d="glisse">glisse, un peu plus vite</button></div><p class="bo-place"></p>
        <div role="group" aria-label="Répétitions"><span>Répétitions</span>${[[1, "Une fois"], [2, "Deux fois"], [4, "Quatre fois"], [8, "Huit fois"]].map(([v, t]) => `<button type="button" data-t2="${v}">${t}</button>`).join("")}</div>
        <label><span>Tempo</span><b class="bo-bpm"></b><input type="range" min="60" max="160" step="1" aria-label="Tempo : pulsations par minute, une pulsation vaut trois cases"></label></div>
      <div class="bo-emporte"></div>
      <div class="bo-corps"><section><h2>À réussir</h2><ul class="bo-buts"></ul></section><section class="bo-notion"><h2>Les mots</h2><dl><dt>Unisson</dt><dd>Les deux voix jouent la même chose au même moment. C'est le départ et l'arrivée.</dd><dt>Déphasage</dt><dd>Le même motif, joué par deux voix qui ne sont plus ensemble. Personne ne change de rythme, et la musique change.</dd><dt>Processus</dt><dd>Une règle décidée au départ, qu'on laisse aller jusqu'au bout. Ici : avancer d'une case, douze fois.</dd></dl></section></div>
      <p class="im-qui">Les mains : deux des dix-sept personnes enregistrées par l'université Aalto, <a href="https://zenodo.org/records/22892926" target="_blank" rel="noopener">The Sound of Hand Clapping</a>, CC BY 4.0. Le motif de Clapping Music est cité pour l'étudier ; ce n'est pas un enregistrement de la pièce.</p><p class="th-liens">${o.liens.map(([h, t]) => `<a href="${h}">${t}</a>`).join("")}</p></div>`;
    const $ = s => z.querySelector(s), $$ = s => [...z.querySelectorAll(s)], cv = $("canvas"), x = cv.getContext("2d"), go = $(".bo-lance"), dit = $(".bo-dit"), tape = $(".de-tape"), tempo = $(".bo-reg input"), la = () => document.body.contains(cv);
    let AC = null, bus = null, MAINS = null, NN = new Set(), tour = 0, joue = 0, moi = 0, n = 0, tn = 0, dep = 0, minut = 0, img = 0, FILE = [], W = 1, H = 1, ATT = [], RET = [], NOTE = [], mot = "";

    /* Un tour de la pièce : quel décalage au début, combien il gagne pendant le tour. « saut » : t tours par décalage. « glisse » : t tours tenus, puis deux tours pour gagner une case. */
    const parK = () => S.d === "saut" ? S.t : S.t + 2, TOURS = () => 12 * parK() + S.t, etat = u => { const q = parK(), k = Math.floor(u / q), r = u - k * q; return S.d === "saut" || r < S.t ? [k, 0, 0] : [k, r - S.t, 2]; };
    function frappes(u) {   // [voix, instant dans le tour, case du motif]
      const p = P(), [k, r, g] = etat(u), L = []; for (let i = 0; i < 12; i++) if (a(i)) L.push([0, i * p, i]);
      if (!g) { for (let i = 0; i < 12; i++) if (a(i + k)) L.push([1, i * p, (i + k) % 12]); } else { const q = 12 * g * p / (12 * g + 1); for (let j = 0; j <= 12 * g; j++) { const t = j * q - r * 12 * p; if (t >= -1e-6 && t < 12 * p - 1e-6 && a(j + k)) L.push([1, t, (j + k) % 12]); } }
      return L;
    }
    const ecartA = (u, f) => { const [k, r, g] = etat(u); return k + (g ? (r + f) / g : 0); };

    /* ---------- Le tableau ---------- */
    function taille() { const r = cv.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1); W = r.width; H = r.height; cv.width = Math.round(W * d); cv.height = Math.round(H * d); x.setTransform(d, 0, 0, d, 0, 0); peindre(); }
    const ou = () => { if (!joue || !AC) return null; const t = AC.currentTime - (AC.outputLatency || AC.baseLatency || 0); let c = null; for (const f of FILE) if (f[1] <= t) c = f; return c && [c[0], Math.min(1, (t - c[1]) / (12 * P()))]; };
    function peindre() {
      const g0 = W < 640 ? 30 : 44, d0 = g0, w = (W - g0 - d0) / 12, h = H / 13, m = ou(), k0 = m ? ecartA(m[0], m[1]) : -1, r0 = m ? Math.min(12, Math.round(k0)) : -1; x.fillStyle = "#11110F"; x.fillRect(0, 0, W, H); x.font = '600 14px "Instrument Sans", Arial, sans-serif'; x.textBaseline = "middle";
      for (let k = 0; k < 13; k++) {
        const y = k * h, ici = k === r0; if (ici) { x.fillStyle = "#33332c"; x.fillRect(0, y, W, h); } x.fillStyle = ici ? CREME : "#A8A89C"; x.textAlign = "left"; x.fillText(k, W < 640 ? 6 : 14, y + h / 2 + 1); x.textAlign = "right"; x.fillText(NOTE[k] !== undefined ? NOTE[k] + (W < 640 ? "" : " %") : commun(k), W - (W < 640 ? 5 : 12), y + h / 2 + 1);
        for (let i = 0; i < 12; i++) { const A = a(i), B = a(i + k), X0 = g0 + i * w, l = borne(w * .14, 3, 9); if (A && B) { x.fillStyle = CREME; x.fillRect(X0 + w * .5 - l, y + 2, 2 * l, h - 4); } else if (A) { x.fillStyle = ACIDE; x.fillRect(X0 + w * .5 - l, y + 2, l, h - 4); } else if (B) { x.fillStyle = ROUGE; x.fillRect(X0 + w * .5, y + 2, l, h - 4); } }
      }
      if (m) { x.fillStyle = CREME; x.fillRect(g0 + m[1] * 12 * w + w * .5 - w * .5, r0 * h, 2, h); $$(".de-motif button").forEach((b, i) => b.classList.toggle("joue", i === Math.floor(m[1] * 12))); }
    }
    function ecrire() { $$(".de-motif button").forEach((b, i) => { b.setAttribute("aria-pressed", a(i)); b.setAttribute("aria-label", `Case ${i + 1} : ${a(i) ? "frappe" : "silence"}`); }); $$("[data-m]").forEach(b => b.setAttribute("aria-pressed", b.dataset.m === S.m)); peindre(); }
    function analyse() {
      const N = X().length, p = periode(); if (!N) return "Il n'y a plus de frappe : écris au moins trois coups."; if (N === 12) return "Tout est plein : la voix 2 peut se décaler, personne n'entendra rien."; const vides = [...Array(11)].map((_, k) => k + 1).filter(k => !commun(k));
      return p < 12 ? `Ce motif se retrouve lui-même au bout de ${p} case${p > 1 ? "s" : ""} : la pièce tourne en rond avant la fin. Casse la régularité.` : vides.length ? `Au${vides.length > 1 ? "x" : ""} décalage${vides.length > 1 ? "s" : ""} ${vides.slice(0, 3).join(", ").replace(/, (\d+)$/, " et $1")}, aucune frappe commune : les deux voix se glissent l'une dans l'autre.` : `Les deux voix se croisent toujours quelque part : au moins ${Math.min(...[...Array(11)].map((_, k) => commun(k + 1)))} frappes communes à chaque décalage.`;
    }
    const BUTS = [["Trouve un motif qui s'emboîte", "Au moins quatre frappes, et un décalage où aucune ne tombe en même temps. Le nombre de frappes communes est écrit au bout de chaque ligne.", () => 0], ["Va jusqu'à l'unisson", "Écoute la pièce entière : au douzième décalage, les deux voix se retrouvent, et on l'entend."], ["Tiens ta voix", "Frappe la voix 1 pendant trois décalages de suite, avec au moins 75 frappes justes sur 100. C'est exactement le travail des musiciens."]];
    const buts = () => { $(".bo-buts").innerHTML = BUTS.map(([t, d], i) => `<li class="${S.f[i] ? "ok" : ""}"><b>${t}</b><span>${d}</span></li>`).join(""); }, gagner = i => { if (S.f[i]) return; S.f[i] = 1; garder(); buts(); };
    function reglages() { $$("[data-s]").forEach(b => b.setAttribute("aria-pressed", b.dataset.s === S.s)); $$("[data-d]").forEach(b => b.setAttribute("aria-pressed", b.dataset.d === S.d)); $$("[data-t2]").forEach(b => b.setAttribute("aria-pressed", +b.dataset.t2 === S.t)); tempo.value = S.b; $(".bo-bpm").textContent = S.b; const s = Math.round(TOURS() * 12 * P()); $(".bo-place").textContent = (S.d === "saut" ? "D'un tour à l'autre, elle commence une case plus loin, d'un coup : c'est Clapping Music, 1972." : "Elle va à peine plus vite, l'écart s'ouvre petit à petit, puis se recale une case plus loin : c'est Piano Phase, 1967.") + ` La pièce dure ${Math.floor(s / 60) ? Math.floor(s / 60) + " min " : ""}${s % 60} s.`; }

    /* ---------- Jouer ---------- */
    const base = D.sons_oeuvres || "faust/oeuvres/";
    async function charger() { const s = SONS[S.s]; if (s[1]) return K.charger([s[1]]); if (!MAINS) MAINS = await fetch(base + "mains.mp3").then(r => r.ok ? r.arrayBuffer() : Promise.reject(new Error("mains"))).then(b => new Promise((ok, ko) => { const p = AC.decodeAudioData(b, ok, ko); if (p && p.catch) p.catch(ko); })); }
    function coup(A, sortie, v, t, i, garde) {
      const g = A.createGain(); let q = g; if (A.createStereoPanner) { q = A.createStereoPanner(); q.pan.value = v ? .55 : -.55; g.connect(q); } q.connect(sortie); const ins = SONS[S.s][1], s = A.createBufferSource(); let d, dur;
      if (ins) { const e = note(ins, NOTES[i]); if (!e) return; s.buffer = e.buf; s.playbackRate.value = e.taux; d = e.off; dur = 1.2; g.gain.setValueAtTime(SONS[S.s][2], t); g.gain.setTargetAtTime(0, t + P() * .95, .09); }
      else { s.buffer = MAINS; d = .05 + .25 * (v * 6 + Math.floor(Math.random() * 6)); dur = .1; g.gain.value = .85 * (.92 + Math.random() * .12); s.playbackRate.value = .985 + Math.random() * .03; }
      s.connect(g); s.start(Math.max(0, t), d, dur); if (garde) { const k = { s, g }; NN.add(k); s.onended = () => NN.delete(k); }
    }
    function avancer(q) {
      if (q !== tour) return; if (!la()) return arreter(); const d = 12 * P();
      while (tn < AC.currentTime + .25) { if (n >= TOURS()) { clearInterval(minut); setTimeout(() => q === tour && finir(), Math.max(0, (tn - AC.currentTime) * 1000 + 300)); return; } const u = n, t = tn; frappes(u).forEach(([v, e, i]) => { const muet = moi && !v && u >= S.t; if (!muet) coup(AC, bus, v, t + e, i, 1); if (moi && !v) ATT.push([t + e, etat(u)[0], 0]); }); FILE.push([u, t]); if (FILE.length > 6) FILE.shift(); n++; tn += d; }
    }
    function vue(q) {
      if (q !== tour || !la()) return; const m = ou(); if (m) { const [k, r, g] = etat(m[0]); if (moi) juger(); const s = moi ? `${k === 0 ? "Écoute la voix 1, et frappe avec elle." : `Décalage ${k} : tu es seul sur la voix 1.`}` : g ? "La voix 2 glisse : l'oreille se brouille." : k === 0 ? "Unisson : les deux voix sont ensemble." : k === 12 ? "Douzième décalage : l'unisson est revenu." : `Décalage ${k} : ${commun(k) ? commun(k) + (commun(k) > 1 ? " frappes communes." : " frappe commune.") : "aucune frappe commune, elles s'emboîtent."}`; if (s !== mot) { mot = s; dit.textContent = s; if (!moi && k > 0 && k < 12 && !g && X().length > 3 && !commun(k)) gagner(0); } }
      peindre(); img = requestAnimationFrame(() => vue(q));
    }
    /* La voix de l'élève : son retard habituel (doigt, enceinte sans fil) est retiré, seule compte la régularité. */
    function juger(fin) {
      const t = AC.currentTime, k = ATT.length ? ATT[0][1] : -1; if (k < 0) return; const L = ATT.filter(e => e[1] === k), d = L[L.length - 1][0]; if (!fin && t < d + .45) return; ATT = ATT.filter(e => e[1] !== k); const tol = Math.max(.07, P() * .55), T = RET.slice(), dt = L.map(e => { let b = null; T.forEach(q => { const v = q - e[0]; if (Math.abs(v) < .28 && (b === null || Math.abs(v) < Math.abs(b))) b = v; }); return b; }).filter(v => v !== null).sort((p, q) => p - q);
      if (juger.r === undefined || k === 0) juger.r = dt.length ? Math.max(-.1, Math.min(.25, dt[dt.length >> 1])) : 0; let ok = 0; const pris = new Set(); L.forEach(e => { let b = -1; T.forEach((q, i) => { const v = Math.abs(q - e[0] - juger.r); if (!pris.has(i) && v < tol && (b < 0 || v < Math.abs(T[b] - e[0] - juger.r))) b = i; }); if (b >= 0) { pris.add(b); ok++; } });
      const trop = T.filter(q => q > L[0][0] - .1 && q < d + .3).length - pris.size; RET = RET.filter(q => q > d + .1); NOTE[k] = Math.max(0, Math.round((ok - Math.max(0, trop) * .5) / L.length * 100)); if (k > 2 && [k, k - 1, k - 2].every(i => NOTE[i] >= 75)) gagner(2);
    }
    const table = () => { if (!bus || bus.context !== AC) { bus = AC.createGain(); bus.connect(K.sortie()); } bus.gain.value = 1; };
    async function lancer(m) {
      arreter(); const q = ++tour; AC = K.audio(); K.deverrouiller(); if (!X().length) { dit.textContent = analyse(); return; } go.textContent = "Arrêter"; go.setAttribute("aria-busy", "true"); try { await charger(); } catch (_) { if (q === tour) { arreter(); dit.textContent = "Le son n'est pas arrivé. Vérifie la connexion et réessaie."; } return; } if (q !== tour || !la()) return; go.removeAttribute("aria-busy");
      table(); joue = 1; moi = m; NOTE = []; ATT = []; RET = []; mot = ""; juger.r = undefined; FILE = []; n = 0; tn = AC.currentTime + .15; tape.hidden = !m; $(".de-moi").setAttribute("aria-pressed", !!m); avancer(q); minut = setInterval(() => avancer(q), 45); vue(q); if (m) { const r = tape.getBoundingClientRect(); if (r.bottom > innerHeight || r.top < 60) tape.scrollIntoView({ block: "center" }); }
    }
    function finir() { const m = moi, N = NOTE.slice(); if (m) { juger(1); } const L = NOTE.filter((v, i) => i && v !== undefined); arreter(); if (m) { NOTE = N.length ? N : NOTE; dit.textContent = `Fini. ${L.filter(v => v >= 75).length} décalages tenus sur ${L.length}. ${L.length && Math.max(...L) >= 75 ? "Regarde où tu as lâché : c'est souvent là qu'il y a le moins de frappes communes." : "Ralentis le tempo et recommence : c'est difficile, même pour des musiciens."}`; peindre(); } else { gagner(1); dit.textContent = "La règle est allée jusqu'au bout : les deux voix se sont retrouvées. Personne n'a changé de motif."; } }
    function arreter() { tour++; joue = 0; moi = 0; clearInterval(minut); cancelAnimationFrame(img); go.textContent = go.dataset.t; go.removeAttribute("aria-busy"); tape.hidden = true; $(".de-moi").setAttribute("aria-pressed", false); if (AC) NN.forEach(k => { try { k.g.gain.cancelScheduledValues(0); k.g.gain.setTargetAtTime(0, AC.currentTime, .015); k.s.stop(AC.currentTime + .1); } catch (_) {} }); NN.clear(); FILE = []; $$(".de-motif .joue").forEach(b => b.classList.remove("joue")); if (la()) peindre(); }

    const frapper = e => { if (!moi || !joue) return; e.preventDefault(); RET.push(AC.currentTime - (AC.outputLatency || AC.baseLatency || 0)); tape.classList.add("la"); setTimeout(() => tape.classList.remove("la"), 90); }, clavier = e => { if (!la()) return document.removeEventListener("keydown", clavier); if ((e.key === " " || e.code === "Space") && moi && !e.repeat) frapper(e); };
    tape.addEventListener("pointerdown", frapper); document.addEventListener("keydown", clavier);
    $$(".de-motif button").forEach((b, i) => b.onclick = () => { const L = X().slice(); if (S.m !== "moi") { S.m = "moi"; } S.moi = L.includes(i) ? L.filter(q => q !== i) : L.concat(i).sort((p, q) => p - q); NOTE = []; garder(); ecrire(); if (!joue) dit.textContent = analyse(); });
    $$("[data-m]").forEach(b => b.onclick = () => { S.m = b.dataset.m; NOTE = []; garder(); ecrire(); if (!joue) dit.textContent = M[S.m][2]; }); const change = f => b => { f(b.dataset); garder(); reglages(); if (joue) arreter(); };
    $$("[data-s]").forEach(b => b.onclick = () => change(d => { S.s = d.s; })(b)); $$("[data-d]").forEach(b => b.onclick = () => change(d => { S.d = d.d; })(b)); $$("[data-t2]").forEach(b => b.onclick = () => change(d => { S.t = +d.t2; })(b)); tempo.oninput = () => { S.b = +tempo.value; if (joue) arreter(); reglages(); }; tempo.onchange = garder;
    go.onclick = () => go.textContent === "Arrêter" ? arreter() : lancer(0); $(".de-moi").onclick = () => moi ? arreter() : lancer(1);
    EMPORTER.monter($(".bo-emporte"), { nom: () => "Décalage : " + M[S.m][0], fichier: "mon-decalage", audio: () => { AC = K.audio(); K.deverrouiller(); return AC; }, pret: charger, vide: () => !X().length, duree: () => TOURS() * 12 * P(), jouer: (A, s, t) => { for (let u = 0; u < TOURS(); u++) frappes(u).forEach(([v, e, i]) => coup(A, s, v, t + u * 12 * P() + e, i)); } });
    if (window.ResizeObserver) new ResizeObserver(() => la() && taille()).observe(cv.parentNode); K.quitter(arreter); dit.textContent = M[S.m][2]; ecrire(); reglages(); buts(); taille(); requestAnimationFrame(() => la() && taille());
  }
  return { monter };
})();
