// SONORA Orchestre : l'expression (sans DOM, testé dans Node).
// Trois choses que l'élève règle sur tout l'orchestre choisi : la nuance (pp à ff, les accents « sfz », les crescendos et decrescendos),
// le motif (la note tenue, la pulsation, les croches, le pointé) et l'entrée en cascade, de la flûte à la caisse claire, dans l'ordre du plan.
import { INSTRUMENTS, jouables } from "./donnees.js?v=859340e343";

// Une nuance donne une vitesse de jeu entre 0 et 1 (le son se règle par elle, sans écrêtage).
// `de` et `a` : pour un crescendo ou un decrescendo, la vitesse passe linéairement de l'une à l'autre sur toute la phrase.
// `accent` : la première note est frappée plus fort (sfz : un accent, puis le son revient à la nuance de départ).
export const NUANCES = {
  pp: { id: "pp", nom: "pianissimo (pp)", v: 0.3 },
  p: { id: "p", nom: "piano (p)", v: 0.5 },
  mf: { id: "mf", nom: "mezzo-forte (mf)", v: 0.75 },
  f: { id: "f", nom: "forte (f)", v: 0.9 },
  ff: { id: "ff", nom: "fortissimo (ff)", v: 1.0 },
  sfz: { id: "sfz", nom: "sforzando (sfz, accent puis piano)", v: 0.5, accent: 1.0 },
  fp: { id: "fp", nom: "forte puis piano (fp)", v: 0.45, accent: 0.95 },
  cres: { id: "cres", nom: "crescendo (du pp au ff)", de: 0.3, a: 1.0 },
  decr: { id: "decr", nom: "decrescendo (du ff au pp)", de: 1.0, a: 0.3 },
  dim: { id: "dim", nom: "diminuendo (du f au niente)", de: 0.9, a: 0.05 },
  niente: { id: "niente", nom: "niente (du silence au mf, de plus en plus fort)", de: 0.05, a: 0.75 },
};

// Les durées des motifs sont en temps (noires) : elles suivent le tempo réglé (`pulse`, en secondes par noire).
// PULSE_DEFAUT : 60 / 70, soit 0,857 s par noire (tempo 70).
export const TEMPO_DEFAUT = 70;
export const pulseDe = bpm => 60 / bpm;
export const PULSE_DEFAUT = pulseDe(TEMPO_DEFAUT);
// Un motif : la longueur de chaque attaque (en temps), en boucle. `sonore` : la durée tenue de chaque attaque (plus courte = détachée).
// tenu : une seule note tenue sur toute la phrase (aucune attaque répétée).
export const MOTIFS = {
  tenu: { id: "tenu", nom: "Notes tenues", attaques: null, sonore: null, explication: "Une note tenue sur toute la phrase." },
  pulsation: { id: "pulsation", nom: "Pulsation (noires détachées)", attaques: [1], sonore: [0.7], explication: "La même note frappée à chaque temps, détachée : un battement régulier." },
  croches: { id: "croches", nom: "Croches (double pulsation)", attaques: [0.5], sonore: [0.35], explication: "Deux attaques par temps : le mouvement ne s'arrête plus." },
  pointe: { id: "pointe", nom: "Pointé (long, court)", attaques: [0.75, 0.25], sonore: [0.7, 0.22], explication: "Une note longue puis une courte, en boucle : le rythme pointé des marches et des fanfares." },
  // Arpège : l'instrument parcourt les notes de l'accord dans sa tessiture (montée puis descente). Calculé par arpege(), pas par evenementsMotif().
  arpege: { id: "arpege", nom: "Arpège (notes de l'accord, montée et descente)", attaques: null, sonore: null, explication: "Chaque section égrène les notes de l'accord dans sa tessiture : un arpège, comme aux harpes et aux cordes." },
};

// Les notes de l'accord (classes) dans la zone jouable de l'instrument, du grave à l'aigu.
export function notesDuRegistre(inst, classes) {
  const z = jouables(inst); if (!z) return [];
  const out = []; for (let m = z[0]; m <= z[1]; m++) if (classes.includes(m % 12)) out.push(m);
  return out;
}
// L'arpège d'une section : montée puis descente sur ses notes, une attaque toutes les `pas` secondes, sur duree secondes.
// Les formes d'arpège (enseignant) : chaque forme dessine les notes de l'accord dans la tessiture de la section.
export const FORMES_ARPEGE = {
  alterne: "Montée puis descente (le dessin de base)",
  montant: "Montée : du grave à l'aigu",
  descendant: "Descente : de l'aigu au grave",
  triolet: "Triolets : trois notes par temps, la première accentuée",
  brise: "Accord brisé : 1, 3, 5, 3 par temps (quatre notes)",
  ostinato: "Ostinato : la note la plus grave, répétée en croches",
};
export function arpege(inst, classes, debut, duree, pulse = PULSE_DEFAUT, ratio = 1, forme = "alterne") {
  const notes = notesDuRegistre(inst, classes); if (!notes.length) return [];
  const n = notes.length, alterne = n > 2 ? [...notes, ...notes.slice(1, -1).reverse()] : notes;
  let seq = alterne, pas = pulse / 3, vit = () => 1;
  if (forme === "montant") seq = notes;
  else if (forme === "descendant") seq = [...notes].reverse();
  else if (forme === "triolet") vit = k => (k % 3 === 0 ? 1 : 0.8);
  else if (forme === "brise") { seq = [0, Math.floor(n / 2), n - 1, Math.floor(n / 2)].map(i => notes[Math.min(i, n - 1)]); pas = pulse / 4; }
  else if (forme === "ostinato") { seq = [notes[0]]; pas = pulse / 2; }
  const ev = []; for (let k = 0, t = debut; t < debut + duree - 0.05; k++, t += pas) ev.push({ t, duree: pas * 0.9 * ratio, notes: [seq[k % seq.length]], vitesse: vit(k) });
  return ev;
}

// Les vitesses d'une phrase de n attaques, pour une nuance.
export function vitesses(nuanceId, n) {
  const N = NUANCES[nuanceId] || NUANCES.mf, out = [];
  for (let k = 0; k < n; k++) {
    if (N.de != null) out.push(N.de + (N.a - N.de) * (n > 1 ? k / (n - 1) : 1));
    else if (N.accent != null && k === 0) out.push(N.accent);
    else out.push(N.v);
  }
  return out;
}

// Les attaques d'une note répétée sur une durée, à partir de debut. Renvoie [{ t, duree, notes, vitesse }] : la vitesse reste à régler par appliquerNuance.
// Les articulations : la durée d'une note tenue (tenue), la vitesse, et le rapport appliqué à la durée de chaque attaque d'un motif
// (ratio : 1 = la durée du motif ; plus de 1 = les notes se lient à la suivante ; moins de 1 = détaché).
// Pour les cordes, les banques dédiées (pizzicato, staccato, marcato…) sont choisies dans orchestre.js ; le legato, le portato et le tenuto
// jouent la même banque que l'archet, et seule la durée change (c'est une imitation, pas un enregistrement).
const ARTICULATION = {
  arco: { ratio: 1, vitesse: 0.8, tenue: b => b },
  legato: { ratio: 1.5, vitesse: 0.8, tenue: b => b * 1.05 },
  tenuto: { ratio: 1, vitesse: 1, tenue: b => b },
  portato: { ratio: 0.7, vitesse: 0.8, tenue: b => b * 0.7 },
  stacc: { ratio: 0.4, vitesse: 0.8, tenue: () => 0.22 },
  staccatissimo: { ratio: 0.2, vitesse: 0.9, tenue: () => 0.12 },
  marc: { ratio: 0.6, vitesse: 1, tenue: b => Math.min(b, 0.9) },
  battu: { ratio: 0.5, vitesse: 0.9, tenue: () => 0.32 },
};
// La durée et la vitesse d'une note tenue pour une articulation ; les autres modes (pizzicato, trémolo…) gardent la durée de base.
export function articulationJeu(jeu, base) { const a = ARTICULATION[jeu] || ARTICULATION.arco; return { duree: a.tenue(base), vitesse: a.vitesse }; }
export function ratioJeu(jeu) { return (ARTICULATION[jeu] || ARTICULATION.arco).ratio; }

export function evenementsMotif(motifId, debut, duree, m, pulse = PULSE_DEFAUT, ratio = 1) {
  const M = MOTIFS[motifId] || MOTIFS.tenu, ev = [];
  if (!M.attaques) return [{ t: debut, duree, notes: [m], vitesse: 1 }];
  let t = debut, k = 0;
  while (t < debut + duree - 0.05) {
    const pas = M.attaques[k % M.attaques.length] * pulse, son = Math.min(M.sonore[k % M.sonore.length] * pulse * ratio, debut + duree - t);
    ev.push({ t, duree: son, notes: [m], vitesse: 1 });
    t += pas; k++;
  }
  return ev;
}

// Pose la nuance sur les attaques d'un instrument (la phrase entière, pas attaque par attaque : un crescendo traverse les accords d'une cadence).
export function appliquerNuance(evenements, nuanceId) {
  const vs = vitesses(nuanceId, evenements.length);
  return evenements.map((e, k) => ({ ...e, vitesse: vs[k] }));
}

// L'entrée en cascade : les sections entrent l'une après l'autre, dans l'ordre du plan (de la flûte à la caisse claire, comme sur la partition).
// Renvoie les identifiants dans cet ordre, sans doublon ; les identifiants inconnus sont écartés.
export const ORDRE_PLAN = INSTRUMENTS.map(i => i.id);
export function ordreCascade(ids) {
  return [...new Set(ids)].filter(id => ORDRE_PLAN.includes(id)).sort((a, b) => ORDRE_PLAN.indexOf(a) - ORDRE_PLAN.indexOf(b));
}
// Décalage d'entrée de chaque section : 0 pour la première, delai secondes pour la suivante, etc. Sans cascade, tous entrent ensemble.
export function decalages(ids, cascade, delai = 0.4) {
  const ordre = cascade ? ordreCascade(ids) : [];
  return new Map(ids.map(id => [id, cascade ? ordre.indexOf(id) * delai : 0]));
}

// Le motif de la 5e de Beethoven : ta ta ta taaa, c'est-à-dire sol, sol, sol, mi bémol (trois attaques courtes, puis une longue).
// Durées en temps (noires) : une attaque courte vaut une demi-noire, la longue deux noires. Hauteurs en MIDI : sol4 = 67, mi bémol4 = 63.
export const MOTIF_5E = { notes: [67, 67, 67, 63], durees: [0.5, 0.5, 0.5, 2] };
// Un passage du motif, à partir de debut (en secondes), avec un décalage de hauteur en demi-tons (pour caler sur la tessiture d'une section).
export function motifCinquieme(debut, pulse, decalage = 0) {
  const ev = []; let t = debut;
  MOTIF_5E.notes.forEach((m, k) => { const d = MOTIF_5E.durees[k] * pulse; ev.push({ t, duree: d * 0.9, notes: [m + decalage], vitesse: 1 }); t += d; });
  return ev;
}
// Les quatre groupes distincts : les cordes, les bois, les cuivres, puis tout l'orchestre (avec les nuances de la 5e : forte, puis très forte).
export const GROUPES_5E = [
  { id: "cordes", nom: "les cordes", familles: ["cordes"], nuance: "f" },
  { id: "bois", nom: "les bois", familles: ["bois"], nuance: "f" },
  { id: "cuivres", nom: "les cuivres", familles: ["cuivres"], nuance: "ff" },
  { id: "tutti", nom: "tout l'orchestre", familles: ["cordes", "bois", "cuivres"], nuance: "ff" },
];
