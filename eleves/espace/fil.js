/* La navigation des élèves (accord de Sébastien du 27/12/2026 sur la maquette : « Oui, construis cette navigation en version privée »).
   Un fil d'Ariane sur chaque page ; une séance en quatre étapes (Écouter, Comprendre, Jouer, Retenir) ; un jeu ou une écoute ouverts depuis une séance restent dans cette séance.
   Rien n'est retiré : les morceaux de la page de séance sont rangés dans les étapes, le reste après la quatrième, dans « Pour aller plus loin ». */
window.FIL = (() => {
  const el = id => document.getElementById(id), ETAPES = ["Écouter", "Comprendre", "Jouer", "Retenir"];
  const mem = (c, v) => { try { if (v === undefined) return sessionStorage.getItem(c) || ""; sessionStorage.setItem(c, v); } catch (_) {} return ""; };
  const SEANCE = /^seance-([3-6]e)-(\d+)-(\d+)$/, SUITE = /^(ludo-(?![3-6]e$)|escale|siecle$|quiz-|fiche-|fils-|theme-|resonancias|orchestre$|ensembles?(-|$)|oeuvres$|choeur(-|$))/;
  /* La séance d'où l'on vient : gardée tant qu'on suit ses liens, oubliée dès qu'on ouvre une rubrique. */
  let D_ICI = mem("fil-seance");
  function passer(v) { if (SEANCE.test(v)) D_ICI = v; else if (!SUITE.test(v)) D_ICI = ""; mem("fil-seance", D_ICI); }
  const depuis = () => { const m = SEANCE.exec(D_ICI); return m && D.niveaux[m[1]] && m[1] === (maClasse() || defautNiv()) ? m : null; };
  const seq = (k, a) => D.niveaux[k].sequences[a - 1], titreSeance = m => seq(m[1], m[2]).seances[m[3] - 1];
  const NOMS = { aujourdhui: "Semaine", cours: "Cours", ecouter: "Écouter", jouer: "Jouer", labo: "Labo", fiches: "Les fiches", themes: "Les parcours", fils: "Les passerelles", resonancias: "Resonancias", siecle: "Le siècle", escales: "Se perdre", revision: "Je révise" };
  const ICI = { orchestre: "Mon orchestre", chemin: "Mon chemin", parcours: "Défis et badges", siecle: "Le siècle en trois chemins", explore: "Explorer", revision: "Je révise" };
  const texte = h => { const c = h.cloneNode(true); c.querySelectorAll("br").forEach(b => b.replaceWith(" ")); return c.textContent.replace(/\s+/g, " ").trim(); };
  function etapes(v, on, parent) {
    const h1 = document.querySelector("#app h1"), jeuIci = /^ludo-/.test(v) && D.ludo.jeux.find(x => x.id === v.slice(5)), ici = ICI[v] || (jeuIci ? jeuIci.titre : /^escale-/.test(v) && PORTES.E[v.slice(7)] ? PORTES.nb(PORTES.E[v.slice(7)].t) : h1 ? texte(h1) : ""), L = [[NOMS[on] || "Semaine", on]]; let m = SEANCE.exec(v);
    const S = (k, a) => [seq(k, a).titre, `cours-${k}-${a}`];
    if (m) return [...L, S(m[1], m[2]), [titreSeance(m), v]];
    if ((m = depuis()) && v !== D_ICI) return [["Cours", "cours"], [titreSeance(m), D_ICI], [/^quiz-/.test(v) ? "Le quiz" : ici, v]];
    if ((m = v.match(/^cours-([3-6]e)-(\d+)$/))) return [...L, [seq(m[1], m[2]).titre, v]];
    if ((m = v.match(/^quiz-([3-6]e)-(\d+)$/))) return [...L, S(m[1], m[2]), ["Le quiz", v]];
    if ((m = PAGES.outilDe(v))) return [["Labo", "labo"], [m.verbe, "labo-" + m.id], [m.nom, v]];
    if (/^escale-/.test(v)) { const s = window.SIECLE && SIECLE.E[v.slice(7)]; return [...L, s ? ["Le siècle", "siecle"] : ["Se perdre", "escales"], [ici, v]]; }
    if ((m = v.match(/^ensemble-(.+)$/)) && enGroupe(m[1])) return [...L, enGroupe(m[1]).oe ? ["Les grandes œuvres", "oeuvres"] : ["Les ensembles", "ensembles"], [ici, v]];
    if (/^choeur-/.test(v)) return [...L, ["Le chœur", "choeur"], [ici, v]];
    if ((m = parent.match(/^pratiquer-([3-6]e)$/)) && parent !== v) L.push(["Les écoutes", parent]); else if (parent !== on && NOMS[parent] && parent !== v) L.push([NOMS[parent], parent]);
    return [...L, [ici || NOMS[v] || "Ici", v]];
  }
  /* Le titre d'une page peut être une phrase entière : le fil n'en garde que le début. */
  const court = t => t.length > 46 ? t.slice(0, 44).replace(/\s+\S*$/, "") + "…" : t;
  function html(v, on, parent) { const L = etapes(v, on, parent); return L.map(([t, u], i) => i < L.length - 1 ? `<li><a href="#${u}">${insec(court(t))}</a></li>` : `<li><b aria-current="page">${insec(court(t))}</b></li>`).join(""); }

  /* L'outil du cours, en haut de la séance (Sébastien, 31/12/2026, sur « Thérémine et musique concrète » : « ici un lien vers le thérémine, voyons !!! »). Quand une séance parle d'un instrument ou d'un procédé que le site fait jouer, on y va d'un geste, dès la première étape. */
  const OUTIL = { "3e-3-2": ["theremin", "Joue du thérémine"], "3e-3-1": ["onde", "Dessine un timbre"], "3e-3-4": ["onde", "Dessine un timbre"], "3e-1-4": ["masse", "Dessine une masse de sons"], "3e-4-2": ["des", "Lance les dés"], "3e-4-3": ["masse", "Dessine une masse de sons"], "3e-4-4": ["decale", "Décale deux rythmes"], "4e-5-2": ["blues", "Improvise un blues"], "5e-3-3": ["couches", "Empile des boucles"], "5e-5-2": ["improbasse", "Improvise sur une basse"], "5e-5-3": ["improbasse", "Improvise sur une basse"], "6e-1-3": ["reglages", "Règle un son"], "6e-2-2": ["vers", "Écris un rythme de poète"], "6e-2-3": ["corde", "Coupe la corde"], "6e-2-4": ["melodie", "Invente une mélodie"], "6e-4-4": ["boite", "Fabrique un rythme"], "6e-5-1": ["orchestre", "Fais grandir l'orchestre"], "6e-5-2": ["orchestre", "Fais grandir l'orchestre"], "4e-3-1": ["orchestre", "Fais grandir l'orchestre"] };
  function outilDuCours(c) {
    const O = OUTIL[c]; if (!O || !window.PORTES || !PORTES.E[O[0]]) return ""; const o = D.nav.outils.flatMap(g => g[3]).find(x => x[0] === "escale-" + O[0]); if (!o) return "";
    return `<a class="sc-outil" href="#escale-${O[0]}"><i style="background-image:url(espace/${o[3]}.jpg)" aria-hidden="true"></i><span><small>L'outil de ce cours</small><b>${insec(O[1])}</b><em>${insec(o[2])}</em></span></a>`;
  }
  /* ---------- La séance en quatre étapes ---------- */
  function ranger(v) {
    const m = SEANCE.exec(v), app = el("app"), rv = app.querySelector(".rv-seance"); if (!m || !rv || app.querySelector(".ea-etape")) return;
    const tete = app.querySelector("header.top"), [, k, a, n] = m, P = ETAPES.map((t, i) => { const s = document.createElement("section"); s.className = "ea-etape"; s.id = "etape-" + (i + 1); s.setAttribute("aria-label", `Étape ${i + 1} : ${t}`); return s; });
    const bloc = (titre, corps) => { const c = rv.querySelector(corps); if (!c) return []; const h = c.previousElementSibling; return h && h.tagName === "H2" ? [h, c] : [c]; };
    const boite = (i, L) => { if (!L.length) return; const d = document.createElement("div"); d.className = "rv rv-seance"; d.append(...L); P[i].append(d); };
    const moment = rv.querySelector(".rv-moment"), cl = rv.querySelector(".rv-eval"), rev = [...rv.querySelectorAll("h2")].find(h => /À réviser/.test(h.textContent));
    const ec = bloc("", ".rv-ecoutes"), pa = bloc("", ".rv-paroles"), jx = bloc("", ".rv-jeux"), dv = bloc("", ".rv-devoirs"), q = rv.querySelector(".rv-test"), mots = [...rv.querySelectorAll(".rv-mots, .rv-retiens")], fils = tete && tete.querySelector(".fils");
    const Q = [...new Set(ecoutesSeance(k, +a, +n).slice(0, 1).flatMap(x => x.questions || []))].slice(0, 2);
    boite(0, ec); if (Q.length && ec.length) P[0].firstElementChild.insertAdjacentHTML("beforeend", `<h3 class="ea-cherche2">En écoutant, je cherche</h3><ul class="ea-questions">${Q.map(x => `<li>${insec(x)}</li>`).join("")}</ul>`);
    if (tete) { P[0].prepend(tete); tete.insertAdjacentHTML("afterend", outilDuCours(`${k}-${a}-${n}`)); }
    boite(1, [moment, rev, ...mots, ...pa].filter(Boolean)); boite(2, jx); boite(3, [cl, ...dv, q].filter(Boolean)); [...rv.children].forEach(x => P[3].lastElementChild.append(x)); rv.remove();
    /* Une vraie photo par étape, et une par jeu : aucune étape n'est une page de texte seul. */
    const fi = (filDe(k, +a) || {}).fiches || [], ph = [0, PAGES.FICHES[fi.find(x => PAGES.FICHES[x])] || "instruments", 0, "jeux/quiz-ordre"];
    [1, 3].forEach(i => P[i].insertAdjacentHTML("afterbegin", `<i class="ea-ephoto" aria-hidden="true" style="background-image:url(espace/${ph[i]}.jpg)"></i>`));
    P[2].querySelectorAll(".rv-jeux a").forEach(b => { const j = D.ludo.jeux.find(x => "#ludo-" + x.id === b.getAttribute("href")); if (j) b.insertAdjacentHTML("afterbegin", `<i class="ea-jphoto" aria-hidden="true" style="background-image:url(${ESPACE.imgJeu(j)})"></i>`); });
    /* Après la quatrième étape : tout ce qui entourait la séance (passerelles, semaine, autres pages, séances voisines). */
    const plus = document.createElement("div"); plus.className = "ea-plusloin"; plus.innerHTML = `<h2 class="ea-t">Pour aller plus loin</h2>`; if (fils) plus.append(fils);
    const hauts = [...app.querySelectorAll(":scope > .pager")]; if (hauts.length > 1) hauts[0].remove();
    const credits = app.querySelector(":scope > .ea-credits"), suites = app.querySelector(":scope > .ea-suites"), reste = [...app.children].filter(x => x !== credits); if (suites) plus.append(suites); plus.append(...reste.filter(x => x !== suites)); if (credits) plus.append(credits); P[3].append(plus);
    const nav = document.createElement("nav"); nav.className = "ea-etapes"; nav.setAttribute("aria-label", "Les étapes de la séance"); nav.innerHTML = ETAPES.map((t, i) => `<button type="button" data-pas="${i + 1}"><i></i><span>${i + 1}. ${t}</span></button>`).join("");
    const bas = document.createElement("div"); bas.className = "ea-suivant"; app.prepend(nav, ...P); app.append(bas);
    const aller = (i, bouge) => { mem("pas:" + v, String(i)); P.forEach((s, x) => { s.hidden = x + 1 !== i; });
      nav.querySelectorAll("button").forEach((b, x) => { b.className = x + 1 < i ? "ok" : x + 1 === i ? "ici" : ""; if (x + 1 === i) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); });
      bas.innerHTML = i < 4 ? `<button type="button"><span><small>Étape suivante</small><b>${ETAPES[i]}</b></span></button>` : `<a href="#cours-${k}-${a}"><span><small>Séance terminée</small><b>Voir la séquence</b></span></a>`;
      if (i < 4) bas.firstElementChild.onclick = () => aller(i + 1, true);
      if (bouge) { toutArreter(); window.scrollTo(0, 0); const b = nav.children[i - 1]; b.focus({ preventScroll: true }); } };
    nav.onclick = e => { const b = e.target.closest("[data-pas]"); if (b) aller(+b.dataset.pas, true); };
    aller(Math.min(4, Math.max(1, +mem("pas:" + v) || 1)));
  }
  /* Une page ouverte depuis la séance : un grand bouton pour y revenir (dans un jeu, il n'apparaît qu'au bilan). */
  function revenir(v) { const m = depuis(); if (!m || SEANCE.test(v) || /^ludo-/.test(v)) return; const d = document.createElement("div"); d.className = "ea-suivant"; d.innerHTML = `<a href="#${D_ICI}"><span><small>Tu as fini ?</small><b>Revenir à la séance</b></span></a>`; el("app").append(d); }
  const lienSeance = () => depuis() ? `<a class="ea-lien" href="#${D_ICI}">Revenir à la séance</a>` : "";
  return { passer, depuis, html, ranger, revenir, lienSeance, SEANCE };
})();
