// L'entrée de SONORA Pistes (demande de Sébastien, 28/12/2026 : « surtout pas facile à prendre en main contrairement à GarageBand »).
// ① Un projet vide montre six projets de création (consignes.js) : l'élève en choisit un et fait tout lui-même, étape par étape, chacune ouvre le bon outil. Rien ne joue tout seul (29/12/2026).
// ② Le guide « À toi » donne la notion, les cinq étapes et deux questions pour se juger. Pour un exemple, il dit ce qu'on entend et propose cinq gestes.
//    Les douze groupes tout faits ne sont plus une entrée : ce sont des exemples à analyser, derrière « Tous les outils ».
// ③ Les boucles : chaque ligne de chaque style, à écouter puis à poser sur une nouvelle piste. Elles suivent le tempo et la tonalité du projet.
// Rien n'est retiré : les huit entrées d'avant (« partir de zéro »), les menus et tous les panneaux restent.
import { STYLES, styleDe, BOUCLES, FAMILLES_BOUCLES, boucleDe, notesDeBoucle, accord } from "./styles.js?v=379cfc08b9";
import { CONSIGNES, consigneDe } from "./consignes.js?v=379cfc08b9";
import * as B from "./blocs.js?v=379cfc08b9";
import { pictoDe } from "./blocs-ui.js?v=379cfc08b9";

export function monterDepart(d) {
  const { $, P, etat, esc, message, changer, lire, arreter, vueBlocs, remettreAJourMidi, ecouterMotif, arreterMotif, majBoucle } = d;
  const vide = () => etat.projet.pistes.every(p => p.clips.length === 0), zone = $("styles"), entree = $("consignes"), guide = $("guide-toi"), pan = $("boucles");
  const f = { famille: "batterie", ecoute: null };

  // ---------------------------------------------------------------- ① les projets de création
  entree.innerHTML = `<h2 id="consignes-t">Qu'est-ce que tu veux créer ?</h2><div class="st-grille">${CONSIGNES.map(s => `<button type="button" class="st" data-consigne="${s.id}" style="--c:${s.c}"><span class="st-ph"><img src="photos/${s.photo}.jpg" alt="" loading="lazy" width="560" height="420"></span><b>${esc(s.titre)}</b><small>${esc(s.but)}</small></button>`).join("")}</div>`;
  entree.addEventListener("click", e => { const b = e.target.closest("[data-consigne]"); if (!b) return; const s = consigneDe(b.dataset.consigne); etat.projet.consigne = s.id; delete etat.projet.style; delete etat.projet.etapes; if (/^(sans titre)?$/i.test(etat.projet.titre || "")) { P.renommerProjet(etat.projet, s.titre); $("titre-projet").value = s.titre; } ferme = null; changer(); afficher(); $("pistes-app").scrollIntoView({ block: "start" }); });

  // ---------------------------------------------------------------- les exemples à analyser (« Tous les outils »)
  zone.innerHTML = `<div class="midi-haut"><h2 id="styles-t">Exemples à analyser</h2><button type="button" class="croix-b" data-ferme-exemples aria-label="Fermer les exemples"><span class="croix" aria-hidden="true"></span></button></div><div class="st-grille">${STYLES.map(s => `<button type="button" class="st" data-style="${s.id}" style="--c:${s.c}" aria-label="${esc(s.style)} : ${esc(s.groupe.join(", "))}, ${s.tempo} par minute"><span class="st-ph"><img src="${s.photo}" alt="" loading="lazy" width="480" height="360"></span><b>${esc(s.style)}</b><small>${esc(s.ou)}</small></button>`).join("")}</div>`;
  let enCours = false;
  async function partir(id) {
    if (enCours) return; const s = styleDe(id); if (!s) return; enCours = true; zone.setAttribute("aria-busy", "true"); const b = zone.querySelector(`[data-style="${id}"]`); if (b) b.classList.add("st-charge");
    try {
      if (etat.lecture) arreter(); arreterMotif(); etat.projet.style = id; delete etat.projet.consigne; zone.hidden = true;
      vueBlocs.etat.groupe = 0; vueBlocs.montrer(true); await vueBlocs.poserMorceau(id);
      etat.tete = 0; etat.boucle = { debut: 0, fin: 8 * P.dureeMesure(etat.projet) }; etat.boucleOn = true; majBoucle();
      afficher(); $("pistes-app").scrollIntoView({ block: "start" }); await lire(); message(`${s.style} : ${s.groupe.length} musiciens, ${s.tempo} par minute.`);
    } finally { enCours = false; zone.removeAttribute("aria-busy"); if (b) b.classList.remove("st-charge"); }
  }
  zone.addEventListener("click", e => { if (e.target.closest("[data-ferme-exemples]")) { zone.hidden = true; return; } const b = e.target.closest("[data-style]"); if (b) partir(b.dataset.style); });
  const ouvrirExemples = oui => { zone.hidden = !oui; if (oui) { zone.scrollIntoView({ block: "center" }); zone.querySelector(".st").focus({ preventScroll: true }); } };

  // ---------------------------------------------------------------- ② le guide
  const GESTES = [["couper", "Coupe un musicien", "Le haut-parleur, à gauche"], ["changer", "Change un instrument", "Même mélodie, autre timbre"], ["ecrire", "Réécris une mesure", "Touche une case"], ["boucle", "Ajoute une boucle", `${BOUCLES.length} boucles prêtes`], ["voix", "Chante par-dessus", "Avec le micro"]];
  let ferme = null;
  /* le guide d'un projet de création : la notion, les étapes, puis les questions pour se juger */
  function dessinerConsigne(s) {
    guide.hidden = ferme === etat.projet.id; if (guide.hidden) return; const faites = etat.projet.etapes || [], F = s.pas.map(([, , , f], i) => f ? !!f(etat.projet) : faites.includes(i)), ici = F.indexOf(false), cle = `c:${s.id}:${F.map(Number).join("")}`; if (guide.dataset.s === cle) return; guide.dataset.s = cle; guide.style.setProperty("--c", s.c);
    guide.innerHTML = `<div class="gt-ph"><img src="photos/${s.photo}.jpg" alt=""><span>${esc(s.qui)}<small>Photo : ${esc(s.credit)}</small></span></div><div class="gt-t"><h2>${esc(s.titre)}</h2><p>${esc(s.notion)}</p><p class="gt-liens"><a href="../../index.html#fiche-${s.fiche[0]}">La fiche : ${esc(s.fiche[1].charAt(0).toLowerCase() + s.fiche[1].slice(1))}</a><button type="button" class="gt-autre" data-geste="consignes">Autre projet</button></p></div>
      <div class="gt-g gt-pas"><h3>À toi</h3>${s.pas.map(([, t, x], i) => `<button type="button" data-pas="${i}" class="${F[i] ? "gt-fait" : i === ici ? "gt-suite" : ""}" aria-label="${esc(t)}${F[i] ? ", fait" : ""}"><i>${F[i] ? "✓" : i + 1}</i><span><b>${esc(t)}</b><small>${esc(x)}</small></span></button>`).join("")}</div>
      <details class="gt-juge"${ici < 0 ? " open" : ""}><summary>Je juge mon travail</summary>${s.verifie.map(q => `<p>${esc(q)}</p>`).join("")}</details>
      <button type="button" class="croix-b" data-geste="fermer" aria-label="Fermer le guide"><span class="croix" aria-hidden="true"></span></button>`;
  }
  const outil = (id, bouton) => { if ($(id).hidden) $(bouton).click(); $(id).scrollIntoView({ block: "nearest" }); };
  const faites0 = i => { const s = consigneDe(etat.projet.consigne), f = s.pas[i][3]; return f ? f(etat.projet) : false; };
  function etape(i) {
    const s = consigneDe(etat.projet.consigne); if (!s) return; const [quoi, t, , f] = s.pas[i], [k, nom] = quoi.split(":"), libre = () => { let pi = etat.projet.pistes.find(x => !x.clips.length); if (!pi) { pi = P.nouvellePiste("Piste " + (etat.projet.pistes.length + 1)); etat.projet.pistes.push(pi); } etat.arme = pi.id; return pi; };
    if (k !== "pas" && !$("pas").hidden) { $("pas-fermer").click(); $("b-pas").blur(); } if (k !== "notes" && !$("midi").hidden) $("b-midi").click();
    if (!f) { etat.projet.etapes = [...new Set([...(etat.projet.etapes || []), i])]; changer(); }
    const dernier = () => { const L = etat.projet.pistes.flatMap(p => p.clips).sort((a, b) => a.debut + a.duree - b.debut - b.duree); return L[L.length - 1]; }, choix = m => { const c = dernier(); if (!c) { message("Il faut d'abord un premier son sur une piste."); return false; } vueBlocs.montrer(false); etat.choisi = c.id; d.afficher(); montre("#selection"); message(m); return true; };
    if (k === "pas") { libre(); outil("pas", "b-pas"); if (!faites0(i)) { const m = $("pas-mesures"); if (m) { m.value = s.id === "aba" ? "4" : "1"; m.dispatchEvent(new Event("change", { bubbles: true })); } } message("Allume des cases, écoute en boucle, puis touche « Ajouter au projet »."); }
    else if (k === "notes") { if (etat.lecture) arreter(); libre(); etat.tete = 0; changer(); outil("midi", "b-midi"); message("Choisis un instrument, touche « Enregistrer les notes », joue, puis touche « Arrêter »."); }
    else if (k === "voix") { if (etat.lecture) arreter(); const pi = libre(); if (nom) pi.nom = nom; etat.tete = 0; vueBlocs.montrer(false); changer(); montre("#b-enreg"); message(`Piste « ${pi.nom} » prête. Mets un casque, puis touche « Enregistrer ».`); }
    else if (k === "piste") { const pi = P.nouvellePiste("Mélodie"); etat.projet.pistes.push(pi); etat.arme = pi.id; vueBlocs.montrer(false); changer(); message("Nouvelle piste « Mélodie ». Elle est choisie : ce que tu joues ira dessus."); }
    else if (k === "repeter") choix("Ton dernier clip est choisi : touche « Dupliquer » autant de fois qu'il faut.");
    else if (k === "choisir") choix("Touche un clip pour le choisir : coupe-le, ou touche « Modifier les notes ».");
    else if (k === "regler") { vueBlocs.montrer(false); d.afficher(); montre(".entete", 8); message("Volume et place, de gauche à droite, se règlent dans la tête de chaque piste."); }
    else if (k === "ecouter") { if (!vide()) { if (etat.lecture) arreter(); etat.tete = 0; etat.boucleOn = false; majBoucle(); lire(); } else message("Rien à écouter pour l'instant : commence par l'étape 1."); }
    dessinerGuide();
  }
  function dessinerGuide() {
    const cg = consigneDe(etat.projet.consigne); document.body.classList.toggle("consigne", !!cg && ferme !== etat.projet.id); if (cg) { dessinerConsigne(cg); return; }
    const s = styleDe(etat.projet.style); guide.hidden = !s || vide() || !vueBlocs.actif || ferme === etat.projet.id; if (guide.hidden) return;
    if (guide.dataset.s === s.id) return; guide.dataset.s = s.id; guide.style.setProperty("--c", s.c);
    guide.innerHTML = `<div class="gt-ph"><img src="${s.photo}" alt=""><span>${esc(s.qui)}${s.credit ? `<small>Photo : ${esc(s.credit)}</small>` : ""}</span></div><div class="gt-t"><h2>${esc(s.style)}</h2><p class="gt-ou">${esc(s.ou)}</p><p>${esc(s.entendre)}</p>
      <details><summary>Comment c'est fait</summary><p>${esc(s.aide)}</p></details>
      <p class="gt-liens"><a href="../../index.html#fiche-${s.fiche[0]}">La notion : ${esc(s.fiche[1].charAt(0).toLowerCase() + s.fiche[1].slice(1))}</a>${s.atlas ? `<a href="../../atlas/index.html#e/${s.atlas}">Dans l'Atlas</a>` : ""}<button type="button" class="gt-autre" data-geste="autre">Changer de style</button></p></div>
      <div class="gt-g"><h3>À toi</h3>${GESTES.map(([k, t, x], i) => `<button type="button" data-geste="${k}"><i>${i + 1}</i><span><b>${t}</b><small>${x}</small></span></button>`).join("")}</div>
      <button type="button" class="croix-b" data-geste="fermer" aria-label="Fermer le guide"><span class="croix" aria-hidden="true"></span></button>`;
  }
  const montre = (sel, n = 1) => { const l = [...document.querySelectorAll(sel)].slice(0, n); if (!l[0]) return; l[0].scrollIntoView({ block: "center" }); l.forEach(x => { x.classList.add("gt-ici"); setTimeout(() => x.classList.remove("gt-ici"), 3200); }); };
  const melodie = () => { const L = etat.projet.pistes.filter(p => p.clips.length); return L[L.length - 1]; };
  guide.addEventListener("click", e => {
    const q = e.target.closest("[data-pas]"); if (q) { etape(+q.dataset.pas); return; }
    const b = e.target.closest("[data-geste]"); if (!b) return; const g = b.dataset.geste;
    if (g === "couper") { montre("#blocs .bl-muet", 8); message("Touche un haut-parleur : ce musicien se tait. Qu'est-ce qui manque alors ?"); }
    else if (g === "changer") { const pi = melodie(); if (!pi) return; vueBlocs.etat.palette = pi.id; vueBlocs.etat.motifs = vueBlocs.etat.modeles = false; vueBlocs.afficher(); montre("#bl-palette"); message("Touche un instrument pour l'essayer, puis valide : il joue les mêmes notes."); }
    else if (g === "ecrire") { const pi = melodie(); if (!pi) return; if (vueBlocs.etat.palette) { vueBlocs.etat.palette = null; vueBlocs.afficher(); } const c = document.querySelector(`#blocs .bl-bloc[data-piste="${pi.id}"]`); if (c) { c.click(); montre("#rouleau"); } }
    else if (g === "boucle") ouvrirBoucles(true);
    else if (g === "voix") { const pi = P.nouvellePiste("Ma voix"); etat.projet.pistes.push(pi); etat.arme = pi.id; etat.tete = 0; if (etat.lecture) arreter(); vueBlocs.montrer(false); changer(); message("Mets un casque, puis touche « Enregistrer » : tu entends le groupe, et ta voix se pose sur la piste « Ma voix »."); montre("#b-enreg"); }
    else if (g === "autre") ouvrirExemples(true);
    else if (g === "consignes") { if (vide()) { if (etat.projet.titre === consigneDe(etat.projet.consigne).titre) { P.renommerProjet(etat.projet, ""); $("titre-projet").value = etat.projet.titre; } delete etat.projet.consigne; changer(); afficher(); } else $("b-nouveau").click(); }
    else if (g === "fermer") { ferme = etat.projet.id; dessinerGuide(); }
  });

  // ---------------------------------------------------------------- ③ les boucles
  const posees = () => etat.projet.pistes.map(p => p.boucleId).filter(Boolean).concat(etat.projet.style ? BOUCLES.filter(b => b.morceau === etat.projet.style).map(b => b.id) : []);
  const DIRE = { "à écouter": "Même mode, autres accords : écoute si ça tient.", frotte: "Majeur contre mineur : ça va frotter." };
  function dessinerBoucles() {
    const L = BOUCLES.filter(b => b.famille === f.famille), P0 = posees();
    pan.innerHTML = `<div class="midi-haut"><h2>Boucles</h2><p class="petit">Touche une boucle pour l'écouter, puis « + » pour la poser. Elle prend le tempo du projet.</p><button type="button" class="croix-b" data-b="fermer" aria-label="Fermer les boucles"><span class="croix" aria-hidden="true"></span></button></div>
      <div class="bo-fam" role="group" aria-label="Familles">${FAMILLES_BOUCLES.map(([k, n]) => `<button type="button" data-fam="${k}" aria-pressed="${k === f.famille}">${n}</button>`).join("")}</div>
      <ul class="bo-liste">${L.map(b => { const a = accord(b, P0); return `<li style="--c:${b.couleur}"><button type="button" class="bo-ec" data-ec="${b.id}" aria-pressed="${f.ecoute === b.id}" aria-label="Écouter ${esc(b.nom)}, ${esc(b.style)}"><span class="bo-pi" aria-hidden="true">${pictoDe(b.instrument)}</span><b>${esc(b.nom)}</b><small>${esc(b.style)}</small></button><button type="button" class="bo-plus" data-plus="${b.id}" aria-label="Poser ${esc(b.nom)}, ${esc(b.style)}">+</button>${DIRE[a] ? `<em>${DIRE[a]}</em>` : ""}</li>`; }).join("")}</ul>`;
  }
  function ouvrirBoucles(oui) { pan.hidden = !oui; if (oui) { dessinerBoucles(); pan.scrollIntoView({ block: "center" }); const b = pan.querySelector("[aria-pressed=true]"); if (b) b.focus({ preventScroll: true }); } else { arreterMotif(); f.ecoute = null; } }
  const tonique = () => vueBlocs.etat.tonique || 0;
  async function poserBoucle(id) {
    const b = boucleDe(id), p = etat.projet; if (!b) return; if (p.temps !== 4) { message("Les boucles sont écrites à quatre temps par mesure ; ce projet est à " + p.temps + "."); return; }
    arreterMotif(); f.ecoute = null; if (vide()) p.tempo = b.tempo; if (p.master === undefined) p.master = "pro";
    const nb = Math.max(8, Math.min(64, B.mesuresOccupees(p))), libre = p.pistes.find(x => !x.clips.length && !x.instrument), pi = libre || B.ajouterPiste(p, b.instrument, b.nom);
    pi.instrument = b.instrument; pi.nom = `${b.nom} ${b.style}`.slice(0, 30); pi.volume = b.volume; pi.pan = b.pan; pi.boucleId = id; P.appliquerEffets(pi, b.effets);
    for (let k = 0; k < nb; k++) { const notes = notesDeBoucle({ ...b, premiere: k % 8 }, 1, tonique()); if (notes.length) B.collerBloc(p, pi.id, k, { notes }); }
    changer(); await remettreAJourMidi(); dessinerBoucles(); message(`${b.nom}, ${b.style} : posé sur ${nb} mesures. ${etat.lecture ? "" : "Touche Lire."}`);
  }
  pan.addEventListener("click", async e => {
    const x = e.target.closest("button"); if (!x) return;
    if (x.dataset.b === "fermer") { ouvrirBoucles(false); return; }
    if (x.dataset.fam) { f.famille = x.dataset.fam; dessinerBoucles(); return; }
    if (x.dataset.plus) { await poserBoucle(x.dataset.plus); return; }
    if (x.dataset.ec) { const id = x.dataset.ec; if (f.ecoute === id) { arreterMotif(); f.ecoute = null; dessinerBoucles(); return; } f.ecoute = id; dessinerBoucles(); const b = boucleDe(id);
      try { await ecouterMotif(notesDeBoucle(b, 2, tonique()), 8, b.instrument); } catch (err) { f.ecoute = null; dessinerBoucles(); message(err && err.message || "Cette boucle n'a pas pu être jouée."); } }
  });
  document.addEventListener("click", e => { if (e.target.closest("[data-ouvre-boucles]")) ouvrirBoucles(pan.hidden); if (e.target.closest("[data-ouvre-exemples]")) ouvrirExemples(zone.hidden); });

  function afficher() { const v = vide() && !etat.enreg && !etat.notes && !consigneDe(etat.projet.consigne); entree.hidden = !v; if (!v) $("debut").hidden = true; document.body.classList.toggle("a-musique", !v); dessinerGuide(); }
  afficher();
  return { afficher, partir, poserBoucle, ouvrirBoucles, ouvrirExemples, etape };
}
