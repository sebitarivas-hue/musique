/* Le nouvel espace élève (accord de Sébastien du 25/12/2026 pour une version PRIVÉE, pas encore en ligne).
   Retour de Sébastien du 27/12/2026 : les élèves jouent depuis un mois et demi, on ne leur retire rien. Mêmes cinq onglets que le site en ligne, mêmes jours de suite, XP, étoiles, niveaux, badges, défis, coffre, quêtes et chemin, lus au même endroit (localStorage « jeu ») ;
   seule l'image change : vraies photos en duotone, grands titres noirs. L'orchestre et les portes s'ajoutent.
   Rien n'est enregistré en plus : l'orchestre se lit dans les étoiles déjà gagnées (jeu().etoiles). Deux étoiles au niveau 1 : le musicien arrive. Deux étoiles au niveau 2 : il joue en solo.
   Ce script se charge avant celui de la page : il n'utilise ses fonctions (D, jeu, etoilesNiv, jeuOuvert…) qu'au moment de l'affichage. */
window.ESPACE = (() => {
  /* fichier photo, nom, banque de sons, place sur scène (x, y en %), rôle : [genre, transposition] ; l'ordre est celui des jeux de l'année */
  const MUSICIENS = [
    ["violons", "Le violon", "violons-ens", 17, 83.3, "chant", 0], ["flutes", "La flûte", "flutes-ens", 41, 55.5, "chant", 12], ["violoncelles", "Le violoncelle", "celli-ens", 61, 85.3, "basse", 0],
    ["timbales", "Les timbales", "timbale", 58, 8.6, "timbales"], ["trompettes", "La trompette", "trompettes-ens", 41, 40.5, "chant", 0], ["clarinettes", "La clarinette", "clarinettes-ens", 30, 68.6, "tierce", 0],
    ["hautbois", "Le hautbois", "hautbois-ens", 59, 55.5, "chant", 0], ["altos", "L'alto", "altos-ens", 39, 85.3, "tenue", 0], ["cors", "Le cor", "cors-ens", 23, 41.6, "tenue", -12],
    ["harpe", "La harpe", "harpe", 10, 12.5, "arpege"], ["contrebasses", "La contrebasse", "basses-ens", 83, 83.3, "basse", -12], ["xylophone", "Le xylophone", "xylophone", 90, 11.5, "chant", 24],
    ["bassons", "Le basson", "bassons-ens", 70, 68.6, "basse", 0], ["trombones", "Le trombone", "trombones-ens", 59, 40.5, "tenue", -12], ["caisse_claire", "La caisse claire", "caisse-claire", 42, 24.6, "caisse"],
    ["piccolo", "Le piccolo", "piccolo", 23, 56.6, "chant", 24], ["tuba", "Le tuba", "tuba", 77, 41.6, "basse", -12], ["cymbales", "Les cymbales", "cymbales", 74, 9.6, "cymbales"],
    ["triangle", "Le triangle", "triangle", 26, 25.6, "triangle"], ["cor_anglais", "Le cor anglais", "cor-anglais", 77, 56.6, "tierce", 0], ["clarinette_basse", "La clarinette basse", "clarinette-basse", 50, 67.5, "basse", 0],
    ["tambour_basque", "Le tambour basque", "tambour-basque", 58, 24.6, "basque"], ["grosse_caisse", "La grosse caisse", "grosse-caisse", 42, 8.6, "grosse"], ["castagnettes", "Les castagnettes", "castagnettes", 74, 25.6, "castagnettes"],
    ["tam_tam", "Le tam-tam", "tam-tam", 26, 9.6, "tamtam"], ["blocs_chinois", "Les blocs chinois", "blocs-chinois", 90, 26.8, "blocs"], ["fouet", "Le fouet", "fouet", 10, 26.8, "fouet"]
  ].map(([photo, nom, son, x, y, role, dec]) => ({ photo, nom, son, x, y, role, dec: dec || 0 }));
  const AFFICHES = [
    ["instruments", "Qui joue\u00a0?", ["instruments"], "#4658FF", "#fff"], ["oreille", "Tends l'oreille", ["ecoute", "theorie"], "#D6FF00", "#11110F"],
    ["monde", "Fais le tour du monde", ["atlas"], "#0b6d5a", "#fff"], ["son", "Fabrique un\u00a0son", ["creation"], "#FFC400", "#11110F"], ["rythme", "Tape le rythme", ["rythme"], "#FF5638", "#11110F"]];
  const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
  const jourMois = iso => { const d = parse(iso); return (d.getDate() === 1 ? "1er" : d.getDate()) + " " + MOIS[d.getMonth()]; };
  const el = id => document.getElementById(id), classe = () => maClasse() || defautNiv(), img = f => `espace/${f}.jpg`, photo = m => `espace/instruments/${m.photo}.jpg`;
  let place = "";   // le musicien qui vient d'être assis

  /* ---------- L'orchestre de la classe : un musicien par jeu, dans l'ordre des séances ---------- */
  function orchestre(k = classe()) {
    const rang = j => Math.min(...j.seances.filter(s => s[0] === k).map(s => s[1] * 100 + s[2]));
    return D.ludo.jeux.filter(j => j.moteur && j.seances.some(s => s[0] === k)).sort((a, b) => rang(a) - rang(b) || a.id.localeCompare(b.id))
      .slice(0, MUSICIENS.length).map((j, i) => Object.assign({ j, la: etoilesNiv(j.id, 0) >= 2, solo: etoilesNiv(j.id, 1) >= 2 }, MUSICIENS[i]));
  }
  const nb = (n, mot) => `${n} ${mot}${n > 1 ? "s" : ""}`;
  function prochainJeu(k, seq, num) {
    const O = orchestre(k).filter(m => jeuOuvert(m.j, k)), de = f => O.find(m => !m.la && m.j.seances.some(s => s[0] === k && f(s)));
    return (de(s => s[1] === seq && s[2] === num) || de(s => s[1] === seq) || O.find(m => !m.la) || O.find(m => !m.solo) || O[0] || {}).j;
  }

  /* ---------- Aujourd'hui ---------- */
  function semaine(k) {
    const C = D.niveaux[k].calendrier, finie = e => { const d = parse(e.date); d.setDate(d.getDate() + 6); return d < today; };
    let i = C.findIndex(e => !finie(e)); if (i < 0) i = C.length - 1; return [C[i], i];
  }
  /* Un titre en bandes de papier collées : on ne finit pas une bande sur un petit mot, et la ponctuation reste avec son mot. */
  function bandes(t) {
    const M = t.replace(/\s+([:;!?»])/g, "\u00a0$1").split(" "), max = Math.max(t.length > 34 ? 17 : t.length > 22 ? 14 : 10, ...M.map(x => x.length)), L = []; let l = [];
    M.forEach(m => { if (l.length && [...l, m].join(" ").length > max) { const p = []; while (l.length > 1 && l[l.length - 1].length < 4 && !/[:,;]$/.test(l[l.length - 1])) p.unshift(l.pop()); L.push(l.join(" ")); l = p; } l.push(m); }); L.push(l.join(" ")); return L;
  }
  function vueAujourdhui() {
    const k = classe(), n = D.niveaux[k], [e, i] = semaine(k), s = e.seq ? n.sequences[e.seq - 1] : null, c = e.seq ? n.contenus[e.seq - 1] : null;
    const lien = s ? "#" + seanceId(k, e) : e.type === "accueil" ? "#seance-accueil" : lienFete(e) || `#reviser-${k}`, titre = s ? s.seances[e.num - 1] : libelle(n, e);
    /* « Toujours simplifier à fond les menus élèves pour ne pas les perdre » (29/12/2026) : une affiche, un bouton, puis les devoirs et l'évaluation en lignes. Le jeu de la semaine ouvre la page Jouer, il n'est plus ici.
       La semaine de l'évaluation : la photo de l'orchestre et les portes de la séance qui vient. */
    const ex = e.type === "evaluation", suite = ex ? n.calendrier.slice(i).find(x => x.seq) || e : e, ev = prochaineEval(k, i), seq = e.seq || (n.calendrier.slice(0, i).reverse().find(x => x.seq) || { seq: 1 }).seq;
    const B = bandes(titre), dateEv = ev ? `Semaine du ${jourMois(n.calendrier.find(x => x.semaine === ev.semaine).date)}` : "";
    const RV = ex && lien === "#revision" && window.RENTREE ? RENTREE.menu({ titre: B, photo: "photos/orchestre", texte: "Tout ce qu'il faut réviser est au même endroit.", devoirs: c && c.devoirs, ev: ev && [dateEv, `#reviser-${k}`] }) : "", pied = `<p class="ea-pied"><a class="ea-mobile" href="#explore">Explorer tout le site</a><a href="#semaine-${i}">Toutes les semaines</a></p>`;
    if (RV) return RV + PORTES.duJour(suite.seq, suite.num) + pied;
    let h = `<div class="ea-duo ea-une${B.length > 2 ? " trois" : ""}" style="--m:${Math.max(7, ...B.map(x => x.length))};--l:${B.length}"><section><div class="ea-heros" style="background-image:url(${img(ex ? "photos/orchestre" : `${k}-${seq}`)})"><h1 class="ea-t">${B.map(x => `<span>${insec(x)}</span>`).join(" ")}</h1></div>
      <div class="ea-corps"><p>${insec(s ? s.question : e.type === "evaluation" ? "Tout ce qu'il faut réviser est au même endroit." : "Une semaine pour réviser et pour rejouer.")}</p><a class="ea-gros" href="${lien}">${s ? "Commencer" : ex ? "Réviser" : "Y aller"}</a></div></section><section>`;
    if (c && c.devoirs) h += `<div class="ea-ligne"><b>Pour la prochaine fois</b><p>${insec(c.devoirs)}</p></div>`;
    if (ev) h += `<a class="ea-ligne" href="#reviser-${k}"><b>Prochaine évaluation, ${dateEv.replace("S", "s")}</b><p>Voir ce qu'il faut savoir</p></a>`;
    return h + `</section></div>` + PORTES.duJour(suite.seq, suite.num) + pied;
  }

  /* ---------- Jouer : le mur des jeux. Tout est ouvert, tout est à un geste : le jeu de la semaine en grand, puis une photo par jeu ; les cinq familles servent de filtre. ---------- */
  const afficheDe = j => AFFICHES.find(a => a[2].includes(j.famille)) || AFFICHES.find(a => a[0] === "oreille");
  const jeuxDe = (a, k) => jeuxCatalogue(k).filter(j => a[2].includes(j.famille) && (j.moteur || j.href || j.lien));
  const imgJeu = j => window.IMAGES_JEUX && IMAGES_JEUX[j.id] ? `espace/jeux/${j.id}.jpg` : img(afficheDe(j)[0]);
  const FILTRES = { oreille: "Oreille", instruments: "Instruments", monde: "Monde", son: "Sons", rythme: "Rythme" };
  /* ---------- Ce que les élèves ont gagné : mêmes règles, mêmes chiffres que le site en ligne (duoSerie, duoDefis, quetes, BADGES…), avec de vraies photos ---------- */
  const J_ = n => `jeux/${n}`, P_ = n => `photos/${n}`;
  const PH_NIV = ["flute", J_("lyre-aulos"), P_("neumes"), J_("refrain"), J_("jeu-organum"), J_("basse-continue"), J_("soliste-tutti"), J_("valse-marche"), P_("theremin"), J_("orchestre")];
  const PH_BADGE = { "premier-son": J_("phonographe"), sonotheque: P_("disque"), collection: P_("collecte"), lecteur: P_("neumes"), "lecteur-expert": P_("hourrite"), explorateur: "6e-1", voyageur: J_("quiz-ordre"), quiz: J_("quiz-mots"), "quiz-parfait": J_("jeu-canon"), "quiz-maitre": J_("deux-themes"), oreille: J_("timbre-memoire"), "oreille-or": J_("oreille-fine"), pianiste: J_("clavier"), orchestre: J_("orchestre"),
    historien: J_("frise"), rythmicien: J_("echo-rythmique"), globe: J_("quiz-lieux"), monde: J_("quiz-cours"), faust: P_("theremin"), "faust-tous": J_("synthe-acoustique"), programmeur: J_("reconstitue-rythme"), fiches: P_("motsmusique"), semaine: J_("compose-rythme") };
  const fond = f => `background-image:url(espace/${f}.jpg)`, pl = (n, mot) => `${mot}${n > 1 ? "s" : ""}`;
  const etoile3 = n => `<span class="ea-et" role="img" aria-label="${n} ${pl(n, "étoile")} sur 3">${[1, 2, 3].map(i => `<i${i <= n ? ' class="on"' : ""}></i>`).join("")}</span>`;
  const totalEtoiles = () => Object.values(jeu().etoiles || {}).reduce((a, b) => a + b, 0) + etoilesTimbre();
  function stats() {
    const j = jeu(), s = duoSerie(), n = niveauDe(j.xp) + 1, e = totalEtoiles();
    return `<a class="ea-stats" id="ea-stats" href="#parcours" aria-label="Mon parcours : ${s} ${pl(s, "jour")} de suite, niveau ${n}, ${j.xp} points, ${e} ${pl(e, "étoile")}"><span class="s${duoJour().p ? " on" : ""}">${FLAMME_SVG}${s}</span><b>${n}</b><span>${j.xp} XP</span><span class="e">${e}</span></a>`;
  }
  const maj = () => { const e = el("ea-stats"); if (e) e.outerHTML = stats(); };
  function panneau(titre) {
    const j = jeu(), n = niveauDe(j.xp), bas = NIVEAUX_JEU[n][0], sv = NIVEAUX_JEU[n + 1], s = duoSerie(), a = duoJour(), o = duoObjectif(), h = titre || "h2";
    return `<section class="ea-niveau"><i style="${fond(PH_NIV[n])}"></i><div><small>Niveau ${n + 1}</small><${h} class="ea-t">${NIVEAUX_JEU[n][1]}</${h}><span class="ea-barre"><i style="width:${sv ? Math.min(100, (j.xp - bas) / (sv[0] - bas) * 100) : 100}%"></i></span><p>${j.xp} XP${sv ? `, encore ${sv[0] - j.xp} pour devenir ${sv[1]}` : ", niveau maximum"}</p></div>
      <div class="ea-suite"><p><b>${s} ${pl(s, "jour")} de suite.</b> ${a.p >= o ? "Objectif du jour atteint." : `${a.p} ${pl(a.p, "partie")} sur ${o} aujourd'hui.`}</p><ol aria-label="Cette semaine">${duoSemaine().map(d => `<li class="${d.fait ? "fait" : ""}${d.auj ? " auj" : ""}">${d.l}${d.fait ? '<span class="ea-cache"> : joué</span>' : ""}</li>`).join("")}</ol></div></section>`;
  }
  const DX_CH = [0, 58, 82, 58, 0, -58, -82, -58], etape = (x, k, cur) => { const V = x.L.filter(j => etoilesNiv(j.id, 0) >= 2).length; return `<section${cur && x.L.includes(cur) ? ' id="ea-ici"' : ""}><header style="${fond(`${k}-${x.a}`)}"><h2 class="ea-t"><span>${insec(x.s.titre)}</span></h2></header><p class="ea-avance">${x.n ? `${V} ${pl(V, "jeu").replace("jeus", "jeux")} sur ${x.n}` : "Pas de jeu dans cette séquence"}<a href="#seq-${k}-${x.a}">Le cours</a></p>
      <ol>${x.L.map((j, m) => { const e = etoilesNiv(j.id, 0), ici = cur && j.id === cur.id; return `<li style="--dx:${DX_CH[m % 8]}px"${ici ? ' class="ici"' : e >= 2 ? ' class="ok"' : ""}><a href="#ludo-${j.id}">${ici ? "<em>Commencer</em>" : ""}<i style="background-image:url(${imgJeu(j)})"></i>${etoile3(e)}<b>${insec(j.titre)}</b></a></li>`; }).join("")}${x.n ? `<li class="fin${x.valide ? " ok" : ""}">${x.valide ? "Séquence validée" : "Deux étoiles partout, et la séquence est validée"}</li>` : ""}</ol></section>`; };
  function vueChemin() { const k = classe(), { X, jeu: cur } = duoCourant(k); return `<div class="ea-chemin"><h1 class="ea-t">Mon chemin</h1>${X.map(x => etape(x, k, cur)).join("")}</div>`; }
  /* Le 29/12/2026 : « il vaut mieux l'avoir sur le côté, le parcours, en plus petit ». Les jeux d'abord ; à côté, dans une colonne étroite, le niveau, l'étape en cours et les défis (passage.css, .jm). Sur téléphone, une bande qui se fait glisser. */
  /* Demande de Sébastien du 27/12/2026 : le parcours façon Duolingo, adapté à la 6e et à la 5e, ouvre de nouveau la page Jouer de ces deux classes (étape en cours, puis défis du jour et coffre). */
  const EN_CHEMIN = /^[65]e$/;
  function defisJour() {
    const D3 = duoDefis(), tous = D3.every(x => x.n >= x.max), o = duoObjectif(), jauge = (a, b) => `<span class="ea-barre"><i style="width:${Math.min(100, a / b * 100)}%"></i></span>`;
    return `<section class="ea-bloc"><h2 class="ea-t">Défis du jour</h2><ul class="ea-dj">${D3.map(x => `<li class="${x.n >= x.max ? "ok" : ""}"><span>${esc(x.t)}</span><b>${x.n} sur ${x.max}</b>${jauge(x.n, x.max)}</li>`).join("")}</ul>
        <div class="ea-coffre${tous ? " ouvert" : ""}"><i style="${fond(J_("quiz-lieux"))}"></i><div><h3 class="ea-t">${tous ? "Coffre ouvert" : "Le coffre du jour"}</h3><p>${tous ? "Une musique du monde, tirée au hasard, t'attend dans l'Atlas." : "Fais les trois défis pour l'ouvrir."}</p>${tous && D.atlas ? `<a class="ea-lien" href="${esc(D.atlas)}#hasard">Écouter ma musique</a>` : ""}</div></div>
        <div class="ea-choix" role="group" aria-label="Mon objectif du jour, en parties"><span>Mon objectif du jour</span>${[[2, "Tranquille"], [3, "Normal"], [5, "Intense"]].map(([x, t]) => `<button type="button" data-obj="${x}" aria-pressed="${x === o}">${t}, ${x}</button>`).join("")}</div></section>`;
  }
  function vueParcours2() {
    const j = jeu(), n = niveauDe(j.xp), Q = quetes(), nbB = BADGES.filter(b => j.badges[b[0]]).length, h = vueParcours(), i = h.indexOf('<h2 class="sec" id="sauvegarde"'), f = h.indexOf('<p style="margin-top:14px"><a class="btn2" href="#plus">');
    const jauge = (a, b) => `<span class="ea-barre"><i style="width:${Math.min(100, a / b * 100)}%"></i></span>`;
    return `<div class="ea-parc">${panneau("h1")}
      ${defisJour()}
      ${Q.length ? `<section class="ea-bloc"><h2 class="ea-t">Quêtes de la semaine</h2><ul class="ea-dj">${Q.map(([t, xp, fait, lien]) => `<li class="${fait ? "ok" : ""}"><a href="${esc(lien)}">${esc(t)}</a><b>${fait ? "Fait" : `+${xp} XP`}</b></li>`).join("")}</ul></section>` : `<section class="ea-bloc"><h2 class="ea-t">Tes missions</h2><ul class="ea-dj">${missions(4).map(m => `<li>${lienCible(m.cible, `<span>${esc(m.cond)}</span>`, "ea-mission")}</li>`).join("")}</ul></section>`}
      <section class="ea-bloc"><h2 class="ea-t">Mes badges</h2><p>${nbB} sur ${BADGES.length}. Touche un badge pour aller le gagner.</p><div class="ea-badges">${BADGES.map(([id, nom, cond]) => { const on = !!j.badges[id], [a, b] = progresBadge(id, j); return lienCible(on ? null : cibleBadge(id), `<i style="${fond(PH_BADGE[id])}"></i><b>${esc(nom)}</b><span>${on ? "Gagné" : esc(cond)}</span>${on || b < 2 ? "" : jauge(a, b)}`, "ea-badge" + (on ? " on" : "")); }).join("")}</div></section>
      <section class="ea-bloc"><h2 class="ea-t">Les niveaux</h2><ol class="ea-niveaux">${NIVEAUX_JEU.map(([x, nom], m) => `<li class="${m <= n ? "on" : ""}"><i style="${fond(PH_NIV[m])}"></i><b class="ea-t">${esc(nom)}</b><span>${x} XP</span></li>`).join("")}</ol></section>
      <section class="ea-bloc ea-page">${h.slice(i, f)}</section></div>`;
  }
  /* Un badge, un niveau, une série : une bande en haut de l'écran, l'une après l'autre, sans couvrir le jeu. */
  const FILE = [];
  function fete(type, nom, g, n) { FILE.push([type, nom, n]); if (FILE.length === 1) montrer(); }
  function montrer() {
    const [type, nom, n] = FILE[0], b = BADGES.find(x => x[1] === nom), d = document.createElement("div"); d.className = "ea-fete" + (type === "niveau" ? " niveau" : ""); d.setAttribute("role", "status");
    d.innerHTML = `<i style="${fond(type === "niveau" ? PH_NIV[n - 1] : b ? PH_BADGE[b[0]] : type === "coffre" ? J_("quiz-lieux") : J_("pulsation"))}"></i><span>${{ niveau: `Niveau ${n}`, serie: "Tu as joué aujourd'hui", objectif: "Objectif du jour", coffre: "Trois défis réussis" }[type] || "Nouveau badge"}<b class="ea-t">${esc(nom)}</b></span>`;
    (document.querySelector("#app") || document.body).appendChild(d); setTimeout(() => { d.remove(); FILE.shift(); if (FILE.length) montrer(); }, 3200);
  }

  /* « Revenez aux jeux style Duolingo pour les 6e et les 5e, exactement la même interface » (29/12/2026) : la porte de la salle, avec ses vrais boutons. Couleurs et ordre : MODES de sonora/timbre/timbre.js. */
  const SALLE = [["quiz", "Qui joue\u00a0?", "#7c5cff", "#fff", '<path d="M22 60V48a28 28 0 0 1 56 0v12"/><rect x="14" y="56" width="16" height="26" rx="7" fill="currentColor"/><rect x="70" y="56" width="16" height="26" rx="7" fill="currentColor"/>'], ["survie", "Survie", "#ff3d7f", "#fff", '<path d="M50 84S18 64 18 40a17 17 0 0 1 32-9 17 17 0 0 1 32 9c0 24-32 44-32 44z" fill="currentColor"/>'], ["intrus", "L'intrus", "#0ea5e9", "#fff", '<circle cx="24" cy="62" r="13" fill="currentColor"/><circle cx="50" cy="62" r="13" fill="currentColor"/><rect x="66" y="28" width="24" height="24" rx="6" transform="rotate(12 78 40)"/>'], ["hautbas", "Plus haut, plus bas", "#b8f400", "#0c1400", '<path d="M30 78V26M14 42l16-16 16 16M70 22v52M54 58l16 16 16-16"/>'], ["memoire", "Mémoire", "#ff8a00", "#fff", '<rect x="16" y="16" width="30" height="30" rx="9" fill="currentColor"/><rect x="54" y="16" width="30" height="30" rx="9"/><rect x="16" y="54" width="30" height="30" rx="9"/><rect x="54" y="54" width="30" height="30" rx="9" fill="currentColor"/>'], ["mots", "Le mot juste", "#ffd23f", "#1a1400", '<path d="M16 22h68a8 8 0 0 1 8 8v30a8 8 0 0 1-8 8H46L28 84V68H16a8 8 0 0 1-8-8V30a8 8 0 0 1 8-8z" fill="currentColor"/><path d="M30 52l8-18 8 18M33 46h10M58 34v18M58 42c0-5 12-5 12 2s-12 7-12 0" stroke="#1a1400" stroke-width="5"/>'], ["paires", "Paires", "#12b76a", "#fff", '<rect x="14" y="26" width="36" height="50" rx="8" transform="rotate(-8 32 51)" fill="currentColor"/><rect x="50" y="24" width="36" height="50" rx="8" transform="rotate(8 68 49)"/>']];
  const salle = () => `<section class="ea-salle" aria-labelledby="ea-salle-t"><h2 id="ea-salle-t">TIM<span>BRE</span></h2><div>${SALLE.map(([id, t, c, x, d]) => `<a href="${esc(D.sonora_timbre)}#${id}" style="--k:${c};--tx:${x}"><svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg><b>${t}</b></a>`).join("")}</div></section>`;
  function vueJouer(f) {
    const k = classe(), O = orchestre(k), [e] = semaine(k), sem = prochainJeu(k, e.seq, e.num), enSalle = !f && EN_CHEMIN.test(k) && !!D.sonora_timbre, tous = AFFICHES.map(a => [a, jeuxDe(a, k)]).filter(x => x[1].length), total = tous.reduce((n, x) => n + x[1].length, 0);
    const tuile = (j, a, plus) => { const m = O.find(x => x.j.id === j.id); return `<a class="ea-tuile${plus || ""}" ${ludoLien(j)} style="--c:${a[3]};--k:${a[4]}"><i style="background-image:url(${imgJeu(j)})"></i>${plus ? `<small>${C.jeu ? "Continuer" : "Cette semaine"}</small>` : ""}${m && m.la ? `<img src="${photo(m)}" alt="${esc(m.nom)}${m.solo ? ", en solo" : ""}"${m.solo ? ' class="solo"' : ""}>` : ""}<b class="ea-t">${insec(j.titre)}${j.moteur && !plus ? etoile3(etoilesNiv(j.id, 0)) : ""}${plus ? '<span class="ea-go">Jouer</span>' : ""}</b></a>`; };
    const C = duoCourant(k), suite = C.jeu || sem, tot = C.X.reduce((n, x) => n + x.n, 0), val = C.X.reduce((n, x) => n + x.L.filter(j => etoilesNiv(j.id, 0) >= 2).length, 0), la = O.filter(m => m.la).length, nbB = BADGES.filter(b => jeu().badges[b[0]]).length, D3J = f ? [] : duoDefis();
    return (f ? `<h1 class="ea-t ea-mur-t">${AFFICHES.find(a => a[0] === f)[1]}</h1>` : `<h1 class="ea-cache">Jouer</h1>${enSalle ? salle() : ""}<div class="jm"><aside class="jm-cote" aria-label="Mon parcours">${panneau()}
      ${EN_CHEMIN.test(k) && C.cible ? `<div class="ea-chemin ea-ch-jouer">${etape(C.cible, k, C.jeu)}<a class="ea-gros ea-ch-tout" href="#chemin">Tout mon chemin</a></div>` : ""}<details class="jm-defis"${matchMedia("(min-width: 700px)").matches ? " open" : ""}><summary>Défis du jour<b>${D3J.filter(x => x.n >= x.max).length} sur ${D3J.length}</b></summary>${defisJour()}</details></aside><div class="jm-jeux">
      <div class="ea-mur une">${tuile(suite, afficheDe(suite), " grande")}</div>
      <nav class="ea-trois" aria-label="Ma progression">${[["#chemin", "4e-2", "Mon chemin", `${val} sur ${tot}`, J_("quiz-trajets")], ["#parcours", "", "Défis et badges", nb(nbB, "badge"), J_("timbre-survie")], ["#orchestre", "", "Mon orchestre", `${la} sur ${O.length}`, J_("orchestre")]].map(([u, , t, s, p]) => `<a href="${u}"><i style="${fond(p)}"></i><b class="ea-t">${t}</b><span>${s}</span></a>`).join("")}</nav>
      <h2 class="ea-t ea-famille">Tous les jeux</h2>`) + `
      <nav class="ea-filtres" aria-label="Choisir une famille de jeux"><a href="#jouer"${f ? "" : ' aria-current="page"'}>Tout (${total})</a>${tous.map(([a]) => `<a href="#jeux-${a[0]}" style="--c:${a[3]};--k:${a[4]}"${a[0] === f ? ' aria-current="page"' : ""}>${FILTRES[a[0]]}</a>`).join("")}</nav>
      ${f ? "" : `<button type="button" class="ea-gros ea-auhasard" id="ea-auhasard">Choisis pour moi</button>`}
      ${tous.filter(x => !f || x[0][0] === f).map(([a, J]) => [a, enSalle ? J.filter(j => !/^timbre-/.test(j.id)) : J]).map(([a, J]) => `${f ? "" : `<h2 class="ea-t ea-famille" style="--c:${a[3]};--k:${a[4]}">${a[1]}</h2>`}<div class="ea-mur${J.length % 2 ? " impair" : ""}">${J.map(j => tuile(j, a)).join("")}</div>`).join("")}${f ? "" : "</div></div>"}`;
  }

  /* ---------- Un jeu : une question, un bouton. Les identifiants lj-* sont ceux de brancherJeuLudo. ---------- */
  /* Un jeu fait travailler une notion : on dit laquelle, et où la retrouver (fiche, séance, Atlas). */
  const travailles = (id, ouvert) => { const c = comprendreHtml(D.comprendre.j[id]); return c ? `<details class="ea-notion"${ouvert ? " open" : ""}><summary>Ce que tu travailles ici</summary>${c}${jeuCours(id)}</details>` : ""; };
  function vueJeu(j, M, niv) {
    RATES = []; ARCADE.zero();
    const p = window.IMAGES_JEUX && IMAGES_JEUX[j.id], a = afficheDe(j);
    return `<div class="ea-partie"><div class="ea-jtete" style="--c:${a[3]};--k:${a[4]}"><i style="background-image:url(${imgJeu(j)})"></i><h1 class="ea-t">${insec(j.titre)}</h1></div><div class="ea-niv" role="group" aria-label="Niveau du jeu">${M.niveaux.map(([t], i) => niveauOuvert(j.id, i) ? `<button type="button" data-lvl="${i}" aria-pressed="${i === niv}">Niveau ${i + 1}${etoile3(etoilesNiv(j.id, i))}</button>` : `<button type="button" disabled title="Réussis le niveau ${i} pour l'ouvrir">Niveau ${i + 1}<small>Fermé</small></button>`).join("")}</div>
      <p id="lj-aide">${insec(M.niveaux[niv][1])}</p><div class="ea-hud"><b id="ea-score">Score 0</b><em id="ea-serie" hidden></em></div><div class="ea-pas" id="ea-pas" aria-hidden="true">${"<i></i>".repeat(M.manches)}</div>
      <canvas id="lj-live" class="ea-onde" width="720" height="190" role="img" aria-label="Le son en direct"></canvas><p id="lj-q" class="ea-q" aria-live="polite">Appuie sur Écouter.</p>
      <button type="button" class="ea-gros" id="lj-play">Écouter</button><div id="lj-rep" class="ea-rep"></div><canvas id="lj-visu" class="lj-visu" width="480" height="120" hidden role="img" aria-label="La forme de l'onde entendue"></canvas><div class="ea-verdict"><p id="lj-fb" class="ea-fb" aria-live="polite"></p><button type="button" class="ea-gros" id="lj-suite" hidden>Suivant</button></div><button type="button" class="ea-lien" id="lj-encore" hidden>Réécouter</button><div id="lj-fin" hidden></div>${p ? `<a class="ea-credit" href="${esc(p[2])}" target="_blank" rel="noopener">${esc(p[0])} Image\u00a0: ${esc(p[1])}, recolorée</a>` : ""}${travailles(j.id)}</div>`;
  }
  let RATES = [], XP0 = 0;
  function manche(E, ok) {
    if (E.manche === 0) XP0 = jeu().xp;
    const p = el("ea-pas"); if (p && p.children[E.manche]) p.children[E.manche].className = ok ? "ok" : "ko";
    if (!ok) RATES.push(E.cur);
    ARCADE.coup(E, ok);
  }
  function fin({ j, M, E, avant, et, suivant }) {
    const m = orchestre().find(x => x.j.id === j.id), gagne = et >= 2, premiere = gagne && avant < 2, besoin = Math.ceil(M.manches * .75);
    const arrive = premiere && E.niv === 0 && m, solo = premiere && E.niv === 1 && m, z = document.querySelector(".ea-partie");
    let h, brancherFin = () => {};
    if (gagne) {
      h = `<div class="ea-fin gagne"><h1 class="ea-t" tabindex="-1">Bien joué\u00a0!</h1><p>${E.score} sur ${M.manches} à « ${insec(j.titre)} », niveau ${E.niv + 1}.</p><p class="ea-gain">${etoile3(et)}${jeu().xp > XP0 ? `<b>+${jeu().xp - XP0} XP</b>` : ""}</p>`
        + (arrive || solo ? `<div class="ea-ph"><img src="${photo(m)}" alt=""></div><h2 class="ea-t">${m.nom} ${arrive ? (/^Les /.test(m.nom) ? "rejoignent" : "rejoint") + " ton orchestre" : (/^Les /.test(m.nom) ? "jouent" : "joue") + " en solo"}</h2>${arrive && M.niveaux.length > 1 ? `<p>Réussis le niveau 2 pour un solo.</p>` : ""}<button type="button" class="ea-gros" id="ea-scene">${arrive ? "Voir la scène" : "Écouter le solo"}</button>${suivant ? `<button type="button" class="ea-lien" id="ea-suiv">Jouer le niveau ${E.niv + 2}</button>` : ""}`
          : (suivant ? `<h2 class="ea-t">Niveau ${E.niv + 2}\u00a0: ${insec(M.niveaux[E.niv + 1][0])}</h2><button type="button" class="ea-gros" id="ea-suiv">Niveau suivant</button>` : `<h2 class="ea-t">Tu maîtrises ce jeu</h2><button type="button" class="ea-gros" id="ea-scene">Voir mon orchestre</button>`)) + FIL.lienSeance() + `<a class="ea-lien" href="#jeux-${afficheDe(j)[0]}">Un autre jeu</a></div>`;
    } else {
      /* Ce qui a piégé l'élève : la bonne réponse la plus souvent manquée, avec une manche à réécouter. */
      const nom = c => c.reponses ? c.reponses[c.bonne] : "", G = {}; RATES.forEach(c => { (G[nom(c)] = G[nom(c)] || []).push(c); });
      const [quoi, L] = Object.entries(G).sort((a, b) => b[1].length - a[1].length)[0];
      h = `<div class="ea-fin presque"><h1 class="ea-t" tabindex="-1">${E.score * 2 >= M.manches ? "Presque\u00a0!" : "On réécoute\u00a0?"}</h1><p>${E.score} sur ${M.manches}. Il en faut ${besoin} pour réussir le niveau.</p><div class="ea-piege"><p>${quoi ? "Ce qui t'a piégé. La bonne réponse était\u00a0:" : "Ce qui t'a piégé"}</p><h2 class="ea-t">${quoi ? insec(quoi) : "Le rythme"}</h2><canvas id="ea-onde" class="ea-onde" width="720" height="190" role="img" aria-label="Le son en direct"></canvas><p>${insec(L[0].retour.trim())}</p></div>
        <button type="button" class="ea-gros" id="ea-re">Le réécouter</button><button type="button" class="ea-lien" id="ea-rejouer">Rejouer</button>${FIL.lienSeance()}</div>`;
      brancherFin = () => { vizLive(el("ea-onde")); el("ea-re").onclick = () => { deverrouiller(); toutArreter(); L[0].jouer(); }; el("ea-rejouer").onclick = () => rendre(); };
    }
    /* Le dernier retour reste lisible : l'élève passe lui-même au bilan. */
    el("lj-encore").hidden = true; const s = el("lj-suite"); s.hidden = false; s.textContent = "Voir mon résultat";
    s.onclick = () => { toutArreter(); PORTES.stop(); z.outerHTML = h + travailles(j.id, true) + PORTES.apresJeu(j.id); PORTES.brancherHasard(); window.scrollTo(0, 0); document.querySelector(".ea-fin h1").focus({ preventScroll: true }); brancherFin(); ARCADE.bilan(gagne, XP0);
      if (el("ea-scene")) el("ea-scene").onclick = () => { place = arrive || solo ? m.photo : ""; location.hash = "#orchestre"; };
      if (el("ea-suiv")) el("ea-suiv").onclick = () => { set("ludo-niv:" + j.id, String(E.niv + 1)); rendre(); }; };
  }

  /* ---------- L'orchestre : la scène, et la musique que les musiciens présents jouent vraiment ---------- */
  function vueOrchestre() {
    const O = orchestre(), n = O.filter(m => m.la).length;
    return `<div class="ea-orc"><h1 class="ea-t">Ton orchestre</h1><div class="ea-scene">${O.map((m, i) => `<button type="button" data-m="${i}" class="${m.la ? "la" : ""}${m.solo ? " solo" : ""}${m.photo === place ? " neuf" : ""}" style="left:${m.x}%;top:${m.y}%${m.la ? `;background-image:url(${photo(m)})` : ""}" aria-label="${m.la ? esc(m.nom) : "Place libre : " + esc(m.j.titre)}"></button>`).join("")}<span>Toi, au pupitre</span></div>${window.PHOTOS && PHOTOS.orchestre ? `<a class="ea-credit" href="${esc(PHOTOS.orchestre[2])}" target="_blank" rel="noopener">Photo\u00a0: ${esc(PHOTOS.orchestre[1])}, recolorée</a>` : ""}
      <div class="ea-corps"><p id="ea-dit" aria-live="polite">${n ? n === O.length ? "Ton orchestre est au complet. Dirige-le !" : `${nb(n, "musicien")} sur ${O.length}. Touche un musicien pour l'entendre, ou une place libre pour savoir comment la remplir.` : "La salle attend ses musiciens. Réussis un jeu, et le premier arrive."}</p><div id="ea-act"></div>${n ? `<button type="button" class="ea-gros" id="ea-joue">Écouter</button>` : `<a class="ea-gros" href="#ludo-${(prochainJeu(classe()) || {}).id}">Trouver le premier</a>`}</div></div>`;
  }
  /* « Hymne à la joie », Beethoven, 9e symphonie (1824, domaine public) : huit mesures. Hauteurs MIDI, temps, durée. */
  const BPM = 116, T = 60 / BPM, R1 = [66, 66, 67, 69, 69, 67, 66, 64, 62, 62, 64, 66], suite = (L, t0) => L.map((m, i) => [m, t0 + i, 1]);
  const CHANT = [...suite(R1, 0), [66, 12, 1.5], [64, 13.5, .5], [64, 14, 2], ...suite(R1, 16), [64, 28, 1.5], [62, 29.5, .5], [62, 30, 2]];
  const ACC = [[0, "D"], [4, "A"], [8, "D"], [12, "A"], [16, "D"], [20, "A"], [24, "D"], [28, "A", 2], [30, "D", 2]], BAS = { D: 50, A: 45 }, TENUE = { D: [62, 66], A: [61, 64] }, ARP = { D: [50, 57, 62, 66], A: [45, 52, 57, 61] };
  const TIERCE = { 66: 62, 67: 64, 69: 66, 64: 61, 62: 57 };
  function partie(m, solo) {
    const d = m.dec; if (solo && !/chant|tierce/.test(m.role) && ["basse", "tenue", "arpege"].includes(m.role)) return CHANT.map(([n, t, l]) => [n + (m.role === "arpege" ? 0 : m.role === "basse" ? d - 12 : -12), t, l]);
    if (m.role === "chant") return CHANT.map(([n, t, l]) => [n + d, t, l]);
    if (m.role === "tierce") return CHANT.map(([n, t, l]) => [solo ? n : TIERCE[n], t, l]);
    if (m.role === "basse") return ACC.flatMap(([t, a, l]) => l ? [[BAS[a] + d, t, l]] : [[BAS[a] + d, t, 2], [BAS[a] + d, t + 2, 2]]);
    if (m.role === "tenue") return ACC.flatMap(([t, a, l]) => TENUE[a].map(n => [n + d, t, l || 4]));
    if (m.role === "arpege") return ACC.flatMap(([t, a, l]) => Array.from({ length: (l || 4) * 2 }, (_, i) => [ARP[a][i % 4] + (i % 8 > 3 ? 12 : 0), t + i / 2, 1]));
    if (m.role === "timbales") return ACC.flatMap(([t, a, l]) => l ? [[a === "D" ? 50 : 45, t, 1]] : [[a === "D" ? 50 : 45, t, 1], [45, t + 3, 1]]);
    const F = { caisse: [0, 1, 1.5, 2, 3, 3.5], cymbales: [], triangle: [1, 3], basque: [0, 2, 2.5, 3], grosse: [0], castagnettes: [.5, 1, 2.5, 3], tamtam: [], blocs: [0, 1, 1.5, 2.5, 3], fouet: [3] }[m.role];
    if (m.role === "cymbales" || m.role === "tamtam") return [[0, m.role === "tamtam" ? 30 : 0, 1], [0, m.role === "tamtam" ? 30 : 16, 1], [0, 30, 1]].slice(m.role === "tamtam" ? 2 : 0);
    return Array.from({ length: 8 }, (_, b) => F.map(x => [0, b * 4 + x, .5])).flat();
  }
  const FORCE = { chant: .34, tierce: .24, basse: .3, tenue: .13, arpege: .26, timbales: .45, caisse: .16, cymbales: .2, triangle: .16, basque: .16, grosse: .35, castagnettes: .2, tamtam: .3, blocs: .2, fouet: .18 };
  let CHEF = null;
  function note(m, midi, t, duree, force) {
    const c = BANQUE.cat.filter(e => e.i === m.son && BANQUE.tampons[e.id]); if (!c.length) return;
    const f = midi ? 440 * 2 ** ((midi - 69) / 12) : 0, e = f ? c.reduce((a, b) => Math.abs(Math.log2(f / b.f)) < Math.abs(Math.log2(f / a.f)) ? b : a) : c[Math.floor(c.length / 2)], B = BANQUE.tampons[e.id];
    const s = suivre(AC.createBufferSource()), g = AC.createGain(), p = AC.createStereoPanner ? AC.createStereoPanner() : null; s.buffer = B.buf; s.playbackRate.value = f ? f / e.f : 1;
    const tenu = f && e.a, bout = tenu ? t + duree * .94 : t + Math.min(B.buf.duration, f ? Math.max(duree, 1.2) : 3);
    if (tenu && duree > e.b) { s.loop = true; s.loopStart = B.off + e.a; s.loopEnd = B.off + e.b; }
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(force, t + .012); g.gain.setValueAtTime(force, bout); g.gain.setTargetAtTime(0, bout, .07);
    s.connect(g); if (p) { p.pan.value = (m.x - 50) / 62; g.connect(p); p.connect(MASTER); } else g.connect(MASTER);
    s.start(t, B.off); s.stop(bout + .5); FIN_SONS = Math.max(FIN_SONS, bout + .5);
  }
  async function jouerMusique(plan, info) {   // plan : [[musicien, notes, départ en temps, force, solo]]
    const jeton = CHEF = {}; deverrouiller(); toutArreter(); const b = el("ea-joue"); if (b) { b.setAttribute("aria-busy", "true"); b.textContent = "Les musiciens s'installent"; }
    await chargerInstruments(new Set(plan.map(x => x[0].son))); if (CHEF !== jeton || !document.querySelector(".ea-scene")) return;
    if (b) { b.removeAttribute("aria-busy"); b.textContent = "Arrêter"; } const t0 = audio().currentTime + .15, O = orchestre();
    let bout = 0; plan.forEach(([m, N, dep, vol]) => { const deb = Math.min(...N.map(x => x[1])), f = Math.max(...N.map(x => x[1] + x[2])); bout = Math.max(bout, dep + f);
      N.forEach(([n, t, l]) => note(m, n, t0 + (dep + t) * T, l * T, vol));
      const s = document.querySelector(`.ea-scene [data-m="${O.findIndex(x => x.photo === m.photo)}"]`); if (s) { const allume = on => { if (CHEF === jeton) s.classList.toggle("joue", on); }; setTimeout(() => allume(true), (dep + deb) * T * 1000 + 150); setTimeout(() => allume(false), (dep + f) * T * 1000 + 150); } });
    (info || []).forEach(([t, x]) => setTimeout(() => { if (CHEF === jeton && el("ea-dit")) el("ea-dit").textContent = x; }, t * T * 1000 + 150));
    setTimeout(() => { if (CHEF === jeton) arreter(); }, bout * T * 1000 + 900);
  }
  function arreter() { CHEF = null; toutArreter(); document.querySelectorAll(".ea-scene .joue").forEach(x => x.classList.remove("joue")); const b = el("ea-joue"); if (b) { b.removeAttribute("aria-busy"); b.textContent = "Écouter"; } }
  const phrase = (N, a, b) => N.filter(x => x[1] >= a && x[1] < b).map(([n, t, l]) => [n, t - a, l]);
  function tutti() {
    const O = orchestre().filter(m => m.la), S = O.filter(m => m.solo && !/caisse|cymbales|triangle|basque|grosse|castagnettes|tamtam|blocs|fouet|timbales/.test(m.role)).slice(0, 3), plan = [], info = [], k = 1 / Math.sqrt(Math.max(1, O.length / 5));
    S.forEach((m, i) => { plan.push([m, phrase(partie(m, true), 0, 16), i * 16, .42]); info.push([i * 16, `Solo : ${m.nom.toLowerCase()}.`]); });
    const dep = S.length * 16, chante = O.some(m => /chant/.test(m.role)), guide = chante ? null : O.find(m => ["tierce", "tenue", "basse", "arpege"].includes(m.role));   // sans instrument aigu, un autre porte la mélodie
    O.forEach(m => plan.push([m, partie(m, m === guide), dep, (m === guide ? .4 : FORCE[m.role]) * k])); info.push([dep, `Tout l'orchestre joue l'Hymne à la joie de Beethoven, avec ${nb(O.length, "musicien")}.`]);
    return jouerMusique(plan, info);
  }

  /* ---------- Explorer ---------- */
  function vueExplorer() {
    const k = classe(), [, i] = semaine(k), L = [[`${k}-1`, "Mes cours", "Toutes les séances de l'année", `#cours-${k}`], [`${k}-3`, "Réviser", "Quiz, fiches et critères", `#reviser-${k}`], ["monde", "L'Atlas", "Les musiques du monde et leurs histoires", D.atlas],
      ["instruments", "Écouter", "Les œuvres, les partitions et la chorale", "#ecouter"], ["son", "Le labo", "Thérémine, dessin, pistes, synthé : tous les outils", "#labo"]]; if (PORTES.actif()) L.unshift(["oreille", "Se perdre", "Des musiques, des questions, des choses à inventer", "#escales"]);
    return `<div class="ea-tete"><h1 class="ea-t">Explorer</h1><button type="button" class="ea-cherche" id="ea-cherche">Rechercher</button></div><div class="ea-portes">${L.map(([f, t, d, u]) => `<a href="${esc(u)}"><i style="background-image:url(${img(f)})"></i><span><b class="ea-t">${t}</b>${d}</span></a>`).join("")}</div>
      <p class="ea-pied"><a href="#semaine-${i}">Toutes les semaines</a><a href="#guide">Le guide du site</a><a href="#parcours">Garder ma progression</a><a href="#changer-classe">Changer de classe</a></p>`;
  }

  /* ---------- Le cadre : les cinq rubriques tout en haut, avec leurs icônes (28/12/2026), puis la ligne de l'élève ---------- */
  const VUES = { aujourdhui: vueAujourdhui, jouer: () => vueJouer(), chemin: vueChemin, orchestre: vueOrchestre, explore: vueExplorer, parcours: vueParcours2, escales: () => PORTES.vueToutes(), siecle: () => SIECLE.vue() };
  const vue = v => VUES[v] || RENTREE.vue(v) || PAGES.vue(v) || (/^jeux-/.test(v) && AFFICHES.some(a => "jeux-" + a[0] === v) ? () => vueJouer(v.slice(5)) : /^escale-/.test(v) && PORTES.E[v.slice(7)] ? () => PORTES.vueEscale(v.slice(7)) : v === "enseignant" && window.ESPACE_PROF ? () => ESPACE_PROF.vue() : null);
  /* L'onglet allumé : la rubrique du site en ligne (navigation.py), pour que chaque page reste là où l'élève la connaît. */
  const onglet = v => FIL.depuis() && !FIL.SEANCE.test(v) ? "cours" : /^(aujourdhui|semaine|fete|explore|revision)/.test(v) ? "aujourdhui" : /^(jouer|jeux-|ludo|orchestre|jeu-|chemin|parcours|classiques)/.test(v) ? "jouer" : PAGES.outilDe(v) || /^labo/.test(v) ? "labo" : /^(escale|siecle)/.test(v) ? "ecouter" : ({ semaine: "aujourdhui" })[rubriqueDe(v)] || rubriqueDe(v);
  const parentDe = (v, on) => { let m; return /^revision-/.test(v) ? "revision" : /^(ludo-|orchestre|chemin|parcours)/.test(v) ? "jouer" : /^fiche-/.test(v) ? "fiches" : /^theme-/.test(v) ? "themes" : /^fils-/.test(v) ? "fils" : /^resonancias-/.test(v) ? "resonancias" : (m = v.match(/^(?:seance|quiz)-([3-6]e)-(\d+)/)) ? `cours-${m[1]}-${m[2]}` : (m = v.match(/^pratiquer-([3-6]e)-(?!atelier)/)) ? "pratiquer-" + m[1] : on; };
  const adresse = v => ({ semaine: "aujourdhui", galaxie: "jouer", plus: "explore" })[v] || PAGES.adresse(v);
  function brancher(v) {
    PORTES.brancher(v); RENTREE.brancher(v); SIECLE.brancher(v); PAGES.brancher(v);
    if (v === "orchestre") {
      const O = orchestre(), b = el("ea-joue"); if (b) b.onclick = () => CHEF ? arreter() : tutti();
      document.querySelectorAll(".ea-scene [data-m]").forEach(x => x.onclick = () => { const m = O[+x.dataset.m], o = jeuOuvert(m.j, classe()), f = !o && ouvertureDe(m.j, classe()); arreter();
        const perc = /caisse|cymbales|triangle|basque|grosse|castagnettes|tamtam|blocs|fouet|timbales/.test(m.role);
        el("ea-dit").textContent = m.la ? `${m.nom}${m.solo ? ", soliste" : ""}. Tu as réussi « ${m.j.titre} »${m.solo || m.j.moteur.niveaux.length < 2 ? "." : ". Réussis le niveau 2 pour un solo."}` : o ? `Place libre. Réussis « ${m.j.titre} » pour la remplir.` : `Place libre. Son jeu s'ouvre avec la séance du ${jourMois(D.niveaux[classe()].calendrier.find(e => e.seq === f.seq && e.num === f.num).date)}.`;
        el("ea-act").innerHTML = o ? `<a class="ea-lien" href="#ludo-${m.j.id}">${m.la ? "Rejouer" : "Jouer"}\u00a0: ${insec(m.j.titre)}</a>` : "";
        if (m.la) jouerMusique([[m, perc ? phrase(partie(m), 0, 16).length ? phrase(partie(m), 0, 16) : [[0, 0, 1]] : phrase(partie(m, true), 0, 16), 0, .42]]); });
      if (place) { const m = O.find(x => x.photo === place); if (m) el("ea-dit").textContent = m.solo ? `${m.nom}, soliste. Écoute son solo.` : `${m.nom}\u00a0: bienvenue dans l'orchestre.`; place = ""; }
    }
    { const b = el("ea-auhasard"); if (b) b.onclick = () => { const L = orchestre().filter(m => !m.la), M = L.length ? L : orchestre(); location.hash = "#ludo-" + M[Math.floor(Math.random() * M.length)].j.id; }; }
    if (v === "explore") el("ea-cherche").onclick = () => { const b = el("rch-b"); if (b) b.click(); };
  }
  /* Traits droits et angles nets, comme le reste du site : un calendrier, un livre ouvert, un casque, un triangle de lecture, trois curseurs. */
  const ICONES = { aujourdhui: '<path d="M4 6h16v14H4zM4 10.5h16M8.5 3v5M15.5 3v5"/><path class="plein" d="M7.5 13.5h4v3.5h-4z"/>', cours: '<path d="M12 6.5 4 4.5v13l8 2.5 8-2.5v-13zM12 6.5V20"/>', ecouter: '<path d="M4 15v-2.5a8 8 0 0 1 16 0V15"/><path class="plein" d="M3 14h5v7H3zM16 14h5v7h-5z"/>', jouer: '<path class="plein" d="M6 3.5 20.5 12 6 20.5z"/>', labo: '<path d="M6 3v18M12 3v18M18 3v18"/><path class="plein" d="M3.5 13h5v4h-5zM9.5 6h5v4h-5zM15.5 14.5h5v4h-5z"/>' };
  function cadre(v) {
    FIL.passer(v); document.documentElement.classList.add("espace"); if (!v.startsWith("orchestre")) CHEF = null; PORTES.stop();
    { const s = /^seance-([3-6]e)-(\d+)-(\d+)$/.exec(v); if (s) { el("app").insertAdjacentHTML("beforeend", PORTES.apresSeance(s[1], s[2], s[3])); PORTES.brancherHasard(); } }
    document.body.dataset.ecran = vue(v) || /^ludo-/.test(v) ? "ea" : "site"; document.body.classList.toggle("ea-noir", ARCADE.est(v)); document.body.classList.toggle("ea-arc", ARCADE.est(v));
    let h = el("ea-haut"), n = el("ea-nav"), fa = el("ea-fil");
    if (!h) { h = document.createElement("header"); h.id = "ea-haut"; el("app").before(h); fa = document.createElement("nav"); fa.id = "ea-fil"; fa.setAttribute("aria-label", "Fil d'Ariane"); h.after(fa); n = document.createElement("nav"); n.id = "ea-nav"; n.setAttribute("aria-label", "Rubriques"); h.before(n); }
    const k = classe(), racine = ["aujourdhui", "revision", "jouer", "cours", "ecouter", "labo"].includes(v) || /^labo-(?!code)/.test(v) || /^cours-[3-6]e$/.test(v) || /^jeux-/.test(v), O = orchestre(k), L = O.filter(m => m.la), on = onglet(v), [e] = semaine(k);
    const parent = parentDe(v, on);
    if (document.body.dataset.ecran === "site") PAGES.habiller(v); PAGES.credits(); FIL.ranger(v); FIL.revenir(v);
    fa.hidden = racine && !/^jeux-/.test(v); fa.innerHTML = fa.hidden ? "" : `<ol>${FIL.html(v, on, parent)}</ol>`;
    h.innerHTML = `<b class="ea-k">${k}</b>`
      + (v === "orchestre" ? `<span>${L.length} sur ${O.length}</span>` : `<span class="ea-droite">${stats()}<button type="button" class="ea-loupe" id="ea-loupe" aria-label="Rechercher"></button></span>`);
    { const b = el("ea-loupe"); if (b) b.onclick = () => { const x = el("rch-b"); if (x) x.click(); }; if (v === "chemin" && el("ea-ici")) setTimeout(() => el("ea-ici") && el("ea-ici").scrollIntoView({ block: "start" }), 60); }
    n.innerHTML = [["aujourdhui", "Semaine"], ["cours", "Cours"], ["ecouter", "Écouter"], ["jouer", "Jouer"], ["labo", "Labo"]].map(([u, t]) => `<a href="#${u}"${u === on ? ' aria-current="page"' : ""}><svg viewBox="0 0 24 24" aria-hidden="true">${ICONES[u]}</svg><span>${t}</span></a>`).join("");
    BUREAU.sous(v, on, k, false, h);
  }
  return { imgJeu, semaine, fete, maj, vue, adresse, brancher, cadre, vueJeu, manche, fin, orchestre, partie, note, MUSICIENS };
})();
