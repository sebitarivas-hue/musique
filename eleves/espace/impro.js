/* Improviser avec de vrais musiciens (28/12/2026, Sébastien sur l'ancien blues : « c'est vraiment nul »).
   Une partition noire où ce que l'on joue reste ; des guitaristes enregistrés qui répondent.
   Le manche, refait le 29/12/2026 (« ce n'est pas facile à jouer, cette pseudo guitare ») : huit cordes debout. De côté, le doigt change de note, sans se lever ; vers le haut, il glisse
   le long de la corde et la note monte, comme avec un goulot de bouteille. Les cordes qui vont avec l'accord s'éclairent, le manche dit quand c'est à l'élève, et ses notes tombent sur le rythme.
   Sons : outils/banque_blues.py (GuitarSet et Groove MIDI Dataset). Même parti que la toile : du trait, du noir, peu de réglages. */
window.IMPRO = (() => {
  const NOMS = ["do", "do#", "ré", "mi b", "mi", "fa", "fa#", "sol", "la b", "la", "si b", "si"], nom = m => NOMS[((Math.round(m) % 12) + 12) % 12], hz = m => 440 * 2 ** ((m - 69) / 12), borne = (v, a, b) => Math.max(a, Math.min(b, v));
  const P = {
    blues: { tempos: [["lent", "Lent, ternaire"], ["moyen", "Moyen, binaire"]], rangs: ["La question", "La question revient", "La réponse"], mesures: 12, grille: { lent: 3, moyen: 2 }, bleues: [3, 5, 10], gamme: [5, 7, 10, 12, 15, 17, 19, 22], ton: { lent: 52, moyen: 49 }, tonique: [0], accords: ["I", "I", "I", "I", "IV", "IV", "I", "I", "V", "IV", "I", "I"],
      sons: [["guitare-elec", "Guitare électrique"], ["guitare-folk", "Guitare sèche"], ["sax-tenor", "Saxophone"], ["trompette", "Trompette"], ["clavier", "Piano"]], depart: [0, 2, 0, 2, 0, 0], mots: true },
    basse: { tempos: [["canon", "La basse de Pachelbel"]], rangs: ["Premier tour, début", "Premier tour, fin", "Deuxième tour, début", "Deuxième tour, fin"], mesures: 16, grille: { canon: 2 }, bleues: [], gamme: [4, 7, 9, 12, 14, 16, 19, 21], ton: { canon: 60 }, tonique: [0], accords: ["do", "sol", "la", "mi", "fa", "do", "fa", "sol", "do", "sol", "la", "mi", "fa", "do", "fa", "sol"],
      sons: [["violon", "Violon"], ["souffle", "Flûte"], ["violoncelle-solo", "Violoncelle"], ["guitare-folk", "Guitare sèche"], ["clavier", "Piano"]], depart: [0, 0, 2, 2, 0, 0, 0, 0], mots: false }
  };
  const TIRE = x => x !== "clavier";
  /* Les notes de l'accord, en demi-tons au-dessus de la tonique : ce sont elles qui sonnent bien quand on s'y arrête. */
  const DEGRE = { I: 0, IV: 5, V: 7, do: 0, sol: 7, la: 9, mi: 4, fa: 5 }, MINEUR = { la: 1, mi: 1 }, tons = (a, blues) => [0, MINEUR[a] ? 3 : 4, 7, ...(blues ? [10] : [])].map(x => (x + DEGRE[a]) % 12), RAL = 46;
  let INFO = null; const CLIPS = {};
  const clip = (K, f) => CLIPS[f] || (CLIPS[f] = machineFichier(RSONS + "faust/banque/blues/" + f + ".mp3").then(r => r.arrayBuffer()).then(b => new Promise((ok, ko) => { const p = K.audio().decodeAudioData(b, ok, ko); if (p && p.catch) p.catch(ko); })).catch(e => { delete CLIPS[f]; throw e; }));
  const info = () => INFO || (INFO = machineFichier(RSONS + "faust/banque/blues/blues.json").then(r => r.json()).catch(e => { INFO = null; throw e; }));

  function monter(z, K, id, sorte, o) {
    const G = P[sorte], NC = G.mesures / 2, NR = G.rangs.length, NG = G.gamme.length, tactile = matchMedia("(pointer: coarse)").matches; o = { liens: [], ...o };
    const v0 = K.lire()[id], S = v0 && v0.v === 2 ? v0 : { v: 2, t: G.tempos[0][0], s: G.sons[0][0], q: G.depart.slice(), N: {}, m: ["", ""] }; if (!G.tempos.some(x => x[0] === S.t)) S.t = G.tempos[0][0];
    const garder = () => K.garder(id, S), notes = () => S.N[S.t] || (S.N[S.t] = []);
    z.innerHTML = `<div class="im${NR === 4 ? " quatre" : ""}"><div class="im-part"><canvas class="im-c" role="img" aria-label="Ta partition : le temps va de gauche à droite, ligne par ligne"></canvas><div class="im-cases">${Array.from({ length: NC }, (_, i) => `<button type="button" data-case="${i}"></button>`).join("")}</div></div>
      <div class="im-cordes" tabindex="0" role="application" aria-label="Le manche : ${NG} cordes, de la plus grave à gauche à la plus aiguë à droite. Touche une corde pour jouer, glisse de côté pour changer de note, vers le haut pour la faire monter. Au clavier : les chiffres de 1 à ${NG}, flèche du haut pour monter."><canvas aria-hidden="true"></canvas><b class="im-tour" aria-hidden="true"></b>${G.gamme.map((g, i) => `<span class="im-n" style="left:${(i + .5) / NG * 100}%"></span>`).join("")}</div>
      <div class="im-go"><button type="button" class="im-lance" id="ea-lance" data-t="${sorte === "blues" ? "Lancer le groupe" : "Lancer la basse"}">${sorte === "blues" ? "Lancer le groupe" : "Lancer la basse"}</button>${sorte === "blues" ? `<button type="button" data-fait="copier">Répéter ma question</button>` : `<button type="button" data-fait="copier">Reprendre le premier tour</button>`}<button type="button" data-fait="vider" id="ea-vide">Effacer mes notes</button></div>
      <p class="im-dit" aria-live="polite"></p>
      <div class="im-reg"><div role="group" aria-label="Instrument"><span>Je joue</span>${G.sons.map(([k, t]) => `<button type="button" data-son="${k}" aria-pressed="${k === S.s}">${t}</button>`).join("")}</div>${G.tempos.length > 1 ? `<div role="group" aria-label="Tempo"><span>Le groupe</span>${G.tempos.map(([k, t]) => `<button type="button" data-tps="${k}" aria-pressed="${k === S.t}">${t}</button>`).join("")}</div>` : ""}<div role="group" aria-label="Mes notes"><span>Mes notes</span><button type="button" data-cale="1" aria-pressed="${S.c !== 0}">Posées sur le rythme</button><button type="button" data-cale="0" aria-pressed="${S.c === 0}">Telles que je les joue</button></div></div>
      <ul class="im-buts"></ul>
      ${G.mots ? `<div class="im-mots"><h2>Et les paroles ?</h2><p>Un blues chanté dit une phrase, la répète, puis y répond. W. C. Handy, St. Louis Blues, 1914 : « I hate to see de evenin' sun go down », deux fois, puis la raison : « 'cause ma baby, he done lef' dis town ».</p><label>Ma question<input type="text" maxlength="70" data-mot="0"></label><p class="im-bis"></p><label>Ma réponse<input type="text" maxlength="70" data-mot="1"></label></div>` : ""}
      <p class="im-qui">${sorte === "blues" ? "Les guitaristes ont été enregistrés à l'université de New York : chacun improvisait sur ces douze mêmes mesures (GuitarSet, CC BY 4.0). Batterie : Groove MIDI Dataset, CC BY 4.0. La basse est jouée note à note par le site." : "Les guitaristes ont été enregistrés à l'université de New York, sur les accords du Canon de Pachelbel (GuitarSet, CC BY 4.0). Le violoncelle est joué note à note par le site."}</p>
      ${o.liens.length ? `<p class="th-liens">${o.liens.map(([h, t]) => `<a href="${h}">${t}</a>`).join("")}</p>` : ""}</div>`;
    const $ = s => z.querySelector(s), $$ = s => [...z.querySelectorAll(s)], cp = $(".im-c"), xp = cp.getContext("2d"), zc = $(".im-cordes"), cc = zc.querySelector("canvas"), xc = cc.getContext("2d"), go = $(".im-lance"), dit = $(".im-dit"), mot = $(".im-tour");
    let J = null, W = 1, HP = 1, WC = 1, HC = 1, bus = null, t0 = 0, D = 32, joue = 0, tic = 0, img = 0, tour = -1, fait = 0, neuf = new Set(), AC = null; const VIV = new Map(), SRC = new Set(), CORDES = G.gamme.map(() => ({ y: 0, a: 0, t: 0, m: 0 }));
    const base = () => G.ton[S.t], midi = i => base() + G.gamme[i], caseDe = t => borne(Math.floor(t / D * NC), 0, NC - 1), pc = i => ((G.gamme[i] % 12) + 12) % 12, bleue = i => TIRE(S.s) && G.bleues.includes(pc(i)), MUS = ["Toi", "Personne", "Musicien 1", "Musicien 2", "Musicien 3"];
    /* q[i] : 0 toi, 1 personne, 2 à 4 un musicien */

    /* ---------- Une note que l'on peut tirer ---------- */
    function voix(m, t, f) {
      const e = choisir(S.s, hz(m), { fort: f > .75 }); if (!e) return null; const T = BANQUE.tampons[e.id], s = AC.createBufferSource(), g = AC.createGain(), r = hz(m) / e.f, n = NIVEAU[S.s] || 1; s.buffer = T.buf; if (e.a && e.b) { s.loop = true; s.loopStart = T.off + e.a; s.loopEnd = T.off + e.b; }
      s.playbackRate.setValueAtTime(r, t); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(f * n * .62, t + .006); s.connect(g); g.connect(bus); s.start(t, T.off); SRC.add(s); s.onended = () => SRC.delete(s);
      return { tire: (b, q) => s.playbackRate.setTargetAtTime(r * 2 ** (b / 12), q, .018), fin: q => { g.gain.cancelScheduledValues(q); g.gain.setTargetAtTime(0, q, .09); try { s.stop(q + .7); } catch (_) {} } };
    }
    const sortie = () => { K.deverrouiller(); AC = K.audio(); if (!bus) { bus = AC.createGain(); bus.gain.value = 1; bus.connect(K.sortie()); } return AC; };
    const heure = () => joue === 2 ? Math.max(0, AC.currentTime - t0 - (AC.outputLatency || AC.baseLatency || 0)) % D : -1;   // jouée un rien avant le départ, une note se pose sur le premier temps
    function pincer(cle, i, f) {
      sortie(); lacher(cle, 1); const v = voix(midi(i), AC.currentTime + .004, f), t = heure(); CORDES[i].a = 1; CORDES[i].t = performance.now(); let n = null;
      if (t >= 0 && (S.q[caseDe(t)] < 2 || neuf.has(caseDe(t)))) { const c = caseDe(t); if (!neuf.has(c)) { neuf.add(c); S.N[S.t] = notes().filter(q => caseDe(q.t) !== c || q === n); S.q[c] = 0; cases(); } n = { t: Math.round(t * 1000) / 1000, d: .1, i, f: Math.round(f * 100) / 100, b: [], live: true }; notes().push(n); }
      VIV.set(cle, { i, v, n, t: AC.currentTime, b: 0 }); if (!v) K.charger([S.s]); peindreCordes(); anime();
    }
    function tirer(cle, b) { const q = VIV.get(cle); if (!q) return; if (!TIRE(S.s)) b = 0; CORDES[q.i].m = b; if (Math.abs(b - q.b) < .03) return; q.b = b; if (q.v) q.v.tire(b, AC.currentTime); if (q.n && q.n.b.length < 90) q.n.b.push([Math.round((AC.currentTime - q.t) * 100) / 100, Math.round(b * 100) / 100]); }
    function lacher(cle, lie) { const q = VIV.get(cle); if (!q) return; VIV.delete(cle); CORDES[q.i].m = 0; if (q.v) q.v.fin(AC.currentTime + .02); if (q.n && lie && AC.currentTime - q.t < .08) { S.N[S.t] = notes().filter(n => n !== q.n); return; }   // une corde seulement traversée par le doigt ne s'écrit pas
      if (q.n) { q.n.d = Math.round(Math.min(6, Math.max(.08, AC.currentTime - q.t)) * 100) / 100; delete q.n.live; poser(q.n); garder(); if (!lie) buts(); } }
    /* Une note jouée avec le groupe se pose sur la croche la plus proche : trois par temps dans le blues lent, deux ailleurs. L'élève peut garder son propre placement. */
    function poser(n) { if (S.c === 0) return; const g = D / G.mesures / 4 / G.grille[S.t], c = caseDe(n.t), a = c * D / NC, v = borne(Math.round(n.t / g) * g, a, a + D / NC - g); n.t = Math.round(v * 1000) / 1000; n.d = Math.max(n.d, Math.round(g * .8 * 100) / 100); }

    /* ---------- Le groupe ---------- */
    function source(buf, t, off, d, vol, fond) { const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = buf; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + fond); g.gain.setValueAtTime(vol, t + Math.max(fond, d - fond)); g.gain.linearRampToValueAtTime(0, t + d); s.connect(g); g.connect(bus); s.start(t, off); s.stop(t + d + .02); SRC.add(s); s.onended = () => SRC.delete(s); }
    async function lancer() {
      if (joue) return stop(); K.stop(); const n = ++jeton; joue = 1; go.textContent = "Arrêter"; sortie(); go.setAttribute("aria-busy", "true"); let B;
      try { [J, ...B] = await Promise.all([info(), clip(K, S.t + "-groupe"), clip(K, S.t + "-g1"), clip(K, S.t + "-g2"), clip(K, S.t + "-g3"), K.charger([S.s])]); } catch (_) { if (n === jeton) { joue = 0; go.removeAttribute("aria-busy"); go.textContent = go.dataset.t; dit.textContent = "Le son n'est pas arrivé. Vérifie la connexion et relance."; } return; }
      go.removeAttribute("aria-busy"); if (n !== jeton || !z.isConnected) return; sortie(); D = G.mesures * 4 * 60 / J[S.t].bpm; t0 = AC.currentTime + .15; joue = 2; tour = -1; fait = 0; neuf = new Set(); dit.textContent = "Joue quand le manche dit « À toi ». Ce que tu joues reste sur la partition, et revient au tour suivant.";
      const pas = () => { if (joue !== 2 || n !== jeton) return; if (!z.isConnected) return stop(); const t = AC.currentTime - t0 + .25;
        while (fait < t) { const k = Math.floor(fait / D + 1e-9), a = fait - k * D, dc = D / NC, c = Math.min(NC - 1, Math.floor(a / dc + 1e-6)), q = S.q[c], bt = t0 + k * D;
          if (a < 1e-6) source(B[0], bt, 0, D + .01, .78, .004);
          if (q > 1) { const av = c ? .05 : 0; source(B[q - 1], bt + c * dc - av, c * dc - av, dc + av + .06, .95, .03); }
          fait = k * D + (c + 1) * dc; prevues.push([k, c, bt]); }
        while (prevues.length && AC.currentTime > prevues[0][2] + prevues[0][1] * D / NC - .2) { const [k, c, bt] = prevues.shift(); tour = k; neuf.delete((c + NC - 1) % NC); if (S.q[c] === 0) notes().filter(q => !q.live && caseDe(q.t) === c).forEach(q => rejouer(q, bt + q.t, c)); } };
      prevues = []; pas(); tic = setInterval(pas, 60); anime();
    }
    let jeton = 0, prevues = [];
    /* Une case que l'élève recommence se tait : ses anciennes notes sont programmées une à une, au dernier moment. */
    const ATT = new Set(); function rejouer(q, t, c) { const x = setTimeout(() => { ATT.delete(x); if (joue !== 2 || neuf.has(c) || !notes().includes(q)) return; const h = Math.max(t, AC.currentTime + .005), v = voix(midi(q.i), h, q.f); if (!v) return; q.b.forEach(([d, b]) => v.tire(b, h + d)); v.fin(h + q.d + .02); CORDES[q.i].a = .8; CORDES[q.i].t = performance.now(); }, Math.max(0, (t - AC.currentTime - .06) * 1000)); ATT.add(x); }
    function stop() { jeton++; const etait = joue; joue = 0; prevues = []; clearInterval(tic); ATT.forEach(clearTimeout); ATT.clear(); [...VIV.keys()].forEach(lacher); if (bus && AC) { const b = bus; b.gain.setTargetAtTime(0, AC.currentTime, .03); const L = [...SRC]; setTimeout(() => { L.forEach(s => { try { s.stop(); } catch (_) {} }); try { b.disconnect(); } catch (_) {} }, 260); bus = null; } go.removeAttribute("aria-busy"); go.textContent = go.dataset.t; if (etait && z.isConnected) { bilan(); peindre(); annonce(); peindreCordes(); } }

    /* ---------- Ce que l'on voit ---------- */
    const Y0 = 45, Y1 = 82, bas = () => midi(0) - 3, haut = () => midi(NG - 1) + 3;
    function tailles() { const r = Math.min(2, devicePixelRatio || 1), a = cp.getBoundingClientRect(), b = cc.getBoundingClientRect(); if (!a.width) return; W = a.width; HP = a.height; WC = b.width; HC = b.height; cp.width = W * r; cp.height = HP * r; cc.width = WC * r; cc.height = HC * r; xp.setTransform(r, 0, 0, r, 0, 0); xc.setTransform(r, 0, 0, r, 0, 0); peindre(); peindreCordes(); }
    const lieu = t => { const h = HP / NR, d = D / NR, l = borne(Math.floor(t / d), 0, NR - 1); return [l, (t - l * d) / d * W, l * h, h]; };
    function trait(t, d, m, b, coul, gros) {   // une note : un trait à sa hauteur, qui suit la corde tirée
      let u = t, fin = Math.min(D, t + d); const y = (mm, y0, h) => y0 + h - 26 - (borne(mm, bas(), haut()) - bas()) / (haut() - bas()) * (h - 48); xp.strokeStyle = coul; xp.lineWidth = gros; xp.lineCap = "butt"; xp.lineJoin = "round";
      while (u < fin - 1e-4) { const [l, , y0, h] = lieu(u + 1e-6), dl = D / NR, f2 = Math.min(fin, (l + 1) * dl); xp.beginPath(); const X = q => (q - l * dl) / dl * W; let der = 0; b.forEach(([dt, v]) => { if (t + dt <= u) der = v; }); xp.moveTo(X(u), y(m + der, y0, h)); b.forEach(([dt, v]) => { if (t + dt > u && t + dt < f2) { xp.lineTo(X(t + dt), y(m + v, y0, h)); der = v; } }); xp.lineTo(Math.max(X(f2), X(u) + 2), y(m + der, y0, h)); xp.stroke(); u = f2; }
    }
    function peindre() {
      if (J) D = G.mesures * 4 * 60 / J[S.t].bpm; xp.fillStyle = "#11110F"; xp.fillRect(0, 0, W, HP); const h = HP / NR, mr = G.mesures / NR; xp.fillStyle = "#55554C"; for (let l = 0; l < NR; l++) { if (l) xp.fillRect(0, l * h - .5, W, 1); for (let k = 1; k < mr; k++) xp.fillRect(k * W / mr - .5, l * h + (k % 2 ? h * .3 : 0), 1, k % 2 ? h * .4 : h); }
      const p = heure(); if (p >= 0 && AC.currentTime > t0) { const m = Math.floor(p / D * G.mesures), l = Math.floor(m / mr); xp.fillStyle = "#26261F"; xp.fillRect((m % mr) * W / mr + 1, l * h + 1, W / mr - 2, h - 2); }
      xp.fillStyle = "#A8A89C"; xp.font = `600 14px "Instrument Sans", Arial, sans-serif`; G.accords.forEach((a, k) => xp.fillText(a, (k % mr) * W / mr + 8, Math.floor(k / mr) * h + 19));
      if (J) S.q.forEach((q, c) => { if (q < 2) return; const a = c * D / NC, b = a + D / NC, dec = [0, -12, 12, 24].map(e => [e, 0]); const L = J[S.t].g[q - 2].filter(n => n[0] >= a - .05 && n[0] < b); L.forEach(([t, d, m]) => trait(Math.max(t, a), Math.min(d, b - Math.max(t, a)), m, [], "#8fa0ff", 2.5)); });
      notes().forEach(n => { if (S.q[caseDe(n.t)] === 0) trait(n.t, n.live && AC ? AC.currentTime - (VIV_t(n) || AC.currentTime) : n.d, midi(n.i), n.b, "#D6FF00", 4); });
      if (p >= 0 && AC.currentTime > t0) { const [, x, y, hh] = lieu(p); xp.fillStyle = "#F5F5E9"; xp.fillRect(x - 1, y, 2, hh); }
    }
    const VIV_t = n => { for (const q of VIV.values()) if (q.n === n) return q.t; return 0; };
    function peindreCordes() {
      xc.fillStyle = "#11110F"; xc.fillRect(0, 0, WC, HC); const w = WC / NG, now = performance.now(), h = heure(), m = h >= 0 ? Math.floor(h / D * G.mesures) : 0, bons = joue === 2 && AC.currentTime > t0 ? tons(G.accords[m], sorte === "blues") : null, fond = HC - 34;
      const tenue = new Map(); VIV.forEach(q => tenue.set(q.i, q));
      G.gamme.forEach((g, i) => {
        const C = CORDES[i], x = (i + .5) * w, ici = tenue.get(i), a = C.a * Math.exp(-(now - C.t) / 1000 * 2.4) * Math.min(9, w * .16), va = bons ? bons.includes(pc(i)) : pc(i) === 0;
        if (ici) { xc.fillStyle = "#26261F"; xc.fillRect(i * w, 0, w, HC); }
        xc.strokeStyle = ici ? "#D6FF00" : va ? "#F5F5E9" : "#6E6E64"; xc.lineWidth = (va ? 3 : 1.6) + (NG - i) * .3; xc.beginPath(); const Y = ici ? borne(C.y, 30, fond) : 0;   // au-dessus du doigt, la corde vibre ; en dessous, elle est arrêtée
        if (a > .2) for (let k = 0; k <= 40; k++) { const y = Y + (fond - Y) * k / 40; xc.lineTo(x + Math.sin(k / 40 * Math.PI) * a * Math.sin(now / 11 + i), y); } else { xc.moveTo(x, Y); xc.lineTo(x, fond); } if (Y) { xc.moveTo(x, 0); xc.lineTo(x, Y); } xc.stroke();
        if (bleue(i) && !ici) { xc.fillStyle = "#8fa0ff"; xc.beginPath(); xc.moveTo(x, 40); xc.lineTo(x + 8, 52); xc.lineTo(x - 8, 52); xc.fill(); }
        if (ici) { const y0 = C.y0; if (bleue(i)) { xc.fillStyle = "#8fa0ff"; xc.fillRect(i * w + 3, y0 - RAL - 8 - 2, w - 6, 4); } xc.fillStyle = "#D6FF00"; xc.fillRect(i * w + 3, C.y - 5, w - 6, 10); }
      });
    }
    function anime() { if (img) return; const f = () => { img = 0; if (!z.isConnected) { if (joue) stop(); return; } peindreCordes(); if (joue === 2) peindre(); annonce(); if (joue === 2 || VIV.size || CORDES.some(c => performance.now() - c.t < 1600)) img = requestAnimationFrame(f); }; img = requestAnimationFrame(f); }
    /* À qui le tour : le mot est écrit sur le manche, avec les temps qui restent avant de jouer. */
    function annonce() {
      let x = "", k = ""; if (joue === 2) { const h = heure(), T = D / G.mesures / 4, av = t0 - AC.currentTime; if (av > 0) x = "Prêt ?"; else { const c = caseDe(h), moi = i => S.q[i] === 0 || neuf.has(i); if (moi(c)) { x = "À toi"; k = "toi"; } else { let n = 1; while (n < NC && !moi((c + n) % NC)) n++; const r = Math.ceil(((c + n) * D / NC - h) / T); x = n === NC ? MUS[S.q[c]] : r <= 4 ? `À toi dans ${r}` : S.q[c] === 1 ? "Silence" : "Écoute, il te répond"; k = r <= 4 && n < NC ? "toi" : ""; } } }
      if (mot.textContent !== x) mot.textContent = x; mot.className = "im-tour" + (k ? " toi" : "") + (x ? "" : " rien");
    }
    const cases = () => $$("[data-case]").forEach((b, i) => { b.textContent = MUS[S.q[i]]; b.className = S.q[i] ? S.q[i] === 1 ? "vide" : "mus" : "toi"; b.setAttribute("aria-label", `Mesures ${i * 2 + 1} et ${i * 2 + 2}. ${G.rangs[Math.floor(i / (NC / NR))]}. Qui joue : ${MUS[S.q[i]]}. Toucher pour changer.`); });
    const nomsCordes = () => $$(".im-n").forEach((s, i) => { s.textContent = nom(midi(i)); s.classList.toggle("ton", ((G.gamme[i] % 12) + 12) % 12 === 0); });

    /* ---------- Ce que l'on en dit : seulement ce qui se mesure ---------- */
    const dansRang = l => notes().filter(n => S.q[caseDe(n.t)] === 0 && Math.floor(n.t / D * NR) === l), motif = L => L.map(n => n.i).join(" ");
    const BUTS = sorte === "blues" ? [
      ["Ta question revient sur la deuxième ligne", () => dansRang(0).length > 1 && dansRang(1).length > 1 && motif(dansRang(0)) === motif(dansRang(1))],
      ["Une note bleue : sur une corde à flèche bleue, tu as glissé vers le haut sans aller jusqu'au ton", () => notes().some(n => n.b.length && G.bleues.includes(pc(n.i)) && (m => m > .25 && m < 1.7)(Math.max(...n.b.map(x => x[1]))))],
      ["Tu laisses de l'air : la moitié du temps, tu ne joues pas", () => { const L = notes().filter(n => S.q[caseDe(n.t)] === 0), c = S.q.filter(q => !q).length; return L.length > 3 && c && L.reduce((a, n) => a + n.d, 0) < c * D / NC / 2; }],
      ["Ta réponse finit sur la tonique, la note qui sonne comme une arrivée", () => { const L = dansRang(2).sort((a, b) => a.t - b.t), n = L[L.length - 1]; return !!n && G.gamme[n.i] % 12 === 0; }]
    ] : [
      ["Une idée revient : trois notes de suite, deux fois", () => { const I = motif(notes().slice().sort((a, b) => a.t - b.t)).split(" "); for (let a = 0; a + 5 < I.length; a++) if (I.slice(a, a + 3).join() && new Set(I.slice(a, a + 3)).size > 1 && I.slice(a + 3).join(" ").includes(I.slice(a, a + 3).join(" "))) return true; return false; }],
      ["Le deuxième tour est plus rempli que le premier : c'est une variation", () => { const a = dansRang(0).length + dansRang(1).length, b = dansRang(2).length + dansRang(3).length; return a > 1 && b > a * 1.4; }],
      ["Une note tenue plus de deux secondes", () => notes().some(n => n.d > 2)],
      ["Tu finis sur do, la note d'arrivée", () => { const L = notes().slice().sort((a, b) => a.t - b.t), n = L[L.length - 1]; return L.length > 3 && G.gamme[n.i] % 12 === 0; }]];
    const buts = () => { $(".im-buts").innerHTML = BUTS.map(([t, f]) => `<li class="${f() ? "ok" : ""}">${t}</li>`).join(""); };
    function bilan() { buts(); const n = notes().filter(x => S.q[caseDe(x.t)] === 0).length; if (!n) { accueil(); return; } const g = J && J[S.t].g[0].length; dit.textContent = `Tu as joué ${n} ${n > 1 ? "notes" : "note"} en ${S.q.filter(q => !q).length * 2} mesures.${g ? ` Le musicien 1 en joue ${g} en ${G.mesures} mesures.` : ""} ${sorte === "blues" ? "Relance : le groupe reprend ton blues, et tu peux recommencer une seule case." : "Relance : la basse n'a pas changé, change seulement une case."}`; }
    const accueil = () => { const cl = tactile ? "" : ` Au clavier : les chiffres de 1 à ${NG}, flèche du haut pour monter.`; dit.textContent = (sorte === "blues" ? "Glisse de côté : tu changes de note. Glisse vers le haut : la note monte, comme sous un goulot de bouteille." : "Glisse de côté pour changer de note, garde le doigt posé pour la tenir. La basse répète huit notes, sans jamais changer.") + cl; };
    const mots = () => { if (!G.mots) return; $(".im-bis").textContent = S.m[0] || ""; };

    /* ---------- Les gestes ---------- */
    const ouest = e => { const r = zc.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const corde = x => borne(Math.floor(x / WC * NG), 0, NG - 1);
    zc.onpointerdown = e => { e.preventDefault(); zc.focus({ preventScroll: true }); try { zc.setPointerCapture(e.pointerId); } catch (_) {} const [x, y] = ouest(e), i = corde(x), k = "p" + e.pointerId; CORDES[i].y = CORDES[i].y0 = y; pincer(k, i, e.pressure && e.pointerType === "pen" ? .5 + e.pressure * .5 : .8); };
    zc.onpointermove = e => { const k = "p" + e.pointerId, q = VIV.get(k); if (!q) return; const [x, y] = ouest(e), w = WC / NG, C = CORDES[q.i];
      if (x < q.i * w - w * .18 || x > (q.i + 1) * w + w * .18) { const i = corde(x); if (i !== q.i) { CORDES[i].y = CORDES[i].y0 = y; pincer(k, i, .66); return; } }
      C.y = y; if (y > C.y0) C.y0 = y; tirer(k, borne((C.y0 - y - 8) / RAL, 0, 2)); };
    zc.onpointerup = zc.onpointercancel = e => lacher("p" + e.pointerId); zc.oncontextmenu = e => e.preventDefault(); const T2 = {};
    const chiffre = e => { const m = /^(?:Digit|Numpad)([1-9])$/.exec(e.code || ""); return m ? +m[1] - 1 : /^[1-9]$/.test(e.key) ? +e.key - 1 : -1; };
    zc.onkeydown = e => { const i = chiffre(e); if (e.ctrlKey || e.metaKey || e.altKey) return; if (i >= 0 && i < NG) { e.preventDefault(); if (!e.repeat) { CORDES[i].y = CORDES[i].y0 = HC * .6; pincer("k" + i, i, .8); T2[i] = 1; } } else if (e.key === "ArrowUp") { e.preventDefault(); [...VIV].forEach(([c, q]) => { CORDES[q.i].y = CORDES[q.i].y0 - RAL - 8; tirer(c, 1); }); } }; zc.onkeyup = e => { const i = chiffre(e); if (i >= 0 && i < NG) lacher("k" + i); else if (e.key === "ArrowUp") [...VIV].forEach(([c, q]) => { CORDES[q.i].y = CORDES[q.i].y0; tirer(c, 0); }); }; zc.onblur = () => [...VIV.keys()].filter(c => c[0] === "k").forEach(lacher);
    z.addEventListener("keydown", e => { if (chiffre(e) >= 0 && !/INPUT/.test(e.target.tagName) && e.target !== zc) { zc.focus({ preventScroll: true }); zc.onkeydown(e); } });
    $$("[data-case]").forEach((b, i) => b.onclick = () => { S.q[i] = (S.q[i] + 1) % 5; if (S.q[i] === 1 && !notes().some(n => caseDe(n.t) === i)) S.q[i] = 2; else if (S.q[i] === 0 && false) S.q[i] = 0; garder(); cases(); buts(); peindre(); if (!J) info().then(j => { J = j; peindre(); }).catch(() => {}); });
    $$("[data-son]").forEach(b => b.onclick = () => { S.s = b.dataset.son; $$("[data-son]").forEach(x => x.setAttribute("aria-pressed", x === b)); garder(); sortie(); K.charger([S.s]); peindreCordes(); if (!TIRE(S.s)) dit.textContent = "Un piano ne peut pas tirer une note : entre deux touches, il n'y a rien. Les pianistes de blues frappent donc deux touches voisines presque ensemble."; });
    $$("[data-tps]").forEach(b => b.onclick = () => { const r = joue; stop(); S.t = b.dataset.tps; $$("[data-tps]").forEach(x => x.setAttribute("aria-pressed", x === b)); garder(); nomsCordes(); buts(); peindre(); if (r) lancer(); });
    $$("[data-cale]").forEach(b => b.onclick = () => { S.c = +b.dataset.cale; $$("[data-cale]").forEach(x => x.setAttribute("aria-pressed", x === b)); garder(); });
    $("[data-fait=copier]").onclick = () => { const l = sorte === "blues" ? [[0, 1]] : [[0, 2], [1, 3]], dl = D / NR, L = notes(); if (!l.some(([a]) => dansRang(a).length)) { dit.textContent = sorte === "blues" ? "Joue d'abord une question sur la première ligne." : "Joue d'abord quelque chose au premier tour."; return; }
      l.forEach(([a, b]) => { const A = dansRang(a), cr = NC / NR; S.N[S.t] = notes().filter(n => Math.floor(n.t / D * NR) !== b).concat(A.map(n => ({ t: n.t + (b - a) * dl, d: n.d, i: n.i, f: n.f, b: n.b.slice() }))); for (let k = 0; k < cr; k++) S.q[b * cr + k] = S.q[a * cr + k]; }); garder(); cases(); buts(); peindre(); dit.textContent = sorte === "blues" ? "La deuxième ligne répète la première. Il reste à répondre." : "Le deuxième tour reprend le premier. Ajoute des notes : voilà une variation."; };
    $("[data-fait=vider]").onclick = () => { S.N[S.t] = []; garder(); buts(); peindre(); accueil(); };
    $$("[data-mot]").forEach(i => { i.value = S.m[+i.dataset.mot] || ""; i.oninput = () => { S.m[+i.dataset.mot] = i.value; garder(); mots(); }; });
    go.onclick = lancer; cases(); nomsCordes(); buts(); mots(); accueil(); K.quitter(() => stop());
    if (window.ResizeObserver) new ResizeObserver(tailles).observe(z.querySelector(".im")); else window.addEventListener("resize", tailles); tailles(); info().then(j => { J = j; if (z.isConnected) { peindre(); buts(); } }).catch(() => {}); chargerPlusTard();
    function chargerPlusTard() { setTimeout(() => { if (z.isConnected) K.charger([S.s]); }, 60); }
    if (/[?&]essai=1/.test(location.search)) window.IMPRO_ESSAI = { S, notes, grille: () => D / G.mesures / 4 / G.grille[S.t], etat: () => ({ joue, D, t: heure(), src: SRC.size }) };
  }
  return { monter };
})();
