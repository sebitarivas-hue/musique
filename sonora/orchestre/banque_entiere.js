// Toute la banque de sons dans les menus de l'Orchestre (comparer deux timbres, variations, fugue). Demande de Sébastien (28/12/2026) : « il n'y a pas tous les sons dans le menu ».
// L'orchestre du plan reste en tête, par familles ; le reste de la banque suit, rangé comme dans tous les autres menus du site. Le test à l'aveugle garde l'orchestre seul.
import { FAMILLES, ORDRE_FAMILLES, SUPPLEMENT } from "./donnees.js?v=04eb9e37f6";
import { POOL, etiquette } from "./timbres_logique.js?v=04eb9e37f6";
import { INSTRUMENTS_ECH, FAMILLES_ECH } from "../harmonie/instruments_banque.js?v=04eb9e37f6";
import { catalogue } from "../harmonie/echantillons.js?v=04eb9e37f6";

const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const BOIS = /^(souffle|hautbois|anche|basson|sax|piccolo|cor-anglais|clarinette)/, CUIVRES = /^(cor|cors-|trompette|trombone|tuba)/;
const COULEUR = { Claviers: "percussions", Cordes: "cordes", Voix: "voix", Orchestre: "cordes", "Percussions à hauteurs": "percussions", Percussions: "percussions", "Synthés et basses": "cuivres" };
// Comment le son naît : de l'identifiant le plus précis au plus général.
const NAISSANCE = [
  [/^(clavier|piano-droit)$/, "cordes frappées", "Un marteau de feutre frappe la corde, puis la laisse vibrer : l'attaque est nette, le son décroît tout seul."],
  [/^(rhodes|wurlitzer|pianet|cp80)$/, "clavier électrique", "Le marteau frappe une tige, une lame ou une corde, et un capteur transforme sa vibration en électricité : c'est l'ampli qu'on entend."],
  [/^orgue$/, "air dans des tuyaux", "Le vent souffle tant que la touche est enfoncée : le son ne décroît pas, au contraire du piano."],
  [/^clavecin$/, "cordes pincées", "Un petit bec pince la corde : jouer plus fort sur la touche ne change presque rien à l'intensité."],
  [/^(guitare-elec|guitare-verte|guitare-noire|guitare-jazz|basse|basse-moderne)$/, "cordes pincées, capteur électrique", "La corde vibre, un micro magnétique capte son mouvement : l'ampli fait une grande partie du timbre."],
  [/^guitare/, "cordes pincées", "Les doigts pincent la corde, la caisse de bois amplifie : attaque claire, son qui s'éteint."],
  [/-(piz)$/, "cordes pincées", "Pizzicato : les doigts pincent la corde à la place de l'archet. Le son est court."],
  [/-(trem|trm)$/, "cordes frottées, archet rapide", "Trémolo : l'archet va et vient très vite sur la même note. Le son frémit."],
  [/-(stacc|stc)$/, "cordes frottées, notes courtes", "Staccato : chaque note est courte et détachée de la suivante."],
  [/-mrc$/, "cordes frottées, attaque appuyée", "Marcato : l'archet mord la corde au début de chaque note."],
  [/-col$/, "cordes frappées avec le bois de l'archet", "Col legno : c'est le bois de l'archet qui touche la corde. Presque un bruit."],
  [/-hrm$/, "cordes effleurées", "Harmoniques : le doigt effleure la corde sans l'appuyer. Le son est pâle, flûté."],
  [/^(violon|cordes|contrebasse|celli|altos|basses|violoncelle)/, "cordes frottées", "L'archet accroche et relâche la corde des centaines de fois par seconde : le son peut durer et changer en cours de route."],
  [/^sax/, "anche simple", "Une lamelle de roseau sur un bec, comme la clarinette, mais un tube conique en métal : c'est un bois, même s'il brille."],
  [/^(anche|clarinette)/, "anche simple", "Une seule lamelle de roseau vibre contre le bec."], [/^(hautbois|basson|cor-anglais)/, "anche double", "Deux lamelles de roseau vibrent l'une contre l'autre."],
  [/^(souffle|piccolo|flute)/, "souffle sur un biseau", "Le souffle se partage sur une arête, sans anche : un son proche d'un son pur."],
  [CUIVRES, "lèvres dans une embouchure", "Les lèvres vibrent, le tube et le pavillon amplifient."],
  [/^(voix|choeur)/, "cordes vocales", "Les cordes vocales donnent la note ; la bouche et la gorge donnent la voyelle. Compare « a », « i » et « ou » : la note est la même, le timbre change."],
  [/^(marimba|xylophone|balafon)$/, "lames de bois frappées", "Des lames de bois accordées, chacune au-dessus d'un tube ou d'une calebasse qui la fait résonner."],
  [/^kalimba$/, "lamelles pincées", "Les pouces pincent des lamelles de métal fixées sur une petite caisse."],
  [/^(vibraphone|glockenspiel|celesta|cloche)/, "lames ou tubes de métal frappés", "Le métal garde longtemps l'énergie du coup : le son brille et s'attarde."],
  [/^(djembe|timbale|caisse-claire|grosse-caisse|tambour)/, "peau frappée", "Une peau tendue vibre sur une caisse. Selon la peau et l'endroit frappé, on entend une hauteur, ou surtout un bruit."],
  [/^synthe/, "circuit électronique", "Rien ne vibre dans l'instrument : le son est fabriqué, et c'est le haut-parleur qui le met dans l'air."],
  [/./, "corps frappé", "Le bois ou le métal vibre tout entier, sans hauteur précise : la note choisie change seulement sa couleur."],
];
const DEJA = new Set(POOL.map(i => i.banque));
let pret = null;
// Le catalogue de la banque donne la zone enregistrée de chaque instrument ; sans lui (hors ligne), les menus gardent l'orchestre.
export function chargerBanqueEntiere() {
  return pret || (pret = catalogue().then(cat => {
    if (!cat) { pret = null; return false; }
    const zones = {}; for (const e of cat) if (e.f) { const m = 69 + 12 * Math.log2(e.f / 440), z = zones[e.i] || (zones[e.i] = [m, m]); z[0] = Math.min(z[0], m); z[1] = Math.max(z[1], m); }
    for (const [b, nom, groupe] of INSTRUMENTS_ECH) {
      if (DEJA.has(b) || !zones[b] || SUPPLEMENT.some(i => i.banque === b)) continue;
      const [lo, hi] = zones[b].map(Math.round), etroit = hi - lo < 12, echant = etroit ? [lo - 12, hi + 12] : [lo, hi], [, mode, texte] = NAISSANCE.find(([r]) => r.test(b));   // un tambour n'a qu'une hauteur enregistrée : on l'accélère ou on le ralentit
      SUPPLEMENT.push({ id: "ech:" + b, nom, groupe, fam: BOIS.test(b) ? "bois" : CUIVRES.test(b) ? "cuivres" : COULEUR[groupe], famNom: groupe, banque: b, echant, tess: [echant[0] - 2, echant[1] + 2], rang: 0, g0: 0, g1: 0, mode, texte });
    }
    return true;
  }).catch(() => { pret = null; return false; }));
}
export const optionsToutes = (sel, sauf = []) => {
  const o = i => '<option value="' + i.id + '"' + (i.id === sel ? " selected" : "") + ">" + esc(etiquette(i)) + "</option>", bloc = (t, l) => (l.length ? '<optgroup label="' + esc(t) + '">' + l.map(o).join("") + "</optgroup>" : "");
  return ORDRE_FAMILLES.map(f => bloc("L'orchestre : " + FAMILLES[f].court.toLowerCase(), POOL.filter(i => i.fam === f && !sauf.includes(i.id)))).join("") + FAMILLES_ECH.map(g => bloc("Toute la banque : " + g.toLowerCase(), SUPPLEMENT.filter(i => i.groupe === g))).join("");
};
