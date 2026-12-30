// SONORA Orchestre, espace 01 : explorer l'orchestre. Le plan des musiciens (SVG), les tessitures comparées, une fiche par instrument avec un clavier limité à sa tessiture et sa gamme jouée par la banque d'échantillons du site.
// Les sons sont des enregistrements (voir ../harmonie/echantillons.js) : un instrument sans enregistrement le dit au lieu de faire un faux son.
import { FAMILLES, ORDRE_FAMILLES, INSTRUMENTS, PIZZICATO, TREMOLO, COL_LEGNO, HARMONIQUES, STACCATO, MARCATO, ROULEMENTS, ROULEMENTS_RECONSTITUES, parId, nomNote, noire, jouables, gamme, secteur, centre, ANNEAUX } from "./donnees.js?v=379cfc08b9";
import { ACCORDS, DISPOSITIONS, voicerAccord, decalDe } from "./accord.js?v=379cfc08b9";
import { NUANCES, MOTIFS, evenementsMotif, appliquerNuance, decalages, arpege, TEMPO_DEFAUT, pulseDe, articulationJeu, ratioJeu, motifCinquieme, GROUPES_5E } from "./expression.js?v=379cfc08b9";
import { EXEMPLES } from "./exemples.js?v=379cfc08b9";
import { FARBEN_EXEMPLES, planFarben } from "./farben.js?v=379cfc08b9";
import { roulement, frappeFinale, FIN_ACCENTUEE, pisteRoulement, planifierCadence, Boucle } from "./boucle.js?v=379cfc08b9";
import { CADENCES, voicerCadence } from "./cadences.js?v=379cfc08b9";
import { message, arreter, rendreMelodie, sommer, lire, debut, perimee, placer, equilibrer, filtrerLr } from "./audio.js?v=379cfc08b9";
import { monterTimbres } from "./timbres.js?v=379cfc08b9";
import { monterFugue } from "./fugue.js?v=379cfc08b9";
import { monterBritten } from "./britten.js?v=379cfc08b9";
import { monterVariations } from "./variations.js?v=379cfc08b9";
import { svgIcone, dessin } from "./icones.js?v=379cfc08b9";
import { PHOTOS } from "./photos.js?v=379cfc08b9";
import { FICHES } from "./fiches.js?v=379cfc08b9";
import { modesDe, jeuDe, enveloppe, VOYELLES, banqueVoyelle } from "./modes.js?v=379cfc08b9";
import { lignesSituer } from "./registres.js?v=379cfc08b9";

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const ABR = { piccolo: "Picc.", corAnglais: "C. angl.", clarinetteBasse: "Cl. basse", caisseClaire: "Caisse cl.", grosseCaisse: "Gr. caisse", tamTam: "Tam-tam", cloches: "Cloches", tambourBasque: "T. de basque", blocsChinois: "Blocs", castagnettes: "Castagn.", altosVoix: "Altos" };
// Une photo d'instrument (Wikimedia Commons, voir la page de crédits) quand il y en a une, sinon le dessin tracé pour ce cours.
function visuel(id, t, titre) {
  const p = PHOTOS[id]; if (!p) return svgIcone(id, t, titre || "");
  const k = t / Math.max(p.w, p.h);
  return '<img class="photo" src="photos/' + p.f + '" width="' + Math.round(p.w * k) + '" height="' + Math.round(p.h * k) + '" alt="' + esc(titre || "") + '">';
}
function imageSvg(id) { const p = PHOTOS[id], k = 100 / Math.max(p.w, p.h), w = p.w * k, h = p.h * k; return '<image class="photo-svg" href="photos/' + p.f + '" x="' + (50 - w / 2).toFixed(1) + '" y="' + (50 - h / 2).toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '"/>'; }
const etat = { modes: {}, melange: [], accord: "do", roul: false, cascadeType: "harmonie", boucleMode: "cadence", fam: { cordes: { jeu: "arco", nuance: "mf", motif: "tenu" }, bois: { jeu: "arco", nuance: "mf", motif: "tenu" }, cuivres: { jeu: "arco", nuance: "mf", motif: "tenu" }, percussions: { jeu: "arco", nuance: "mf", motif: "tenu" }, voix: { jeu: "arco", nuance: "mf", motif: "tenu" } }, disposition: "ouvert", forme: "alterne", couleur: "neutre", tenue: 4, bpm: TEMPO_DEFAUT, cascade: false, choix: null, famille: null, vue: "plan", note: null };
// ---------------------------------------------------------------- le plan
// Les dessins d'une section, posés en grille polaire dans son secteur, debout, la tête vers l'extérieur (les musiciens font face au chef).
function iconesDuSecteur(i) {
  const a = ANNEAUX[i.rang], r0 = a[0] + 28, r1 = a[1] - 4, prof = r1 - r0, dth = i.g1 - i.g0 - 3, rmid = (r0 + r1) / 2, larg = rmid * dth * Math.PI / 180, k = i.visuels;
  let nl = 1, taille = 0; for (let l = 1; l <= 3; l++) { const c = Math.ceil(k / l), t = Math.min(larg / c, prof / l); if (t > taille + 1) { taille = t; nl = l; } }
  taille = Math.min(taille * 0.96, 50); const nc = Math.ceil(k / nl); let s = "";
  for (let n = 0; n < k; n++) {
    const lig = Math.floor(n / nc), col = n % nc, dans = Math.min(nc, k - lig * nc), ang = i.g0 + 1.5 + (col + 0.5 + (nc - dans) / 2) * dth / nc, rad = r0 + (lig + 0.5) * prof / nl, ar = ang * Math.PI / 180;
    s += '<g class="ico" transform="translate(' + (500 + rad * Math.sin(ar)).toFixed(1) + " " + (540 - rad * Math.cos(ar)).toFixed(1) + ") rotate(" + ang.toFixed(1) + ") scale(" + (taille / 100).toFixed(3) + ') translate(-50 -50)">' + (PHOTOS[i.id] ? imageSvg(i.id) : dessin(i.id)) + "</g>";
  }
  return s;
}
function dessinerPlan() {
  let s = '<svg viewBox="60 -40 880 600" role="group" aria-label="Plan de l\'orchestre vu de dessus, le chef en bas, le chœur derrière">';
  s += '<text class="public" x="500" y="554">public</text>';
  for (const i of INSTRUMENTS) {
    const f = FAMILLES[i.fam], a = ANNEAUX[i.rang], mil = (i.g0 + i.g1) / 2 * Math.PI / 180, rl = a[0] + 12, larg = rl * (i.g1 - i.g0) * Math.PI / 180, long = i.nom.length * 6.6;
    const mots = larg >= long ? [i.nom] : (ABR[i.id] && larg < ABR[i.id].length * 6.6 + 40 && i.nom.split(" ").length < 2 ? [ABR[i.id]] : i.nom.split(" "));
    const tx = 500 + rl * Math.sin(mil), ty = 540 - rl * Math.cos(mil) - (mots.length - 1) * 5;
    const texte = mots.map((m, k) => '<tspan x="' + tx.toFixed(1) + '" dy="' + (k ? 12 : 0) + '">' + esc(m) + "</tspan>").join("");
    s += '<g class="sect" data-id="' + i.id + '" data-fam="' + i.fam + '" role="button" tabindex="0" aria-pressed="false" aria-label="' + esc(i.nom + ", " + f.court.toLowerCase()) + '" style="--c:' + f.couleur + ";--p:" + f.pale + '"><path d="' + secteur(i) + '"><title>' + esc(i.nom) + "</title></path>" + iconesDuSecteur(i) + '<text class="etiq" x="' + tx.toFixed(1) + '" y="' + ty.toFixed(1) + '">' + texte + "</text></g>";
  }
  s += '<g class="chef"><circle cx="500" cy="528" r="11"/><path d="M493 541 L507 541 L500 530 Z"/><text x="500" y="505">chef</text></g></svg>';
  $("plan").innerHTML = s;
}

// ---------------------------------------------------------------- la galerie : une carte par instrument, rangée par famille (la vue des petits écrans)
function dessinerGalerie() {
  $("galerie").innerHTML = ORDRE_FAMILLES.map(f => '<section class="bloc-gal" style="--c:' + FAMILLES[f].couleur + ";--p:" + FAMILLES[f].pale + '"><h3>' + esc(FAMILLES[f].nom) + '</h3><div class="cartes-g">'
    + INSTRUMENTS.filter(i => i.fam === f).map(i => '<button type="button" class="carte-g" data-id="' + i.id + '" data-fam="' + f + '" aria-pressed="false"><span class="vg">' + visuel(i.id, 84, "") + "</span><span class=\"ng\">" + esc(i.nom) + "</span></button>").join("") + "</div></section>").join("");
}

// ---------------------------------------------------------------- les tessitures : toutes les étendues sur un même axe de hauteurs
// Les tessitures : les graves à droite, comme sur le plan (les contrebasses sont à droite). Un tableau sous le graphique situe chaque instrument.
function dessinerTessitures() {
  const X0 = 150, X1 = 985, M0 = 21, M1 = 108, H = 25, x = m => X1 - (m - M0) / (M1 - M0) * (X1 - X0);
  const lignes = []; for (const f of ORDRE_FAMILLES) for (const i of INSTRUMENTS) if (i.fam === f) lignes.push(i);
  const haut = 34 + lignes.length * H + 6;
  let s = '<svg viewBox="0 0 1000 ' + haut + '" role="group" aria-label="Tessitures des instruments sur un même axe de hauteurs"><g class="tess-axe">';
  for (let m = 24; m <= 108; m += 12) s += '<line x1="' + x(m).toFixed(1) + '" x2="' + x(m).toFixed(1) + '" y1="26" y2="' + (haut - 6) + '"/><text x="' + x(m).toFixed(1) + '" y="18">' + nomNote(m) + "</text>";
  s += "</g>";
  lignes.forEach((i, k) => {
    const y = 34 + k * H, f = FAMILLES[i.fam];
    s += '<g class="tess-ligne" data-id="' + i.id + '" data-fam="' + i.fam + '" role="button" tabindex="0" aria-pressed="false" style="--c:' + f.couleur + '" aria-label="' + esc(i.nom + (i.tess ? ", de " + nomNote(i.tess[0]) + " à " + nomNote(i.tess[1]) : ", sans hauteur précise")) + '"><rect x="0" y="' + y + '" width="1000" height="' + (H - 2) + '" fill="transparent"/><text x="6" y="' + (y + 16) + '">' + esc(i.nom) + "</text>";
    s += i.tess ? '<rect class="barre" x="' + x(i.tess[1] + 1).toFixed(1) + '" y="' + (y + 3) + '" width="' + (x(i.tess[0]) - x(i.tess[1] + 1)).toFixed(1) + '" height="' + (H - 8) + '"/>' : '<text class="tess-sans" x="' + X0 + '" y="' + (y + 16) + '">sans hauteur précise</text>';
    s += "</g>";
  });
  $("tessitures").innerHTML = s + "</svg>" + tableauSituer();
}
// Le tableau « Situer » : pour chaque instrument, sa famille, sa place sur le plan, son registre et ses mots de timbre.
function tableauSituer() {
  const lignes = lignesSituer().map(l => '<tr><th scope="row"><span class="pastille" style="background:' + FAMILLES[l.fam].couleur + '"></span>' + esc(l.nom) + "</th><td>" + esc(l.famille) + "</td><td>" + esc(l.place) + "</td><td>" + esc(l.registre) + "</td><td>" + esc(l.mots.join(", ")) + "</td></tr>").join("");
  return '<div class="situer-table"><table class="situer"><caption>Situer chaque instrument : place sur le plan, registre, timbre</caption><thead><tr><th scope="col">Instrument</th><th scope="col">Famille</th><th scope="col">Sur le plan</th><th scope="col">Registre</th><th scope="col">Timbre</th></tr></thead><tbody>' + lignes + "</tbody></table></div>";
}

// ---------------------------------------------------------------- le mélange : des sections choisies sur le plan jouent ensemble un accord de do majeur
// Les préréglages : une famille, ou tout l'orchestre. Les percussions sans hauteur en font partie : elles jouent leur coup avec l'accord.
const PRESETS = { cordes: i => i.fam === "cordes", bois: i => i.fam === "bois", cuivres: i => i.fam === "cuivres", percussions: i => i.fam === "percussions", voix: i => i.fam === "voix", tout: i => i.fam !== "voix", choeur: () => true };
const aUnSon = i => !!(jouables(i) || i.coup);
// La version jouée d'un instrument : à l'archet, son enregistrement ; en pizzicato ou en trémolo, sa banque particulière (ou rien, s'il n'en a pas).
const JEUX = { pizz: PIZZICATO, trem: TREMOLO, col: COL_LEGNO, hrm: HARMONIQUES, stacc: STACCATO, staccatissimo: STACCATO, marc: MARCATO, battu: COL_LEGNO };
// Les modes qui jouent la banque de l'archet (la durée seule change pour legato, portato et tenuto).
const SANS_BANQUE = ["arco", "legato", "portato", "tenuto", "sourdine", "sulpont"];
// Une technique de jeu ne concerne que les cordes frottées : les bois, les cuivres, la harpe et les percussions jouent normalement avec elles.
// Une corde frottée sans la technique demandée est laissée de côté (et signalée), plutôt que de jouer à l'archet au milieu d'un pizzicato.
const CORDES_FROTTEES = ["violons1", "violons2", "altos", "violoncelles", "contrebasses"];
// Sourdine et sul ponticello : pas de banque dédiée, le son de l'archet (ou du jeu normal) passe par un filtre (voir audio.js, filtrerLr).
// Staccato et marcato sont des articulations pour tout l'orchestre : les cordes ont leurs échantillons dédiés,
// les autres instruments à hauteur précise jouent des notes courtes (staccato) ou accentuées et plus brèves (marcato).
// La durée et la vitesse d'une note tenue selon l'articulation choisie (table ARTICULATION de expression.js).
// Les réglages d'expression de la famille de l'instrument (jeu, nuance, motif) : chaque famille a les siens.
const reglage = i => (i && etat.fam[i.fam]) || etat.fam.cordes;
const reglageDuId = id => reglage(parId(id));
function articulationDe(i, dureeBase) { return articulationJeu(reglage(i).jeu, dureeBase); }
function versionJeu(i) {
  if (!i) return null;
  const jeu = reglage(i).jeu;
  if (i.fam === "voix" && /^v-/.test(jeu)) return { ...i, banque: banqueVoyelle(i.banque, jeu.slice(2)) };
  if (SANS_BANQUE.includes(jeu) || !CORDES_FROTTEES.includes(i.id)) return jouables(i) ? i : null;
  const t = (JEUX[jeu] || {})[i.id];
  return t ? { ...i, banque: t.banque, echant: t.echant } : null;
}
const NOM_JEU = { "v-a": " sur « a »", "v-e": " sur « é »", "v-i": " sur « i »", "v-o": " sur « o »", "v-u": " sur « ou »", arco: "", pizz: " en pizzicato", trem: " en trémolo", col: " col legno", hrm: " en harmoniques", stacc: " en staccato", staccatissimo: " en staccatissimo", legato: " en legato", portato: " en portato", tenuto: " tenu", marc: " en marcato", battu: " en battuto", sourdine: " avec sourdines (imitation par filtre)", sulpont: " sul ponticello (imitation par filtre)" };
const MANQUE_JEU = { "v-a": "", "v-e": "", "v-i": "", "v-o": "", "v-u": "", arco: " sans enregistrement", pizz: " sans pizzicato", trem: " sans trémolo", col: " sans col legno", hrm: " sans harmoniques", stacc: " sans staccato", staccatissimo: " sans staccatissimo", legato: "", portato: "", tenuto: "", marc: " sans marcato", battu: " sans battuto", sourdine: "", sulpont: "" };
function jouable(i) { const v = versionJeu(i); return !!(v && jouables(v)); }
function accordDeLaSelection() {   // les instruments choisis, du grave à l'aigu : chacun joue une note de l'accord choisi, jamais à l'unisson d'un autre
  return voicerAccord(INSTRUMENTS.filter(i => etat.melange.indexOf(i.id) >= 0 && jouable(i)).map(versionJeu), undefined, ACCORDS[etat.accord], null, DISPOSITIONS[etat.disposition], decalDe(etat.couleur));
}
function majMelange() {
  const n = etat.melange.length, sansHauteur = etat.melange.filter(id => !parId(id)?.tess), muets = etat.melange.filter(id => parId(id)?.tess && !jouable(parId(id)));
  const bouts = [];
  if (muets.length) bouts.push(muets.length + MANQUE_JEU[reglageDuId(muets[0]).jeu] + ", ignorée" + (muets.length > 1 ? "s" : ""));
  if (sansHauteur.length) bouts.push(sansHauteur.length + " sans hauteur précise (percussion) : elles jouent avec l'accord");
  $("m-etat").textContent = n ? n + (n > 1 ? " sections choisies" : " section choisie") + (bouts.length ? " (" + bouts.join(" ; ") + ")" : "") + "." : "Aucune section choisie.";
  document.querySelectorAll("#jeux-direct .jd").forEach(d => d.classList.toggle("dedans", etat.melange.some(id => parId(id).fam === d.dataset.fam)));
  document.querySelectorAll(".sect").forEach(g => g.classList.toggle("dans-melange", etat.melange.indexOf(g.dataset.id) >= 0));
  document.querySelectorAll(".sect").forEach(g => g.setAttribute("aria-pressed", String(etat.melange.indexOf(g.dataset.id) >= 0)));
  miseAJourBoucle();
}
// Les événements d'une percussion sans hauteur sur une durée : un roulement (enregistré ou reconstitué) si l'option est active, sinon des frappes.
function piste_percu(i, debuts, duree) { return pisteRoulement(i, debuts, duree, etat.roul); }
// Un mode de jeu de la fiche : la démonstration du mode (notes absent), ou les notes demandées dans ce mode.
async function jouerMode(inst, mode, notes, pas) {
  arreterBoucleEcoute(); const j = debut(), J = jeuDe(inst, mode, notes, pas); message("chargement de " + inst.nom.toLowerCase() + "…");
  const L = await Promise.all(J.pistes.map(p => rendreMelodie(p.inst, p.ev, J.duree, j).then(lr => p.env && lr ? enveloppe(lr, p.env, lr[0].length / J.duree, Math.max(...p.ev.map(e => e.t + e.duree))) : lr).then(lr => p.filtre ? filtrerLr(lr, p.filtre) : lr)));
  if (perimee(j)) return; if (L.every(x => !x)) { message("les sons ne sont pas disponibles ici"); return; }
  lire([{ buf: sommer(L, J.duree) }], () => message("prêt"));
  const n = J.notes; message((!n.length ? inst.nom.toLowerCase() + ", " : n.length === 1 ? nomNote(n[0]) + ", " : "gamme : " + nomNote(Math.min(...n)) + " à " + nomNote(Math.max(...n)) + ", ") + mode.nom.toLowerCase());
}
// Le motif effectif : un crescendo ou un decrescendo n'existe que sur des attaques répétées, donc sur une note tenue on prend la pulsation.
// Le filtre d'une section : la sourdine vaut pour tous les instruments (cordes et cuivres), le sul ponticello seulement pour les cordes à archet.
function filtreDe(id) { const jeu = reglageDuId(id).jeu; if (jeu === "sourdine") return "sourdine"; if (jeu === "sulpont" && CORDES_FROTTEES.includes(id)) return "sulpont"; return null; }
// Le tempo : etat.bpm noires par minute. Les durées (tenue, motifs, cadence, décalage de cascade) sont en temps et se convertissent ici.
const pulse = () => pulseDe(etat.bpm);
const tenueSecondes = () => etat.tenue * pulse();
function motifEffectif(i) { const r = reglage(i); return (r.nuance === "cres" || r.nuance === "decr") && r.motif === "tenu" ? "pulsation" : r.motif; }
// Les événements d'une section jouant un accord : note tenue ou motif, à partir de son décalage d'entrée (cascade), nuance posée.
function partition(m, t0, duree, inst) {
  const r = reglage(inst), ratio = ratioJeu(r.jeu), fin = Math.max(0.1, duree - t0);
  // Cascade harmonique : l'accord se construit, la note tient jusqu'à la fin. Cascade en imitation : un canon, chaque section reprend un dessin.
  let motif = motifEffectif(inst);
  if (etat.cascade && etat.cascadeType === "harmonie") motif = "tenu";
  else if (etat.cascade && etat.cascadeType === "imitation" && motif === "tenu") motif = "arpege";
  const ev = motif === "tenu" ? [{ t: t0, duree: articulationDe(inst, fin).duree, notes: [m], vitesse: 1 }] : motif === "arpege" ? arpege(inst, ACCORDS[etat.accord].classes, t0, fin, pulse(), ratio, etat.forme) : evenementsMotif(motif, t0, fin, m, pulse(), ratio);
  return appliquerNuance(ev, r.nuance);
}
// Le délai d'entrée entre deux sections : une demi-noire pour l'harmonie, une noire pour l'imitation (les attaques d'un arpège tombent alors sur la même grille).
// Harmonie : toutes les sections doivent entrer dans le premier accord (environ deux noires, au plus 1,6 noire d'entrée au total) ;
// sinon, avec beaucoup d'instruments, l'orchestre complet n'arrive qu'après l'accord. Imitation : une noire entre deux entrées (un canon).
const delaiCascade = (n = 12) => etat.cascadeType === "imitation" ? pulse() : Math.min(pulse() / 2, 1.6 * pulse() / Math.max(1, n - 1));
async function jouerMelange() {
  arreterBoucleEcoute();
  // Les percussions sans hauteur jouent leur coup (do4) avec l'accord, au même instant : elles ne sont pas séparées de l'accord.
  const parts = accordDeLaSelection(), percs = INSTRUMENTS.filter(i => etat.melange.indexOf(i.id) >= 0 && i.coup);
  if (!parts.length && !percs.length) { message(etat.melange.length ? "un accord a besoin d'un instrument à hauteur précise" : "choisis d'abord des instruments sur le plan"); return; }
  const base = tenueSecondes(), dec = decalages(etat.melange, etat.cascade, delaiCascade(etat.melange.length)), retard = Math.max(0, ...dec.values());
  const duree = base + 1.2 + retard, d0 = id => dec.get(id) || 0;
  const j = debut(); message("chargement…");
  const finales = etat.roul ? percs.map(i => ({ f: frappeFinale(i, base + d0(i.id)), nuance: reglage(i).nuance })).filter(x => x.f) : [];
  const insts = [...parts.map(p => p.inst), ...percs, ...percs.filter(i => etat.roul && FIN_ACCENTUEE.includes(i.id))];
  const brut = await Promise.all([
    // les timbales roulent sur leur note de l'accord si l'option est active
    ...parts.map(p => rendreMelodie(p.inst, etat.roul && ROULEMENTS_RECONSTITUES.includes(p.inst.id) ? appliquerNuance(roulement(d0(p.inst.id), base, p.m), reglage(p.inst).nuance) : partition(p.m, d0(p.inst.id), base, p.inst), duree, j).then(lr => filtrerLr(lr, filtreDe(p.inst.id)))),
    // sans roulement, chaque percussion sans hauteur frappe une fois, avec l'accord (ou roule)
    ...percs.map(i => { const r = piste_percu(i, [d0(i.id)], base), nu = reglage(i).nuance; return r ? rendreMelodie(r.inst, appliquerNuance(r.ev, nu), duree, j).then(lr => filtrerLr(lr, filtreDe(i.id))) : rendreMelodie({ banque: i.coup.banque, nom: i.nom }, appliquerNuance([{ t: d0(i.id), duree: 0.9, notes: [60], vitesse: 1 }], nu), duree, j).then(lr => filtrerLr(lr, filtreDe(i.id))); }),
    ...finales.map(x => rendreMelodie(x.f.inst, appliquerNuance(x.f.ev, x.nuance), duree, j)),
  ]);
  if (perimee(j)) return;
  const muets = insts.filter((_, k) => !brut[k]).map(i => i.nom.toLowerCase());
  const buf = sommer(equilibrer(brut, insts.map(i => i.id)).map((x, k) => placer(x, insts[k])), duree); lire([{ buf }], () => message("prêt"));
  if (muets.length) message("son non chargé pour " + muets.join(", ") + " : choisis-les à nouveau pour réessayer");
  const txt = parts.length ? "accord de " + ACCORDS[etat.accord].nom + " : " + parts.map(p => (p.inst.id === "violons2" ? "seconds violons" : p.inst.nom.toLowerCase()) + NOM_JEU[reglage(p.inst).jeu] + " " + nomNote(p.m)).join(", ") : "percussions seules";
  const sans = INSTRUMENTS.filter(i => i.tess && etat.melange.indexOf(i.id) >= 0 && !parts.some(p => p.inst.id === i.id)).map(i => i.nom.toLowerCase());
  message(txt + (percs.length ? ". Avec les percussions" + (etat.roul ? " (avec roulements)" : "") + " : " + percs.map(i => i.nom.toLowerCase()).join(", ") : "") + ". Disposition " + DISPOSITIONS[etat.disposition].nom + "." + (etat.cascade ? " Entrées en cascade, de la flûte à la caisse claire." : "") + (sans.length ? ". Sans note dans l'accord, faute de hauteur libre sans unisson : " + sans.join(", ") : ""));
}
// La Farbenmelodie (enseignant) : une même hauteur change de couleur par croisement de nuances entre familles (farben.js).
async function jouerFarben(ex) {
  arreterBoucleEcoute();
  const plan = planFarben(ex.etapes, pulse());
  if (!plan.pistes.length) { message("instruments indisponibles pour cet exemple"); return; }
  const j = debut(); message("chargement…");
  const brut = await Promise.all(plan.pistes.map(p => rendreMelodie(p.inst, p.ev, plan.duree, j).then(lr => filtrerLr(lr, filtreDe(p.inst.id)))));
  if (perimee(j)) return;
  const muets = plan.pistes.filter((_, k) => !brut[k]).map(p => p.inst.nom.toLowerCase());
  const buf = sommer(equilibrer(brut, plan.pistes.map(p => p.inst.id)).map((x, k) => placer(x, plan.pistes[k].inst)), plan.duree);
  lire([{ buf }], () => message("prêt"));
  message(ex.titre + ". " + ex.explication + (muets.length ? " Son non chargé pour " + muets.join(", ") + "." : ""));
}
// Les commandes générales règlent toutes les familles d'un coup ; le tableau par famille les règle une à une.
const FAMILLES_EXPR = ["cordes", "bois", "cuivres", "percussions", "voix"];
// Les jeux possibles dans chaque famille. Une technique absente d'une famille revient au jeu normal de cette famille (sans effet silencieux).
// Cordes : archet, pizzicato, trémolo, col legno, harmoniques, sourdine, sul ponticello, et les articulations. La harpe, pincée, joue son jeu normal.
// Bois : souffle ; articulations (staccato, legato, portato, marcato, tenuto). Cuivres : lèvres ; sourdine, articulations. Percussions : frappées (le roulement est un réglage à part).
const JEUX_PAR_FAMILLE = {
  cordes: ["arco", "pizz", "trem", "col", "hrm", "stacc", "staccatissimo", "marc", "battu", "legato", "portato", "tenuto", "sourdine", "sulpont"],
  bois: ["arco", "stacc", "staccatissimo", "marc", "portato", "legato", "tenuto"],
  cuivres: ["arco", "sourdine", "stacc", "staccatissimo", "marc", "portato", "legato", "tenuto"],
  percussions: ["arco"],
  voix: ["arco", ...VOYELLES.map(v => "v-" + v[0]), "stacc", "marc", "portato", "legato", "tenuto"],
};
const NORMAL_PAR_FAMILLE = { cordes: "arco", bois: "arco", cuivres: "arco", percussions: "arco", voix: "arco" };
function setTous(prop, valeur) {
  if (prop === "jeu") etat.jeuGlobal = valeur;   // le menu général affiche ce choix, même si certaines familles jouent autrement
  for (const f of FAMILLES_EXPR) {
    if (prop === "jeu") etat.fam[f].jeu = JEUX_PAR_FAMILLE[f].includes(valeur) ? valeur : NORMAL_PAR_FAMILLE[f];
    else etat.fam[f][prop] = valeur;
  }
  syncFamilles(); majMelange();
}
const JEUX_DIRECTS = {   // [jeu, étiquette, réservé à l'enseignant]
  cordes: [["arco", "Archet"], ["pizz", "Pizzicato"], ["trem", "Trémolo"], ["stacc", "Staccato"], ["marc", "Marcato"], ["hrm", "Harmoniques"], ["col", "Col legno"], ["legato", "Lié"], ["portato", "Portato", 1], ["tenuto", "Tenuto", 1], ["staccatissimo", "Staccatissimo", 1], ["battu", "Battuto", 1], ["sourdine", "Sourdine imitée", 1], ["sulpont", "Sul ponticello imité", 1]],
  bois: [["arco", "Tenu"], ["legato", "Lié"], ["stacc", "Piqué"], ["marc", "Accentué"], ["portato", "Portato", 1], ["staccatissimo", "Staccatissimo", 1]],
  cuivres: [["arco", "Tenu"], ["legato", "Lié"], ["stacc", "Piqué"], ["marc", "Accentué"], ["sourdine", "Sourdine imitée"], ["portato", "Portato", 1], ["staccatissimo", "Staccatissimo", 1]],
  percussions: [["coup", "Coups"], ["roul", "Roulements"]],
  voix: [...VOYELLES.map(([v, n]) => ["v-" + v, n]), ["stacc", "Piqué"]],
};
function setJeu(jeu) { setTous("jeu", jeu); }
// Affiche les réglages de chaque famille ; les commandes générales affichent la valeur commune, ou rien si les familles diffèrent.
function syncFamilles() {
  document.querySelectorAll("#jeux-direct .jd").forEach(d => { const f = d.dataset.fam, v = f === "percussions" ? (etat.roul ? "roul" : "coup") : f === "voix" && etat.fam.voix.jeu === "arco" ? "v-a" : etat.fam[f].jeu; d.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.jeuFam === v))); });
  for (const f of FAMILLES_EXPR) for (const prop of ["nuance", "motif"]) { const el = document.getElementById("f-" + prop + "-" + f); if (el) el.value = etat.fam[f][prop]; }
  for (const [prop, id] of [["nuance", "m-nuance"], ["motif", "m-motif"]]) {
    const el = $(id); if (!el) continue;
    const vals = FAMILLES_EXPR.map(f => etat.fam[f][prop]);
    el.value = prop === "jeu" && etat.jeuGlobal ? etat.jeuGlobal : (vals.every(v => v === vals[0]) ? vals[0] : "");
  }
}
// Le réglage d'expression d'un instrument, pour le planificateur de la boucle et la lecture unique.
function exprDe(i) {
  const r = reglage(i);
  return { motif: motifEffectif(i), nuance: r.nuance, ratio: ratioJeu(r.jeu), art: d => articulationJeu(r.jeu, d), filtre: filtreDe(i.id) };
}
// Le motif de la 5e de Beethoven, en quatre groupes distincts : les cordes, les bois, les cuivres, puis tout l'orchestre.
// Chaque groupe joue le motif deux fois, à sa propre hauteur (sol 4, ou l'octave qui tient dans la tessiture de la section).
async function jouerCinquieme() {
  arreterBoucleEcoute();
  const pu = pulse(), cycle = (3 * 0.5 + 2) * pu, groupe = 2 * cycle;
  const j = debut(); message("la 5e de Beethoven se prépare…");
  const pistes = [];
  GROUPES_5E.forEach((g, gi) => {
    const t0 = gi * groupe;
    INSTRUMENTS.filter(i => g.familles.includes(i.fam) && jouables(i)).forEach(i => {
      const z = jouables(i); let h = 67; while (h < z[0]) h += 12; while (h > z[1]) h -= 12;   // l'octave de sol qui tient dans la section
      const dec = h - 67, ev = [...motifCinquieme(t0, pu, dec), ...motifCinquieme(t0 + cycle, pu, dec)];
      pistes.push({ inst: i, ev: appliquerNuance(ev, g.nuance) });
    });
  });
  const total = GROUPES_5E.length * groupe + 0.6;
  const lr = await Promise.all(pistes.map(p => rendreMelodie(p.inst, p.ev, total, j)));
  if (perimee(j)) return;
  const ok = pistes.map((p, k) => ({ p, x: lr[k] })).filter(o => o.x);
  const buf = sommer(equilibrer(ok.map(o => o.x), ok.map(o => o.p.inst.id)).map((x, k) => placer(x, ok[k].p.inst)), total);
  lire([{ buf }], () => message("prêt"));
  message("La 5e de Beethoven : ta ta ta taaa (sol, sol, sol, mi bémol). Les cordes, puis les bois, les cuivres, enfin tout l'orchestre.");
}
// Une cadence : la suite des accords jouée par les instruments choisis, voix conduites d'un accord à l'autre ; les percussions frappent leur coup à chaque accord.
// La plan de la cadence pour l'écran (les sections choisies, les réglages courants). null s'il n'y a rien à jouer.
function planCadenceEcran(c) {
  const instruments = INSTRUMENTS.filter(i => etat.melange.indexOf(i.id) >= 0 && jouable(i)).map(versionJeu);
  const percs = INSTRUMENTS.filter(i => etat.melange.indexOf(i.id) >= 0 && i.coup);
  if (!instruments.length && !percs.length) return null;
  const dec = decalages(etat.melange, etat.cascade, delaiCascade(etat.melange.length));
  const T = etat.boucleMode === "accord" ? 4 * pulse() : 2 * pulse();   // un accord répété : quatre temps par tour
  return planifierCadence({ cadence: c, instruments, percs, T, dec, disposition: DISPOSITIONS[etat.disposition], decal: decalDe(etat.couleur), forme: etat.forme, expr: exprDe, roul: etat.roul, pulse: pulse(), cascadeType: etat.cascade ? etat.cascadeType : null });
}
async function jouerCadence() {
  arreterBoucleEcoute();
  const c = CADENCES.find(x => x.id === $("m-cadence").value); if (!c) return;
  const p = planCadenceEcran(c);
  if (!p) { message("choisis d'abord des instruments sur le plan"); return; }
  const duree = p.L + 1.2 + p.retard, j = debut();
  message("chargement de la cadence…");
  const lr = await Promise.all(p.pistes.map(q => rendreMelodie(q.inst, q.ev, duree, j).then(x => filtrerLr(x, q.filtre))));
  if (perimee(j)) return;
  const buf = sommer(equilibrer(lr, p.pistes.map(q => q.meta.id)).map((x, k) => placer(x, p.pistes[k].meta)), duree); lire([{ buf }], () => message("prêt"));
  message(c.nom + " : " + p.accords.join(", ") + ". " + DISPOSITIONS[etat.disposition].nom + ".");
  $("m-exemple").textContent = c.nom + ". " + c.explication;
}
// La boucle en direct : la cadence choisie, jouée sans fin ; chaque changement de l'écran prend effet au tour suivant.
// Les sections qui doivent jouer : celles qui ont un son dans leur version de jeu (ou une percussion). Une section retirée s'éteint tout de suite.
function idsEcran() { return INSTRUMENTS.filter(i => etat.melange.indexOf(i.id) >= 0 && (jouable(i) || i.coup)).map(i => i.id); }
const boucle = new Boucle({
  planifier: () => {
    // Mode accord : l'accord de la liste Accord (grappe comprise), répété ; mode cadence : la cadence choisie.
    const c = etat.boucleMode === "accord" ? { id: "accord-" + etat.accord, nom: ACCORDS[etat.accord].nom, accords: [etat.accord], explication: "" } : CADENCES.find(x => x.id === $("m-cadence").value);
    return c ? planCadenceEcran(c) : null;
  },
  ids: idsEcran,
  statut: t => { message(t); const e = $("m-boucle-etat"); if (e) e.textContent = t; },
});
// Une écoute ponctuelle (accord, cadence, roulement, préréglage, exemple) prend la place de la boucle : une seule sélection joue à la fois.
function arreterBoucleEcoute() { if (boucle.actif) { boucle.arreter(); majBoutonBoucle(); } }
function majBoutonBoucle() {
  const b = $("m-boucle"), a = $("m-boucle-accord");
  if (b) { b.textContent = boucle.actif && etat.boucleMode === "cadence" ? "Arrêter la boucle" : "Lancer la boucle"; b.setAttribute("aria-pressed", String(boucle.actif && etat.boucleMode === "cadence")); }
  if (a) { a.textContent = boucle.actif && etat.boucleMode === "accord" ? "Arrêter la boucle de l'accord" : "Répéter l'accord en boucle"; a.setAttribute("aria-pressed", String(boucle.actif && etat.boucleMode === "accord")); }
}
// Lance ou arrête la boucle dans un mode ; changer de mode relance la boucle avec le nouveau contenu.
function basculerBoucle(mode) {
  if (boucle.actif && etat.boucleMode === mode) { boucle.arreter(); majBoutonBoucle(); return; }
  etat.boucleMode = mode;
  if (boucle.actif) boucle.arreter();
  boucle.demarrer(); majBoutonBoucle();
}
// Toute modification de l'écran (sections, jeu, roulements, nuance, tempo, cadence…) est prise en compte par la boucle si elle tourne.
function miseAJourBoucle() { boucle.demander(); }
// Le diagnostic de la boucle, lisible par les tests : sections et banques qui jouent en ce moment.
window.ORCHESTRE_BOUCLE = () => ({ ...boucle.derniere, vivants: [...boucle.vivants].map(v => v.id), actif: boucle.actif, fam: JSON.parse(JSON.stringify(etat.fam)) });
// Les noms de tempo d'usage (indicatifs, selon la noire par minute).
function nomTempo(bpm) {
  if (bpm < 60) return "largo"; if (bpm < 76) return "andante"; if (bpm < 108) return "moderato"; if (bpm < 132) return "allegro"; return "presto";
}
// Les tenues en temps, avec leur durée réelle au tempo courant.
function majTenues() {
  const sel = $("m-tenue"); if (!sel) return;
  [...sel.options].forEach(o => { const n = Number(o.value); o.textContent = n + " temps (" + (n * pulse()).toFixed(1).replace(".", ",") + " s)"; });
}
// Deux versions, un même code : index.html (élèves) n'a que la base ; prof.html (enseignant) a tout. Les contrôles marqués data-prof sont masqués
// côté élève, et les accords ou cadences avancés (prof: true) ne sont proposés qu'à l'enseignant. Les paramètres restent ceux par défaut.
const PROF = document.body.dataset.niveau === "prof";
function niveauDesControles() {
  document.querySelectorAll("[data-prof]").forEach(el => {
    if (PROF) return;
    if (el.tagName === "OPTION") el.remove(); else el.hidden = true;
  });
}
// Branche un événement sur un contrôle s'il existe (une page en cache peut être plus ancienne que ce code).
function on(id, ev, fn) { const el = document.getElementById(id); if (el) el[ev] = fn; }
// Le mode projection : le plan et les commandes essentielles, en gros, pour le vidéoprojecteur. S'active aussi avec ?projection dans l'adresse.
function modeProjection(on) {
  document.body.classList.toggle("projection", on); if (on) vue("plan");
  const reglages = document.querySelector(".reglages"); if (reglages) reglages.open = !on;   // en projection, les réglages sont repliés ; ils restent à un clic
  const b = $("m-projo"); if (b) { b.setAttribute("aria-pressed", String(on)); b.textContent = on ? "Quitter le mode projection" : "Mode projection"; }
  try { const u = new URL(location.href); if (on) u.searchParams.set("projection", "1"); else u.searchParams.delete("projection"); history.replaceState(history.state, "", u); } catch (e) {}
}
function brancherMelange() {
  niveauDesControles();
  if ($("m-projo")) $("m-projo").onclick = () => modeProjection(!document.body.classList.contains("projection"));
  if (/[?&]projection(=|&|$)/.test(location.search)) modeProjection(true);
  // Le tableau par famille : chaque réglage garde sa famille, et prévient la boucle.
  const optsNuance = Object.values(NUANCES).map(n => '<option value="' + n.id + '">' + esc(n.nom) + "</option>").join("");
  const optsMotif = Object.values(MOTIFS).map(m => '<option value="' + m.id + '">' + esc(m.nom) + "</option>").join("");
  // Les jeux de chaque famille, en boutons : les cordes ont l'archet, les vents la langue et le souffle, les percussions les roulements, le chœur ses voyelles.
  $("jeux-direct").innerHTML = FAMILLES_EXPR.map(f => '<div class="jd" data-fam="' + f + '" style="--c:' + FAMILLES[f].couleur + '"><i>' + esc(FAMILLES[f].court) + '</i><span role="group" aria-label="Jeu : ' + esc(FAMILLES[f].nom.toLowerCase()) + '">' + JEUX_DIRECTS[f].filter(x => PROF || !x[2]).map(x => '<button type="button" data-jeu-fam="' + x[0] + '">' + x[1] + "</button>").join("") + "</span></div>").join("");
  $("jeux-direct").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return; const f = b.closest(".jd").dataset.fam, v = b.dataset.jeuFam;
    if (f === "percussions") etat.roul = v === "roul"; else { etat.fam[f].jeu = v; etat.jeuGlobal = null; }
    syncFamilles(); majMelange(); if (!boucle.actif && etat.melange.some(id => parId(id).fam === f)) jouerMelange();
  });
  for (const f of FAMILLES_EXPR) {
    const nu = $("f-nuance-" + f), mo = $("f-motif-" + f);
    if (nu) { nu.innerHTML = optsNuance; nu.addEventListener("change", e => { etat.fam[f].nuance = e.target.value; syncFamilles(); majMelange(); }); }
    if (mo) { mo.innerHTML = optsMotif; mo.addEventListener("change", e => { etat.fam[f].motif = e.target.value; syncFamilles(); majMelange(); }); }
  }
  syncFamilles();
  // Les commandes qui changent le rendu préviennent la boucle (sans rien arrêter).
  ["m-accord", "m-disp", "m-forme", "m-couleur", "m-nuance", "m-motif", "m-tenue", "m-tempo", "m-cascade", "m-cascade-type", "m-cadence"].forEach(id => { const el = $(id); if (el) { el.addEventListener("change", miseAJourBoucle); el.addEventListener("input", miseAJourBoucle); } });
  $("m-cadence-jouer").onclick = jouerCadence;
  if ($("m-cinquieme")) $("m-cinquieme").onclick = jouerCinquieme;
  $("m-cadence").innerHTML = CADENCES.filter(c => PROF || !c.prof).map(c => '<option value="' + c.id + '">' + esc(c.nom) + "</option>").join("");
  document.querySelectorAll("[data-preset]").forEach(b => { b.onclick = () => { etat.melange = INSTRUMENTS.filter(PRESETS[b.dataset.preset]).filter(aUnSon).map(i => i.id); majMelange(); jouerMelange(); }; });
  $("m-vider").onclick = () => { etat.melange = []; majMelange(); arreter(); arreterBoucleEcoute(); };
  $("m-jouer").onclick = jouerMelange;
  $("m-accord").onchange = e => { etat.accord = e.target.value; };
  // Les accords ajoutés, en bas de la liste.
  const autres = Object.values(ACCORDS).filter(a => a.autre && (PROF || !a.prof));
  $("m-accord").insertAdjacentHTML("beforeend", '<optgroup label="Autres accords">' + autres.map(a => '<option value="' + a.id + '">' + esc(a.nom) + "</option>").join("") + "</optgroup>");
  on("m-disp", "onchange", e => { etat.disposition = e.target.value; });
  on("m-forme", "onchange", e => { etat.forme = e.target.value; });
  on("m-couleur", "onchange", e => { etat.couleur = e.target.value; });
  if ($("m-nuance")) $("m-nuance").innerHTML = Object.values(NUANCES).map(n => '<option value="' + n.id + '">' + esc(n.nom) + "</option>").join("");
  on("m-nuance", "onchange", e => setTous("nuance", e.target.value));
  if ($("m-motif")) $("m-motif").innerHTML = Object.values(MOTIFS).map(m => '<option value="' + m.id + '">' + esc(m.nom) + "</option>").join("");
  on("m-motif", "onchange", e => setTous("motif", e.target.value));
  on("m-tenue", "onchange", e => { etat.tenue = Number(e.target.value); majTenues(); });
  // Le tempo : un curseur de 40 à 160 noires par minute ; les tenues affichent leur durée réelle.
  on("m-tempo", "oninput", e => { etat.bpm = Number(e.target.value); if ($("m-tempo-val")) $("m-tempo-val").textContent = "♩ = " + etat.bpm + " (" + nomTempo(etat.bpm) + ")"; majTenues(); });
  if ($("m-tempo")) $("m-tempo").value = String(etat.bpm);
  if ($("m-tempo-val")) $("m-tempo-val").textContent = "♩ = " + etat.bpm + " (" + nomTempo(etat.bpm) + ")";
  majTenues();
  on("m-cascade", "onchange", e => { etat.cascade = e.target.checked; });
  on("m-cascade-type", "onchange", e => { etat.cascadeType = e.target.value; majMelange(); });
  // La boucle : lancer ou arrêter (le geste de l'utilisateur ouvre le son).
  if ($("m-boucle")) $("m-boucle").onclick = () => basculerBoucle("cadence");
  if ($("m-boucle-accord")) $("m-boucle-accord").onclick = () => basculerBoucle("accord");
  $("exemples").insertAdjacentHTML("beforeend", EXEMPLES.map(x => '<button type="button" data-exemple="' + x.id + '">' + esc(x.titre) + "</button>").join(""));
  const menuEx = document.querySelector(".exemples-menu summary"); if (menuEx) menuEx.textContent = "Exemples d'orchestration (" + EXEMPLES.length + ") : ouvrir la liste";
  document.querySelectorAll("[data-farben]").forEach(b => { b.onclick = () => {
    const ex = FARBEN_EXEMPLES.find(x => x.id === b.dataset.farben); if (!ex) return;
    $("m-exemple").textContent = ex.titre + ". " + ex.explication; jouerFarben(ex);
  }; });
  document.querySelectorAll("[data-exemple]").forEach(b => { b.onclick = () => {
    const ex = EXEMPLES.find(x => x.id === b.dataset.exemple); if (!ex) return;
    etat.melange = (ex.ids === "tout" ? INSTRUMENTS.filter(aUnSon) : ex.ids.map(parId)).filter(Boolean).map(i => i.id);
    etat.accord = ex.accord; $("m-accord").value = ex.accord; setJeu(ex.jeu || "arco");
    majMelange(); $("m-exemple").textContent = ex.titre + ". " + ex.ecoute + " " + ex.repere;
    jouerMelange();
  }; });
}

// ---------------------------------------------------------------- la fiche d'un instrument
function clavier(inst) {
  const lo = inst.tess[0], hi = inst.tess[1], z = jouables(inst), W = 300, H = 64; let blancs = 0; for (let m = lo; m <= hi; m++) if (!noire(m)) blancs++;
  const w = Math.min(22, W / blancs), larg = blancs * w; let k = 0, b = "", n = "";
  for (let m = lo; m <= hi; m++) {
    const dedans = z && m >= z[0] && m <= z[1], cl = "touche " + (dedans ? "dans" : "dehors"), lib = nomNote(m);
    if (!noire(m)) { b += '<rect class="' + cl + ' blanche" data-m="' + m + '" x="' + (k * w).toFixed(1) + '" y="0" width="' + w.toFixed(1) + '" height="' + H + '" stroke="#11110F" stroke-width="1"><title>' + lib + "</title></rect>"; k++; }
    else n += '<rect class="' + cl + ' noire" data-m="' + m + '" x="' + (k * w - w * 0.3).toFixed(1) + '" y="0" width="' + (w * 0.6).toFixed(1) + '" height="' + (H * 0.6).toFixed(1) + '"><title>' + lib + "</title></rect>";
  }
  return '<svg class="clavier" id="clavier" viewBox="0 0 ' + larg.toFixed(1) + " " + H + '" role="group" tabindex="0" aria-label="Clavier de ' + esc(inst.nom.toLowerCase()) + ", de " + nomNote(lo) + " à " + nomNote(hi) + " : flèches pour choisir une note, Entrée pour l'écouter\">" + b + n + "</svg>";
}
// Les rubriques d'une fiche : repère historique, accord, particularité, registres, modes de jeu, rôle dans Pierre et le loup.
function registresDe(inst) { const z = jouables(inst); if (!z) return null; const e = z[1] - z[0]; return [Math.round(z[0] + e * 0.12), Math.round((z[0] + z[1]) / 2), Math.round(z[1] - e * 0.12)]; }
function sectionsFiche(inst, z) {
  const d = FICHES[inst.id] || {}; let h = "";
  if (d.histoire || d.accord || d.plus) h += '<div class="savoir">' + (d.histoire ? "<p>" + esc(d.histoire) + "</p>" : "") + (d.accord ? '<p><span class="etq">Accord</span> ' + esc(d.accord) + "</p>" : "") + (d.plus ? '<p><span class="etq">À noter</span> ' + esc(d.plus) + "</p>" : "") + "</div>";
  if (d.pierre) h += '<p class="pierre"><span class="etq">Pierre et le loup</span> ' + esc(d.pierre.replace(/^Dans Pierre et le loup, /, "").replace(/^./, c => c.toUpperCase())) + "</p>";
  const i = INSTRUMENTS.indexOf(inst), av = INSTRUMENTS[(i + INSTRUMENTS.length - 1) % INSTRUMENTS.length], ap = INSTRUMENTS[(i + 1) % INSTRUMENTS.length];
  return h + '<div class="nav-instr"><button type="button" data-aller="' + av.id + '">&#8249; ' + esc(av.nom) + '</button><button type="button" data-aller="' + ap.id + '">' + esc(ap.nom) + " &#8250;</button></div>";
}
function brancherSections(inst, z) {
  const d = FICHES[inst.id] || {}, el = $("fiche");
  el.querySelectorAll("[data-aller]").forEach(b => { b.onclick = () => choisir(b.dataset.aller, false); });
}

function fiche() {
  const el = $("fiche"), inst = parId(etat.choix);
  document.body.classList.toggle("avec-fiche", !!inst);
  if (!inst) {
    const rep = { cordes: "violons1", bois: "hautbois", cuivres: "trompettes", percussions: "timbales", voix: "sopranos" };
    el.innerHTML = "<h3>Quel instrument ?</h3><p>Touche un instrument sur le plan, ou une barre dans les tessitures. Les quatre familles de l'orchestre, et le chœur :</p>"
      + '<div class="cartes-familles">' + ORDRE_FAMILLES.map(f => '<button type="button" class="carte-fam" data-f="' + f + '" aria-pressed="' + (etat.famille === f) + '" style="--c:' + FAMILLES[f].couleur + ";--p:" + FAMILLES[f].pale + '"><span class="vignette">' + visuel(rep[f], 54, "") + "</span><span><span class=\"nf\">" + esc(FAMILLES[f].court) + "</span><span class=\"df\">" + esc(FAMILLES[f].son) + "</span><span class=\"cf\">" + INSTRUMENTS.filter(i => i.fam === f).length + (f === "voix" ? " pupitres" : " instruments") + "</span></span></button>").join("") + "</div>";
    el.querySelectorAll(".carte-fam").forEach(b => { b.onclick = () => { etat.famille = etat.famille === b.dataset.f ? null : b.dataset.f; marquer(); fiche(); }; });
    return;
  }
  const f = FAMILLES[inst.fam], z = jouables(inst), effectif = inst.effectif + (/timbal/.test(inst.effectif) ? "" : inst.effectif === "1" ? " musicien" : inst.fam === "voix" ? " choristes" : " musiciens");
  const coup = inst.coup, M = modesDe(inst), actuel = () => M.find(m => m.id === etat.modes[inst.id]) || M[0], ID = { coup: "coup", blocs: "coups", roul: "roul-fiche" };
  let h = '<div class="fiche-tete" style="--c:' + f.couleur + ";--p:" + f.pale + '"><div class="grand-icone">' + visuel(inst.id, 148, inst.nom) + '</div><div><span class="fam" style="--c:' + f.couleur + '">' + esc(f.court.toUpperCase()) + "</span><h3>" + esc(inst.nom) + '</h3><p class="effectif">' + (inst.fam === "voix" ? "Dans un grand chœur : " : "Dans un grand orchestre : ") + esc(effectif) + "</p></div></div>";
  // Les modes de jeu, tout de suite sous le nom : toucher, c'est entendre ; le mode reste choisi pour le clavier.
  if (z || coup) h += '<div class="modes' + (inst.fam === "voix" ? " voyelles" : "") + '" role="group" aria-label="Les modes de jeu">' + M.map(m => '<button type="button" data-mode="' + m.id + '"' + (ID[m.id] ? ' id="' + ID[m.id] + '"' : "") + ' aria-pressed="false">' + esc(m.nom) + "</button>").join("") + '</div><p class="mode-dit" id="mode-dit"></p>';
  if (inst.tess) h += '<div style="--c:' + f.couleur + '">' + clavier(inst) + "</div>";
  if (z) h += '<div class="registres" role="group" aria-label="Les registres">' + ["Grave", "Médium", "Aigu", "Les trois"].map((t, k) => '<button type="button" data-reg="' + k + '">' + t + "</button>").join("") + '<button type="button" id="gamme">Gamme</button><button type="button" id="stop" aria-label="Arrêter le son">Stop</button></div><p class="legende">Le mode choisi vaut aussi pour le clavier. Les touches grisées sont dans la tessiture, mais hors de la zone enregistrée.</p>';
  else if (coup) h += '<div class="registres"><button type="button" id="stop" aria-label="Arrêter le son">Stop</button></div>';
  h += '<p>' + esc(inst.texte) + "</p><dl><dt>Le son naît par</dt><dd>" + esc(inst.mode) + "</dd><dt>Tessiture</dt><dd>" + (inst.tess ? nomNote(inst.tess[0]) + " à " + nomNote(inst.tess[1]) : "sans hauteur précise") + "</dd><dt>Sur le plan</dt><dd>" + ["au premier rang, devant le chef", "au deuxième rang", "au troisième rang", "tout au fond", "sur le bord extérieur, avec les petites percussions", "derrière l'orchestre, debout sur des gradins"][inst.rang] + "</dd></dl>";
  h += sectionsFiche(inst, z);
  if (!z && !coup) h += '<p class="sans-son" style="--c:' + f.couleur + '">Pas d\'enregistrement de cet instrument dans la banque du site : on ne le fait pas entendre ici plutôt que d\'imiter son timbre.</p>';
  el.innerHTML = h; brancherSections(inst, z);
  const marqueMode = () => { const m = actuel(); el.querySelectorAll("[data-mode]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.mode === m.id))); if ($("mode-dit")) $("mode-dit").textContent = m.dit + (m.imite ? " Ici, cette technique est imitée : la banque n'en a pas d'enregistrement." : m.roul === "refait" ? " Ici, le roulement est fait de vrais coups enregistrés, rapprochés." : ""); };
  if (z || coup) marqueMode();
  el.querySelectorAll("[data-mode]").forEach(b => { b.onclick = () => { etat.modes[inst.id] = b.dataset.mode; marqueMode(); jouerMode(inst, actuel()); }; });
  if ($("stop")) $("stop").onclick = () => { arreter(); message("prêt"); };
  if (!z) return;
  const enNotes = (n, pas) => { const m = actuel(); return jouerMode(inst, ["gliss", "volee", "arpege", "voyelles"].includes(m.demo) ? M[0] : m, n, pas); };   // une note seule n'est pas un glissando
  el.querySelectorAll("[data-reg]").forEach(b => { b.onclick = () => { const r = registresDe(inst), k = +b.dataset.reg; enNotes(k === 3 ? r : [r[k]], 1); }; });
  $("gamme").onclick = () => enNotes(gamme(inst), 0.5);
  const cl = $("clavier"); etat.note = gamme(inst)[0];
  const surligner = () => { cl.querySelectorAll(".touche").forEach(t => { t.removeAttribute("stroke-dasharray"); if (t.classList.contains("noire")) t.removeAttribute("stroke"); else t.setAttribute("stroke-width", "1"); }); const t = cl.querySelector('[data-m="' + etat.note + '"]'); if (t) { t.setAttribute("stroke", "#D6FF00"); t.setAttribute("stroke-width", "4"); t.setAttribute("stroke-dasharray", "none"); t.parentNode.appendChild(t); } };
  surligner();
  cl.addEventListener("click", e => { const t = e.target.closest(".touche"); if (!t || t.classList.contains("dehors")) return; etat.note = +t.dataset.m; surligner(); enNotes([etat.note]); });
  cl.addEventListener("keydown", e => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (d) { e.preventDefault(); etat.note = Math.max(z[0], Math.min(z[1], etat.note + d)); surligner(); message(nomNote(etat.note)); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); enNotes([etat.note]); }
  });
}

// ---------------------------------------------------------------- sélection, familles, vues
function marquer() {
  document.querySelectorAll(".sect, .tess-ligne, .carte-g").forEach(g => { g.setAttribute("aria-pressed", String(g.classList.contains("sect") ? etat.melange.indexOf(g.dataset.id) >= 0 : g.dataset.id === etat.choix)); g.classList.toggle("attenue", !!etat.famille && g.dataset.fam !== etat.famille); });
  document.querySelectorAll("#familles button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.f === etat.famille)));
}
function choisir(id, focus) {
  etat.choix = id; marquer(); fiche(); arreter();
  try { history.replaceState(null, "", id ? "#" + id : location.pathname + location.search); } catch (e) {}
  if (focus && window.matchMedia("(max-width: 900px)").matches) $("fiche").scrollIntoView({ block: "nearest" });
}
function vue(v) {
  etat.vue = v; $("melange").hidden = v !== "plan"; $("plan").hidden = v !== "plan"; $("galerie").hidden = v !== "gal"; $("tessitures").hidden = v !== "tess";
  $("v-plan").setAttribute("aria-pressed", String(v === "plan")); $("v-gal").setAttribute("aria-pressed", String(v === "gal")); $("v-tess").setAttribute("aria-pressed", String(v === "tess"));
}
const ESPACES = [["01", "Explorer l'orchestre", "explorer", "violons1", "Le plan, les quatre familles, 29 instruments et le chœur, leurs tessitures."], ["02", "Écouter Britten", "britten", "tamTam", "Un guide d'écoute : le thème, treize variations, la fugue. Sans enregistrement : l'œuvre est protégée."], ["03", "Reconnaître les timbres", "timbres", "hautbois", "Comparer deux timbres, puis tester ses oreilles à l'aveugle."], ["04", "Comprendre les variations", "variations", "harpe", "Transformer un thème de huit façons et l'écouter avec d'autres instruments."], ["05", "Construire une fugue", "fugue", "violoncelles", "Dessiner un sujet, faire entrer les voix, écouter la superposition."]];
let timbresPret = false, fuguePret = false, brittenPret = false, variationsPret = false;
function espace(nom, clic) {
  if (nom === "timbres" && !timbresPret) { timbresPret = true; monterTimbres(visuel); }
  if (nom === "fugue" && !fuguePret) { fuguePret = true; monterFugue(); }
  if (nom === "britten" && !brittenPret) { brittenPret = true; monterBritten(visuel); }
  if (nom === "variations") { if (!variationsPret) variationsPret = true; monterVariations(); }
  arreter(); for (const s of ["explorer", "timbres", "fugue", "britten", "variations"]) $(s).hidden = nom !== s;
  document.querySelectorAll("#parcours li[data-e]").forEach(li => { const sur = li.dataset.e === nom; li.classList.toggle("actif", sur); const b = li.querySelector("button"); if (sur) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); });
  const e5 = ESPACES.find(x => x[2] === nom), d = $("parcours-desc"); if (d && e5) d.textContent = e5[0] + " " + e5[1] + " : " + e5[4];
  const actif = document.querySelector("#parcours li.actif"); if (actif && actif.scrollIntoView) { try { actif.scrollIntoView({ inline: "center", block: "nearest" }); } catch (x) {} }
  if (clic && window.matchMedia("(max-width: 700px)").matches) { const s = $(nom); if (s && s.scrollIntoView) s.scrollIntoView({ block: "start" }); window.scrollBy(0, -80); }
  try { if (nom !== "explorer") history.replaceState(null, "", "#" + nom); else if (["#timbres", "#fugue", "#britten", "#variations"].indexOf(location.hash) >= 0) history.replaceState(null, "", location.pathname + location.search); } catch (e) {}
}
function parcours() {
  const corps = e => '<span class="pico" aria-hidden="true">' + visuel(e[3], 44, "") + '</span><span class="ptxt"><span class="num">' + e[0] + '</span><span class="pnom">' + esc(e[1]) + '</span><span class="pdesc">' + esc(e[4]) + "</span>";
  $("parcours").innerHTML = ESPACES.map(e => e[2] ? '<li data-e="' + e[2] + '"><button type="button">' + corps(e) + "</span></button></li>" : '<li class="bientot">' + corps(e) + '<small>à venir</small></span></li>').join("");
  $("parcours").addEventListener("click", e => { const li = e.target.closest("li[data-e]"); if (li) espace(li.dataset.e, true); });
}
// L'accueil : les instruments par famille, chacun relié à sa fiche (#identifiant).
function dessinerAccueilFamilles() {
  const el = $("accueil-familles"); if (!el) return;
  el.innerHTML = ORDRE_FAMILLES.map(f => '<section class="accueil-famille" style="--c:' + FAMILLES[f].couleur + '"><h2>' + esc(FAMILLES[f].nom) + '</h2><ul>' +
    INSTRUMENTS.filter(i => i.fam === f).map(i => '<li><a href="#' + i.id + '">' + esc(i.nom) + "</a></li>").join("") + "</ul></section>").join("");
}
function demarrer() {
  dessinerAccueilFamilles(); parcours(); dessinerPlan(); dessinerGalerie(); dessinerTessitures();
  $("familles").innerHTML = ORDRE_FAMILLES.map(f => '<button type="button" data-f="' + f + '" aria-pressed="false" style="--c:' + FAMILLES[f].couleur + '">' + esc(FAMILLES[f].court) + "</button>").join("");
  $("familles").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; etat.famille = etat.famille === b.dataset.f ? null : b.dataset.f; marquer(); });
  $("explorer").addEventListener("click", e => { const g = e.target.closest(".sect, .tess-ligne, .carte-g"); if (!g) return; if (g.classList.contains("sect")) { const k = etat.melange.indexOf(g.dataset.id); if (k >= 0) etat.melange.splice(k, 1); else etat.melange.push(g.dataset.id); majMelange(); } choisir(g.dataset.id, false); });
  $("explorer").addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches(".sect, .tess-ligne")) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent("click", { bubbles: true })); } });
  brancherMelange(); majMelange();
  $("v-plan").onclick = () => vue("plan"); $("v-gal").onclick = () => vue("gal"); $("v-tess").onclick = () => vue("tess");
  vue(document.body.classList.contains("projection") ? "plan" : "gal");   // on arrive sur les instruments (la galerie) ; le plan, avec sa consigne, sert à les faire jouer ensemble
  const id = decodeURIComponent((location.hash || "").slice(1)); choisir(parId(id) ? id : null, false); espace(["timbres", "fugue", "britten", "variations"].indexOf(id) >= 0 ? id : "explorer");
  window.addEventListener("hashchange", () => { const h = decodeURIComponent((location.hash || "").slice(1)); if (h === "") espace("explorer"); else if (["timbres", "fugue", "britten", "variations"].indexOf(h) >= 0) espace(h); else if (parId(h)) { espace("explorer"); if (h !== etat.choix) choisir(h, false); } });
  document.addEventListener("click", e => { const a = e.target.closest("[data-voir]"); if (a) { e.preventDefault(); espace("explorer"); choisir(a.dataset.voir, true); } });
  window.ORCHESTRE_PRET = true;
}
demarrer();
