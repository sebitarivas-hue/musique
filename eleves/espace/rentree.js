/* L'accueil de révision de la rentrée (29/12/2026, demande de Sébastien : « il faut toutes les ressources pour réviser ça, c'est plutôt ça la page d'accueil dont ils ont besoin »).
   Une page (#revision), puis une page par étape (#revision-familles, #revision-timbres...). Les textes, les dates et les questions sont dans outils/revision.py.
   Les sons : de vrais musiciens (outils/banque_rentree.py), tous au même niveau. La progression reste sur l'appareil (clé « rentree ») ; aucun point, aucun jeu n'est touché. */
window.RENTREE = (() => { let X = null; const x = () => X || (X = creer()); return { est: v => x().est(v), vue: v => x().vue(v), brancher: v => x().brancher(v) };   /* les données (D) arrivent après ce fichier : tout se prépare au premier appel */
function creer() {
  const R = D.revision; if (!R || !R.instruments) return { est: () => false, vue: () => null, brancher() {} };
  const B = () => window.PBASE || "espace/", ph = f => `background-image:url(${B()}${f}.jpg)`, el = i => document.getElementById(i), $$ = (s, d) => [...(d || el("app")).querySelectorAll(s)];
  const A3 = () => D.eleves ? (maClasse() || defautNiv()) === "3e" : get("rentree-vue", "") === "3e", pour = L => !L || (A3() && L.includes("3e")), etapes = () => R.etapes.filter(e => pour(e.classes));
  const lire = () => { try { return JSON.parse(get("rentree", "")) || {}; } catch (_) { return {}; } }, noter = o => set("rentree", JSON.stringify(Object.assign(lire(), o))), fait = c => !!lire()[c];
  const cible = c => { if (c.startsWith("pdf:")) return "pdf/" + c.slice(4); const m = /^@(\w+)(#.*)?$/.exec(c); return m ? (D[m[1]] || "#jouer") + (m[2] || "") : c; };
  const hasard = L => { const a = L.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const est = v => v === "revision" || (/^revision-/.test(v) && R.etapes.some(e => "revision-" + e.cle === v));

  /* ---------- Un seul son à la fois, dans la même salle que le reste du site ---------- */
  const TAMP = {}; let JOUE = null, ORDRE = [];   /* huit sons décodés au plus en mémoire : les téléphones modestes n'en gardent pas cinquante */
  const charger = n => { ORDRE = ORDRE.filter(x => x !== n).concat(n); while (ORDRE.length > 8) delete TAMP[ORDRE.shift()]; return TAMP[n] = TAMP[n] || fetch(`${D.sons_oeuvres || "faust/oeuvres/"}rentree/${n}.mp3`).then(r => r.ok ? r.arrayBuffer() : Promise.reject(new Error(n))).then(o => new Promise((ok, non) => { const q = audio().decodeAudioData(o, ok, non); if (q && q.catch) q.catch(non); })).catch(x => { delete TAMP[n]; throw x; }); };
  function taire() { const j = JOUE; JOUE = null; toutArreter(); if (j) { j.fini(); } }
  async function jouer(n, b, fini) {
    if (JOUE && JOUE.b === b) return taire(); taire(); deverrouiller(); const ac = audio(); if (!ac) return; const j = JOUE = { b, n, fini() { clearTimeout(j.t); b.classList.remove("rr-on", "rr-attend"); b.setAttribute("aria-pressed", "false"); if (fini) fini(); } }; b.classList.add("rr-attend"); b.setAttribute("aria-pressed", "true");
    try { const x = await charger(n); if (JOUE !== j) return; b.classList.remove("rr-attend"); b.classList.add("rr-on"); b.style.setProperty("--dur", x.duration + "s"); const s = suivre(ac.createBufferSource()), g = ac.createGain(); s.buffer = x; g.gain.value = .9; s.connect(g); g.connect(COMP); g.connect(SALLE); s.start(); j.t = setTimeout(() => { if (JOUE === j) taire(); }, x.duration * 1000 + 80); }
    catch (_) { if (JOUE === j) { JOUE = null; j.fini(); dire("Le son n'arrive pas. Vérifie la connexion, puis recommence."); } }
  }
  const dire = t => { const d = el("rr-dit"); if (d) d.textContent = t; };
  const son = (n, t, s) => `<button type="button" class="rr-son" data-son="${n}" aria-pressed="false"><b>${insec(t)}</b>${s ? `<small>${insec(s)}</small>` : ""}</button>`;

  /* ---------- L'accueil ---------- */
  const liens = (L, t) => L && L.length ? `<nav class="rr-liens" aria-label="${esc(t || "Pour continuer")}"><h2>${t || "Pour continuer"}</h2>${L.map(([a, c]) => `<a href="${esc(cible(c))}"${c.startsWith("pdf:") ? ' target="_blank" rel="noopener"' : ""}><b>${insec(a)}</b>${c.startsWith("pdf:") ? "<small>PDF</small>" : ""}</a>`).join("")}</nav>` : "";
  function accueil() {
    const E = etapes(), n = E.filter(e => fait(e.cle)).length, s = E.find(e => !fait(e.cle) && !e.option) || E.find(e => !fait(e.cle)) || E[E.length - 1], P = R.papier.filter(p => pour(p[3]));
    return `<div class="rr rr-accueil">${D.eleves ? "" : `<div class="rr-vues" role="group" aria-label="La page vue par"><button type="button" data-vue="" aria-pressed="${!A3()}">6e, 5e, 4e</button><button type="button" data-vue="3e" aria-pressed="${A3()}">3e, avec le rap</button></div>`}
      <header class="rr-une"><i class="rr-fond" style="${ph("photos/orchestre")}" aria-hidden="true"></i><p class="rr-quand"><b>${insec(R.eyebrow)}</b><span>${insec(R.date)}</span></p><h1>${R.titre.map(t => `<span>${insec(t)}</span>`).join(" ")}</h1></header>
      <div class="rr-go"><p>${insec(A3() ? R.chapeau3e : R.chapeau)}</p><a class="rr-gros" href="#revision-${s.cle}"><b>${n === E.length ? "Refaire l'interro blanche" : n ? "Continuer" : "Commencer"}</b><small>${insec(s.titre)}</small></a></div>
      <ol class="rr-etapes${E.length % 4 === 3 ? " rr-sept" : ""}">${E.map((e, i) => `<li><a href="#revision-${e.cle}"${fait(e.cle) ? ' class="rr-fait"' : ""}><i style="${ph(e.photo)}" aria-hidden="true"></i><span class="rr-n">${i + 1}</span><span class="rr-txt"><b>${insec(e.titre)}</b><small>${insec(e.court)}</small>${e.option ? `<small class="rr-opt">${insec(e.option)}</small>` : ""}</span>${fait(e.cle) ? `<em>${e.cle === "test" ? `${lire().test} sur ${lire().sur}` : "Fait"}</em>` : ""}</a></li>`).join("")}</ol>
      <section class="rr-papier"><h2>Sur papier</h2><div>${P.map(([t, s, f]) => `<a href="pdf/${esc(f)}" target="_blank" rel="noopener"><b>${insec(t)}</b><small>${insec(s)}</small><em>PDF</em></a>`).join("")}</div></section>
      <p class="rr-pied"><a href="${D.eleves ? "#aujourdhui" : "#semaine"}">${D.eleves ? "Aller à mon accueil habituel" : "Retour à la semaine"}</a><a href="#son-test">Pas de son ? Tester le son</a></p></div>`;
  }

  /* ---------- Les étapes ---------- */
  const mots = (L, t) => `<h2>${t}</h2><dl class="rr-mots">${L.map(([a, b]) => `<div><dt>${insec(a)}</dt><dd>${insec(b)}</dd></div>`).join("")}</dl>`;
  const carte = L => `<h2>À retenir</h2><dl class="rr-carte">${L.map(([a, b]) => `<div><dt>${insec(a)}</dt><dd>${insec(b)}</dd></div>`).join("")}</dl>`;
  const I = R.instruments, F = R.familles, photoI = i => ph("instruments/" + I[i][3]);
  const CONTOURS = "contrebasses violoncelles altos violons bois cors cuivres percussions".split(" ");
  const VUES = {
    familles: e => `<div class="rr-scene"><div class="rr-orch"><img src="${B()}grandir/eteint.jpg" alt="Un orchestre symphonique vu d'en haut, de derrière les percussions." width="960" height="641">${Object.keys(F).map(f => `<span class="rr-lum" data-f="${f}" aria-hidden="true">${F[f][3].split(" ").map(c => `<i style="${`background-image:url(${B()}grandir/allume.jpg)`};--n:${CONTOURS.indexOf(c)};-webkit-mask-image:url(${B()}grandir/contours.png);mask-image:url(${B()}grandir/contours.png)"></i>`).join("")}</span>`).join("")}</div>
        <div class="rr-fam" role="group" aria-label="Les quatre familles">${Object.entries(F).map(([k, f]) => `<button type="button" data-f="${k}" aria-pressed="false"><b>${f[0]}</b><small>${insec(f[1])}</small></button>`).join("")}</div><p class="rr-dit" id="rr-dit" aria-live="polite">Quatre familles. Commence par la plus nombreuse.</p></div>
      <h2>Vingt instruments</h2><p class="rr-p">Touche une photo pour entendre l'instrument seul, joué par un musicien d'orchestre.</p>
      ${Object.entries(F).map(([k, f]) => `<section class="rr-groupe"><h3>${f[0]}</h3><div>${Object.keys(I).filter(i => I[i][2] === k).map(i => `<button type="button" class="rr-inst" data-son="${i}-a" data-i="${i}" aria-pressed="false"><i style="${photoI(i)}" aria-hidden="true"></i><b>${insec(I[i][0])}</b><span>${insec(I[i][4])} <u>${insec(I[i][5])}</u></span></button>`).join("")}</div><p class="rr-info" aria-live="polite"><b>${f[0]}</b> ${insec(f[2])}</p></section>`).join("")}
      <h2>Les pièges</h2><ul class="rr-pieges">${e.pieges.map(p => `<li>${insec(p)}</li>`).join("")}</ul>${mots(e.mots, "Les mots de l'orchestre")}`,
    timbres: () => `<div class="rr-jeu" id="rr-jeu"></div>`,
    histoire: e => `<ol class="rr-ages">${e.ages.map(a => `<li><i style="${ph(a.photo)}" role="img" aria-label="${esc(a.leg)}"></i><div><b class="rr-nb">${a.n}</b><h2>${a.t}</h2><p class="rr-dates1">${a.d}</p><p>${insec(a.qui)}</p><p>${insec(a.ou)}</p>${son(a.id, "Écouter", a.son)}<small class="rr-leg">${insec(a.leg)}</small></div></li>`).join("")}</ol>
      <section class="rr-defi" id="rr-defi"></section><section class="rr-notion"><h2>${insec(e.classique[0])}</h2><p>${insec(e.classique[1])}</p><p>${insec(e.classique[2])}</p></section>`,
    frise: () => `<p class="rr-dit" id="rr-dit" aria-live="polite"></p><ol class="rr-frise" id="rr-frise"></ol><div class="rr-pioche" id="rr-pioche"></div><section class="rr-ranger" id="rr-ranger"></section>`,
    beethoven: e => `<div class="rr-ecran">${son("cinquieme", "Écouter le début", "Premier mouvement, 21 secondes")}</div><figure class="rr-portee"><img src="${B()}rentree-motif.png" alt="Le début de la Cinquième sur une portée : sous chaque note, le numéro qu'elle porte dans le motif de quatre notes." width="1851" height="1133" loading="lazy"><figcaption>${insec("Le thème, réduit à une portée. 1, 2, 3 : les brèves. 4 : la longue. Compte combien de fois le motif revient.")}</figcaption></figure>
      <section class="rr-defi"><h2>Tape le motif</h2><p>${insec("Trois appuis courts, puis un long. Garde le doigt posé sur la quatrième note.")}</p><button type="button" class="rr-pad" id="rr-pad"><span></span><span></span><span></span><span></span><b>Appuie ici</b></button><p class="rr-dit" id="rr-dit" aria-live="polite">Court, court, court, long.</p></section>
      <section class="rr-notion"><h2>${insec(e.motif[0])}</h2><p>${insec(e.motif[1])}</p></section>${carte(e.carte)}`,
    vivaldi: e => `<div class="rr-ecran deux">${son("hiver-orchestre", "L'orchestre tremble", "L'Hiver, le début")}${son("hiver-soliste", "Le violon seul", "Le vent se lève")}</div><section class="rr-defi" id="rr-defi"></section>${carte(e.carte)}${mots(e.mots, "Les mots du concerto")}
      <h2>Les quatre saisons</h2><ul class="rr-ecoutes">${e.saisons.map(([t, d, q]) => `<li><b>${insec(t)}</b><span>${insec(d)}</span>${ecoute("Écouter", q)}</li>`).join("")}</ul>`,
    rap: e => `<section class="rr-beat"><h2>Le beat</h2><p>${insec("Une mesure, seize cases. Écoute la grosse caisse et la caisse claire se répondre, puis enlève une ligne pour entendre ce qu'elle apportait.")}</p><div id="rr-beat"></div></section>
      ${mots(e.mots, "Les mots du rap")}<h2>Cinq dates</h2><ol class="rr-ans">${e.dates.map(([a, t]) => `<li><b>${a}</b><span>${insec(t)}</span></li>`).join("")}</ol>
      <h2>À quoi sert un rap ?</h2><dl class="rr-carte">${e.types.map(([a, b]) => `<div><dt>${insec(a)}</dt><dd>${insec(b)}</dd></div>`).join("")}</dl><section class="rr-notion"><h2>Qui dit « je » ?</h2><p>${insec(e.narrateur)}</p></section>
      <section class="rr-griots"><i style="${ph(e.griots[2])}" role="img" aria-label="${esc(e.griots[3])}"></i><div><h2>${insec(e.griots[0])}</h2><p>${insec(e.griots[1])}</p></div></section>`,
    test: () => `<div class="rr-jeu" id="rr-jeu"></div>`,
  };
  function etape(c) {
    const E = etapes(), i = E.findIndex(e => e.cle === c), e = E[i] || R.etapes.find(x => x.cle === c), s = i >= 0 ? E[i + 1] : null;
    return `<div class="rr rr-etape rr-e-${c}"><header class="rr-tete"><i style="${ph(e.photo)}" aria-hidden="true"></i><p>${i >= 0 ? `Étape ${i + 1} sur ${E.length}` : "En 3e"}</p><h1>${insec(e.titre)}</h1></header><p class="rr-chapeau">${insec(e.chapeau)}</p>${VUES[c](e)}${liens(e.liens)}
      <nav class="rr-suite" aria-label="La suite de la révision">${s ? `<a class="rr-gros" data-fait="${c}" href="#revision-${s.cle}"><b>Étape suivante</b><small>${insec(s.titre)}</small></a>` : ""}<a class="rr-tout" href="#revision"${c === "test" ? "" : ` data-fait="${c}"`}>Toutes les étapes</a></nav></div>`;
  }

  /* ---------- Les gestes ---------- */
  const JOUER = {
    familles() {
      const allume = f => { $$(".rr-lum").forEach(x => x.classList.toggle("on", x.dataset.f === f)); };
      const va = f => { const b = $$(".rr-fam button").find(x => x.dataset.f === f); allume(f); dire(`${F[f][0]}. ${F[f][2]}`); jouer("famille-" + f, b, () => { if (!$$(".rr-fam .rr-on, .rr-fam .rr-attend").length) allume(""); }); allume(JOUE ? f : ""); };
      $$(".rr-fam button").forEach(b => b.onclick = () => va(b.dataset.f));
      const o = document.querySelector(".rr-orch"), im = new Image(); let px = null, w = 480; im.onload = () => { const c = document.createElement("canvas"); c.width = 480; c.height = 2560; const x = c.getContext("2d"); x.drawImage(im, 0, 0, 480, 2560, 0, 0, 480, 2560); px = x.getImageData(0, 0, w, 2560).data; }; im.src = B() + "grandir/contours.png";
      o.onclick = ev => { const r = o.getBoundingClientRect(), x = Math.floor((ev.clientX - r.left) / r.width * 480), y = Math.floor((ev.clientY - r.top) / r.height * 320); if (!px || y > 319 || x > 479) return; let m = null; CONTOURS.forEach((c, n) => { const a = px[((n * 320 + y) * 480 + x) * 4 + 3]; if (a > 60 && (!m || a > m[0])) m = [a, c]; }); if (m) va(Object.keys(F).find(f => F[f][3].split(" ").includes(m[1]))); };
    },
    timbres() {
      let mode = "b", L = [], n = 0, bon = 0, der = 0; const box = el("rr-jeu");
      const tirage = () => { const T = Object.keys(I).filter(i => mode === "b" || !I[i][6]); L = hasard(T).slice(0, 10).map(i => { const meme = hasard(T.filter(x => x !== i && I[x][2] === I[i][2])), aut = hasard(T.filter(x => x !== i && I[x][2] !== I[i][2])); return { i, c: hasard([i, ...meme.slice(0, mode === "c" ? 1 : 2), ...aut].slice(0, 4)) }; }); n = bon = der = 0; };
      const menu = () => `<div class="rr-modes" role="group" aria-label="La difficulté">${[["b", "Un musicien seul"], ["c", "Au milieu de l'orchestre"]].map(([m, t]) => `<button type="button" data-m="${m}" aria-pressed="${m === mode}">${t}</button>`).join("")}</div>`;
      function question() {
        const q = L[n]; box.innerHTML = `${menu()}<div class="rr-rail" aria-label="Question ${n + 1} sur 10">${L.map((x, k) => `<i class="${x.ok === undefined ? k === n ? "ici" : "" : x.ok ? "bon" : "faux"}"></i>`).join("")}</div>${son(q.i + "-" + mode, "Écouter", mode === "b" ? "Extrait " + (n + 1) + " sur 10" : "Suis l'instrument qui passe devant")}
          <div class="rr-choix">${q.c.map(c => `<button type="button" data-c="${c}"><i style="${photoI(c)}" aria-hidden="true"></i><b>${insec(I[c][0])}</b></button>`).join("")}</div><p class="rr-dit" id="rr-dit" aria-live="polite">Qui joue ?</p>`;
        lier(); $$("[data-m]", box).forEach(b => b.onclick = () => { taire(); mode = b.dataset.m; tirage(); question(); });
        $$(".rr-choix button", box).forEach(b => b.onclick = () => { if (q.ok !== undefined) return; const c = b.dataset.c; q.ok = c === q.i; if (q.ok) bon++; $$(".rr-choix button", box).forEach(x => { x.classList.toggle("juste", x.dataset.c === q.i); if (x === b && !q.ok) x.classList.add("faux"); });
          $$(".rr-rail i", box)[n].className = q.ok ? "bon" : "faux"; const x = I[q.i]; dire(q.ok ? `Oui, ${x[1]}. ${x[5]}` : `C'est ${x[1]}. ${x[5]} ${I[c][2] === x[2] ? "Même famille : compare le grave et l'aigu." : `Famille des ${F[x[2]][0].toLowerCase()}, pas des ${F[I[c][2]][0].toLowerCase()}.`}`);
          if (!q.ok) box.insertAdjacentHTML("beforeend", `<div class="rr-compare">${son(q.i + "-a", I[q.i][0], "Réécoute-le")}${son(c + "-a", I[c][0], "Et compare")}</div>`);
          box.insertAdjacentHTML("beforeend", `<button type="button" class="rr-gros" id="rr-suiv"><b>${n === 9 ? "Voir le résultat" : "Suivant"}</b></button>`); lier(); el("rr-suiv").onclick = () => { taire(); if (++n < 10) { question(); const b2 = $$(".rr-son", box)[0]; if (b2) b2.click(); } else bilan(); }; });
      }
      function bilan() { noter({ timbres: 1 }); const R0 = L.filter(x => !x.ok).map(x => x.i); box.innerHTML = `${menu()}<p class="rr-score"><b>${bon}</b> sur 10</p>${R0.length ? `<h2>À réécouter</h2><div class="rr-compare">${R0.map(i => son(i + "-a", I[i][0], I[i][5])).join("")}</div>` : ""}<button type="button" class="rr-gros" id="rr-suiv"><b>${bon > 7 && mode === "b" ? "Plus difficile" : "Dix autres"}</b></button>`; lier(); $$("[data-m]", box).forEach(b => b.onclick = () => { taire(); mode = b.dataset.m; tirage(); question(); }); el("rr-suiv").onclick = () => { taire(); if (bon > 7 && mode === "b") mode = "c"; tirage(); question(); }; }
      tirage(); question();
    },
    histoire() { devine(R.etapes.find(e => e.cle === "histoire").ages.map(a => [a.id, a.t, a.d]), "Quel orchestre ?", "Écoute sans regarder le titre. Vingt, quarante ou cent musiciens ?", { vingt: "Des cordes et un clavecin, presque pas de vents : baroque.", quarante: "Des cordes claires, quelques bois et des cors qui répondent : classique.", cent: "Les cuivres, les percussions, une masse énorme : romantique." }); },
    vivaldi() { devine([["hiver-orchestre", "Tutti", "tout l'orchestre"], ["hiver-soliste", "Soliste", "le violon en avant"]], "Soliste ou tutti ?", "Un des deux passages, tiré au sort.", { "hiver-orchestre": "Les archets répètent des notes sèches, tous ensemble : tutti.", "hiver-soliste": "Le violon solo part seul, très vite, et l'orchestre se tait pour le laisser passer." }); },
    frise() {
      const EP = R.etapes.find(e => e.cle === "frise"), X = EP.epoques; let k = 0, L = hasard(X.map((_, i) => i)), G = hasard(EP.ranger.map((_, i) => i)), g = 0, ok = 0; if (L.every((x, i) => x === i)) L.reverse();
      const fr = el("rr-frise"), pi = el("rr-pioche"), ra = el("rr-ranger");
      const montre = () => { fr.innerHTML = X.map((x, i) => i < k ? `<li><button type="button" data-e="${i}"><i style="${ph(x[2])}" aria-hidden="true"></i><b>${insec(x[0])}</b><small>${insec(x[1])}</small></button></li>` : `<li class="vide"><span>${i + 1}</span></li>`).join("");
        pi.innerHTML = L.filter(i => i >= k).map(i => `<button type="button" data-i="${i}"><i style="${ph(X[i][2])}" aria-hidden="true"></i><b>${insec(X[i][0])}</b><small>${insec(X[i][3])}</small></button>`).join("");
        $$("button", pi).forEach(b => b.onclick = () => { const i = +b.dataset.i; if (i !== k) { b.classList.remove("faux"); void b.offsetWidth; b.classList.add("faux"); dire(`Pas encore. ${X[i][0]}\u00a0: ${X[i][1]}. Il y a plus ancien.`); return; } k++; dire(k < X.length ? `Oui. ${X[i][0]}, ${X[i][1]}. Et ensuite ?` : "La frise est complète."); montre(); if (k === X.length) range(); }); };
      function range() { document.querySelector(".rr-etape").classList.add("rr-complete"); fr.classList.add("cible");
        const suite = () => { if (g >= 8) { noter({ frise: 1 }); ra.innerHTML = `<p class="rr-score"><b>${ok}</b> sur 8</p><button type="button" class="rr-gros" id="rr-re"><b>Huit autres</b></button>`; el("rr-re").onclick = () => { G = hasard(G); g = ok = 0; suite(); }; $$("button", fr).forEach(b => b.onclick = null); return; }
          const [t, e, x] = EP.ranger[G[g]]; ra.innerHTML = `<h2>Qui va où ?</h2><p class="rr-carton">${insec(t)}</p><p class="rr-p">Touche son époque sur la frise.</p>`; let fini = 0;
          $$("button", fr).forEach(b => { b.classList.remove("juste", "faux"); b.onclick = () => { if (fini) return; fini = 1; const j = +b.dataset.e === e; if (j) ok++; else b.classList.add("faux"); $$("button", fr)[e].classList.add("juste"); dire((j ? "Oui. " : `C'est ici : ${X[e][0]}. `) + x); ra.insertAdjacentHTML("beforeend", `<button type="button" class="rr-gros" id="rr-re"><b>${g === 7 ? "Voir le résultat" : "Suivant"}</b></button>`); el("rr-re").onclick = () => { g++; suite(); if (g < 8) dire("À toi."); }; }; }); };
        suite(); dire("La frise est complète. Maintenant, range les œuvres."); }
      dire("Quelle image est la plus ancienne ?"); montre();
    },
    beethoven() {
      const p = el("rr-pad"), S = $$("span", p); let T = [], d = 0, note = null, reprise = 0; const NOTES = ["violon", "alto", "violoncelle"], J = window.JOUEUR ? JOUEUR.creer({ audio, deverrouiller, sortie: () => MASTER, charger: L => chargerInstruments(L) }) : null;
      const prets = J ? new Promise(ok => { p.addEventListener("pointerdown", () => { J.table(); J.charger(NOTES).then(ok, ok); }, { once: true }); }) : null; if (prets) prets.then(() => p.dataset.pret = 1);
      const bas = ev => { if (ev && ev.cancelable) ev.preventDefault(); if (d) return; clearTimeout(reprise); if (T.length >= 4) { T = []; S.forEach(x => x.className = ""); } const ac = audio(); d = performance.now(); S[T.length].className = "on"; if (J && J.AC && p.dataset.pret) { const g = ac.createGain(), m = T.length === 3 ? 63 : 67; g.connect(J.bus); J.coup(ac, g, { i: "violon", v: .9 }, m, ac.currentTime, 6, 1); J.coup(ac, g, { i: "violoncelle", v: .9 }, m - 24, ac.currentTime, 6, 1); J.coup(ac, g, { i: "alto", v: .7 }, m - 12, ac.currentTime, 6, 1); note = g; } };
      const haut = () => { if (!d) return; const l = performance.now() - d; d = 0; if (note) { const t = note.context.currentTime; note.gain.setValueAtTime(1, t); note.gain.setTargetAtTime(0, t, .05); const x = note; setTimeout(() => { try { x.disconnect(); } catch (_) {} }, 700); note = null; } const s = S[T.length]; T.push(l); s.className = l > 420 ? "long" : "court"; if (T.length === 4) juge(); else reprise = setTimeout(() => { T = []; S.forEach(x => x.className = ""); dire("Trop d'attente. Recommence : court, court, court, long."); }, 2600); };
      const juge = () => { const m = (T[0] + T[1] + T[2]) / 3, c = Math.max(T[0], T[1], T[2]) < 420, r = T[3] / m; const b = c && r > 2.2 && T[3] > 380; if (b) noter({ beethoven: 1 }); dire(b ? "C'est le motif : trois brèves, une longue. Beethoven bâtit presque tout le mouvement avec ça." : !c ? "Tes trois premières notes sont trop longues. Touche, et relâche tout de suite." : "La dernière est trop courte. Garde le doigt posé."); };
      p.addEventListener("pointerdown", ev => { try { p.setPointerCapture(ev.pointerId); } catch (_) {} bas(ev); }); ["pointerup", "pointercancel"].forEach(n => p.addEventListener(n, haut)); p.addEventListener("keydown", ev => { if ((ev.key === " " || ev.key === "Enter") && !ev.repeat) bas(ev); }); p.addEventListener("keyup", ev => { if (ev.key === " " || ev.key === "Enter") { ev.preventDefault(); haut(); } }); p.addEventListener("contextmenu", ev => ev.preventDefault()); LECTURES.push(() => { clearTimeout(reprise); if (J) J.taire(); });
    },
    rap() {
      const L = [["kick909", "Grosse caisse", "x.....x...x....."], ["snare", "Caisse claire", "....x.......x..."], ["hatc", "Charleston", "x.x.x.x.x.x.x.x."]].map(([i, n, m]) => ({ i, n, m: [...m].map(c => c === "x"), on: 1 })), G0 = L.map(l => l.m.slice()), box = el("rr-beat"), V = { kick909: .95, snare: .8, hatc: .5 }; let en = null, pas = 0, t0 = 0;
      const dess = () => { box.innerHTML = `<button type="button" class="rr-son" id="rr-lance" aria-pressed="${!!en}"><b>${en ? "Arrêter" : "Lancer la boucle"}</b><small>Boom bap, 90 battements par minute</small></button><div class="rr-grille">${L.map((l, j) => `<div class="${l.on ? "" : "coupe"}"><button type="button" class="rr-nom" data-l="${j}" aria-pressed="${!!l.on}">${l.n}</button>${l.m.map((c, k) => `<button type="button" class="rr-case${k % 4 ? "" : " temps"}" data-c="${j},${k}" aria-pressed="${c}" aria-label="${l.n}, case ${k + 1}"></button>`).join("")}</div>`).join("")}</div><button type="button" class="rr-tout" id="rr-re">Remettre le boom bap</button>`;
        $$("[data-l]", box).forEach(b => b.onclick = () => { const l = L[+b.dataset.l]; l.on = l.on ? 0 : 1; b.setAttribute("aria-pressed", !!l.on); b.parentElement.className = l.on ? "" : "coupe"; }); $$("[data-c]", box).forEach(b => b.onclick = () => { const [j, k] = b.dataset.c.split(",").map(Number); L[j].m[k] = !L[j].m[k]; b.setAttribute("aria-pressed", L[j].m[k]); });
        el("rr-re").onclick = () => { L.forEach((l, j) => { l.m = G0[j].slice(); l.on = 1; }); dess(); }; el("rr-lance").onclick = () => en ? stop() : va(); };
      const stop = () => { clearInterval(en); en = null; toutArreter(); dess(); };
      async function va() { taire(); deverrouiller(); const ac = audio(); if (!ac) return; el("rr-lance").classList.add("rr-attend"); await chargerMachine(); if (!el("rr-lance") || en) return; const q = 60 / 90 / 4; pas = 0; t0 = ac.currentTime + .08; const tour = () => { while (t0 + pas * q < ac.currentTime + .18) { const k = pas % 16, t = t0 + pas * q + (k % 2 ? q * .12 : 0); L.forEach(l => { if (l.on && l.m[k]) frappe(l.i, t, V[l.i]); }); setTimeout(() => { if (!en) return; $$(".rr-case", box).forEach(b => b.classList.toggle("ici", +b.dataset.c.split(",")[1] === k)); }, Math.max(0, (t - ac.currentTime) * 1000)); pas++; } }; en = setInterval(tour, 40); dess(); tour(); }
      LECTURES.push(() => { clearInterval(en); en = null; }); dess();
    },
    test() {
      const box = el("rr-jeu"), A = new Set(etapes().map(e => e.cle)), T = c => R.etapes.find(e => e.cle === c).titre; let L, n, bon;
      const tirage = () => { const q = hasard(R.questions.filter(x => A.has(x[0]) && x[0] !== "vivaldi")), parties = {}; L = []; q.forEach(x => { (parties[x[0]] = parties[x[0]] || []).push(x); }); ["familles", "histoire", "frise", "beethoven", ...(A.has("rap") ? ["rap"] : [])].forEach(c => L.push(...(parties[c] || []).slice(0, c === "familles" || c === "frise" || c === "rap" ? 3 : 2))); L = L.map(x => ({ c: x[0], q: x[1], r: x[2], o: hasard([x[2], ...x[3]]), x: x[4] }));
        hasard(Object.keys(I)).slice(0, 3).forEach(i => { const aut = hasard(Object.keys(I).filter(x => x !== i && I[x][2] !== I[i][2])).slice(0, 2); L.push({ c: "timbres", q: "Qui joue ?", son: i + "-b", r: I[i][0], o: hasard([i, ...aut]).map(x => I[x][0]), x: I[i][5] }); }); L = hasard(L); n = bon = 0; };
      function question() { const q = L[n]; box.innerHTML = `<div class="rr-rail" aria-label="Question ${n + 1} sur ${L.length}">${L.map((x, k) => `<i class="${x.ok === undefined ? k === n ? "ici" : "" : x.ok ? "bon" : "faux"}"></i>`).join("")}</div><h2 class="rr-question">${insec(q.q)}</h2>${q.son ? son(q.son, "Écouter", "Un musicien seul") : ""}<div class="rr-rep">${q.o.map(o => `<button type="button">${insec(o)}</button>`).join("")}</div><p class="rr-dit" id="rr-dit" aria-live="polite" hidden></p>`; lier();
        $$(".rr-rep button", box).forEach((b, k) => b.onclick = () => { if (q.ok !== undefined) return; q.ok = q.o[k] === q.r; if (q.ok) bon++; $$(".rr-rep button", box).forEach((x, z) => { if (q.o[z] === q.r) x.classList.add("juste"); }); if (!q.ok) b.classList.add("faux"); $$(".rr-rail i", box)[n].className = q.ok ? "bon" : "faux"; el("rr-dit").hidden = false; dire((q.ok ? "Oui. " : "Non. ") + q.x);
          box.insertAdjacentHTML("beforeend", `<button type="button" class="rr-gros" id="rr-suiv"><b>${n === L.length - 1 ? "Voir le résultat" : "Suivant"}</b></button>`); el("rr-suiv").onclick = () => { taire(); if (++n < L.length) question(); else bilan(); }; }); }
      function bilan() { noter({ test: bon, sur: L.length }); const M = L.filter(x => !x.ok), C = [...new Set(M.map(x => x.c))]; box.innerHTML = `<p class="rr-score"><b>${bon}</b> sur ${L.length}</p>${M.length ? `<h2>À revoir</h2><div class="rr-revoir">${C.map(c => `<a href="#revision-${c}"><b>${insec(T(c))}</b>${M.filter(x => x.c === c).map(x => `<small>${insec(x.q)} ${insec(x.r)}.</small>`).join("")}</a>`).join("")}</div>` : `<p class="rr-p">Tout est juste. Tu es prêt pour l'évaluation.</p>`}<button type="button" class="rr-gros" id="rr-suiv"><b>Une autre interro</b></button>`; el("rr-suiv").onclick = () => { tirage(); question(); }; scrollTo(0, 0); }
      tirage(); question();
    },
  };
  /* Un extrait tiré au sort, sans son nom : l'élève choisit, puis lit pourquoi. */
  function devine(L, t, d, W) {
    const box = el("rr-defi"); let x = null; const neuf = () => { const y = hasard(L.filter(l => l !== x))[0]; x = L.length > 2 ? y : hasard(L)[0]; };
    const pose = () => { neuf(); box.innerHTML = `<h2>${insec(t)}</h2><p>${insec(d)}</p>${son(x[0], "Écouter", "Un extrait mystère")}<div class="rr-rep">${L.map(([i, n, s]) => `<button type="button" data-i="${i}">${insec(n)}<small>${insec(s)}</small></button>`).join("")}</div><p class="rr-dit" id="rr-dit" aria-live="polite">Écoute, puis choisis.</p>`; lier(); let fini = 0;
      $$(".rr-rep button", box).forEach(b => b.onclick = () => { if (fini) return; fini = 1; const j = b.dataset.i === x[0]; if (!j) b.classList.add("faux"); $$(".rr-rep button", box).find(y => y.dataset.i === x[0]).classList.add("juste"); dire((j ? "Oui. " : "Non. ") + W[x[0]]); box.insertAdjacentHTML("beforeend", '<button type="button" class="rr-tout" id="rr-re">Un autre</button>'); el("rr-re").onclick = () => { taire(); pose(); }; }); }; pose();
  }
  function lier() { $$(".rr [data-son]").forEach(b => b.onclick = () => { const i = b.dataset.i && b.classList.contains("rr-inst") ? I[b.dataset.i] : null; jouer(b.dataset.son, b); if (i) { $$(".rr-inst.lu").forEach(x => x.classList.remove("lu")); b.classList.add("lu"); const d = b.closest(".rr-groupe").querySelector(".rr-info"); d.innerHTML = `<b>${insec(i[0])}</b> ${insec(i[4])} <u>${insec(i[5])}</u>`; } }); }
  function brancher(v) {
    if (!est(v) || !document.querySelector("#app .rr")) return; LECTURES.push(() => { const j = JOUE; JOUE = null; if (j) clearTimeout(j.t); }); lier();
    $$("[data-fait]").forEach(a => a.addEventListener("click", () => noter({ [a.dataset.fait]: 1 }))); $$("[data-vue]").forEach(b => b.onclick = () => { set("rentree-vue", b.dataset.vue); rendre(); });
    if (window.FORMES) { const h = document.querySelector(".rr-tete"); if (h) FORMES.mettre(h.querySelector("i"), { hote: h, textes: h.querySelectorAll("h1"), gardes: h.querySelectorAll("p") }); }
    const c = v.slice(9); if (JOUER[c]) JOUER[c]();
  }
  return { est, vue: v => est(v) ? () => v === "revision" ? accueil() : etape(v.slice(9)) : null, brancher };
}
})();
