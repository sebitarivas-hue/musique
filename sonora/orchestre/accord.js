// SONORA Orchestre : les accords joués par les instruments choisis sur le plan (sans DOM, testé dans Node).
// Demande de Sébastien (26/11/2026) : choisir exactement les instruments qu'on veut faire sonner, et entendre l'accord harmonisé, jamais trois notes à l'unisson.
// Règles : chaque instrument reçoit une note de l'accord dans sa propre zone jouable ; deux instruments ne jouent jamais la même hauteur (unisson interdit) ;
// la basse joue la fondamentale quand elle le peut, et les autres notes se répartissent dans l'ordre indiqué par l'accord.
// Le placement est un appariement complet (Kuhn) : un instrument ne perd sa note que si aucun placement sans unisson n'existe pour tous.
import { jouables } from "./donnees.js?v=a828d98117";

// Les accords : classes de hauteur (0 = do), fondamentale en tête, puis l'ordre de répartition du grave à l'aigu.
export const ACCORDS = {
  do: { id: "do", nom: "do majeur", classes: [0, 4, 7], ordre: [0, 7, 4] },
  la: { id: "la", nom: "la mineur", classes: [9, 0, 4], ordre: [9, 4, 0] },
  sol7: { id: "sol7", nom: "sol 7 (dominante)", classes: [7, 11, 2, 5], ordre: [7, 2, 11, 5] },
  fa: { id: "fa", nom: "fa majeur", classes: [5, 9, 0], ordre: [5, 0, 9] },
  sol: { id: "sol", nom: "sol majeur", classes: [7, 11, 2], ordre: [7, 2, 11] },
  re: { id: "re", nom: "ré mineur", classes: [2, 5, 9], ordre: [2, 9, 5] },
  mi: { id: "mi", nom: "mi majeur", classes: [4, 8, 11], ordre: [4, 11, 8] },
  // Accords ajoutés (en bas de la liste) : septième de do, mi mineur, sol mineur, la mineur avec septième.
  do7: { id: "do7", nom: "do 7", classes: [0, 4, 7, 10], ordre: [0, 7, 4, 10], autre: true, prof: true },
  mi_m: { id: "mi_m", nom: "mi mineur", classes: [4, 7, 11], ordre: [4, 11, 7], autre: true, prof: true },
  sol_m: { id: "sol_m", nom: "sol mineur", classes: [7, 10, 2], ordre: [7, 2, 10], autre: true, prof: true },
  la7: { id: "la7", nom: "la mineur 7", classes: [9, 0, 4, 7], ordre: [9, 4, 0, 7], autre: true, prof: true },
  // Accords pour les cadences avancées (niveau enseignant) : sixte napolitaine (si bémol majeur), dominante secondaire, mi 7 (Coltrane), fa mineur.
  sib: { id: "sib", nom: "si bémol majeur", classes: [10, 2, 5], ordre: [10, 5, 2], autre: true, prof: true },
  reb: { id: "reb", nom: "ré bémol majeur", classes: [1, 5, 8], ordre: [1, 8, 5], autre: true, prof: true },
  re7: { id: "re7", nom: "ré 7 (dominante de sol)", classes: [2, 6, 9, 0], ordre: [2, 6, 9, 0], autre: true, prof: true },
  mi7: { id: "mi7", nom: "mi 7", classes: [4, 8, 11, 2], ordre: [4, 11, 8, 2], autre: true, prof: true },
  fa_m: { id: "fa_m", nom: "fa mineur", classes: [5, 8, 0], ordre: [5, 0, 8], autre: true, prof: true },
  // Amas de Ligeti (enseignant) : des demi-tons serrés, de plus en plus larges, puis une superposition de deux triades.
  amas3: { id: "amas3", nom: "amas de trois demi-tons", classes: [0, 1, 2], ordre: [0, 1, 2], autre: true, prof: true },
  amas5: { id: "amas5", nom: "amas de cinq demi-tons", classes: [0, 1, 2, 3, 4], ordre: [0, 1, 2, 3, 4], autre: true, prof: true },
  amas7: { id: "amas7", nom: "amas de sept demi-tons", classes: [0, 1, 2, 3, 4, 5, 6], ordre: [0, 1, 2, 3, 4, 5, 6], autre: true, prof: true },
  sup: { id: "sup", nom: "superposition do majeur et fa dièse", classes: [0, 4, 7, 6, 10, 1], ordre: [0, 6, 4, 10, 7, 1], autre: true, prof: true },
  // Grappe (cluster) : les douze demi-tons. Chaque instrument prend un demi-ton différent, près du centre : un bloc serré, dissonant.
  grappe: { id: "grappe", nom: "grappe chromatique (cluster)", classes: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], ordre: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], autre: true, grappe: true, prof: true },
};
// La disposition : serré (les notes se tiennent près d'un même centre) ou ouvert (chaque instrument reste dans son registre naturel).
// moyen est entre les deux. Le centre est la fondamentale de l'accord, la plus proche de do4 au-dessus de sol3.
export const DISPOSITIONS = {
  serre: { id: "serre", nom: "serré", poids: 1, explication: "Les notes se tiennent dans une même région : un bloc compact, aux voix serrées." },
  moyen: { id: "moyen", nom: "moyen", poids: 0.5, explication: "Entre le serré et l'ouvert." },
  ouvert: { id: "ouvert", nom: "ouvert", poids: 0, explication: "Chaque instrument joue dans son registre naturel : les notes s'étalent du grave à l'aigu." },
};
export function centreDe(accord) {
  for (let m = 55; m < 67; m++) if (m % 12 === accord.classes[0]) return m;
  return 60;
}
const cible = z => z[0] + (z[1] - z[0]) * 0.4;   // le registre visé : au tiers bas de la zone, là où l'instrument sonne le plus naturellement
// Zone étendue : jusqu'à MARGE demi-tons au-delà des enregistrements (la tessiture réelle de l'instrument reste la limite). Sans cette marge, vingt instruments ne trouvent pas assez de hauteurs distinctes.
const MARGE = 4, PENALITE_HORS = 6;
export const zoneEtendue = inst => (!inst.banque || !inst.echant || !inst.tess) ? null : [Math.max(inst.tess[0], inst.echant[0] - MARGE), Math.min(inst.tess[1], inst.echant[1] + MARGE)];

// instruments : objets du plan (donnees.js) avec une zone jouable. Renvoie [{ inst, m }] du grave à l'aigu, m = numéro MIDI (60 = do4).
// precedent (facultatif) : Map identifiant d'instrument -> note précédente ; une voix qui suit un accord reste alors près de sa note précédente.
export function voicerAccord(instruments, zoneDe = zoneEtendue, accord = ACCORDS.do, precedent = null, disposition = DISPOSITIONS.ouvert, decal = null) {   // zoneDe : la zone où l'instrument peut jouer ; une note hors de la zone enregistrée coûte plus cher
  // Le chœur double l'orchestre, comme dans une vraie partition : ses quatre pupitres se répartissent l'accord entre eux, sans prendre les hauteurs des instruments.
  const chante = instruments.filter(i => i.fam === "voix");
  if (chante.length && chante.length < instruments.length) return [instruments.filter(i => i.fam !== "voix"), chante].flatMap(g => voicerAccord(g, zoneDe, accord, precedent, disposition, decal)).sort((a, b) => a.m - b.m);
  const zones = instruments.map(inst => ({ inst, z: zoneDe(inst) })).filter(x => x.z);
  zones.sort((a, b) => (a.z[0] + a.z[1]) - (b.z[0] + b.z[1]) || a.inst.id.localeCompare(b.inst.id));   // ordre fixe : même sélection, même accord
  const n = zones.length, d = disposition || DISPOSITIONS.ouvert, centre = centreDe(accord);
  // le registre visé : le centre pondéré par la disposition, ou le tiers bas de la zone si l'accord est ouvert
  const visee = (z, inst) => (d.poids ? d.poids * centre + (1 - d.poids) * cible(z) : cible(z)) + (decal ? decal(inst) : 0);
  // candidats de chaque instrument, du meilleur au moins bon
  const candidats = zones.map(({ inst, z }, k) => {
    const liste = [], enregistre = jouables(inst), pref = accord.ordre[k % accord.ordre.length];
    for (let m = z[0]; m <= z[1]; m++) {
      if (accord.classes.indexOf(m % 12) < 0) continue;
      const hors = !enregistre || m < enregistre[0] || m > enregistre[1];
      const pr = precedent && precedent.get(inst.id);
      liste.push({ m, cout: Math.abs(m - visee(z, inst)) / 12 * 3 + (m % 12 === pref ? 0 : 4) + (hors ? PENALITE_HORS : 0) + (pr != null ? Math.abs(m - pr) * 0.6 : 0) });
    }
    return liste.sort((a, b) => a.cout - b.cout || a.m - b.m).map(x => x.m);
  });
  // appariement : les instruments les plus contraints d'abord
  const ordre = [...Array(n).keys()].sort((a, b) => candidats[a].length - candidats[b].length || a - b);
  const propriétaire = new Map();   // hauteur MIDI -> index de l'instrument qui la joue
  const affecte = new Array(n).fill(null);
  function essayer(i, vus) {
    for (const m of candidats[i]) {
      if (vus.has(m)) continue; vus.add(m);
      if (!propriétaire.has(m) || essayer(propriétaire.get(m), vus)) { propriétaire.set(m, i); affecte[i] = m; return true; }
    }
    return false;
  }
  for (const i of ordre) essayer(i, new Set());
  // une hauteur peut avoir été reprise par un autre instrument pendant l'appariement : on relit la table
  for (const [m, i] of propriétaire) affecte[i] = m;
  return zones.map(({ inst }, i) => affecte[i] === null ? null : { inst, m: affecte[i] }).filter(Boolean).sort((a, b) => a.m - b.m);
}

// Les couleurs d'orchestre (enseignant) : la répartition des registres par famille, à la manière de quelques compositeurs.
// Ce sont des approximations pédagogiques du style, pas une analyse des partitions. `decal` : demi-tons ajoutés à la hauteur visée de chaque famille.
const decalParFamille = t => i => t[i.fam] || 0;
export const COULEURS = {
  neutre: { nom: "Neutre : la disposition choisie", decal: null },
  ravel: { nom: "À la Ravel : bois très aigus, cordes médianes, couleurs étagées", decal: decalParFamille({ bois: 12, cordes: 5 }) },
  mahler: { nom: "À la Mahler : grand écart, cordes très graves et cuivres aigus", decal: decalParFamille({ cordes: -12, cuivres: 12 }) },
  debussy: { nom: "À la Debussy : cordes et bois en hauteur, cuivres en retrait", decal: decalParFamille({ cordes: 12, bois: 12, cuivres: -12 }) },
  mozart: { nom: "À la Mozart : cuivres au médium, cordes et bois équilibrés", decal: decalParFamille({ cuivres: -12, cordes: -5 }) },
  beethoven: { nom: "À la Beethoven : fond plein, cordes et cuivres graves", decal: decalParFamille({ cordes: -12, cuivres: -12 }) },
  brahms: { nom: "À la Brahms : médium épais, cordes et cuivres graves", decal: decalParFamille({ cordes: -5, cuivres: -7 }) },
};
// Le décalage d'une couleur, ou null pour la disposition seule.
export function decalDe(couleur) { return (COULEURS[couleur] || COULEURS.neutre).decal; }
