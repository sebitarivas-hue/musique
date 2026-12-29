// Le chemin de l'harmonie, premier onglet : on avance étape par étape, sans verrou. Le contenu est dans etapes.js.
import { ETAPES, CHAPITRES, HISTOIRES_MODES, HISTOIRES_PROGRESSIONS } from "./etapes.js?v=5931c6bfd3";
import { partitionSVG } from "./partition.js?v=5931c6bfd3";
import { gamme, TONIQUES } from "./theorie.js?v=5931c6bfd3";

const COUL = [["#4658FF", "#fff"], ["#D6FF00", "#11110F"], ["#FF5638", "#11110F"], ["#FFC400", "#11110F"]];
const NOIRES = [1, 3, 6, 8, 10], BLANCS = { 0: "do", 2: "ré", 4: "mi", 5: "fa", 7: "sol", 9: "la", 11: "si" };
const racine = () => document.documentElement.dataset.racine || "../../eleves/";
const credit = f => { const [a, b] = f.split("/"); return ((a === "photos" ? window.PHOTOS : window.IMAGES_JEUX) || {})[b]; };
const photo = (f, cl) => `<i class="${cl}" data-p="${f}" aria-hidden="true"${document.documentElement.dataset.racine ? ` style="background-image:url('${racine()}espace/${f}.jpg')"` : ""}></i>`;   // sans le site construit (source seule), pas de photos

export function monterChemin({ esc: echappe, etat, jouerPiano, jouerFichier, essai, stop, lire, garder, points, aller, zone }) {
  let cours = null, quiz = null;   // étape ouverte, partie de trois questions
  const faites = () => lire("chemin", {}) || {};
  const esc = s => echappe(s).replace(/« /g, "«\u00a0").replace(/ ([»:;?!])/g, "\u00a0$1");   // jamais un signe seul en début de ligne
  const legende = f => { const c = credit(f); return c ? `<p class="ch-leg">${esc(c[0])} <a href="${esc(c[2])}" target="_blank" rel="noopener">${esc(c[1])}</a></p>` : ""; };
  const suivanteAFaire = () => { const d = faites(); return ETAPES.find(e => !d[e.id]) || null; };

  function accueil() {
    cours = null; quiz = null; const d = faites(), n = ETAPES.filter(e => d[e.id]).length, s = suivanteAFaire();
    zone.innerHTML = `<section class="ch-une">${photo("photos/basse8", "ch-fond")}<div><h1>Le chemin de l'harmonie</h1><p>Douze étapes courtes, de deux notes à la musique d'aujourd'hui. Tu écoutes, tu essaies, tu découvres une histoire, et tu réponds à trois questions d'oreille. Tout est ouvert : commence où tu veux.</p>
      <button type="button" class="ch-gros" id="ch-go">${s ? (n ? "Continuer" : "Commencer") : "Reprendre depuis le début"}</button>${s ? `<span class="ch-vers">${n ? `Étape ${ETAPES.indexOf(s) + 1} : ` : ""}${esc(s.titre)}</span>` : ""}
      <p class="ch-avance" aria-label="${n} étapes finies sur ${ETAPES.length}">${ETAPES.map(e => `<span class="${d[e.id] ? "fait" : ""}"></span>`).join("")}</p></div></section>`
      + CHAPITRES.map((c, k) => `<h2 class="ch-chap">${esc(c.titre)}<span>${esc(c.texte)}</span></h2><div class="ch-tuiles">${ETAPES.map((e, i) => e.ch !== k ? "" : `<button type="button" class="ch-tuile${d[e.id] ? " faite" : ""}" data-etape="${e.id}" style="--c:${COUL[k][0]};--k:${COUL[k][1]}">${photo(e.photo, "")}<b><small>${i + 1}</small>${esc(e.titre)}</b>${d[e.id] ? `<em>Fait</em>` : ""}</button>`).join("")}</div>`).join("");
    zone.querySelector("#ch-go").onclick = () => ouvrir((s || ETAPES[0]).id);
    zone.querySelectorAll("[data-etape]").forEach(b => b.onclick = () => ouvrir(b.dataset.etape));
    history.replaceState(null, "", "#chemin");
  }

  // le clavier de l'étape couvre toutes les notes des essais, du do au si ou au do suivant
  function clavier(e) {
    const t = e.manip.flatMap(m => m[1].flatMap(x => x.notes)); let bas = Math.min(48, ...t), haut = Math.max(72, ...t);
    if (NOIRES.includes(bas % 12)) bas--; if (NOIRES.includes(haut % 12)) haut++;
    const bl = []; for (let m = bas; m <= haut; m++) if (!NOIRES.includes(m % 12)) bl.push(m);
    const w = 100 / bl.length, nom = m => (BLANCS[m % 12] || `${BLANCS[(m - 1) % 12]} dièse`);
    let h = bl.map(m => `<button type="button" class="bl" data-midi="${m}" aria-label="${nom(m)}">${BLANCS[m % 12]}</button>`).join("");
    for (let m = bas; m <= haut; m++) if (NOIRES.includes(m % 12)) h += `<button type="button" class="no" data-midi="${m}" aria-label="${nom(m)}" style="left:calc(${(bl.indexOf(m - 1) + 1) * w}% - ${w * 0.31}%);width:${w * 0.62}%"></button>`;
    return `<div class="ch-clavier${bl.length > 18 ? " large" : ""}">${h}</div>`;
  }
  // la portée : un accord par colonne ; une ligne de notes, une note par colonne
  // orthographe : mi bémol et si bémol par défaut, dièses ailleurs ; un essai peut demander autre chose (« diese », « re-bemol »)
  function portee([, ev, , ecrit]) {
    const B = ecrit === "diese" ? {} : { 3: [2, -1], 10: [6, -1], ...(ecrit === "re-bemol" ? { 1: [1, -1] } : {}) }, accord = l => ({ notes: l.filter(m => B[m % 12]).map(m => ({ midi: m, lettre: B[m % 12][0], alt: B[m % 12][1] })) });
    const inst = [...new Set(ev.map(x => x.t))].sort((a, b) => a - b), cols = inst.map(t => ({ nom: "", duree: 4, notes: [...new Set(ev.filter(x => x.t <= t + 1e-6 && x.t + x.duree > t + 0.05).flatMap(x => x.notes))].sort((a, b) => a - b) })).map(x => ({ ...x, accord: accord(x.notes) }));
    zone.querySelector("#ch-portee").innerHTML = partitionSVG(cols, { courant: -1 });
  }

  // une écoute guidée : le bouton, puis les moments. Chaque moment est cliquable et s'allume quand la musique y arrive.
  const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  const ecoute = ([k, t, q, moments]) => `<div class="ch-piece" data-piece="${k}"><div class="ch-son"><button type="button" class="ch-gros jouer-pseudo" data-son="${k}" data-libelle="Écouter" aria-pressed="false" aria-label="Écouter : ${esc(t)}">Écouter</button><p><b>${esc(t)}</b><span>${esc(q)}</span></p></div>${moments ? `<div class="ch-piste" aria-hidden="true"><i></i></div><ol class="ch-moments">${moments.map(([s, n, d]) => `<li><button type="button" data-moment="${s}" aria-label="Écouter à partir de ${mmss(s)} : ${esc(n)}"><small>${mmss(s)}</small><b>${esc(n)}</b><span>${esc(d)}</span></button></li>`).join("")}</ol>` : ""}</div>`;
  let boucleSuivi = 0;
  async function lancer(piece, depart) {
    const b = piece.querySelector("[data-son]"), r = await jouerFichier(b.dataset.son, b, depart); cancelAnimationFrame(boucleSuivi); if (!r) return;
    const M = [...piece.querySelectorAll("[data-moment]")], barre = piece.querySelector(".ch-piste i");
    const pas = () => { const joue = b.isConnected && b.getAttribute("aria-pressed") === "true", s = etat.ctx.currentTime - r.t0; let ici = -1; if (joue) M.forEach((m, i) => { if (s >= +m.dataset.moment - 0.05) ici = i; });
      M.forEach((m, i) => { if (i === ici) m.setAttribute("aria-current", "true"); else m.removeAttribute("aria-current"); }); if (barre) barre.style.width = joue ? Math.min(100, 100 * s / r.duree) + "%" : "0"; if (joue) boucleSuivi = requestAnimationFrame(pas); };
    pas();
  }
  // un disque protégé : le lecteur officiel, chargé seulement au clic. Les moments minutés mènent au bon endroit ; sinon, trois choses à chercher.
  const video = v => `<div class="ch-video" data-yt="${v.yt}"><div class="ch-son"><button type="button" class="ch-gros" data-ouvre>Ouvrir le lecteur</button><p><b>${esc(v.titre)}</b><span>${esc(v.qui)}</span></p></div><div class="ch-cadre" hidden></div><p class="ch-src">Le disque est protégé : il se joue dans le lecteur de l'éditeur, sur YouTube. ${v.rel ? esc(v.rel) + " " : ""}<a href="https://www.youtube.com/watch?v=${v.yt}" target="_blank" rel="noopener">Ouvrir dans YouTube</a></p>${v.moments ? `<ol class="ch-moments">${v.moments.map(([s, n, d]) => `<li><button type="button" data-vers="${s}" aria-label="Aller à ${mmss(s)} : ${esc(n)}"><small>${mmss(s)}</small><b>${esc(n)}</b><span>${esc(d)}</span></button></li>`).join("")}</ol>` : `<ol class="ch-chercher">${v.ecoute.map(x => `<li>${esc(x)}</li>`).join("")}</ol>`}</div>`;
  function brancherVideo(z) {
    const cadre = z.querySelector(".ch-cadre"), b = z.querySelector("[data-ouvre]"), M = [...z.querySelectorAll("[data-vers]")]; let f = null, h = 0;
    const ordre = (o, a) => f && f.contentWindow && f.contentWindow.postMessage(JSON.stringify({ event: "command", func: o, args: a || [] }), "*");
    const message = ev => { if (!f || ev.source !== f.contentWindow) return; let d; try { d = JSON.parse(ev.data); } catch (_) { return; } if (d.info && typeof d.info.currentTime === "number") { let ici = -1; M.forEach((m, i) => { if (d.info.currentTime >= +m.dataset.vers - .3) ici = i; }); M.forEach((m, i) => { if (i === ici) m.setAttribute("aria-current", "true"); else m.removeAttribute("aria-current"); }); } };
    const fermer = () => { clearInterval(h); removeEventListener("message", message); cadre.innerHTML = ""; cadre.hidden = true; f = null; b.textContent = "Ouvrir le lecteur"; M.forEach(m => m.removeAttribute("aria-current")); };
    const charger = t => { stop(); zone.querySelectorAll(".ch-video").forEach(x => x !== z && x.fermer && x.fermer()); f = document.createElement("iframe"); f.title = "Lecteur YouTube"; f.allow = "autoplay; fullscreen; encrypted-media"; f.allowFullscreen = true; f.referrerPolicy = "strict-origin-when-cross-origin"; f.src = `https://www.youtube-nocookie.com/embed/${z.dataset.yt}?enablejsapi=1&rel=0&playsinline=1&autoplay=1&start=${t}&origin=${encodeURIComponent(location.origin)}`; cadre.innerHTML = ""; cadre.append(f); cadre.hidden = false; b.textContent = "Fermer le lecteur"; addEventListener("message", message); clearInterval(h); h = setInterval(() => { if (!document.body.contains(z)) return fermer(); if (f && f.contentWindow) f.contentWindow.postMessage(JSON.stringify({ event: "listening", id: 1 }), "*"); }, 400); };
    z.fermer = fermer; b.onclick = () => f ? fermer() : charger(0);
    M.forEach(m => m.onclick = () => { if (!f) charger(+m.dataset.vers); else { stop(); ordre("seekTo", [+m.dataset.vers, true]); ordre("playVideo"); } });
  }
  /* Un air, six couleurs (29/12/2026, Sébastien sur l'escalier de notes : « on comprend rien »). L'air que tout le monde connaît, une seule note de la gamme change à la fois.
     Les syllabes sont posées à la hauteur où on les chante ; en rouge, celles qui viennent de bouger. Air de Mildred et Patty Hill, 1893, dans le domaine public. */
  const RE = TONIQUES.find(t => t.nom === "ré"), sur = id => gamme(RE, id), ORD = ["première", "deuxième", "troisième", "quatrième", "cinquième", "sixième", "septième"];
  const AIR = [["Joy-eux-an-ni-ver-saire", [-3, -3, -2, -3, 0, -1], [.75, .25, 1, 1, 1, 2]], ["Joy-eux-an-ni-ver-saire", [-3, -3, -2, -3, 1, 0], [.75, .25, 1, 1, 1, 2]], ["Joy-eux-an-ni-ver-sai-re", [-3, -3, 4, 2, 0, -1, -2], [.75, .25, 1, 1, 1, 1, 1.5]], ["Joy-eux-an-ni-ver-saire", [3, 3, 2, 0, 1, 0], [.75, .25, 1, 1, 1, 3]]];
  const NOIRE = .52, degre = i => ((i % 7) + 7) % 7, haut = (N, i) => N[degre(i)] + 12 * Math.floor(i / 7);
  const echelle = x => `<section class="ch-bloc ch-echelle"><h2>${esc(x.titre)}</h2><div><p>${esc(x.texte)}</p><div class="ch-marches" role="group" aria-label="Les six couleurs, de la plus claire à la plus sombre">${x.modes.map(([id, n, d]) => `<button type="button" data-mode="${id}" aria-pressed="false"><b>${esc(n)}</b><span>${esc(d)}</span></button>`).join("")}</div>
      <div class="ch-air" aria-hidden="true">${AIR.map(([m, D], l) => `<p>${m.split("-").map((y, j) => `<span data-d="${degre(D[j])}" data-l="${l}"><b>${y}</b><em></em></span>`).join("")}</p>`).join("")}</div>
      <p class="ch-dit" id="ch-ech" role="status" aria-live="polite"></p><div class="ch-choix"><button type="button" data-joue="air">Écouter l'air</button><button type="button" data-joue="compare"></button><button type="button" data-joue="gamme">Écouter la gamme</button></div><p class="ch-noms" aria-label="Les sept notes de la gamme"></p><p class="ch-leg">Air de Mildred et Patty Hill, 1893. Clarinette et guitare.</p></div></section>`;
  function brancherEchelle(e) {
    const z = zone.querySelector(".ch-echelle"), L = e.echelle.modes, SY = [...z.querySelectorAll(".ch-air span")]; let i = 1, img = 0;
    const midi = k => sur(L[k][0]).map(n => n.midi), voisin = () => i < 1 ? 1 : i - 1, change = () => { if (i === 1) return -1; const V = midi(voisin()); return midi(i).findIndex((n, j) => n !== V[j]); };
    /* une ligne de l'air, à partir du temps t ; chaque note garde le numéro de sa syllabe */
    const ligne = (N, l, t) => { const [, D, R] = AIR[l], a = AIR.slice(0, l).reduce((s, x) => s + x[1].length, 0); return D.map((d, j) => { const o = { t, duree: R[j] * NOIRE * .97, notes: [haut(N, d)], s: a + j }; t += R[j] * NOIRE; return o; }); }, fin = E => E[E.length - 1].t + E[E.length - 1].duree;
    const valse = (de, a) => { const o = []; for (let t = de, k = 0; t < a - .1; t += NOIRE, k++) o.push({ t, duree: k % 3 ? NOIRE * 1.6 : NOIRE * 2.8, notes: k % 3 === 0 ? [38] : k % 3 === 1 ? [57, 62] : [57], vitesse: k % 3 ? .5 : .75 }); return o; };   // ré et la, toujours : l'accompagnement ne dit jamais la couleur à la place de l'air
    async function joue(quoi) {
      const N = midi(i), V = midi(voisin()); let M = [], F = [], qui = null;
      if (quoi === "gamme") { M = [...N, N[0] + 12].map((n, j) => ({ t: j * .45, duree: .43, notes: [n], s: -1 })); F = [{ t: 0, duree: 4, notes: [50, 57], vitesse: .6 }]; }
      else if (quoi === "compare") { const c = change(), l = AIR.findIndex(x => x[1].some(d => degre(d) === c)), a = ligne(V, l, 0), b = ligne(N, l, fin(a) + .7); M = [...a, ...b]; F = [...valse(NOIRE, fin(a)), ...valse(b[0].t + NOIRE, fin(b))]; qui = b[0].t; }
      else { let t = 0; AIR.forEach((x, l) => { const g = ligne(N, l, t); M.push(...g); t += x[2].reduce((s, d) => s + d, 0) * NOIRE; }); F = valse(NOIRE, fin(M)); }
      const r = await essai.air(M, F); cancelAnimationFrame(img); if (!r) return; const b = z.querySelector('[data-joue="compare"]');
      const pas = () => { const t = etat.ctx.currentTime - r.t0, on = etat.lecture && etat.source === r.source && z.isConnected, x = on ? M.find(n => t >= n.t && t < n.t + n.duree) : null; if (qui !== null) hauteurs(on && t < qui - .3 ? voisin() : i, on ? t < qui - .3 ? "Avant" : "Après" : ""); SY.forEach((y, j) => y.classList.toggle("chante", !!x && x.s === j)); if (on) img = requestAnimationFrame(pas); };
      pas();
    }
    let montre = -1; const mot = z.querySelector(".ch-air");
    function hauteurs(k, m = "") {   // chaque syllabe monte ou descend jusqu'à sa note
      if (mot.dataset.mot !== m) mot.dataset.mot = m; if (montre === k + m) return; montre = k + m; const N = midi(k), G = sur(L[k][0]), c = change(); let n = 0;
      AIR.forEach(x => x[1].forEach(d => { const y = SY[n++], g = degre(d); y.style.setProperty("--h", haut(N, d) - 57); y.classList.toggle("bouge", g === c); y.lastChild.textContent = g === c ? G[g].nom.replace(/ .*/, "") : ""; }));
    }
    function peindre() {
      const c = change(), G = sur(L[i][0]), V = sur(L[voisin()][0]); montre = -1; hauteurs(i); z.querySelectorAll("[data-mode]").forEach((b, j) => b.setAttribute("aria-pressed", String(j === i)));
      z.querySelector(".ch-noms").innerHTML = G.map((n, j) => `<span class="${j === c ? "bouge" : ""}">${esc(n.nom)}</span>`).join("");
      z.querySelector("#ch-ech").textContent = (c < 0 ? "" : `La ${ORD[c]} note ${i ? "descend" : "monte"} d'un demi-ton : ${V[c].nom} devient ${G[c].nom}. `) + L[i][3];
      const b = z.querySelector('[data-joue="compare"]'); b.hidden = c < 0; b.textContent = `${L[voisin()][1]}, puis ${L[i][1]} : le passage qui change`;
    }
    z.querySelectorAll("[data-mode]").forEach((b, j) => b.onclick = () => { i = j; peindre(); joue("air"); }); z.querySelectorAll("[data-joue]").forEach(b => b.onclick = () => joue(b.dataset.joue)); peindre();
  }
  const versLien = ([h, t]) => { const [d, x] = h.split(/:(.+)/); return d === "eleves" ? `<a href="${racine()}index.html#${x}">${esc(t)}</a>` : d === "atlas" ? `<a href="../../atlas/index.html#e/${x}">${esc(t)}</a>` : `<a href="${h}" target="_blank" rel="noopener">${esc(t)}</a>`; };
  const station = (s, i) => `<section class="ch-station"><header>${photo(s.photo, "ch-photo")}<div><p>${esc(s.date)}</p><h2>${esc(s.nom)}</h2><strong>${esc(s.idee)}</strong></div></header><div class="ch-station-c">${s.son ? ecoute(s.son) : ""}${s.video ? video(s.video) : ""}${s.son2 ? ecoute(s.son2) : ""}<div class="ch-texte">${s.texte.map(x => `<p>${esc(x)}</p>`).join("")}<p class="ch-vers-atlas"><a href="../../atlas/index.html#e/${s.atlas[0]}">Dans l'Atlas : ${esc(s.atlas[1])}</a>${[...(s.lien ? [s.lien] : []), ...(s.liens || [])].map(versLien).join("")}</p></div></div></section>`;
  function essais(e) {
    const b = (m, k) => `<button type="button" data-manip="${k}" aria-pressed="false">${esc(m[0])}</button>`; if (!e.groupes) return `<div class="ch-choix">${e.manip.map(b).join("")}</div>`;
    let k = 0; return `<div class="ch-groupes">${e.groupes.map(([n, c]) => `<div><h3>${esc(n)}</h3><div class="ch-choix">${e.manip.slice(k, k + c).map((m, i) => b(m, k + i)).join("")}</div>${(k += c, "")}</div>`).join("")}</div>`;
  }

  function ouvrir(id) {
    const i = Math.max(0, ETAPES.findIndex(e => e.id === id)), e = ETAPES[i], d = faites(), c = COUL[e.ch], av = ETAPES[i - 1], ap = ETAPES[i + 1]; stop(); cours = e; quiz = null;
    const liens = [[`${racine()}index.html#fiche-${e.fiche[0]}`, "La notion", e.fiche[1]], [`../../atlas/index.html#e/${e.atlas[0]}`, "Dans l'Atlas", e.atlas[1]], [e.jeu[0].replace("../../eleves/", racine()), "À toi", e.jeu[1]]];
    zone.innerHTML = `<nav class="ch-fil" aria-label="Le chemin"><button type="button" id="ch-retour">Toutes les étapes</button><ol>${ETAPES.map((x, k) => `<li><button type="button" data-etape="${x.id}" class="${d[x.id] ? "fait" : ""}"${k === i ? ' aria-current="step"' : ""} aria-label="Étape ${k + 1} : ${esc(x.titre)}">${k + 1}</button></li>`).join("")}</ol></nav>
    <article class="ch-etape" style="--c:${c[0]};--k:${c[1]}">
      <header>${photo(e.photo, "ch-photo")}<div class="ch-tete"><p>Étape ${i + 1} sur ${ETAPES.length}, ${esc(CHAPITRES[e.ch].titre)}</p><h1>${esc(e.titre)}</h1><p class="ch-idee">${esc(e.idee)}</p></div></header>${legende(e.photo)}
      ${e.ecoute.length ? `<section class="ch-bloc ch-ecoute"><h2>Écoute</h2><div><p class="ch-guide">${esc(e.guide)}</p>${e.ecoute.map(ecoute).join("")}</div></section>` : `<p class="ch-guide ch-consigne">${esc(e.guide)}</p>`}
      ${e.echelle ? echelle(e.echelle) : ""}
      ${(e.stations || []).map(station).join("")}
      <section class="ch-bloc"><h2>Comprendre</h2><div>${e.comprendre.map(p => `<p>${esc(p)}</p>`).join("")}</div></section>
      ${e.mots ? `<section class="ch-bloc ch-mots"><h2>Les mots</h2><dl>${e.mots.map(([m, d]) => `<div><dt>${esc(m)}</dt><dd>${esc(d)}</dd></div>`).join("")}</dl></section>` : ""}
      <section class="ch-bloc ch-essai"><h2>Essaie</h2><div><p>${esc(e.essai)} Tu peux aussi toucher le clavier.</p><label class="ch-qui">Chanté ou joué par<select id="ch-qui">${essai.options()}</select></label>${essais(e)}
        <p class="ch-dit" id="ch-dit" role="status" aria-live="polite">Choisis une proposition.</p><div class="ch-clav-d">${clavier(e)}</div><div class="ch-portee" id="ch-portee" aria-hidden="true"></div></div></section>
      <section class="ch-bloc ch-histoire"><p class="ch-date">${esc(e.histoire[0])}</p><div><h2>L'histoire</h2><p>${esc(e.histoire[1])}</p></div></section>
      <section class="ch-bloc ch-quiz" id="ch-quiz"><h2>Ton oreille</h2><div><p>Trois questions, des sons nouveaux à chaque partie.</p><button type="button" class="ch-gros" id="ch-quiz-go">Commencer les questions</button></div></section>
      <nav class="ch-liens" aria-label="Pour aller plus loin">${liens.map(([h, t, x]) => `<a href="${esc(h)}"><small>${t}</small>${esc(x)}</a>`).join("")}</nav>
      <div class="ch-suite">${av ? `<button type="button" data-etape="${av.id}">Étape précédente</button>` : ""}${ap ? `<button type="button" class="ch-gros" data-etape="${ap.id}">Étape suivante : ${esc(ap.titre)}</button>` : `<a class="ch-gros" href="#composer">Le chemin est fini : compose ta musique</a>`}</div>
    </article>`;
    zone.querySelector("#ch-retour").onclick = () => { stop(); accueil(); window.scrollTo(0, 0); };
    zone.querySelectorAll("[data-etape]").forEach(b => b.onclick = () => { ouvrir(b.dataset.etape); window.scrollTo(0, 0); });
    zone.querySelectorAll('a[href^="#"]').forEach(a => a.onclick = ev => { ev.preventDefault(); aller(a.getAttribute("href")); window.scrollTo(0, 0); });
    zone.querySelectorAll("[data-son]").forEach(b => b.onclick = () => b.getAttribute("aria-pressed") === "true" ? stop() : lancer(b.closest(".ch-piece"), 0));
    zone.querySelectorAll("[data-moment]").forEach(b => b.onclick = () => lancer(b.closest(".ch-piece"), +b.dataset.moment));
    zone.querySelectorAll("[data-midi]").forEach(k => k.onclick = () => essai.jouer([{ t: 0, duree: 1.2, notes: [+k.dataset.midi] }]));
    zone.querySelectorAll("[data-manip]").forEach(b => b.onclick = () => { const m = e.manip[+b.dataset.manip]; zone.querySelectorAll("[data-manip]").forEach(x => x.setAttribute("aria-pressed", String(x === b))); zone.querySelector("#ch-dit").textContent = m[2]; portee(m); essai.jouer(m[1]); });
    zone.querySelector("#ch-qui").onchange = ev => { essai.choisir(ev.target.value); const b = zone.querySelector('[data-manip][aria-pressed="true"]'); if (b) essai.jouer(e.manip[+b.dataset.manip][1]); };
    zone.querySelector("#ch-quiz-go").onclick = () => { quiz = { n: 0, score: 0, vus: [], entendues: true }; question(); };
    zone.querySelectorAll(".ch-video").forEach(brancherVideo); if (e.echelle) brancherEchelle(e);
    portee(e.manip[0]);
    garder("chemin-ou", e.id); history.replaceState(null, "", "#chemin?etape=" + e.id);
    zone.querySelectorAll(".ch-fil [aria-current]").forEach(x => x.scrollIntoView({ block: "nearest", inline: "center" }));
  }

  function question() {
    const e = cours, z = zone.querySelector("#ch-quiz"); quiz.n++; let q, k, t = 0;
    do { q = e.question(Math.random); k = JSON.stringify(q.son); } while ((quiz.vus.includes(k) || (quiz.n === 3 && quiz.reps.every(x => x === q.bonne))) && t++ < 30);
    quiz.vus.push(k); (quiz.reps = quiz.reps || []).push(q.bonne); quiz.q = q; quiz.fin = 0;
    z.innerHTML = `<h2>Question ${quiz.n} sur 3</h2><div><p class="ch-q">${esc(q.texte)}</p><button type="button" class="ch-gros jouer-pseudo" id="ch-re" data-libelle="Réécouter" aria-pressed="false">Écouter</button><div class="ch-choix">${q.choix.map((c, i) => `<button type="button" data-rep="${i}">${esc(c)}</button>`).join("")}</div><p class="ch-dit" id="ch-ret" role="status" aria-live="polite"></p></div>`;
    const joue = () => { quiz.fin = jouerPiano(q.son, z.querySelector("#ch-re")); };
    z.querySelector("#ch-re").onclick = b => { if (b.currentTarget.getAttribute("aria-pressed") === "true") stop(); else joue(); };
    z.querySelectorAll("[data-rep]").forEach(b => b.onclick = () => repondre(+b.dataset.rep)); joue();
  }
  function repondre(r) {
    const z = zone.querySelector("#ch-quiz"), q = quiz.q, juste = r === q.bonne; if (q.fini) return; q.fini = true;
    if (!(etat.ctx && quiz.fin && etat.ctx.currentTime >= quiz.fin - 0.6)) quiz.entendues = false;
    if (juste) quiz.score++;
    z.querySelectorAll("[data-rep]").forEach(b => { b.disabled = true; if (+b.dataset.rep === q.bonne) b.classList.add("juste"); else if (+b.dataset.rep === r) b.classList.add("faux"); });
    z.querySelector("#ch-ret").textContent = (juste ? "Oui. " : `Non, c'était : ${q.choix[q.bonne]}. `) + q.retour;
    const b = document.createElement("button"); b.type = "button"; b.className = "ch-gros"; b.id = "ch-apres"; b.textContent = quiz.n < 3 ? "Question suivante" : "Voir le résultat"; b.onclick = () => { stop(); quiz.n < 3 ? question() : bilan(); }; z.lastElementChild.append(b);
  }
  function bilan() {
    const z = zone.querySelector("#ch-quiz"), e = cours, i = ETAPES.indexOf(e), ap = ETAPES[i + 1], d = faites(), av = d[e.id] || 0; d[e.id] = Math.max(av, quiz.score, 1); garder("chemin", d);
    if (quiz.entendues) points("harmonie:chemin:" + e.id, 5, "sonora");
    zone.querySelectorAll(`.ch-fil [data-etape="${e.id}"]`).forEach(b => b.classList.add("fait"));
    z.innerHTML = `<h2>${quiz.score} sur 3</h2><div><p>${quiz.score === 3 ? "Ton oreille a tout entendu." : quiz.score === 0 ? "Ces sons sont proches les uns des autres. Reviens à la partie Essaie, puis recommence." : "Tu tiens l'idée. Une autre partie te donnera des sons différents."}</p><div class="ch-suite"><button type="button" id="ch-encore">Trois autres questions</button>${ap ? `<button type="button" class="ch-gros" id="ch-plus">Étape ${i + 2} : ${esc(ap.titre)}</button>` : ""}</div></div>`;
    z.querySelector("#ch-encore").onclick = () => { quiz = { n: 0, score: 0, vus: [], entendues: true }; question(); };
    if (ap) z.querySelector("#ch-plus").onclick = () => { ouvrir(ap.id); window.scrollTo(0, 0); };
  }

  // la carte photo et histoire des onglets Explorer et Progressions
  const carte = l => !l ? "" : `<aside class="ch-carte">${photo(l[0], "ch-vig")}<div><p class="ch-date">${esc(l[1])}</p><p>${esc(l[2])}</p>${l[3] ? `<a href="../../atlas/index.html#e/${l[3]}">Dans l'Atlas : ${esc(l[4])}</a>` : ""}${legende(l[0])}</div></aside>`;
  const invitation = id => { const e = ETAPES.find(x => x.id === id); return `<p class="ch-invite"><button type="button" data-vers-etape="${id}">Première fois ici ? L'étape « ${esc(e.titre)} » explique tout.</button></p>`; };
  const debutant = () => !Object.keys(faites()).length;
  const brancher = z => z.querySelectorAll("[data-vers-etape]").forEach(b => b.onclick = () => { aller("#chemin?etape=" + b.dataset.versEtape); window.scrollTo(0, 0); });
  return { debutant, brancher, accueil, ouvrir, vue: id => ETAPES.some(e => e.id === id) ? ouvrir(id) : accueil(), carteMode: m => carte(HISTOIRES_MODES[m]), carteProgression: p => carte(HISTOIRES_PROGRESSIONS[p]), invitation };
}
