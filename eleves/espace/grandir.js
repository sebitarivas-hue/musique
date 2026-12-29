/* « Fais grandir l'orchestre » (29/12/2026) : le thème d'amour de Roméo et Juliette, que Tchaïkovski donne trois fois, à chaque fois à d'autres musiciens.
   Un vrai orchestre, huit groupes enregistrés séparément ; une vraie photo d'orchestre vue d'en haut, où le groupe qui joue s'éclaire. On touche un groupe, il entre ou il sort, la musique ne s'arrête pas.
   Sons, photo et contours : outils/banque_orchestre.py. */
window.GRANDIR = (() => {
  const G = [["violons", "Violons", 960, 270], ["altos", "Altos", 545, 300], ["violoncelles", "Violoncelles", 420, 170], ["contrebasses", "Contrebasses", 210, 270], ["bois", "Bois", 690, 440], ["cors", "Cors", 1095, 665], ["cuivres", "Trompettes, trombones", 760, 672], ["percussions", "Percussions", 640, 850]], NG = G.length, I = {}; G.forEach((g, i) => I[g[0]] = i);
  const NOIR = "#11110F", CREME = "#F5F5E9", ACIDE = "#D6FF00", Q = (...n) => n.map(x => I[x]).sort((a, b) => a - b).join(), RT = 934 / 1400;
  const M = {
    a: { t: "La première fois", s: "Cinq groupes, tout bas", dit: "Tout le monde joue. Retire des groupes, un par un, jusqu'à trouver qui a la mélodie.", tous: 1, m: [
      ["Garde seulement la mélodie", Q("altos", "bois"), "Oui : les altos, avec une sourdine, et le cor anglais, un grand hautbois grave. Deux timbres sombres pour une seule mélodie. C'est une doublure."],
      ["Garde seulement l'accompagnement", Q("violoncelles", "contrebasses", "cors"), "Les cors tiennent l'accord, les cordes graves le posent. Sans la mélodie, il reste un fond qui attend quelqu'un."]] },
    b: { t: "La deuxième fois", s: "Six groupes, plus de lumière", dit: "Le même thème, plus aigu. Qui le joue maintenant ? Et qui lui répond ?", tous: 1, m: [
      ["Garde seulement la mélodie", Q("bois"), "Les flûtes et les hautbois. Les altos, qui avaient le thème la première fois, ondulent maintenant avec les violons : le même groupe a changé de rôle."],
      ["Garde seulement le groupe qui soupire", Q("cors"), "Un cor répète deux notes qui descendent, comme un soupir. C'est un contrechant : une deuxième mélodie, qui répond à la première."]] },
    c: { t: "La dernière fois", s: "Huit groupes, tout l'orchestre", dit: "Les violons commencent seuls. À toi de faire entrer les autres, un groupe après l'autre.", p: [["Le thème", 0], ["La montée", 18.2], ["Le sommet", 43.2], ["Le thème, tous ensemble", 50.4]], m: [
      ["Fais grandir : pars d'un ou deux groupes, finis avec les huit", null, "Tu as construit un crescendo d'orchestre : la musique monte parce que les musiciens s'ajoutent, pas seulement parce qu'ils jouent plus fort."],
      ["Garde seulement la mélodie", Q("violons", "altos", "violoncelles"), "Trois groupes de cordes jouent le même thème, à plusieurs hauteurs en même temps. Voilà pourquoi il passe au-dessus de tout l'orchestre."],
      ["Retrouve les soupirs", Q("cors"), "Les mêmes cors, les mêmes deux notes que la deuxième fois. Le thème et son contrechant sont restés ensemble."],
      ["Creuse un trou : presque plus personne, puis tout le monde", null, "Après un presque silence, l'orchestre paraît deux fois plus grand. C'est le contraste qui fait la force."]] }
  };
  const image = u => new Promise((ok, non) => { const i = new Image(); i.onload = () => ok(i); i.onerror = non; i.src = u; });

  function monter(z, K, id, o) {
    const v0 = K.lire()[id], S = v0 && v0.v === 3 ? v0 : { v: 3, f: {}, r: {} }, garder = () => K.garder(id, S), base = D.sons_oeuvres || "faust/oeuvres/"; let m = "a", E = null, ON = [], AC = null, bus = null, R = [], B = null, BM = "", t0 = 0, p0 = 0, joue = 0, tour = 0, img = 0, trace = null, rejoue = null, tenu = 0, cle = "", W = 1, H = 1, X = 1, Y = 1, PH = null, LU = [], trou = 0;
    z.innerHTML = `<div class="gr"><div class="gr-moments" role="group" aria-label="Trois fois le même thème">${Object.keys(M).map((k, i) => `<button type="button" data-m="${k}"><b>${i + 1}</b><span>${M[k].t}</span><small>${M[k].s}</small></button>`).join("")}</div>
      <div class="gr-scene"><div class="gr-photo"><canvas class="gr-c" aria-hidden="true"></canvas><p class="gr-dit" aria-live="polite"></p></div>
        <div class="gr-rangs"><canvas class="gr-t" aria-hidden="true"></canvas>${G.map((g, i) => `<button type="button" data-g="${i}"><span>${g[1]}</span></button>`).join("")}</div></div>
      <div class="gr-go"><button type="button" class="gr-lance">Lancer l'orchestre</button><button type="button" class="gr-tous">Tout l'orchestre</button><button type="button" class="gr-moi" hidden>Réécouter ma version</button></div>
      <div class="gr-parties" role="group" aria-label="Partir d'ici"></div>
      <div class="gr-corps"><section><h2 class="gr-h">À toi</h2><ol class="gr-buts"></ol></section>
      <section class="gr-notion"><h2>Un thème, trois orchestres</h2><p>La mélodie ne change presque pas. Ce qui change, c'est qui la joue, qui l'accompagne et combien ils sont. Choisir cela, c'est orchestrer.</p><table><thead><tr><th scope="col"></th><th scope="col">La mélodie</th><th scope="col">Autour</th></tr></thead><tbody><tr><th scope="row">1</th><td>Altos et cor anglais, dans le grave</td><td>Des accords de cors, quelques notes graves</td></tr><tr><th scope="row">2</th><td>Flûtes et hautbois, plus haut</td><td>Les cordes ondulent, un cor soupire</td></tr><tr><th scope="row">3</th><td>Violons, altos et violoncelles ensemble</td><td>Les quatre cors soupirent, les bois répètent des accords, puis trompettes, trombones et cymbales arrivent au sommet</td></tr></tbody></table>
        <p>Tchaïkovski, Roméo et Juliette, 1870, version définitive de 1880 : une ouverture d'après Shakespeare. Ce thème est celui des deux amoureux. Entre la première et la dernière fois, il y a eu la bataille des deux familles.</p></section></div>
      ${o.liens.length ? `<p class="th-liens">${o.liens.map(([h, t]) => `<a href="${h}">${t}</a>`).join("")}</p>` : ""}
      <p class="im-qui">Orchestre : Colibrì Ensemble, chaque musicien enregistré à part (The Spheres Dataset, CC BY-SA 4.0 ; extraits, niveaux réglés, même licence). La première fois est jouée très doucement : le son a été un peu remonté. Photo : un autre orchestre, vu d'en haut, Antoine Montulé, CC BY-SA 4.0, recolorée.</p></div>`;
    const $ = s => z.querySelector(s), $$ = s => [...z.querySelectorAll(s)], cv = $(".gr-c"), x = cv.getContext("2d"), ct = $(".gr-t"), y = ct.getContext("2d"), go = $(".gr-lance"), dit = $(".gr-dit"), RG = $$(".gr-rangs button"), la = () => document.body.contains(cv), present = i => !E || !!E.m[m].e[G[i][0]], DU = () => E ? E.m[m].d : 1, actifs = () => ON.map((v, i) => v && present(i) ? i : -1).filter(i => i >= 0);
    const temps = () => joue ? Math.max(0, Math.min(DU(), AC.currentTime - t0 + p0 - (AC.outputLatency || AC.baseLatency || 0))) : -1;

    /* ---------- La photo : éteinte partout, allumée là où l'on joue, plus ou moins selon la force réelle du groupe ---------- */
    function taille() { const d = Math.min(2, window.devicePixelRatio || 1); let r = cv.getBoundingClientRect(); W = r.width; H = r.height; cv.width = Math.round(W * d); cv.height = Math.round(H * d); x.setTransform(d, 0, 0, d, 0, 0); r = ct.getBoundingClientRect(); X = r.width; Y = r.height; ct.width = Math.round(X * d); ct.height = Math.round(Y * d); y.setTransform(d, 0, 0, d, 0, 0); peindre(); }
    const cadre = () => { const l = Math.max(W, H / RT), h = l * RT; return [(W - l) / 2, (H - h) * .42, l, h]; };
    const force = (i, t) => { const e = E && E.m[m].e[G[i][0]]; return e ? (e[Math.min(e.length - 1, Math.floor(t * E.p))] || 0) / 99 : 0; };
    function peindre() {
      const t = temps(), [a, b, l, h] = cadre(); x.globalAlpha = 1; x.fillStyle = NOIR; x.fillRect(0, 0, W, H);
      if (PH) { x.drawImage(PH[0], a, b, l, h); for (let i = 0; i < NG; i++) if (ON[i] && present(i)) { const f = t < 0 ? .7 : force(i, t); x.globalAlpha = f < .04 ? .24 : Math.min(1, .42 + f * .9); x.drawImage(LU[i], a, b, l, h); } x.globalAlpha = 1; }
      const hl = Y / NG, n = Math.floor(X / 3), d = DU(); y.fillStyle = NOIR; y.fillRect(0, 0, X, Y);
      for (let i = 0; i < NG; i++) { const e = E && E.m[m].e[G[i][0]], c = (i + .5) * hl; if (e) for (let k = 0; k < n; k++) { const q = k / n * d, v = e[Math.floor(q * E.p)] / 99 || 0, on = t >= 0 && q <= t && trace ? etat(i, q) : ON[i]; y.fillStyle = on ? ACIDE : "#55554d"; y.globalAlpha = t >= 0 && q > t && on ? .5 : 1; const g = Math.max(1.5, v * v * hl * .86); y.fillRect(k * 3, c - g / 2, 1.6, g); } y.globalAlpha = 1; if (i) { y.fillStyle = "#34342f"; y.fillRect(0, Math.round(i * hl), X, 1); } }
      (M[m].p || []).slice(1).forEach(q => { y.fillStyle = "#77776d"; y.fillRect(Math.round(q[1] / d * X), 0, 1, Y); }); if (t >= 0) { y.fillStyle = CREME; y.fillRect(t / d * X - 1, 0, 2.5, Y); }
    }
    /* Ce que l'élève a fait à l'instant q : l'état de départ, puis chaque geste. */
    const etat = (i, q) => { let v = trace.i[i]; for (const g of trace.g) if (g[0] <= q && g[1] === i) v = g[2]; return v; };
    const compte = (T, q) => G.filter((_, i) => { let v = T.i[i]; for (const g of T.g) if (g[0] <= q && g[1] === i) v = g[2]; return v && E.m[m].e[G[i][0]]; }).length;

    /* ---------- L'écran ---------- */
    function rangs() { RG.forEach((b, i) => { const p = present(i); b.disabled = !p; b.setAttribute("aria-pressed", !!(ON[i] && p)); b.setAttribute("aria-label", `${G[i][1]} : ${p ? ON[i] ? "joue" : "se tait" : "ne joue pas à ce moment"}`); }); peindre(); }
    function buts() { $(".gr-buts").innerHTML = M[m].m.map(([t, , s], i) => { const f = S.f[m + i]; return `<li class="${f ? "ok" : ""}"><b>${t}</b>${f ? `<span>${s}</span>` : ""}</li>`; }).join(""); $(".gr-moi").hidden = !S.r[m]; }
    function choisir(k) { arreter(); m = k; ON = G.map((g, i) => M[k].tous ? 1 : +(i === 0)); trace = null; $$(".gr-moments button").forEach(b => b.setAttribute("aria-pressed", b.dataset.m === k)); $(".gr-parties").innerHTML = (M[k].p || []).map(q => `<button type="button" data-p="${q[1]}">${q[0]}</button>`).join(""); $$(".gr-parties button").forEach(b => b.onclick = () => partir(+b.dataset.p)); dit.textContent = M[k].dit; buts(); rangs(); }
    function gagner(i) { if (S.f[m + i]) return; S.f[m + i] = 1; garder(); buts(); dit.textContent = M[m].m[i][2]; }

    /* ---------- La musique : les groupes tournent tous, chacun derrière son robinet ---------- */
    function regler(i, q) { const g = R[i] && R[i].g; if (g) { g.gain.cancelScheduledValues(q); g.gain.setTargetAtTime(ON[i] ? 1 : 0, q, ON[i] ? .16 : .1); } }
    function basculer(i, v) { if (!present(i)) return; ON[i] = v === undefined ? +!ON[i] : +v; if (joue) { regler(i, AC.currentTime); if (trace && !rejoue) trace.g.push([+temps().toFixed(2), i, ON[i]]); } else if (v === undefined) dit.textContent = `${G[i][1]} : ${ON[i] ? "ils jouent" : "ils se taisent"}. Lance l'orchestre pour entendre.`; rangs(); }
    function arreter() { tour++; if (joue) { const q = AC.currentTime; R.forEach(r => { try { r.h.gain.cancelScheduledValues(q); r.h.gain.setTargetAtTime(0, q, .02); r.s.stop(q + .15); } catch (_) {} }); } R = []; joue = 0; rejoue = null; cancelAnimationFrame(img); go.textContent = "Lancer l'orchestre"; go.removeAttribute("aria-busy"); }
    async function charger() {
      if (B && BM === m) return; const k = m, dec = (() => { try { return new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, window.innerWidth < 700 ? 24000 : 32000); } catch (_) { return AC; } })(); B = null;   /* sur un téléphone, 24 kHz : huit pistes tiennent en mémoire */
      const N = {}; await Promise.all(Object.keys(E.m[k].e).map(g => fetch(`${base}grandir-${k}-${g}.mp3`).then(r => r.ok ? r.arrayBuffer() : Promise.reject(new Error(g))).then(o => new Promise((ok, non) => { const q = dec.decodeAudioData(o, ok, non); if (q && q.catch) q.catch(non); })).then(b => N[g] = b))); B = N; BM = k;
    }
    async function partir(p, T) {
      arreter(); K.stop(); K.deverrouiller(); AC = K.audio(); const n = ++tour; go.textContent = "Arrêter"; go.setAttribute("aria-busy", "true"); if (!B || BM !== m) dit.textContent = "Les musiciens s'installent.";
      try { await pret; await charger(); } catch (_) { if (n === tour) { arreter(); dit.textContent = "Le son n'est pas arrivé. Vérifie la connexion et réessaie."; } return; } if (n !== tour || !la()) return; go.removeAttribute("aria-busy");
      if (!bus) { bus = AC.createGain(); bus.connect(K.sortie()); } if (T) { ON = T.i.slice(); rejoue = T.g.slice(); }
      t0 = AC.currentTime + .1; p0 = p; joue = 1; trace = { i: ON.slice(), g: [], d: p }; tenu = 0; cle = ""; trou = 0;
      R = G.map((g, i) => { const b = B[g[0]]; if (!b) return null; const s = AC.createBufferSource(), v = AC.createGain(), h = AC.createGain(); s.buffer = b; v.gain.value = ON[i] ? 1 : 0; h.gain.setValueAtTime(0, t0); h.gain.linearRampToValueAtTime(1, t0 + (p ? .06 : .01)); s.connect(h); h.connect(v); if (AC.createStereoPanner) { const w = AC.createStereoPanner(); w.pan.value = (g[2] / 1400 - .5) * 1.3; v.connect(w); w.connect(bus); } else v.connect(bus); s.start(t0, p); return { s, h, g: v }; }).map(r => r || { s: { stop() {} }, h: { gain: { cancelScheduledValues() {}, setTargetAtTime() {} } }, g: null });
      dit.textContent = T ? "Ta version." : M[m].dit; rangs(); vue(n);
    }
    function vue(n) {
      if (n !== tour) return; if (!la()) return arreter(); const t = temps();
      while (rejoue && rejoue.length && rejoue[0][0] <= t) { const g = rejoue.shift(); ON[g[1]] = g[2]; regler(g[1], AC.currentTime); trace.g.push(g); rangs(); }
      if (!rejoue) { const c = actifs().join(); if (c !== cle) { cle = c; tenu = t; } else if (t - tenu > 2.5) M[m].m.forEach((q, i) => q[1] !== null && q[1] === c && gagner(i));
        if (m === "c") { const k = actifs().length; if (k <= 1) { if (!trou) trou = t; else if (trou > 0 && t - trou > 1.5 && trace.g.length > 3) trou = -1; } else if (trou > 0) trou = 0; if (trou === -1 && k >= 6 && t > 6) { trou = 0; gagner(3); } } }
      if (t >= DU() - .02) return finir(); peindre(); img = requestAnimationFrame(() => vue(n));
    }
    function finir() {
      const T = trace, moi = !rejoue, d = DU(); let mot = moi ? "Fini. Réécoute ta version, ou recommence autrement." : "C'était ta version. Compare avec tout l'orchestre.";
      if (moi && !T.d) { S.r[m] = { i: T.i, g: T.g }; garder(); if (m === "c") { const Z = []; for (let q = 0; q < d; q += .5) Z.push(compte(T, q)); if (Z[0] > 0 && Z[0] <= 2 && Z[Z.length - 2] === NG && Z.every((v, i) => !i || v >= Z[i - 1] - 1)) { if (!S.f.c0) mot = M.c.m[0][2]; S.f.c0 = 1; garder(); } } }
      const suite = moi && m !== "c" && M[m].m.some((_, i) => !S.f[m + i]); arreter(); trace = T; buts(); rangs(); if (suite) return partir(0); dit.textContent = mot;
    }

    z.querySelector(".gr-moments").onclick = e => { const b = e.target.closest("button"); if (b) choisir(b.dataset.m); };
    RG.forEach((b, i) => b.onclick = () => basculer(i)); go.onclick = () => joue || go.textContent === "Arrêter" ? (arreter(), trace = null, dit.textContent = M[m].dit, peindre()) : partir(0);
    $(".gr-tous").onclick = () => { G.forEach((_, i) => basculer(i, 1)); if (!joue) partir(0); }; $(".gr-moi").onclick = () => partir(0, S.r[m]);
    cv.onclick = e => { if (!PH) return; const r = cv.getBoundingClientRect(), [a, b, l, h] = cadre(), u = (e.clientX - r.left - a) / l * 1400, w = (e.clientY - r.top - b) / h * 934; let q = -1, best = 90; for (let i = 0; i < NG; i++) { const k = PH[2]; if (k && dedans(i, u, w)) { q = i; best = 0; break; } const s = Math.hypot(u - G[i][2], w - G[i][3]); if (s < best) { best = s; q = i; } } if (q >= 0) basculer(q); };
    let PX = null; const dedans = (i, u, w) => { if (!PX) return false; const X = Math.floor(u / 1400 * 480), Yy = Math.floor(w / 934 * PX.h); return X >= 0 && X < 480 && Yy >= 0 && Yy < PX.h && PX.d[((i * PX.h + Yy) * 480 + X) * 4 + 3] > 110; };
    const ORDRE = ["contrebasses", "violoncelles", "altos", "violons", "bois", "cors", "cuivres", "percussions"];
    Promise.all(["eteint.jpg", "allume.jpg", "contours.png"].map(f => image("espace/grandir/" + f))).then(P => {   /* un calque par groupe : la photo allumée, découpée au contour */
      const hc = P[2].height / NG, l = P[1].width, h = P[1].height; LU = G.map(g => { const c = document.createElement("canvas"), q = c.getContext("2d"), k = ORDRE.indexOf(g[0]); c.width = l; c.height = h; q.drawImage(P[2], 0, k * hc, 480, hc, 0, 0, l, h); q.globalCompositeOperation = "source-in"; q.drawImage(P[1], 0, 0); return c; });
      const c = document.createElement("canvas"), q = c.getContext("2d"); c.width = 480; c.height = P[2].height; G.forEach((g, i) => q.drawImage(P[2], 0, ORDRE.indexOf(g[0]) * hc, 480, hc, 0, i * hc, 480, hc)); PX = { h: hc, d: q.getImageData(0, 0, 480, P[2].height).data }; PH = P; if (la()) peindre();
    }).catch(() => {});
    const pret = fetch(base + "grandir.json").then(r => r.ok ? r.json() : Promise.reject(new Error("grandir"))).then(j => { E = j; if (la()) rangs(); }); pret.catch(() => {});
    if (window.ResizeObserver) new ResizeObserver(() => la() && taille()).observe(cv.parentNode); K.quitter(arreter); choisir("a"); taille(); requestAnimationFrame(() => la() && taille());
  }
  return { monter };
})();
