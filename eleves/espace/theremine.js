/* Le thérémine (28/12/2026). Un seul instrument pour l'escale « Joue sans toucher » et la fiche de l'Atlas.
   Téléphone : les capteurs de mouvement (tourner = hauteur, redresser = volume). Écran tactile : un doigt, ou deux comme les deux mains. Ordinateur : le trackpad, sans cliquer.
   Le vrai instrument est lui aussi un oscillateur : ici le son est donc fabriqué, l'accompagnement est une vraie harpe. */
window.THEREMINE = (() => {
  const NOMS = ["do", "do#", "ré", "mi b", "mi", "fa", "fa#", "sol", "la b", "la", "si b", "si"];
  const BLANCHES = [0, 2, 4, 5, 7, 9, 11], REG = { grave: [43, 24, "Grave"], medium: [55, 27, "Médium"], aigu: [67, 24, "Aigu"] }, borne = (v, a, b) => Math.max(a, Math.min(b, v)), hz = m => 440 * 2 ** ((m - 69) / 12);
  const nom = m => NOMS[((Math.round(m) % 12) + 12) % 12];
  /* Deux mélodies que tout le monde connaît, notées en do. [note, durée en temps]. Chansons du domaine public. */
  const AIRS = {
    clair: ["Au clair de la lune", 84, [[72, 1], [72, 1], [72, 1], [74, 1], [76, 2], [74, 2], [72, 1], [76, 1], [74, 1], [74, 1], [72, 4]], [[48, 64, 67], [55, 65, 71], [48, 64, 67], [48, 64, 67]]],
    joie: ["Ode à la joie", 92, [[76, 1], [76, 1], [77, 1], [79, 1], [79, 1], [77, 1], [76, 1], [74, 1], [72, 1], [72, 1], [74, 1], [76, 1], [76, 1.5], [74, .5], [74, 2]], [[48, 64, 67], [55, 65, 71], [48, 64, 67], [55, 65, 71]]]
  };
  const MOTS = [["tenue", "Note tenue", "La main ne bouge plus : la hauteur reste la même. C'est le plus difficile."], ["glissando", "Glissando", "Le son passe par toutes les hauteurs, sans marche d'escalier. Un piano ne peut pas le faire."], ["vibrato", "Vibrato", "La main tremble un peu : la hauteur ondule autour de la note, comme une voix."], ["crescendo", "Crescendo", "Le son grandit peu à peu. Seule la nuance change, pas la note."]];

  function monter(hote, o) {
    o = { banque: (typeof RSONS === "string" ? RSONS : "") + "faust/banque/", photo: "", liens: [], ...o };
    const tactile = matchMedia("(pointer: coarse)").matches, bouge = tactile && "DeviceOrientationEvent" in window;
    hote.innerHTML = `<div class="th"><div class="th-scene"><i class="th-photo" data-p="photos/theremin" hidden></i>
      <div class="th-champ" tabindex="0" role="application" aria-label="Le champ du thérémine. À droite plus aigu, en haut plus fort. Au clavier : les flèches."><canvas aria-hidden="true"></canvas><b class="th-nom" aria-hidden="true"></b><span class="th-hz" aria-hidden="true"></span><p class="th-dit" aria-live="polite"></p><span class="th-axe th-h">Fort</span><span class="th-axe th-d">Aigu</span><span class="th-axe th-g">Grave</span></div></div>
      <div class="th-boutons"><button type="button" class="th-go" id="ea-lance" data-t="Jouer">Jouer</button>${bouge ? `<button type="button" class="th-geste">Jouer en bougeant le téléphone</button>` : ""}</div>
      <div class="th-reg"><div role="group" aria-label="Hauteur"><span>Hauteur</span>${Object.entries(REG).map(([k, v]) => `<button type="button" data-reg="${k}" aria-pressed="${k === "medium"}">${v[2]}</button>`).join("")}</div>
        <div role="group" aria-label="Aide"><span>Aide</span><button type="button" data-aide="0" aria-pressed="true">Libre</button><button type="button" data-aide="1" aria-pressed="false">Attiré par la gamme</button></div>
        <div role="group" aria-label="Mélodie"><span>Suivre</span><button type="button" data-air="" aria-pressed="true">Rien</button>${Object.entries(AIRS).map(([k, v]) => `<button type="button" data-air="${k}" aria-pressed="false">${v[0]}</button>`).join("")}</div></div>
      <ul class="th-mots">${MOTS.map(([k, t, d]) => `<li data-mot="${k}"><b>${t}</b><span>${d}</span></li>`).join("")}</ul>
      ${o.liens.length ? `<p class="th-liens">${o.liens.map(([h, t]) => `<a href="${h}">${t}</a>`).join("")}</p>` : ""}</div>`;
    const $ = s => hote.querySelector(s), champ = $(".th-champ"), cv = $("canvas"), x = cv.getContext("2d"), NOM = $(".th-nom"), HZ = $(".th-hz"), dit = $(".th-dit"), go = $(".th-go"), geste = $(".th-geste");
    const S = { reg: "medium", aide: 0, air: "", joue: false, mode: "", u: .5, v: 0, m: 0, trace: [], vu: new Set(), juste: 0, total: 0 }; let AC = null, N = null, air = null, img = 0, tour = 0; const HARPE = {};
    const consigne = () => S.mode === "geste" ? "Tourne le téléphone comme un volant : la note change. Redresse-le : plus fort. Pose-le à plat : silence." : tactile ? "Un doigt : à droite plus aigu, en haut plus fort. Deux doigts : la main gauche fait le volume, la droite la note." : "Bouge sur la zone, sans cliquer. À droite plus aigu, en haut plus fort, tout en bas silence.";
    dit.textContent = "Peux-tu jouer juste sans rien toucher ?"; const erreur = m => { dit.textContent = m; dit.classList.add("texte"); };

    /* ---------- Le son : un oscillateur riche, un filtre qui s'ouvre avec le volume, une vraie salle derrière ---------- */
    function brancher() {
      if (AC) { AC.resume(); return; }
      const C = window.AudioContext || window.webkitAudioContext; AC = new C(); const lim = AC.createDynamicsCompressor(); lim.threshold.value = -9; lim.ratio.value = 12; lim.attack.value = .003; lim.release.value = .2; lim.connect(AC.destination);
      const sortie = AC.createGain(), salle = AC.createConvolver(), mouille = AC.createGain(); sortie.connect(lim); mouille.gain.value = .38; sortie.connect(salle); salle.connect(mouille); mouille.connect(lim);
      const n = Math.round(AC.sampleRate * 1.8), ir = AC.createBuffer(2, n, AC.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let y = 0; for (let i = 0; i < n; i++) { const t = i / n, k = .5 + .42 * t; y = y * k + (Math.random() * 2 - 1) * (1 - k); d[i] = y * (1 - t) ** 3; } } salle.buffer = ir;
      fetch(o.banque + "reverb.mp3").then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => new Promise((ok, ko) => AC.decodeAudioData(b, ok, ko))).then(b => { const s2 = AC.createConvolver(); s2.buffer = b; sortie.disconnect(salle); sortie.connect(s2); s2.connect(mouille); }).catch(() => {});
      const reel = new Float32Array(9), im = new Float32Array([0, 1, .42, .26, .13, .08, .05, .03, .02]), o1 = AC.createOscillator(), f = AC.createBiquadFilter(), corps = AC.createBiquadFilter(), g = AC.createGain();
      o1.setPeriodicWave(AC.createPeriodicWave(reel, im)); f.type = "lowpass"; f.Q.value = .4; f.frequency.value = 900; corps.type = "peaking"; corps.frequency.value = 850; corps.gain.value = 5; corps.Q.value = .8; g.gain.value = 0; o1.connect(f); f.connect(corps); corps.connect(g); g.connect(sortie); o1.start(); N = { o: o1, f, g, sortie };
    }
    const regle = () => { if (!N) return; const t = AC.currentTime, c = hz(S.m), v = S.joue ? S.v : 0; N.o.frequency.setTargetAtTime(c, t, S.mode === "geste" ? .045 : .022); N.f.frequency.setTargetAtTime(Math.min(9000, c * 1.5 + 500 + v * 4200), t, .04);
      N.g.gain.setTargetAtTime(v < .04 ? 0 : v ** 1.6 * .135 * (c < 260 ? 1.2 : c > 700 ? .72 : 1), t, .045); };
    /* La main : u de gauche à droite, v de bas en haut. */
    function main(u, v) {
      S.u = borne(u, 0, 1); S.v = borne((v - .05) / .9, 0, 1); const [b, e] = REG[S.reg]; let m = b + S.u * e;
      if (S.aide) { let p = 0, d = 99; for (let k = Math.floor(m) - 2; k <= m + 2; k++) if (BLANCHES.includes(((k % 12) + 12) % 12) && Math.abs(k - m) < d) { d = Math.abs(k - m); p = k; } m = p + (m - p) * .16; }
      S.m = m; regle();
    }

    /* ---------- Ce que tu viens de jouer porte un nom ---------- */
    function ecouter(t) {
      const T = S.trace, R = T.filter(p => t - p.t < 1.5 && p.v > .06); if (R.length < 20 || t - R[0].t < 1.2) return; const M = R.map(p => p.m), haut = Math.max(...M), bas = Math.min(...M), r1 = R.filter(p => t - p.t < 1), trouve = []; if (r1.length < 12) return;
      if (haut - bas < .35) trouve.push("tenue"); if (Math.abs(M[M.length - 1] - M[0]) > 5) trouve.push("glissando");
      const moy = r1.reduce((a, p) => a + p.m, 0) / r1.length, pente = (r1[r1.length - 1].m - r1[0].m); let cr = 0; r1.forEach((p, i) => { if (i && (p.m - moy - pente * (i / r1.length - .5)) * (r1[i - 1].m - moy - pente * ((i - 1) / r1.length - .5)) < 0) cr++; }); const am = Math.max(...r1.map(p => p.m)) - Math.min(...r1.map(p => p.m)); if (cr >= 6 && cr <= 20 && am > .25 && am < 3) trouve.push("vibrato");
      const V = R.map(p => p.v); if (V[V.length - 1] - V[0] > .4 && haut - bas < 2.5 && V.every((q, i) => !i || q > V[i - 1] - .06)) trouve.push("crescendo");
      hote.querySelectorAll("[data-mot]").forEach(l => { const k = l.dataset.mot; l.classList.toggle("la", trouve.includes(k)); if (trouve.includes(k)) l.classList.add("gagne"); });
    }

    /* ---------- L'image : la trace de la main, et les notes à attraper ---------- */
    let L = 1, H = 1; const taille = () => { const r = champ.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); L = Math.max(1, r.width); H = Math.max(1, r.height); cv.width = L * d; cv.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); };
    /* Aucun dessin : la photo de Clara Rockmore est dans l'ombre, et la main qui joue la fait apparaître. */
    const PHOTO = new Image(); PHOTO.onload = () => peindre(); PHOTO.src = o.photo; const MASQUE = document.createElement("canvas");
    const cadre = (y, l) => { const w = PHOTO.naturalWidth, h = PHOTO.naturalHeight, q = Math.max(L / w, H / h); y.drawImage(PHOTO, (L - w * q) / 2, Math.min(0, Math.max(H - h * q, -h * q * .03)), w * q, h * q); };
    function peindre() {
      const t = AC ? AC.currentTime : 0, [b, e] = REG[S.reg], X = m => (m - b) / e * L; x.fillStyle = "#11110F"; x.fillRect(0, 0, L, H); if (PHOTO.naturalWidth) { x.globalAlpha = S.joue ? .3 : .85; cadre(x); x.globalAlpha = 1; }
      for (let m = b; m <= b + e; m++) { const k = ((m % 12) + 12) % 12; if (!BLANCHES.includes(k)) continue; x.fillStyle = k ? "#2c2c28" : "#6b6b60"; x.fillRect(X(m) - 1, 0, k ? 2 : 3, H); x.fillStyle = "#b9b9ac"; x.font = `600 ${L < 500 ? 13 : 15}px "Instrument Sans", Arial, sans-serif`; x.textAlign = "center"; if (L > 500 || [0, 4, 7].includes(k)) x.fillText(NOMS[k], borne(X(m), 14, L - 14), H - 10); }
      const T = S.trace; if (T.length > 1 && PHOTO.naturalWidth) { const d = cv.width / L; if (MASQUE.width !== cv.width || MASQUE.height !== cv.height) { MASQUE.width = cv.width; MASQUE.height = cv.height; } const y = MASQUE.getContext("2d"); y.setTransform(d, 0, 0, d, 0, 0); y.globalCompositeOperation = "source-over"; y.clearRect(0, 0, L, H); y.fillStyle = "#000";
        for (let i = 1; i < T.length; i++) { const p = T[i - 1], q = T[i], a = 1 - (t - q.t) / 2.6; if (a <= 0 || q.v < .04) continue; const w = L * (.05 + q.v * .13); y.globalAlpha = Math.min(1, a * 1.5); const x0 = X(p.m), x1 = X(q.m), h0 = H * (1 - p.v * .86 - .07), h1 = H * (1 - q.v * .86 - .07); const pas = Math.max(1, Math.ceil(Math.abs(x1 - x0) / 8)); for (let j = 1; j <= pas; j++) { const f = j / pas; y.fillRect(x0 + (x1 - x0) * f - w / 2, h0 + (h1 - h0) * f - H * .12, w, H * 1.2); } } y.globalAlpha = 1; y.globalCompositeOperation = "source-in"; cadre(y); x.drawImage(MASQUE, 0, 0, L, H); }
      if (air) { const y0 = H * .72, V = H * .72 / (4 * air.p); x.fillStyle = "#F5F5E9"; x.fillRect(0, y0, L, 4); let c = air.t0; air.notes.forEach(([m, d]) => { const y = y0 - (c - t) * V, h = d * air.p * V, w = Math.max(34, L / e * 1.6); if (y > -10 && y - h < H) { x.fillStyle = c < t && c + d * air.p > t ? "#D6FF00" : "#F5F5E9"; x.globalAlpha = c + d * air.p < t ? .25 : 1; x.fillRect(X(m) - w / 2, y - h, w, h - 4); x.fillStyle = "#11110F"; if (h > 22) { x.font = `900 ${L < 500 ? 22 : 34}px "Archivo Variable", Archivo, Arial, sans-serif`; x.textAlign = "center"; x.fillText(nom(m).toUpperCase(), X(m), y - 10); } x.globalAlpha = 1; } c += d * air.p; }); }
      if (S.joue) { x.fillStyle = "#F5F5E9"; x.fillRect(X(S.m) - 2, 0, 4, H); const y = H * (1 - S.v * .86 - .07); x.fillRect(0, y - 2, L, 4); }
    }
    let dernier = 0;
    function boucle() {
      img = 0; if (!champ.isConnected) return fermer(); const t = AC ? AC.currentTime : 0;
      if (S.joue) { S.trace.push({ t, m: S.m, v: S.v }); while (S.trace.length > 400 || S.trace[0] && t - S.trace[0].t > 2.7) S.trace.shift(); const son = S.v >= .04; NOM.textContent = son ? nom(S.m) : ""; NOM.style.left = borne(S.u * 100, 0, 100) + "%"; NOM.style.transform = `translateX(-${borne(S.u * 100, 0, 100)}%)`; HZ.textContent = son ? Math.round(hz(S.m)) + " Hz" : ""; if (t - dernier > .12) { dernier = t; ecouter(t); }
        if (air) { let c0 = air.t0; for (const [m, d] of air.notes) { const f = c0 + d * air.p; if (t >= c0 + .15 && t < f - .05) { S.total++; if (son && Math.abs(S.m - m) < .7) S.juste++; } c0 = f; } if (t > c0 + .4) finAir(); } }
      peindre(); if (S.joue || S.trace.length) img = requestAnimationFrame(boucle); if (!S.joue) { S.trace = S.trace.filter(p => t - p.t < 2.6); }
    }
    const relancer = () => { if (!img) img = requestAnimationFrame(boucle); };

    /* ---------- L'accompagnement : une vraie harpe, deux mesures d'avance pour se préparer ---------- */
    const H_ = [35, 38, 41, 45, 48, 52, 55, 59, 62, 65, 69, 72, 76, 79];
    const harpe = n => HARPE[n] || (HARPE[n] = fetch(`${o.banque}harpe-${n}.mp3`).then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => new Promise((ok, ko) => AC.decodeAudioData(b, ok, ko))).catch(() => null)); let PINCES = [];
    async function partirAir() {
      taireAir(); if (!S.air || !S.joue) return; const n = ++tour, [titre, bpm, notes, acc] = AIRS[S.air], p = 60 / bpm, pres = m => H_.reduce((a, b) => Math.abs(b - m) < Math.abs(a - m) ? b : a); dit.textContent = "La harpe s'installe."; const B = {}; await Promise.all([...new Set(acc.flat().map(pres))].map(async k => { B[k] = await harpe(k); })); if (n !== tour || !S.joue) return;
      const t0 = AC.currentTime + .15, pince = (m, t, v) => { const k = pres(m); if (!B[k]) return; const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = B[k]; s.playbackRate.value = 2 ** ((m - k) / 12); g.gain.value = v; s.g = g; s.connect(g); g.connect(N.sortie); s.start(t); PINCES.push(s); };
      const mesure = (a, t) => { [0, 1, 2, 1].forEach((i, j) => pince(a[i], t + j * p, j ? .2 : .27)); }; mesure(acc[0], t0); acc.forEach((a, i) => mesure(a, t0 + (i + 1) * 4 * p)); pince(48, t0 + 20 * p, .27); air = { t0: t0 + 4 * p, p, notes }; S.juste = S.total = 0; dit.textContent = `${titre} : quand une note touche la ligne, sois au-dessus d'elle.`;
    }
    function taireAir() { tour++; air = null; PINCES.forEach(s => { try { const t = AC.currentTime; s.g.gain.setTargetAtTime(0, t, .01); s.stop(t + .06); } catch (_) {} }); PINCES = []; }
    function finAir() { const r = S.total ? Math.round(S.juste / S.total * 100) : 0; air = null; PINCES = []; dit.textContent = `Tu étais juste ${r} % du temps. ` + (r > 70 ? "C'est remarquable, sans aucun repère sous les doigts." : r > 40 ? "Essaie d'arriver sur la note un peu avant la ligne." : "Clara Rockmore y a passé sa vie. Essaie avec l'aide de la gamme."); hote.dataset.juste = r; }

    /* ---------- Les mains ---------- */
    function jouer(mode) { document.dispatchEvent(new Event("theremine")); brancher(); taille(); S.joue = true; S.mode = mode; dit.classList.remove("texte"); S.trace = []; go.textContent = "Arrêter"; hote.querySelector(".th").classList.add("joue"); if (geste) geste.setAttribute("aria-pressed", mode === "geste"); dit.textContent = consigne(); main(S.u, S.mode === "geste" || tactile ? 0 : .0); relancer(); if (S.air) partirAir(); veiller(); }
    function arreter() { S.joue = false; regle(); taireAir(); go.textContent = "Jouer"; hote.querySelector(".th").classList.remove("joue"); if (geste) geste.setAttribute("aria-pressed", "false"); NOM.textContent = HZ.textContent = ""; removeEventListener("deviceorientation", penche); removeEventListener("devicemotion", secoue); DOIGTS.clear(); if (ecran) { try { ecran.release(); } catch (_) {} ecran = null; } relancer(); }
    function fermer() { S.joue = false; if (img) cancelAnimationFrame(img); removeEventListener("resize", surTaille); removeEventListener("deviceorientation", penche); removeEventListener("devicemotion", secoue); document.removeEventListener("visibilitychange", cache); if (AC) { try { AC.close(); } catch (_) {} } }
    let ecran = null; const veiller = () => { if (tactile && navigator.wakeLock) navigator.wakeLock.request("screen").then(w => { ecran = w; }).catch(() => {}); };
    const DOIGTS = new Map(), pos = e => { const r = champ.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height]; };
    const lireDoigts = () => { const D = [...DOIGTS.values()].sort((a, b) => a[0] - b[0]); if (!D.length) return main(S.u, 0); if (D.length === 1) return main(D[0][0], D[0][1]); main(D[D.length - 1][0], D[0][1]); };
    champ.addEventListener("pointerdown", e => { if (e.pointerType === "mouse") { if (!S.joue) jouer("souris"); main(...pos(e)); return; } e.preventDefault(); if (S.mode === "geste" && S.joue) return; if (!S.joue) jouer("doigts"); try { champ.setPointerCapture(e.pointerId); } catch (_) {} DOIGTS.set(e.pointerId, pos(e)); lireDoigts(); });
    champ.addEventListener("pointermove", e => { if (!S.joue || S.mode === "geste") return; if (e.pointerType === "mouse") return main(...pos(e)); if (DOIGTS.has(e.pointerId)) { DOIGTS.set(e.pointerId, pos(e)); lireDoigts(); } });
    ["pointerup", "pointercancel"].forEach(n => champ.addEventListener(n, e => { if (DOIGTS.delete(e.pointerId)) lireDoigts(); })); champ.addEventListener("pointerleave", e => { if (e.pointerType === "mouse" && S.joue) main(S.u, 0); });
    champ.addEventListener("keydown", e => { const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, .08], ArrowDown: [0, -.08] }[e.key]; if (k) { e.preventDefault(); if (!S.joue) { jouer("clavier"); S.v = .5; } main(S.u + k[0] / REG[S.reg][1] / 2, S.v * .9 + .05 + k[1]); } });
    /* Le téléphone : la direction de la pesanteur, lue dans le repère de l'écran. Aucun angle ne saute, même téléphone debout. */
    let sec = 0, recu = false, lisse = null;
    function penche(e) {
      if (e.beta === null || e.gamma === null) return; recu = true; const b = e.beta * Math.PI / 180, c = e.gamma * Math.PI / 180; let gx = Math.cos(b) * Math.sin(c), gy = Math.sin(b); const a = ((screen.orientation && screen.orientation.angle) || window.orientation || 0) * Math.PI / 180, X = gx * Math.cos(a) - gy * Math.sin(a), Y = gx * Math.sin(a) + gy * Math.cos(a);
      const tourne = Math.asin(borne(X, -1, 1)) * 180 / Math.PI, leve = Math.asin(borne(Y, -1, 1)) * 180 / Math.PI, u = .5 + tourne / 100 + sec, v = borne((leve - 8) / 50, 0, 1); lisse = lisse ? [lisse[0] + (u - lisse[0]) * .5, lisse[1] + (v - lisse[1]) * .4] : [u, v]; main(lisse[0], lisse[1] * .9 + .05);
    }
    /* Trembler de la main fait trembler la note, comme sur l'instrument. */
    function secoue(e) { const a = e.acceleration; if (a && a.x !== null) sec += (borne(a.x, -8, 8) * .004 - sec) * .5; }
    if (geste) geste.onclick = () => {
      if (S.joue && S.mode === "geste") return arreter(); if (S.joue) arreter(); brancher(); const D1 = window.DeviceOrientationEvent, D2 = window.DeviceMotionEvent, dem = [D1, D2].map(D => D && D.requestPermission ? D.requestPermission() : Promise.resolve("granted"));   // iPhone : l'autorisation se demande pendant le toucher
      Promise.all(dem).then(r => { if (r[0] !== "granted") throw 0; recu = false; lisse = null; jouer("geste"); champ.scrollIntoView({ block: "center" }); addEventListener("deviceorientation", penche); addEventListener("devicemotion", secoue); setTimeout(() => { if (!recu && S.mode === "geste" && S.joue) { arreter(); erreur("Ce téléphone ne donne pas ses mouvements. Joue avec un doigt, ou avec deux."); } }, 1500); })
        .catch(() => erreur("Les mouvements sont refusés. Ferme l'onglet, rouvre la page et choisis Autoriser, ou joue avec les doigts."));
    };
    go.onclick = () => S.joue ? arreter() : jouer(tactile ? "doigts" : "souris");
    const grp = (d, f) => hote.querySelectorAll(`[data-${d}]`).forEach(b => b.addEventListener("click", () => { hote.querySelectorAll(`[data-${d}]`).forEach(y => y.setAttribute("aria-pressed", y === b)); f(b.dataset[d]); }));
    grp("reg", v => { S.reg = v; S.trace = []; main(S.u, S.v * .9 + .05); peindre(); }); grp("aide", v => { S.aide = +v; }); grp("air", v => { S.air = v; if (v && S.reg !== "medium") hote.querySelector('[data-reg="medium"]').click(); if (!v) { taireAir(); if (S.joue) dit.textContent = consigne(); } else if (S.joue) partirAir(); else jouer(tactile ? "doigts" : "souris"); });
    const surTaille = () => { taille(); peindre(); }, cache = () => { if (document.hidden && S.joue) arreter(); }; addEventListener("resize", surTaille); document.addEventListener("visibilitychange", cache);
    taille(); peindre(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!S.joue && champ.isConnected) surTaille(); });
    return { etat: S, noeuds: () => N, ctx: () => AC, main, jouer, arreter, fermer };
  }
  return { monter, AIRS };
})();
