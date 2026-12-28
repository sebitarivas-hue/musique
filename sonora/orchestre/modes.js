// SONORA Orchestre, espace 01 : les modes de jeu, propres à chaque instrument (28/12/2026, Sébastien : « des menus plus adaptés à chaque instrument, les roulements pour les percus,
// les voyelles pour le chœur, et une interface plus immédiate pour les modes de jeux sans prendre trop de place »). Sans DOM, testé dans Node.
// Un mode choisi reste actif : le clavier, les registres et la gamme jouent avec lui. `imite` : pas d'enregistrement de cette technique, l'écran le dit.
import { PIZZICATO, TREMOLO, COL_LEGNO, STACCATO, MARCATO, HARMONIQUES, ROULEMENTS, ROULEMENTS_RECONSTITUES, jouables, gamme } from "./donnees.js?v=f2069a78af";
import { roulement, frappeFinale } from "./boucle.js?v=f2069a78af";

export const VOYELLES = [["a", "A"], ["e", "É"], ["i", "I"], ["o", "O"], ["u", "OU"]];
export const banqueVoyelle = (banque, v) => banque + (v === "a" ? "" : "-" + v);
const CORDES = [
  ["arco", "Archet", null, "L'archet frotte la corde : le son dure tant que l'archet avance."],
  ["pizz", "Pizzicato", PIZZICATO, "Les doigts pincent la corde, l'archet reste en l'air : une attaque nette, un son court."],
  ["trem", "Trémolo", TREMOLO, "L'archet va et vient très vite sur la même note : le son frémit, l'attente monte."],
  ["stacc", "Staccato", STACCATO, "Chaque note est courte et séparée de la suivante."],
  ["marc", "Marcato", MARCATO, "L'archet mord la corde au début de chaque note : chaque attaque est accentuée."],
  ["hrm", "Harmoniques", HARMONIQUES, "Le doigt effleure la corde sans l'appuyer : le son devient pâle, presque sifflé."],
  ["col", "Col legno", COL_LEGNO, "La corde est frappée avec le bois de l'archet : presque une percussion."],
];
const SOURDINE = { id: "sourdine", nom: "Sourdine", filtre: "sourdine", imite: true };
const VENT = [
  { id: "tenu", nom: "Tenu", dit: "Un seul souffle pour une seule note : le son reste égal du début à la fin." },
  { id: "lie", nom: "Lié", long: 1.3, demo: "cinq", dit: "Plusieurs notes dans le même souffle, sans coup de langue entre elles." },
  { id: "pique", nom: "Piqué", duree: 0.14, demo: "repete", dit: "La langue coupe le souffle : des notes très courtes, séparées par du silence." },
  { id: "accent", nom: "Accentué", duree: 0.42, vitesse: 1, demo: "trois", dit: "Chaque note part d'un coup de langue énergique, puis s'arrête avant la suivante." },
  { id: "enfle", nom: "Enflé", env: "soufflet", dit: "Le même souffle grandit, puis diminue : crescendo, decrescendo." },
];
const NOTES_PERCU = {
  timbales: "Deux baguettes frappent la peau en alternance, assez vite pour que les coups se fondent.", grosseCaisse: "Deux mailloches en alternance : un grondement continu, sans hauteur.",
  caisseClaire: "Les baguettes rebondissent sur la peau : les coups sont si serrés qu'on n'entend plus qu'un bruissement.", cymbales: "Deux mailloches douces sur une cymbale suspendue : le métal se charge peu à peu.",
  tambourBasque: "On secoue le cadre : ce sont les cymbalettes qu'on entend.", triangle: "La baguette va et vient très vite dans un angle du triangle.", castagnettes: "Les doigts frappent l'un après l'autre, très vite.",
};
const RECONSTITUES = [...ROULEMENTS_RECONSTITUES, "castagnettes"];
// Des rythmes célèbres : instants et durées en temps (noires), joués à 76 à la noire. Le Boléro de Ravel : deux mesures à trois temps.
const T = 1 / 6, BOL = [0, .5, .5 + T, .5 + 2 * T, 1, 1.5, 1.5 + T, 1.5 + 2 * T, 2, 2.5, 3, 3.5, 3.5 + T, 3.5 + 2 * T, 4, 4.5, 4.5 + T, 4.5 + 2 * T, 5, 5 + T, 5 + 2 * T, 5.5, 5.5 + T, 5.5 + 2 * T, 6];
export const RYTHMES = {
  caisseClaire: { nom: "Boléro", temps: BOL, dit: "Les deux mesures que la caisse claire répète du début à la fin du Boléro de Ravel (1928), sans jamais changer." },
  castagnettes: { nom: "Boléro d'Espagne", temps: [0, .5, .5 + T, .5 + 2 * T, 1, 1.5, 2, 2.5, 3, 3.5, 3.5 + T, 3.5 + 2 * T, 4, 4.5, 5, 5.5, 6], dit: "Le rythme de la danse espagnole à trois temps : une croche, un triolet serré, puis quatre croches." },
  grosseCaisse: { nom: "Marche", temps: [0, 1, 2, 3, 4], dit: "Un coup par pas : la grosse caisse fait marcher tout le monde ensemble." },
  tambourBasque: { nom: "Tarentelle", temps: [0, 2 / 3, 1, 5 / 3, 2, 8 / 3, 3, 11 / 3, 4], dit: "Un long, un court : le balancement de la tarentelle, danse du sud de l'Italie." },
};
const GLISS = { id: "gliss", nom: "Glissando", demo: "gliss" };

export function modesDe(inst) {
  if (!inst) return [];
  const id = inst.id;
  if (inst.fam === "voix") return [
    ...VOYELLES.map(([v, nom]) => ({ id: "v-" + v, nom, banque: banqueVoyelle(inst.banque, v), voyelle: true, dit: { a: "La bouche grande ouverte : le son est plein, il porte loin.", e: "La langue avance, les lèvres s'étirent : le son s'éclaire.", i: "La langue touche presque le palais : la voyelle la plus fine, la plus brillante.", o: "Les lèvres s'arrondissent : le son devient sombre et rond.", u: "Les lèvres presque fermées : la voyelle la plus sourde, idéale pour accompagner." }[v] })),
    { id: "voyelles", nom: "A É I O OU", demo: "voyelles", dit: "La même note sur cinq voyelles : la hauteur ne change pas, le timbre change. C'est la bouche qui filtre le son." },
    { id: "enfle", nom: "Enflé", env: "soufflet", dit: "La note naît, grandit, puis s'éteint sur le même souffle : la messa di voce des chanteurs italiens." }];
  if (id === "harpe") return [
    { id: "pince", nom: "Pincé", dit: "Le bout des doigts pince la corde, qui continue de vibrer." },
    { ...GLISS, dit: "La main balaie toutes les cordes : c'est le geste le plus célèbre de la harpe." },
    { id: "arpege", nom: "Arpège", demo: "arpege", dit: "Les notes d'un accord l'une après l'autre. Le mot vient de l'italien arpa, la harpe." },
    { id: "etouffe", nom: "Étouffé", duree: 0.16, demo: "cinq", imite: true, dit: "La paume arrête la corde aussitôt pincée : le son est sec." }];
  if (id === "xylophone") return [
    { id: "frappe", nom: "Frappé", demo: "cinq", dit: "Une baguette, une lame : un son sec, sans résonance." },
    { id: "roul", nom: "Roulement", roul: "refait", dit: "Le bois ne résonne pas : pour tenir une note, on la frappe très vite avec deux baguettes." }, { ...GLISS, dit: "La baguette court sur les lames sans s'arrêter." }];
  if (id === "cloches") return [
    { id: "frappe", nom: "Frappé", dit: "Un coup de maillet en haut du tube, puis on laisse vibrer." },
    { id: "volee", nom: "Volée", demo: "volee", dit: "Plusieurs cloches se répondent et leurs résonances se mêlent, comme au clocher." },
    { id: "etouffe", nom: "Étouffé", duree: 0.3, demo: "trois", imite: true, dit: "La main ou la pédale arrête le tube." }];
  if (id === "celesta") return [
    { id: "frappe", nom: "Joué", demo: "cinq", dit: "Le marteau frappe la lame d'acier : un son clair, qui flotte." },
    { id: "arpege", nom: "Arpège", demo: "arpege", dit: "Les notes d'un accord égrenées : le célesta de la Fée Dragée de Tchaïkovski." }, { ...GLISS, dit: "Le doigt glisse sur les touches blanches du clavier." }];
  if (inst.coup || id === "timbales") {
    const L = [{ id: "coup", nom: "Coup", dit: "Une seule frappe, et on laisse vibrer." }, { id: "doux", nom: "Doux", vitesse: 0.32, dit: "La même frappe, à peine posée : le timbre s'assombrit." }, { id: "fort", nom: "Fort", vitesse: 1, dit: "Toute l'énergie du bras : l'attaque ressort." }];
    if (inst.coup && inst.coup.notes) L.splice(1, 0, { id: "blocs", nom: "Quatre blocs", demo: "blocs", dit: "Du plus grand au plus petit, du plus grave au plus aigu." });
    if (ROULEMENTS[id] || RECONSTITUES.includes(id)) {
      const r = ROULEMENTS[id] ? "enregistre" : "refait";
      L.push({ id: "roul", nom: "Roulement", roul: r, dit: NOTES_PERCU[id] }, { id: "rcres", nom: "Roulement crescendo", roul: r, env: "cres", dit: "Le même roulement part de presque rien et monte jusqu'au coup final : l'orchestre retient son souffle." });
    }
    if (["cymbales", "tamTam", "triangle"].includes(id)) L.push({ id: "etouffe", nom: "Étouffé", duree: 0.22, court: true, imite: true, dit: "On frappe, puis la main arrête le métal." });
    if (RYTHMES[id]) L.push({ id: "rythme", nom: RYTHMES[id].nom, demo: "rythme", dit: RYTHMES[id].dit });
    return L;
  }
  if (inst.fam === "cordes") {
    const L = CORDES.filter(([, , t]) => !t || t[id]).map(([m, nom, t, dit]) => ({ id: m, nom, dit, ...(t ? { banque: t[id].banque, echant: t[id].echant } : {}), ...({ pizz: { demo: "cinq" }, stacc: { demo: "cinq" }, marc: { demo: "trois" }, col: { demo: "repete" } }[m] || {}) }));
    L.push({ ...SOURDINE, dit: "Une petite pince posée sur le chevalet assourdit l'instrument." }, { id: "sulpont", nom: "Sul ponticello", filtre: "sulpont", imite: true, dit: "L'archet joue tout près du chevalet : le son devient métallique, inquiétant." }); return L;
  }
  const V = VENT.map(m => ({ ...m, ...(inst.fam === "cuivres" && m.id === "tenu" ? { dit: "Les lèvres vibrent dans l'embouchure et le souffle porte la note, égale jusqu'au bout." } : {}) }));
  if (inst.fam === "cuivres" && id !== "tuba") V.push({ ...SOURDINE, dit: id === "cors" ? "La main ou un cône bouche le pavillon : le cor semble jouer très loin." : "Un cône placé dans le pavillon étouffe et colore le son." });
  return V;
}

// Ce que joue un mode : { inst, ev, env, filtre, duree }. notes : une note (touche, registre), plusieurs avec un pas (gamme), ou null pour la démonstration du mode.
export function jeuDe(inst, mode, notes, pas) {
  const sans = !!inst.coup, base = mode.banque || (sans ? inst.coup.banque : inst.banque), v = mode.vitesse || 0.8;
  const jou = { ...inst, banque: base, echant: mode.echant || inst.echant }, z = sans ? null : jouables(jou), mil = z ? Math.round((z[0] + z[1]) / 2) : 60, G = z ? gamme(jou) : [60], un = (inst.coup && inst.coup.duree) || 1.9;
  const son = d => (mode.duree ? Math.min(mode.duree, d) : d * (mode.long || 1)), R = [{ inst: jou, ev: [], env: mode.env || null, filtre: mode.filtre || null }];
  const suite = (L, p, fin) => L.forEach((m, k) => R[0].ev.push({ t: k * p, duree: son(k === L.length - 1 && fin ? fin : p * 0.95), notes: [m], vitesse: v }));
  if (mode.roul) {
    const d = 2.8, m = notes ? notes[0] : mil;
    if (notes && notes.length > 1) notes.forEach((n, k) => R[0].ev.push(...roulement(k * 0.7, 0.6, n)));
    else if (mode.roul === "enregistre") { R[0].inst = { ...jou, banque: ROULEMENTS[inst.id] }; R[0].ev.push({ t: 0, duree: d, notes: [60], vitesse: 0.85 }); }
    else R[0].ev.push(...roulement(0, d, m));
    if (sans && !(notes && notes.length > 1)) { const f = frappeFinale(inst, d); if (f || mode.env === "cres") R.push({ inst: jou, ev: f ? f.ev : [{ t: d, duree: un, notes: [60], vitesse: 1 }] }); }
    else if (mode.env === "cres") R.push({ inst: jou, ev: [{ t: d, duree: un, notes: [m], vitesse: 1 }] });
  } else if (sans) {
    if (mode.demo === "blocs") inst.coup.notes.forEach((m, k) => R[0].ev.push({ t: k * 0.3, duree: 0.6, notes: [m], vitesse: v }));
    else if (mode.demo === "rythme") { const L = RYTHMES[inst.id].temps, p = 60 / 76; L.forEach((t, k) => R[0].ev.push({ t: t * p, duree: k === L.length - 1 ? 0.9 : 0.4, notes: [60], vitesse: Math.abs(t - Math.round(t)) < 0.01 ? 0.95 : 0.6 })); }
    else R[0].ev.push({ t: 0, duree: mode.duree || un, notes: [60], vitesse: v });
  } else if (notes) { if (notes.length > 1) suite(notes, pas || 0.5, (pas || 0.5) * 1.8); else suite(notes, 1.9, 1.9); }
  else if (mode.demo === "cinq") suite([...G.slice(0, 5), ...G.slice(1, 4).reverse(), G[0]], 0.3, 0.9);
  else if (mode.demo === "trois") suite([G[0], G[2] ?? G[0], G[4] ?? G[0]], 0.55, 0.9);
  else if (mode.demo === "repete") suite([mil, mil, mil, mil, mil, mil + 2 <= z[1] ? mil + 2 : mil, mil], 0.26, 0.5);
  else if (mode.demo === "arpege") { const A = G.filter((_, k) => [0, 2, 4, 7].includes(k)); suite([...A, ...A.slice(1, -1).reverse(), A[0]], 0.24, 1.6); }
  else if (mode.demo === "gliss") { const L = []; for (let m = z[0]; m <= z[1]; m++) if ([0, 2, 4, 5, 7, 9, 11].includes(m % 12)) L.push(m); [...L, ...L.slice(0, -1).reverse()].forEach((m, k) => R[0].ev.push({ t: k * 0.055, duree: 0.9, notes: [m], vitesse: 0.62 })); }
  else if (mode.demo === "volee") [G[7] ?? z[1], G[4], G[2], G[0], G[4], G[2], G[0]].filter(m => m != null).forEach((m, k) => R[0].ev.push({ t: k * 0.55, duree: 2.6, notes: [m], vitesse: 0.75 }));
  else if (mode.demo === "voyelles") { R.length = 0; VOYELLES.forEach(([x], k) => R.push({ inst: { ...inst, banque: banqueVoyelle(inst.banque, x) }, ev: [{ t: k * 1.05, duree: 1.15, notes: [mil], vitesse: v }], env: null, filtre: null })); }
  else suite([mil], 2.2, mode.env ? 2.8 : 2.2);
  const fin = Math.max(...R.flatMap(r => r.ev.map(e => e.t + e.duree)));
  return { pistes: R, duree: fin + (mode.court ? 0.3 : 0.8), notes: notes || (z ? [...new Set(R[0].ev.flatMap(e => e.notes))] : []) };
}
// L'enveloppe d'un crescendo ou d'un son enflé, posée sur le son rendu (la banque n'a qu'une nuance par note).
export function enveloppe(lr, env, sr, d) {
  if (!env || !lr) return lr; const n = Math.round(d * sr);
  for (const c of lr) for (let i = 0; i < c.length; i++) { const x = Math.min(1, i / n); c[i] *= env === "cres" ? 0.05 + 0.95 * Math.pow(x, 1.7) : 0.08 + 0.92 * Math.pow(Math.sin(Math.PI * Math.min(1, x * 0.94 + 0.03)), 1.3); }
  return lr;
}
