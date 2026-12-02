// SONORA Orchestre : la Farbenmelodie (enseignant). Sans DOM, testé dans Node.
// Idée de Schoenberg (Farben, cinquième pièce pour orchestre, op. 16, 1909) : une même hauteur change de couleur quand
// le timbre passe d'une famille à l'autre. Ici, la note ne bouge pas (ou très peu) : seule la nuance croisée change de famille.
// Une famille qui s'éteint (decrescendo) et une famille qui s'allume (crescendo) jouent la note au même instant : l'oreille entend une couleur qui se transforme.
import { INSTRUMENTS } from "./donnees.js?v=f16654efb0";

// L'instrument qui représente chaque famille dans ce jeu (son registre couvre les hauteurs utilisées).
export const FARBEN_INSTRUMENT = { cordes: "violons1", bois: "hautbois", cuivres: "cors" };

// Les exemples : chaque étape donne la famille qui joue, la hauteur (MIDI) et la durée en temps (noires).
// Un croisement a lieu au début de chaque étape : la famille précédente s'éteint, la nouvelle s'allume, sur la première moitié de l'étape.
export const FARBEN_EXEMPLES = [
  { id: "une-note", titre: "Une note, trois couleurs", etapes: [
      { f: "cordes", m: 67, temps: 2 }, { f: "bois", m: 67, temps: 2 }, { f: "cuivres", m: 67, temps: 2 }, { f: "cordes", m: 67, temps: 2 } ],
    explication: "Le sol ne bouge pas. Les cordes s'éteignent pendant que les bois s'allument, puis les bois cèdent aux cuivres : seule la couleur change." },
  { id: "ligne", titre: "Une ligne qui change de couleur", etapes: [
      { f: "cordes", m: 67, temps: 1.5 }, { f: "bois", m: 70, temps: 1.5 }, { f: "cuivres", m: 72, temps: 1.5 }, { f: "bois", m: 67, temps: 1.5 } ],
    explication: "La ligne monte puis redescend. Chaque note change de famille par croisement de nuances, si bien que la couleur suit la mélodie." },
];

// Le début de chaque étape et la durée totale, en secondes.
export function plan(etapes, pulse) {
  const debuts = []; let t = 0;
  etapes.forEach(e => { debuts.push(t); t += e.temps * pulse; });
  return { debuts, duree: t };
}

// Les attaques de chaque famille : une attaque par pas (un quart de temps), sur un son qui se chevauche, à la vitesse du croisement.
// La famille qui s'éteint garde sa hauteur : seule la couleur passe, la note reste celle qu'elle jouait.
export function planFarben(etapes, pulse = 60 / 70, pas = pulse / 4) {
  const { debuts, duree } = plan(etapes, pulse);
  const familles = [...new Set(etapes.map(e => e.f))];
  const ev = Object.fromEntries(familles.map(f => [f, []]));
  const noteDe = Object.fromEntries(familles.map(f => [f, null]));
  for (let t = 0; t < duree - 0.02; t += pas) {
    // l'étape en cours, et la précédente (celle qu'on éteint)
    let k = 0; while (k + 1 < etapes.length && debuts[k + 1] <= t) k++;
    const e = etapes[k], prev = k > 0 ? etapes[k - 1] : null, H = e.temps * pulse / 2, dans = t - debuts[k];
    const memeFamille = prev && prev.f === e.f;
    for (const f of familles) {
      let v = 0;
      if (f === e.f) v = memeFamille ? 1 : Math.min(1, dans / H);   // montée linéaire sur la première moitié de l'étape
      else if (prev && f === prev.f && !memeFamille) v = Math.max(0, 1 - dans / H);   // la famille précédente s'éteint, sur la même moitié
      if (f === e.f) noteDe[f] = e.m;
      if (v > 0.02 && noteDe[f] != null) ev[f].push({ t, duree: pas * 1.7, notes: [noteDe[f]], vitesse: Math.min(1, v) * 0.9 });
    }
  }
  return { duree: duree + 1.0, pistes: familles.map(f => ({ famille: f, inst: INSTRUMENTS.find(i => i.id === FARBEN_INSTRUMENT[f]), ev: ev[f] })).filter(p => p.inst) };
}
