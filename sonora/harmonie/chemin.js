// Le chemin de l'harmonie, premier onglet : on avance étape par étape, sans verrou. Le contenu est dans etapes.js.
import { ETAPES, CHAPITRES, HISTOIRES_MODES, HISTOIRES_PROGRESSIONS } from "./etapes.js?v=29f68e9e00";
import { partitionSVG } from "./partition.js?v=29f68e9e00";

const COUL = [["#4658FF", "#fff"], ["#D6FF00", "#11110F"], ["#FF5638", "#11110F"], ["#FFC400", "#11110F"]];
const NOIRES = [1, 3, 6, 8, 10], BLANCS = { 0: "do", 2: "ré", 4: "mi", 5: "fa", 7: "sol", 9: "la", 11: "si" };
const racine = () => document.documentElement.dataset.racine || "../../eleves/";
const credit = f => { const [a, b] = f.split("/"); return ((a === "photos" ? window.PHOTOS : window.IMAGES_JEUX) || {})[b]; };
const photo = (f, cl) => `<i class="${cl}" data-p="${f}" aria-hidden="true"${document.documentElement.dataset.racine ? ` style="background-image:url('${racine()}espace/${f}.jpg')"` : ""}></i>`;   // sans le site construit (source seule), pas de photos

export function monterChemin({ esc, etat, jouerPiano, jouerFichier, essai, stop, lire, garder, points, aller, zone }) {
  let cours = null, quiz = null;   // étape ouverte, partie de trois questions
  const faites = () => lire("chemin", {}) || {};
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
  const station = (s, i) => `<section class="ch-station"><header>${photo(s.photo, "ch-photo")}<div><p>${esc(s.date)}</p><h2>${esc(s.nom)}</h2><strong>${esc(s.idee)}</strong></div></header><div class="ch-station-c">${ecoute(s.son)}${s.son2 ? ecoute(s.son2) : ""}<div class="ch-texte">${s.texte.map(x => `<p>${esc(x)}</p>`).join("")}<p class="ch-vers-atlas"><a href="../../atlas/index.html#e/${s.atlas[0]}">Dans l'Atlas : ${esc(s.atlas[1])}</a>${s.lien ? `<a href="${s.lien[0]}" target="_blank" rel="noopener">${esc(s.lien[1])}</a>` : ""}</p></div></div></section>`;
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
