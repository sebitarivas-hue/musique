/* Cours, Écouter et Labo dans le nouvel espace élève (demande de Sébastien du 27/12/2026 : « refais le Labo, Écouter et Cours pareil »).
   Tout ce que montraient les anciennes pages est encore là : mêmes liens, mêmes textes, mêmes outils selon la classe. Seule l'image change : de vraies photos à la place des dessins.
   Chargé avant espace.js ; les fonctions de la page (D, esc, insec, ecoute, vocabHtml…) ne servent qu'au moment de l'affichage. */
window.PAGES = (() => {
  const J = n => "jeux/" + n, P = n => "photos/" + n, NIVX = "[3-6]e", COUL = [["#4658FF", "#fff"], ["#D6FF00", "#11110F"], ["#0b6d5a", "#fff"], ["#FFC400", "#11110F"], ["#FF5638", "#11110F"]];
  const fond = f => `background-image:url(${window.PBASE || "espace/"}${f}.jpg)`, k0 = () => maClasse() || defautNiv(), faits = () => jeu().faits || {};
  /* ---------- Une photo par page ---------- */
  const LABO = { "@sonora_orchestre": J("orchestre"), ensembles: P("bigband"), "@sonora_timbre": J("timbre-quiz"), "pratiquer-{k}-atelier": J("frequence"), "@sonora_decouverte": J("pluck-nappe"), resonancias: P("gamelan"), "@sonora_harmonie": P("basse8"), "@sonora_pistes": P("ison"), "@sonora_studio": P("reglages"), "@sonora_synthe": "3e-3",
    "@sonora_science": P("onde"), "@sonora_library": P("disque"), "@sonora_academy": P("daisy"), "@sonora_code": P("robots"), faust: "3e-3" };
  const ECOUTER = { "pratiquer-{k}": J("phonographe"), themes: J("quiz-trajets"), "@atlas": J("quiz-lieux"), chorale: P("bulgares"), choeur: P("canon"), ensembles: P("bigband"), oeuvres: P("egmont") };
  const RUB = { jeux: "oreille", oeuvres: "instruments", partitions: P("neumes"), sons: P("disque"), playlist: P("bts"), atelier: J("frequence") };
  const FICHES = { parametres: P("reglages"), nuances: J("nuances"), tempo: J("pulsation"), figures: J("compose-rythme"), plans: J("superposition"), instruments: J("quelle-famille"), voix: J("quelle-voix"), formes: J("refrain"), gammes: J("clavier"), ecoute: J("phonographe"), lexique: J("quiz-mots"),
    origines: "6e-1", notation: P("hourrite"), histoire: J("quiz-ordre"), physique: P("onde"), objet_sonore: P("henry"), maths: P("corde"), spiritualite: P("organum"), eglise_catholique: J("jeu-organum"), judaisme: P("judaisme"), islam: P("qawwali"), hindouisme: P("hindouisme"), sikhisme: P("sikhisme"),
    bouddhisme: P("bouddhisme"), protestantisme: P("gospel"), orthodoxie: P("orthodoxie"), afrique_diaspora: P("gnawa"), peuples_autochtones: P("himene"), asie_orientale: P("gagaku") };
  const FILS = { danse: J("leitmotiv"), cinema: P("chihiro"), litterature: P("motsmusique"), arts: P("dessine"), physique: P("onde"), maths: P("corde"), spiritualite: P("organum") };
  const CHERCHER = k => [[`#reviser-${k}`, "Réviser", "Les critères et les quiz", J("quiz-ordre")], ["#fiches", `Les ${Object.keys(D.fiches).length} fiches de notions`, "Tout le programme", P("collecte")], ["#projets", "Projets de l'année", "La planche en groupe", P("swingle")], ["#sortie", "La sortie de l'année", "", J("quiz-cours")],
    ["#vocabulaire", "Le vocabulaire pour classer", "", J("quiz-mots")], ["#fils", "Les passerelles", "Danse, cinéma, littérature, sciences", J("leitmotiv")]];
  /* La photo d'une page de l'ancien habillage : elle prend place dans son en-tête. */
  function photoDe(v) {
    let m;
    if ((m = v.match(new RegExp(`^(?:seance|seq|quiz|cours)-(${NIVX})-(\\d+)`)))) return `${m[1]}-${m[2]}`;
    if ((m = v.match(new RegExp(`^pratiquer-${NIVX}(?:-(\\w+))?$`)))) return RUB[m[1]] || J("phonographe");
    if ((m = v.match(/^fiche-(.+)$/))) return FICHES[m[1]] || "scene";
    if ((m = v.match(/^fils-(.+)$/))) return FILS[m[1]] || J("leitmotiv");
    if ((m = v.match(/^theme-(.+)$/))) { const r = D.parcoursThemes.religions.find(x => x[1] === m[1]); return r && FICHES[r[0]] || J("quiz-trajets"); }
    if (/^reviser/.test(v)) return J("quiz-ordre"); if (/^resonancias/.test(v)) return P("gamelan"); if (/^chorale/.test(v)) return P("bulgares"); if (/^choeur/.test(v)) return P("canon"); if (v === "oeuvres") return P("egmont"); if ((m = v.match(/^ensemble-(.+)$/)) && window.enPhoto && enPhoto(m[1])) return enPhoto(m[1]); if (/^ensemble/.test(v)) return P("bigband"); if (/^projets/.test(v)) return P("swingle");
    if (/^faust/.test(v)) return ({ matieres: P("onde"), ateliers: P("reglages"), comprendre: P("corde"), bibliotheque: P("disque"), ressources: P("robots") })[(v.match(/^faust-(\w+)/) || [])[1]] || "3e-3"; if (/^(jeu-|classiques)/.test(v)) return "oreille"; if (/^fete/.test(v)) return P("starwars");
    return { fiches: P("collecte"), themes: J("quiz-trajets"), fils: J("leitmotiv"), vocabulaire: J("quiz-mots"), sortie: J("quiz-cours"), "seance-accueil": P("orchestre") }[v] || (/^option/.test(v) ? P("saisons") : P("orchestre"));
  }
  /* ---------- Morceaux communs ---------- */
  const tuile = ([href, titre, txt, photo], i, plus) => `<a class="ea-tuile${plus && plus.cl || ""}" href="${esc(href)}"${plus && plus.at || ""} style="--c:${COUL[i % 5][0]};--k:${COUL[i % 5][1]}"><i style="${fond(photo)}"></i>${plus && plus.mot ? `<small>${plus.mot}</small>` : ""}<b class="ea-t">${insec(titre)}${txt ? `<em>${insec(txt)}</em>` : ""}</b></a>`;
  const mur = (L, at, une) => `<div class="ea-mur${L.length % 2 ? " impair" : ""}${L.length === 3 ? " trois" : at ? "" : " plein"}">${L.map((x, i) => tuile(x, i, at ? { at: at(x), cl: une && !i ? " grande" : "" } : null)).join("")}</div>`;
  const ligne = (href, t, s, photo) => `<a href="${esc(href)}"><i style="${fond(photo)}"></i><span><b class="ea-t">${insec(t)}</b>${s ? insec(s) : ""}</span></a>`;
  const lienDe = (h, k) => h[0] === "@" ? D[h.slice(1)] || "" : "#" + h.replace("{k}", k);
  const listeDe = (id, k) => D.nav.carrefours[id][2].filter(x => (x[3] === "tous" || x[3] === "eleve") && peut((D.nav.classeMin || {})[x[0]]) && lienDe(x[0], k)).map(x => [lienDe(x[0], k), x[1], x[2], (id === "labo" ? LABO : ECOUTER)[x[0]] || "scene"]);

  /* La notion musicale d'abord : son nom, ce qu'elle veut dire, ce qu'on entend dans les œuvres, les mots à connaître (outils/notions_entendre.py). */
  const court = o => { const m = o.split(/ \(|, (?=\d|extrait|vers )/)[0]; return m.length > 54 ? m.split(",")[0] : m; };
  const notion = (f, n, h = "h2") => `<div class="ea-no"><small>La notion à comprendre</small><${h} class="ea-t">${insec(f.notion)}</${h}><p class="ea-no-p">${insec(f.phrase)}</p><dl>${f.entendre.slice(0, n).map(([o, q]) => `<div><dt>${insec(court(o))}</dt><dd>${insec(q)}</dd></div>`).join("")}</dl><p class="ea-mots">${f.mots.map(m => `<span>${insec(m)}</span>`).join("")}</p><p class="ea-bo"><b>Au programme, ${insec(f.bo[2])}. ${insec(f.bo[0])}.</b> «\u00a0${insec(f.bo[1])}\u00a0»</p></div>`;
  /* ---------- Cours : l'année, une grande photo par séquence ---------- */
  function vueCours(k) {
    const n = D.niveaux[k], [e] = ESPACE.semaine(k), cur = e.seq || 0, F = faits();
    return `<div class="ea-heros ea-heros-an" style="${fond(`${k}-${cur || 1}`)}"><h1 class="ea-t"><span>Cours de ${k.replace("e", '<i class="ea-min">e</i>')}</span></h1></div><p class="ea-intro">${insec(n.intro)}</p>
      <h2 class="ea-t ea-famille">Cinq notions à comprendre</h2><ol class="ea-cinq">${n.sequences.map((s, i) => { const f = filDe(k, i + 1); return f ? `<li><a href="#cours-${k}-${i + 1}"><b class="ea-t" aria-hidden="true">${i + 1}</b><span><strong>${insec(f.notion)}</strong>${insec(f.bo[0])}</span></a></li>` : ""; }).join("")}</ol>
      <p class="ea-bo ea-bo-an">Programme officiel d'éducation musicale, ${k === "6e" ? "cycle 3" : "cycle 4"}, Bulletin officiel n° 31 du 30 juillet 2020.</p>
      <h2 class="ea-t ea-famille">L'année, séquence par séquence</h2><ol class="ea-annee">${n.sequences.map((s, i) => { const f = filDe(k, i + 1), N = n.contenus[i].seances.length, lu = n.contenus[i].seances.filter((_, x) => F[`seance:${k}-${i + 1}-${x + 1}`]).length;
        return `<li><a href="#cours-${k}-${i + 1}"><i style="${fond(`${k}-${i + 1}`)}"></i><b class="ea-num ea-t" aria-hidden="true">${i + 1}</b>${cur === i + 1 ? "<small>En ce moment</small>" : ""}<span class="ea-annee-t"><b class="ea-t">${insec(s.titre)}</b></span></a>${f ? notion(f, 3, "h3") : ""}<div class="ea-annee-t">${s.accroche ? `<p><b>Pour situer.</b> ${insec(s.question)} ${insec(s.accroche)}</p>` : `<p><b>Pour situer.</b> ${insec(s.question)}</p>`}<p class="ea-fin2">${insec(PER[s.periode])}, ${N} séances${lu ? `, ${lu} déjà ${lu > 1 ? "lues" : "lue"}` : ""}. Un chant\u00a0: ${insec(s.chant)}.</p></div></li>`; }).join("")}</ol>
      <h2 class="ea-t ea-famille">Pour réviser et chercher</h2>${mur(CHERCHER(k))}
      <p class="ea-pied ea-pied2">${pdf(`Plan_${k}_eleves_parents.pdf`, "Le plan de l'année")}</p>`;
  }
  /* Une séquence : la page de cours et la page « Toute la séquence » disaient la même chose, elles n'en font plus qu'une. */
  function vueSequence(k, a) {
    const n = D.niveaux[k], s = n.sequences[a - 1], c = n.contenus[a - 1], F = faits(), dates = {}, f = filDe(k, a), fiches = f ? (f.fiches || []).filter(x => D.fiches[x]) : [];
    n.calendrier.forEach(e => { if (e.type === "seance" && e.seq === a) dates[e.num] = e.semaine; });
    const ev = listeSeances(k).find(e => e.seq === a && estEval(k, e.seq, e.num)), N = D.projets.niveaux[k], projet = N && N.seq === a;
    const bloc = (id, t, h) => `<section class="ea-s"${id ? ` id="${id}"` : ""}><h2 class="ea-t">${t}</h2>${h}</section>`;
    return `<div class="ea-heros" style="${fond(`${k}-${a}`)}"><h1 class="ea-t"><span>${insec(s.titre)}</span></h1></div>
      <div class="ea-corps"><p class="ea-grande">${insec(s.question)}</p>${s.accroche ? `<p><b>Pour situer.</b> ${insec(s.accroche)}</p>` : ""}</div>
      ${f ? `<section class="ea-s ea-notion2">${notion(f, 9)}${fiches.map(x => `<a class="ea-fiche" href="#fiche-${x}">La fiche\u00a0: ${insec(D.fiches[x].titre)}</a>`).join("")}</section>` : ""}
      <div class="ea-moities"><div>
      ${bloc("p-seances", "Les séances", `<ol class="ea-seances">${c.seances.map((se, j) => `<li><a href="#seance-${k}-${a}-${j + 1}"><b class="ea-t">${j + 1}</b><span>${insec(se.objectif)}${dates[j + 1] ? `<small>Semaine du ${esc(dates[j + 1])}</small>` : ""}</span>${F[`seance:${k}-${a}-${j + 1}`] ? '<em class="ea-lu">Lue</em>' : ""}</a></li>`).join("")}</ol>`)}
      ${bloc("p-ecouter", "Les œuvres", `<div class="ea-ecoute">${s.oeuvres.filter(o => !/^Pour aller plus loin/.test(o)).slice(0, 3).map(o => ecoute(o, o)).join("")}</div>`)}
      ${bloc("p-chanter", "Le chant", `<p>${insec(s.chant)}</p>`)}
      </div><div>
      ${bloc("", "Ce que j'apprends", `<ul>${c.objectifs.map(o => `<li>${insec(o)}</li>`).join("")}</ul>`)}
      <section class="ea-s" id="p-retenir"><h2 class="ea-t">Je dois savoir</h2><div class="ea-voc">${vocabHtml(k, a, s.vocabulaire)}</div><h2 class="ea-t ea-t2">Je retiens</h2><div class="ea-trace">${c.trace.map(t => `<p>${insec(t)}</p>`).join("")}</div></section>
      </div></div>
      ${pistesHtml(fiches, JSON.stringify(c))}<section class="ea-s ea-eval"><h2 class="ea-t">Évaluation${ev ? `, semaine du ${esc(ev.semaine)}` : ""}</h2><p>${insec(c.eval.consigne)}</p><a class="ea-gros" href="#quiz-${k}-${a}">S'entraîner au quiz</a><a class="ea-lien" href="#reviser-${k}">Critères de réussite</a></section>
      ${projet ? `<div class="ea-portes">${ligne("#projets", "Projet de l'année", `La planche en groupe. Sujet libre, choisi par le groupe. Présentation en cinq minutes avec un extrait d'une minute, en séance ${Object.keys(N.etapes).find(x => N.etapes[x] === "presenter")}. Consignes, rôles et grille.`, P("swingle"))}</div>` : ""}
      <p class="ea-avance">${a > 1 ? `<a href="#cours-${k}-${a - 1}">Séquence ${a - 1}</a>` : "<span></span>"}<a href="#cours-${k}">Toute l'année</a>${a < n.sequences.length ? `<a href="#cours-${k}-${a + 1}">Séquence ${a + 1}</a>` : "<span></span>"}</p>`;
  }

  /* ---------- Écouter ---------- */
  function vueEcouter() {
    const [, txt] = D.nav.carrefours.ecouter, L = [...listeDe("ecouter", k0()), ...(PORTES.actif() ? [["#escales", "Se perdre", "Des musiques, des questions, des choses à inventer.", P("desert")]] : []), ...(k0() === "3e" ? [["#siecle", "Le siècle en trois chemins", "De Schoenberg à Grisey, du phonographe à l'ordinateur, du spiritual au rap.", P("theremin")]] : [])];
    return `<h1 class="ea-t ea-mur-t">Écouter</h1><p class="ea-intro">${insec(txt)}</p><div class="ea-mur ea-larges">${L.map((x, i) => tuile(x, i, { cl: i ? "" : " grande" })).join("")}</div>`;
  }
  function vueRubriques(k) {   // Les écoutes de la classe : les mêmes rubriques, sans le doublon (la ludothèque et les jeux de son mènent tous deux à Jouer)
    const L = [[`#pratiquer-${k}-oeuvres`, "Les œuvres de la classe", "Les écoutes du cours, séquence par séquence, avec leurs questions.", RUB.oeuvres], [`#pratiquer-${k}-partitions`, "Partitions à suivre", `${Object.keys(D.partitions).length} mélodies : la note jouée s'allume.`, RUB.partitions],
      [`#pratiquer-${k}-sons`, "Sonothèque", `${Object.keys(D.sons).length} exemples sonores, rangés par thème.`, RUB.sons], [`#pratiquer-${k}-playlist`, "Échos d'aujourd'hui", "Chanson française, musiques d'Amérique latine et du monde, pop et rock qui répondent au cours.", RUB.playlist],
      ["#jouer", "Les jeux", "La ludothèque, les jeux de son et les classiques.", RUB.jeux], [`#pratiquer-${k}-atelier`, "Atelier sonore", "Fabrique ta musique : les paramètres du son, un beat lab, un nuage de grains, et en 3e un synthé. Chaque classe a le sien.", RUB.atelier]];
    return `<h1 class="ea-t ea-mur-t">Les écoutes de la ${k}</h1><p class="ea-intro">Pas de son\u00a0? Monte le volume et, sur iPhone, vérifie que le bouton silencieux sur le côté n'est pas activé.</p>${mur(L)}`;
  }

  /* ---------- Labo : tous les outils, rangés par ce qu'on fait (navigation.py, OUTILS). En haut, l'index : chaque outil par son nom, à un seul clic. ---------- */
  const COUL_LABO = { jouer: ["#FF5638", "#11110F"], dessiner: ["#11110F", "#D6FF00"], composer: ["#D6FF00", "#11110F"], fabriquer: ["#4658FF", "#fff"], explorer: ["#FFC400", "#11110F"], mesurer: ["#0f6b5c", "#F5F5E9"] };
  /* [[id, verbe, phrase, [[lien, nom, texte, photo]]]] ; ce que le Labo proposait et qui n'est pas dans la liste va dans « Explorer » : rien ne se perd. */
  function outils(k) {
    const T = listeDe("labo", k), G = D.nav.outils.map(([id, v, t, L]) => [id, v, t, L.filter(x => /^escale-/.test(x[0]) ? PORTES.E[x[0].slice(7)] : lienDe(x[0], k)).map(([a, n, d, ph]) => [lienDe(a, k), n, d, ph])]), vus = new Set(G.flatMap(g => g[3].map(x => x[0])));
    G[G.length - 1][3].push(...T.filter(x => !vus.has(x[0]))); return G;
  }
  /* Une seule liste (28/12/2026, Sébastien : « le menu du labo est redondant ») : les cinq verbes restent en haut de l'écran, chaque outil n'apparaît qu'une fois, avec sa photo. */
  const verbes = G => `<nav class="ea-verbes" aria-label="Que veux-tu faire ?">${G.map(([g, v, , X]) => `<a href="#labo-${g}" data-verbe="${g}" style="--c:${COUL_LABO[g][0]};--k:${COUL_LABO[g][1]}"><b>${v}</b><small>${X.length}</small></a>`).join("")}</nav>`;
  const brancherVerbes = r => { const n = document.getElementById("ea-nav"), h = n && n.offsetHeight || 0; r.style.setProperty("--barre-h", h + "px"); r.querySelectorAll("[data-verbe]").forEach(a => a.addEventListener("click", e => { const s = document.getElementById("labo-" + a.dataset.verbe); if (!s) return; e.preventDefault(); s.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); history.replaceState(history.state, "", "#labo-" + a.dataset.verbe); })); };
  /* Le même mur chez le professeur, avec une famille de plus : mesurer et programmer (SONORA, réservé aux enseignants et au lycée). */
  function laboProf(k, grille) {
    const C = D.nav.carrefours.labo[2].filter(x => lienDe(x[0], k)), dans = new Set(D.nav.outils.flatMap(g => g[3].map(x => x[0]))), car = ([a, n, d, ph]) => `<a class="car-t"${ph ? ` data-ph="${ph}"` : ""} href="${esc(/^escale-/.test(a) ? "eleves/index.html#" + a : lienDe(a, k))}"><span class="car-g"></span><b>${insec(n)}</b><span class="car-d">${insec(d)}</span></a>`;
    const G = [...D.nav.outils.map(([id, v, t, L]) => [id, v, t, L.filter(x => /^escale-/.test(x[0]) || lienDe(x[0], k))]), ["mesurer", "Mesurer", "Et programmer : SONORA, pour l'enseignant et le lycée", C.filter(x => !dans.has(x[0]))]];
    const z = document.createElement("div"); z.className = "ep-labo"; z.innerHTML = verbes(G) + G.map(([g, v, t, X]) => `<section id="labo-${g}" style="--c:${COUL_LABO[g][0]};--k:${COUL_LABO[g][1]}"><div class="ep-verbe"><h2>${v}</h2><p>${insec(t)}</p></div><div class="car-grille">${X.map(x => car(g === "mesurer" ? x.slice(0, 3) : x)).join("")}</div></section>`).join(""); grille.replaceWith(z); brancherVerbes(z);
  }
  function vueLabo(id) {
    const k = k0(), G = outils(k), L = G.flatMap(g => g[3]), [dh] = (get("labo-dernier", "") || "").split("|"), der = L.find(x => x[0] === dh), at = x => ` data-t="${esc(x[1])}" data-labo`;
    if (id) setTimeout(() => { const s = document.getElementById("labo-" + id); if (s) s.scrollIntoView(); }, 60);
    return `<h1 class="ea-t ea-mur-t">Le labo</h1><p class="ea-intro"><b>Que veux-tu faire ?</b> Tous les outils du site sont ici.</p>
      ${der ? `<a class="ea-reprendre" href="${esc(der[0])}"${at(der)}><small>Continuer</small><b class="ea-t">${insec(der[1])}</b></a>` : ""}
      ${verbes(G)}
      ${G.map(([g, v, t, X]) => `<section class="ea-labo-g" id="labo-${g}" style="--c:${COUL_LABO[g][0]};--k:${COUL_LABO[g][1]}"><div class="ea-chap"><h2 class="ea-t ea-famille">${v}</h2><p class="ea-intro ea-compte">${insec(t)}</p></div>${mur(X, (x, i) => at(x))}</section>`).join("")}
      <div class="ea-portes ea-portes2">${D.sonora_pistes ? ligne(D.sonora_pistes + "#projets", "Mes projets enregistrés", "Retrouver mes sons et mes montages", P("couches")) : ""}${D.sonora ? ligne(D.sonora, "Sonora", "L'accueil du laboratoire", "son") : ""}${D.atlas ? ligne(D.atlas, "L'Atlas des musiques", "Pars de la musique que tu aimes", P("collecte")) : ""}</div>`;
  }
  /* Le groupe d'un outil ouvert par son adresse : pour le fil d'Ariane et l'onglet allumé. */
  const outilDe = v => { for (const [id, verbe, , L] of D.nav.outils) { const x = L.find(x => x[0] === v && /^escale-/.test(v)); if (x) return { id, verbe, nom: x[1] }; } return null; };

  /* ---------- Adresses ---------- */
  const eleve = () => role() !== "prof";
  function vue(v) {
    if (!eleve()) return null; let m;
    if (v === "ecouter") return vueEcouter; if (v === "labo") return () => vueLabo(); if ((m = v.match(/^labo-(\w+)$/)) && COUL_LABO[m[1]]) return () => vueLabo(m[1]);
    if ((m = v.match(new RegExp(`^pratiquer-(${NIVX})$`))) && D.niveaux[m[1]]) return () => { set("niv", m[1]); return vueRubriques(m[1]); };
    if ((m = v.match(new RegExp(`^cours-(${NIVX})(?:-(\\d+))?$`))) && D.niveaux[m[1]] && (!m[2] || D.niveaux[m[1]].sequences[+m[2] - 1])) return () => { set("niv", m[1]); return m[2] ? vueSequence(m[1], +m[2]) : vueCours(m[1]); };
    return null;
  }
  const adresse = v => { const m = eleve() && v.match(new RegExp(`^seq-(${NIVX})-(\\d+)$`)); return m && D.niveaux[m[1]].sequences[+m[2] - 1] ? `cours-${m[1]}-${m[2]}` : ""; };
  function brancher(v) { if (/^labo/.test(v)) brancherVerbes(document.getElementById("app")); if (/^labo/.test(v)) document.querySelectorAll("#app [data-labo]").forEach(a => a.addEventListener("click", () => set("labo-dernier", a.getAttribute("href") + "|" + a.dataset.t))); }

  /* ---------- Les pages gardées telles quelles : une photo dans l'en-tête et sur les tuiles ---------- */
  function habiller(v) {
    const app = document.getElementById("app"), t = app.querySelector(":scope > header.top, header.page-head");
    if (t && !t.classList.contains("ea-tete2")) { t.classList.add("ea-tete2"); const i = document.createElement("i"); i.className = "ea-tphoto"; i.setAttribute("aria-hidden", "true"); i.style.cssText = fond(photoDe(v)); t.prepend(i); }
    app.querySelectorAll('a.tile[href^="#"]').forEach(a => { const f = photoDe(a.getAttribute("href").slice(1)); if (!/^#(fiche|fils|theme)-/.test(a.getAttribute("href")) || a.querySelector(".ea-vig")) return; const o = a.querySelector(".ico"); if (o) o.remove(); const i = document.createElement("i"); i.className = "ea-vig"; i.setAttribute("aria-hidden", "true"); i.style.cssText = fond(f); a.prepend(i); });
    if (v === "themes") { app.querySelectorAll('.tiles > a.tile:not([href^="#"])').forEach((a, n) => { a.querySelectorAll(".ico, .ea-vig").forEach(o => o.remove()); const i = document.createElement("i"); i.className = "ea-vig"; i.setAttribute("aria-hidden", "true"); i.style.cssText = fond([P("starwars"), P("reglages")][n] || J("quiz-lieux")); a.prepend(i); });
      app.querySelectorAll(".parcours-rel > section.card").forEach(s => { const a = [...s.querySelectorAll('a[href^="#fiche-"], a[href^="#theme-"]')].map(x => photoDe(x.getAttribute("href").slice(1))).find(Boolean); if (!a || s.querySelector(".ea-vig")) return; const i = document.createElement("i"); i.className = "ea-vig"; i.setAttribute("aria-hidden", "true"); i.style.cssText = fond(a); s.prepend(i); }); }
    /* Faust : de vraies photos à la place des petits dessins */
    app.querySelectorAll("a.car-t .car-g").forEach(g => { const i = document.createElement("i"); i.className = "ea-vig"; i.setAttribute("aria-hidden", "true"); i.style.cssText = fond(photoDe(g.parentElement.getAttribute("href").replace(/^.*#/, ""))); g.replaceWith(i); });
    { const m = v.match(new RegExp(`^reviser-(${NIVX})$`)); if (m) app.querySelectorAll(".lvlcard").forEach((o, n) => { const f = filDe(m[1], n + 1); o.querySelectorAll("h2, h3").forEach(h => { if (!h.children.length) h.textContent = h.textContent.replace(/ ([:;?!»])/g, "\u00a0$1"); }); if (f && !o.nextElementSibling.matches(".ea-no")) o.insertAdjacentHTML("afterend", notion(f, 9, "h3")); }); }
    { const m = v.match(new RegExp(`^(?:reviser-(${NIVX})|pratiquer-(${NIVX})-oeuvres)$`)); if (m) app.querySelectorAll(".vign").forEach((o, n) => { const i = document.createElement("i"); i.className = "ea-vig2"; i.setAttribute("aria-hidden", "true"); i.style.cssText = fond(`${m[1] || m[2]}-${n + 1}`); o.replaceWith(i); }); }
  }
  /* Les crédits des photos de la page, repliés tout en bas. */
  function credits() {
    const app = document.getElementById("app"), vus = new Map();
    app.querySelectorAll('[style*="espace/"]').forEach(i => { const m = i.style.backgroundImage.match(/espace\/(?:(photos|jeux)\/)?([\w-]+)\.jpg/), c = m && ((m[1] === "photos" ? window.PHOTOS : m[1] ? window.IMAGES_JEUX : window.PHOTOS_SITE) || {})[m[2]]; if (c) vus.set(c[2], c); });
    if (window.RENTREE && app.querySelector(".rr")) RENTREE.credits().forEach(c => vus.set(c[0], c));
    if (vus.size) app.insertAdjacentHTML("beforeend", `<details class="ea-credits"><summary>Les photos de cette page</summary><ul>${[...vus.values()].map(c => `<li>${insec(c[0])} ${c[2] ? `<a href="${esc(c[2])}" target="_blank" rel="noopener">${esc(c[1])}</a>` : esc(c[1])}</li>`).join("")}</ul></details>`);
  }
  return { outilDe, laboProf, vue, adresse, brancher, habiller, credits, photoDe, FICHES, LABO, ECOUTER };
})();
