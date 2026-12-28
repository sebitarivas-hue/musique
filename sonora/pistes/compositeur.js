// Les morceaux de départ du mode blocs de SONORA Pistes : douze petits morceaux de huit mesures, écrits comme un compositeur les écrirait.
// Ce ne sont pas des motifs recopiés : chaque morceau a son tempo, son swing, son harmonie (accords à neuvième, treizième, emprunts au mode mineur), ses voix qui se suivent d'un accord à l'autre,
// une basse qui prépare l'accord suivant, une batterie avec des notes fantômes et des relances, des mélodies écrites mesure par mesure sur les accords, et un relief (deux sections, des nuances).
// Toutes les notes sont écrites en do (do majeur, ou do mineur) ; la tonalité choisie les transpose, sauf la batterie. Tout est déterministe : le même morceau est toujours le même.
// Sans DOM : testé dans Node (tests/compositeur.test.js), y compris la cohérence harmonique (la basse joue la fondamentale, la mélodie reste dans l'accord sur les temps forts).

// ---------------------------------------------------------------- outils d'écriture
const r3 = x => Math.round(x * 1000) / 1000;
const borne = (x, a, b) => Math.max(a, Math.min(b, x));
const nt = (t, d, n, v) => ({ t: r3(t), d: r3(d), n, v: r3(borne(v, 0.05, 1)) });
// Un petit générateur pseudo-aléatoire déterministe : l'humanisation est la même à chaque fois.
function alea(graine) { let s = graine >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
// Le swing : les croches du contretemps (et les doubles croches impaires) sont retardées ; a8 en temps (0,1 = swing léger, 0,17 = presque ternaire).
const swing = (t, a8, a16 = a8 * 0.5) => { const f = t - Math.floor(t); if (Math.abs(f - 0.5) < 1e-6) return t + a8; if (Math.abs(f - 0.25) < 1e-6 || Math.abs(f - 0.75) < 1e-6) return t + a16; return t; };
// Humaniser : un léger écart de placement et de force, tiré au sort mais toujours le même ; les notes restent dans la mesure (4 temps).
function vivant(notes, graine, { placement = 0.012, force = 0.05, temps = 4 } = {}) {
  const a = alea(graine);
  return notes.map(x => { const t = borne(x.t + (a() - 0.5) * 2 * placement, 0, temps - 0.05), v = x.v + (a() - 0.5) * 2 * force; return nt(t, Math.min(x.d, temps - t - 0.005), x.n, v); });
}
// Un accord « roulé » : les notes partent de la plus grave, à quelques centièmes de temps l'une de l'autre ; la plus haute est un peu plus forte (la voix qui chante).
const roule = (voix, t, d, v, ecart = 0.028) => voix.map((n, i) => nt(t + i * ecart, d - i * ecart, n, v + (i === voix.length - 1 ? 0.05 : 0) - (i === 0 ? 0.03 : 0)));
const plaque = (voix, t, d, v) => voix.map((n, i) => nt(t, d, n, v + (i === voix.length - 1 ? 0.06 : 0)));
const octave = (notes, o) => notes.map(x => ({ ...x, n: x.n + 12 * o }));

// Les pièces de batterie (numéros généraux)
const K = 36, S = 38, RIM = 37, CLAP = 39, HF = 42, HO = 46, TB = 41, TM = 45, TH = 48, CRASH = 49, RIDE = 51, SHK = 70;

// `niveau` : le niveau général du morceau (il multiplie le volume de chaque ligne) : une ballade n'a pas à être aussi forte qu'une house, et le Son pro compresse moins ce qui est plus doux, donc garde ses nuances.
// Un segment d'harmonie : { t, len, nom, fond (la basse, en MIDI), voix (la main droite), pcs (les classes de hauteur admises sur les temps forts) }.
const seg = (nom, fond, voix, pcs, len = 4, t = 0) => ({ t, len, nom, fond, voix, pcs: pcs.map(x => ((x % 12) + 12) % 12) });
// L'accord qui sonne à l'instant t d'une mesure (une mesure peut porter deux accords).
const segDe = (mesure, t) => mesure.find(s => t >= s.t - 1e-9 && t < s.t + s.len - 1e-9) || mesure[mesure.length - 1];
const suivantDe = (harmonie, k) => harmonie[(k + 1) % harmonie.length][0];
// Une note d'approche chromatique vers la fondamentale suivante, par en dessous si la basse monte, par au-dessus si elle descend.
const approche = (fond, suivant) => suivant >= fond ? suivant - 1 : suivant + 1;
// Prend dans un motif de rythme [t, d, v, pousse?] les accords sous les notes ; « pousse » : l'accord de la mesure suivante est annoncé en avance (une anticipation).
function comping(harmonie, k, cellule, jouer) {
  const out = []; for (const [t, d, v, pousse] of cellule) { const s = pousse ? suivantDe(harmonie, k) : segDe(harmonie[k], t); out.push(...jouer(s, t, d, v)); } return out;
}
const mesures8 = f => Array.from({ length: 8 }, (_, k) => f(k));

// ================================================================ 1. LO-FI : Rhodes et vibraphone, 76 par minute, swing léger
function lofi() {
  const H = [
    [seg("Ré mineur 9", 38, [53, 57, 60, 64], [2, 5, 9, 0, 4])], [seg("Sol 13", 43, [53, 59, 64, 69], [7, 11, 2, 5, 9, 4])],
    [seg("Do majeur 9", 36, [52, 55, 59, 62], [0, 4, 7, 11, 2])], [seg("La 7 (b13)", 45, [55, 61, 65, 69], [9, 1, 4, 7, 5])],
    [seg("Fa majeur 9", 41, [57, 60, 64, 67], [5, 9, 0, 4, 7, 2])], [seg("Fa mineur 9 (emprunt)", 41, [56, 60, 63, 67], [5, 8, 0, 3, 7, 2])],
    [seg("Mi mineur 7", 40, [55, 59, 62, 66], [4, 7, 11, 2, 6])], [seg("La 7 (b13)", 45, [55, 61, 65, 69], [9, 1, 4, 7, 5])],
  ];
  const cellules = [
    [[0, 1.25, 0.62], [1.75, 0.5, 0.46], [2.5, 1.4, 0.58]], [[0, 1.0, 0.6], [1.5, 0.5, 0.45], [2, 0.5, 0.5], [3.5, 0.45, 0.55, true]],
    [[0, 1.5, 0.64], [2.5, 0.75, 0.5], [3.5, 0.45, 0.55, true]], [[0, 3.6, 0.52]],
  ];
  const ordre = [0, 1, 0, 3, 2, 1, 0, 3];
  const accords = mesures8(k => vivant(comping(H, k, cellules[ordre[k]], (s, t, d, v) => roule(s.voix, t, d, v * (0.9 + 0.1 * (k > 3)))), 100 + k));
  const basse = mesures8(k => {
    const s = H[k][0], r = s.fond, suiv = suivantDe(H, k).fond, ap = approche(r, suiv);
    const n = k % 2 === 0
      ? [nt(0, 1.4, r, 0.72), nt(1.5, 0.4, r, 0.5), nt(2.5, 0.8, r + 7, 0.6), nt(3.5, 0.4, ap, 0.58)]
      : [nt(0, 1.9, r, 0.74), nt(2, 0.4, r + 12, 0.5), nt(2.75, 0.5, r + 7, 0.55), nt(3.5, 0.4, ap, 0.58)];
    return vivant(n, 200 + k, { placement: 0.008, force: 0.04 });
  });
  const batterie = mesures8(k => {
    const B = k >= 4, n = [], a = 0.1, ghost = (t, v) => n.push(nt(swing(t, a), 0.2, S, v));
    n.push(nt(0, 0.3, K, 0.95)); n.push(nt(swing(1.75, a), 0.3, K, 0.62)); n.push(nt(2.5, 0.3, K, k % 2 ? 0.7 : 0.85));
    n.push(nt(1.02, 0.3, S, 0.82), nt(3.02, 0.3, S, 0.8)); if (k % 2) n.push(nt(1.02, 0.3, RIM, 0.35));
    ghost(2.75, 0.26); if (k === 3 || k === 7) { ghost(3.25, 0.3); ghost(3.75, 0.45); }
    const v8 = [0.55, 0.32, 0.45, 0.32, 0.5, 0.32, 0.45, 0.32];
    for (let i = 0; i < 8; i++) { const t = i / 2; if ((k === 3 || k === 7) && t >= 3.5) continue; n.push(nt(swing(t, a), 0.25, B ? RIDE : HF, v8[i] * (B ? 0.85 : 1))); }
    if (k === 3) n.push(nt(3.5, 0.4, HO, 0.5));
    if (k === 7) { n.push(nt(3.5, 0.3, TM, 0.6), nt(3.75, 0.3, TB, 0.7), nt(3.875, 0.3, TB, 0.55)); }
    return vivant(n, 300 + k, { placement: 0.014, force: 0.06 });
  });
  const mel = [
    [nt(0.5, 0.75, 76, 0.62), nt(1.5, 0.5, 74, 0.55), nt(2, 1.0, 72, 0.6), nt(3, 0.9, 69, 0.55)],
    [nt(0.5, 0.5, 71, 0.55), nt(1, 0.5, 69, 0.5), nt(1.5, 0.5, 67, 0.5), nt(2, 1.0, 65, 0.58), nt(3, 0.9, 64, 0.56)],
    [nt(0, 1.5, 64, 0.66), nt(2, 0.5, 67, 0.5), nt(2.5, 0.5, 71, 0.52), nt(3, 0.9, 74, 0.6)],
    [nt(0, 0.9, 73, 0.6), nt(1, 0.4, 72, 0.5), nt(1.5, 0.4, 69, 0.48), nt(2, 0.9, 65, 0.56), nt(3, 0.9, 64, 0.52)],
    [nt(0, 1.0, 69, 0.62), nt(1, 0.5, 72, 0.52), nt(1.5, 1.0, 76, 0.68), nt(2.5, 0.5, 74, 0.5), nt(3, 0.9, 72, 0.55)],
    [nt(0, 1.4, 68, 0.64), nt(1.5, 0.5, 67, 0.5), nt(2, 0.9, 65, 0.58), nt(3, 0.9, 63, 0.55)],
    [nt(0, 1.0, 62, 0.58), nt(1, 0.5, 64, 0.5), nt(1.5, 0.5, 67, 0.52), nt(2, 1.5, 71, 0.66)],
    [nt(0, 0.5, 73, 0.58), nt(0.5, 0.5, 76, 0.55), nt(1, 1.5, 77, 0.66), nt(3, 0.9, 76, 0.6)],
  ].map((m, k) => vivant(m.map(x => ({ ...x, t: swing(x.t, 0.07) })), 400 + k, { placement: 0.01, force: 0.04 }));
  return {
    id: "mod-lofi", niveau: 0.41, temps: 4, nom: "Lo-fi : Rhodes et vibraphone", tempo: 76, mesures: 8,
    aide: "Huit mesures à 76 par minute. Le Rhodes joue des accords à neuvième qui glissent d'un accord à l'autre en bougeant le moins possible ; la quatrième mesure prépare le retour et la sixième emprunte le fa mineur au mode mineur, pour une couleur douce-amère. La batterie a un swing léger, des notes fantômes et une relance à la fin de chaque moitié.",
    harmonie: H,
    lignes: [
      { nom: "Batterie", instrument: "batt:jazz", volume: 1, mesures: batterie },
      { nom: "Basse", instrument: "ech:basse-moderne", volume: 0.487, mesures: basse, role: "basse" },
      { nom: "Rhodes", instrument: "ech:rhodes", volume: 0.361, mesures: accords, role: "accords" },
      { nom: "Vibraphone", instrument: "ech:vibraphone", volume: 0.455, mesures: mel, role: "melodie" },
    ],
  };
}

// ================================================================ 2. HOUSE profonde : 122 par minute, do mineur
function house() {
  const cm = seg("Do mineur 9", 36, [51, 55, 58, 62], [0, 3, 7, 10, 2]), ab = seg("La bémol majeur 7", 32, [56, 60, 63, 67], [8, 0, 3, 7]),
    fm = seg("Fa mineur 9", 41, [53, 56, 60, 63, 67], [5, 8, 0, 3, 7]), g = seg("Sol 7 sus4 (b9)", 31, [55, 60, 62, 65], [7, 0, 2, 5, 8]);
  const H = [[cm], [ab], [fm], [g], [cm], [ab], [fm], [g]];
  const stab = [[[0.5, 0.3, 0.7], [1.75, 0.25, 0.55], [2.5, 0.3, 0.7], [3.5, 0.25, 0.6]], [[0.5, 0.3, 0.7], [1.5, 0.25, 0.55], [2.75, 0.3, 0.65]]];
  const accords = mesures8(k => vivant(comping(H, k, stab[k % 2], (s, t, d, v) => plaque(s.voix, t, d, v)), 500 + k, { placement: 0.006, force: 0.05 }));
  const nappe = mesures8(k => k < 4 ? [] : H[k][0].voix.map(n => nt(0, 3.9, n, 0.38 + 0.02 * (k - 4))));
  const basse = mesures8(k => {
    const r = H[k][0].fond, suiv = suivantDe(H, k).fond, n = k % 2
      ? [nt(0.5, 0.35, r, 0.85), nt(1.5, 0.35, r, 0.8), nt(2.25, 0.2, r, 0.6), nt(2.5, 0.35, r + 12, 0.8), nt(3.5, 0.3, k === 7 ? approche(r, suiv) : r, 0.8)]
      : [nt(0.5, 0.35, r, 0.85), nt(1.5, 0.35, r, 0.8), nt(2.5, 0.35, r, 0.85), nt(3.5, 0.35, r, 0.8)];
    return vivant(n, 600 + k, { placement: 0.004, force: 0.04 });
  });
  const batterie = mesures8(k => {
    const n = [], fin = k === 3 || k === 7;
    for (let b = 0; b < 4; b++) n.push(nt(b, 0.3, K, 0.95));
    for (const b of [1, 3]) n.push(nt(b, 0.3, CLAP, fin && b === 3 ? 0.5 : 0.85));
    for (let b = 0; b < 4; b++) n.push(nt(b + 0.5, 0.3, HO, 0.58));
    [0.25, 0.75, 1.25, 1.75, 2.25, 2.75, 3.25, 3.75].forEach((t, i) => n.push(nt(t, 0.12, k >= 4 ? SHK : HF, 0.22 + 0.1 * (i % 2 === 0))));
    if (k === 0 || k === 4) n.push(nt(0, 0.9, CRASH, 0.6));
    if (k >= 4) for (const t of [0.5, 1.5, 2.5, 3.5]) n.push(nt(t, 0.2, RIDE, 0.3));
    if (fin) [3, 3.25, 3.5, 3.625, 3.75, 3.875].forEach((t, i) => n.push(nt(t, 0.15, CLAP, 0.4 + 0.1 * i)));
    return vivant(n, 700 + k, { placement: 0.004, force: 0.05 });
  });
  const crochet = [[0, 67], [0.75, 70], [1.5, 72], [2.25, 70], [3, 67], [3.5, 63]], ab_ = [[0, 68], [0.75, 72], [1.5, 75], [2.25, 72], [3, 68], [3.5, 67]],
    fm_ = [[0, 65], [0.75, 68], [1.5, 72], [2.25, 75], [3, 72], [3.5, 68]], g_ = [[0, 67], [0.75, 72], [1.5, 74], [2.25, 72], [3, 67], [3.5, 65]];
  const motifs = [crochet, ab_, fm_, g_, crochet, ab_, fm_, null];
  const hook = mesures8(k => {
    if (k === 7) return [[0, 67], [0.5, 70], [1, 72], [1.5, 74], [2, 75], [2.5, 77], [3, 79]].map(([t, n]) => nt(t, 0.2, n, 0.55 + t * 0.06));
    return vivant(motifs[k].map(([t, n], i) => nt(t, 0.2, n + (k >= 4 ? 12 : 0), i % 2 ? 0.45 : 0.62)), 800 + k, { placement: 0.004, force: 0.04 });
  });
  return {
    id: "mod-house", niveau: 0.41, temps: 4, nom: "House profonde", tempo: 122, mesures: 8,
    aide: "Huit mesures à 122 par minute en do mineur. Grosse caisse à chaque temps, charleston ouvert sur les contretemps, accords de synthé frappés à contre-temps et une basse qui joue entre les coups de grosse caisse. À la mesure 5, une nappe et un cymbale s'ajoutent, le motif du Rhodes monte d'une octave ; une montée de claps annonce chaque retour.",
    harmonie: H,
    lignes: [
      { nom: "Batterie", instrument: "batt:club", volume: 1, mesures: batterie },
      { nom: "Basse", instrument: "syn:sub", volume: 0.239, mesures: basse, role: "basse" },
      { nom: "Accords", instrument: "ech:synthe", volume: 0.323, mesures: accords, role: "accords" },
      { nom: "Nappe", instrument: "syn:nappe", volume: 0.258, mesures: nappe, role: "accords" },
      { nom: "Motif", instrument: "ech:rhodes", volume: 0.639, mesures: hook, role: "melodie" },
    ],
  };
}

// ================================================================ 3. BOOM-BAP : 88 par minute, do mineur, descente andalouse
function boombap() {
  const cm7 = seg("Do mineur 7", 36, [48, 55, 58, 63], [0, 3, 7, 10, 2]), bb = seg("Si bémol majeur", 34, [46, 53, 58, 62], [10, 2, 5, 0]),
    ab = seg("La bémol majeur 7", 32, [44, 55, 60, 63], [8, 0, 3, 7, 2]), g7 = seg("Sol 7 (b9)", 31, [43, 53, 59, 62, 68], [7, 11, 2, 5, 8]),
    fm9 = seg("Fa mineur 9", 41, [41, 51, 56, 60, 67], [5, 8, 0, 3, 7, 2]), cm9 = seg("Do mineur 9", 36, [48, 55, 58, 62], [0, 3, 7, 10, 2]);
  const H = [[cm7], [bb], [ab], [g7], [fm9], [cm9], [ab], [g7]];
  const cell = [[[0, 1.6, 0.7], [2.5, 1.4, 0.6]], [[0, 1.25, 0.7], [1.75, 0.5, 0.5], [3, 0.9, 0.58]]];
  const piano = mesures8(k => vivant(comping(H, k, cell[k % 2], (s, t, d, v) => roule(s.voix, t, d, v + (k >= 4 ? 0.04 : 0), 0.035)), 900 + k, { placement: 0.015, force: 0.06 }));
  const basse = mesures8(k => {
    const r = H[k][0].fond, ap = approche(r, suivantDe(H, k).fond);
    const n = [nt(0, 1.9, r, 0.82), nt(2.25, 0.4, r, 0.5), nt(2.75, 0.4, r + 12, 0.55), nt(3.5, 0.4, k % 2 ? ap : r + 7, 0.6)];
    return vivant(n, 1000 + k, { placement: 0.01, force: 0.05 });
  });
  const batterie = mesures8(k => {
    const n = [], a = 0.12, fin = k === 3 || k === 7;
    n.push(nt(0, 0.3, K, 0.96)); n.push(nt(swing(1.75, a), 0.3, K, 0.72)); n.push(nt(k % 2 ? 2.75 : 2.5, 0.3, K, 0.82));
    n.push(nt(1.03, 0.3, S, 0.9), nt(3.03, 0.3, S, 0.88)); n.push(nt(swing(2.25, a), 0.2, S, 0.25)); if (k % 2) n.push(nt(swing(0.75, a), 0.2, S, 0.22));
    const v8 = [0.6, 0.32, 0.46, 0.34, 0.55, 0.32, 0.46, 0.34];
    for (let i = 0; i < 8; i++) { const t = i / 2; if (fin && t >= 3.5) continue; n.push(nt(swing(t, a), 0.25, HF, v8[i])); }
    if (k === 7) { n.push(nt(3.5, 0.2, S, 0.4), nt(3.75, 0.2, S, 0.55), nt(3.875, 0.2, S, 0.7)); } else if (k === 3) n.push(nt(3.5, 0.4, HO, 0.5));
    if (k === 4) n.push(nt(0, 0.8, CRASH, 0.55));
    return vivant(n, 1100 + k, { placement: 0.016, force: 0.07 });
  });
  const A = [
    [nt(0.5, 1.0, 67, 0.7), nt(1.5, 0.5, 70, 0.6), nt(2, 1.25, 72, 0.7), nt(3.5, 0.4, 70, 0.55)],
    [nt(0, 1.5, 74, 0.72), nt(1.5, 0.5, 72, 0.6), nt(2, 1.5, 70, 0.66)],
    [nt(0, 1.0, 68, 0.68), nt(1, 0.5, 72, 0.6), nt(1.5, 1.5, 75, 0.74), nt(3, 0.9, 74, 0.6)],
    [nt(0, 0.9, 71, 0.68), nt(1, 0.5, 68, 0.6), nt(1.5, 1.0, 67, 0.66), nt(2.5, 0.5, 65, 0.55), nt(3, 0.9, 62, 0.6)],
    [nt(0, 1.5, 68, 0.7), nt(1.5, 0.5, 72, 0.6), nt(2, 1.0, 75, 0.7), nt(3, 0.9, 77, 0.74)],
    [nt(0, 1.5, 75, 0.72), nt(1.5, 0.5, 74, 0.6), nt(2, 1.9, 72, 0.7)],
    [nt(0, 0.5, 72, 0.62), nt(0.5, 0.5, 75, 0.62), nt(1, 1.5, 79, 0.76), nt(3, 0.9, 75, 0.6)],
    [nt(0, 0.5, 74, 0.66), nt(0.5, 0.5, 71, 0.6), nt(1, 0.5, 68, 0.6), nt(1.5, 1.0, 67, 0.68)],
  ];
  const mel = A.map((m, k) => vivant(m.map(x => ({ ...x, t: swing(x.t, 0.08) })), 1200 + k, { placement: 0.012, force: 0.05 }));
  return {
    id: "mod-boombap", niveau: 0.58, temps: 4, nom: "Boom-bap : sax ténor et piano", tempo: 88, mesures: 8,
    aide: "Huit mesures à 88 par minute en do mineur, sur la descente do, si bémol, la bémol, sol (la basse descend d'un degré à chaque mesure et le sol 7 ramène au do). La caisse claire tombe un peu en retard et la grosse caisse esquive le temps : c'est ce qui donne le balancement. Le sax ténor chante une phrase qui répond à elle-même ; la seconde moitié passe par le fa mineur.",
    harmonie: H,
    lignes: [
      { nom: "Batterie", instrument: "batt:hiphop", volume: 1, mesures: batterie },
      { nom: "Basse", instrument: "ech:basse-moderne", volume: 0.378, mesures: basse, role: "basse" },
      { nom: "Piano", instrument: "ech:clavier", volume: 0.156, mesures: piano, role: "accords" },
      { nom: "Sax ténor", instrument: "ech:sax-tenor", volume: 0.349, mesures: mel, role: "melodie" },
    ],
  };
}

// ================================================================ 4. BOSSA NOVA : 136 par minute, do majeur, deux accords par mesure
function bossa() {
  const cmaj9 = (len = 4, t = 0) => seg("Do majeur 9", 36, [52, 55, 59, 62], [0, 4, 7, 11, 2], len, t),
    dm9 = (len = 2, t = 0) => seg("Ré mineur 9", 38, [53, 57, 60, 64], [2, 5, 9, 0, 4], len, t), g13 = (t = 2) => seg("Sol 13", 43, [53, 59, 64, 69], [7, 11, 2, 5, 9, 4], 2, t),
    em7 = () => seg("Mi mineur 7", 40, [55, 59, 62, 67], [4, 7, 11, 2], 2, 0), a7 = () => seg("La 7 altéré (#9, b13)", 45, [55, 61, 65, 69], [9, 1, 4, 7, 5, 0], 2, 2),
    g7b9 = () => seg("Sol 7 (b9)", 43, [53, 59, 62, 68], [7, 11, 2, 5, 8], 2, 2), c13 = () => seg("Do 13", 36, [52, 58, 62, 69], [0, 4, 7, 10, 2, 9], 4, 0),
    fmaj9 = () => seg("Fa majeur 9", 41, [57, 60, 64, 67], [5, 9, 0, 4, 7, 2], 2, 0), fm6 = () => seg("Fa mineur 6", 41, [56, 60, 62, 65], [5, 8, 0, 2, 7], 2, 2);
  const H = [[cmaj9()], [dm9(), g13()], [em7(), a7()], [dm9(), g7b9()], [cmaj9()], [c13()], [fmaj9(), fm6()], [dm9(), g13()]];
  const gA = [[0, 0.9, 0.6], [1.5, 0.9, 0.55], [3, 0.9, 0.55]], gB = [[1, 0.9, 0.55], [2.5, 0.9, 0.55], [3.5, 0.4, 0.5]];
  const accords = mesures8(k => vivant(comping(H, k, k % 2 ? gB : gA, (s, t, d, v) => roule(s.voix, t, d, v, 0.02)), 1300 + k, { placement: 0.01, force: 0.05 }));
  const basse = mesures8(k => {
    const n = [], mesure = H[k]; mesure.forEach((s, i) => {
      const suiv = i + 1 < mesure.length ? mesure[i + 1].fond : suivantDe(H, k).fond;
      if (s.len === 4) n.push(nt(s.t, 1.4, s.fond, 0.72), nt(s.t + 1.5, 1.4, s.fond + 7, 0.62), nt(s.t + 3.25, 0.6, approche(s.fond, suiv), 0.55));
      else n.push(nt(s.t, 0.95, s.fond, 0.72), nt(s.t + 1.5, 0.45, i + 1 === mesure.length ? approche(s.fond, suiv) : s.fond + 7, 0.58));
    });
    return vivant(n, 1400 + k, { placement: 0.01, force: 0.04 });
  });
  const batterie = mesures8(k => {
    const n = [], clave = k % 2 ? [1, 2] : [0, 1.5, 3];
    for (const t of clave) n.push(nt(t, 0.3, RIM, 0.62));
    [[0, 0.7], [1.5, 0.45], [2, 0.6], [3.5, 0.45]].forEach(([t, v]) => n.push(nt(t, 0.3, K, v)));
    for (let i = 0; i < 8; i++) n.push(nt(i / 2, 0.2, HF, i % 2 ? 0.24 : (i % 4 === 0 ? 0.52 : 0.38)));
    if (k === 7) { n.push(nt(3.5, 0.2, TM, 0.5), nt(3.75, 0.2, TB, 0.55)); } if (k === 4) n.push(nt(0, 0.8, RIDE, 0.45));
    return vivant(n, 1500 + k, { placement: 0.012, force: 0.06 });
  });
  const M = [
    [nt(0.5, 1.0, 76, 0.66), nt(1.5, 0.5, 79, 0.58), nt(2, 0.5, 76, 0.55), nt(2.5, 0.5, 74, 0.55), nt(3, 0.9, 72, 0.6)],
    [nt(0, 0.9, 74, 0.64), nt(1, 0.9, 77, 0.58), nt(2, 0.9, 76, 0.6), nt(3, 0.9, 74, 0.56)],
    [nt(0, 0.9, 71, 0.62), nt(1, 0.9, 74, 0.58), nt(2, 0.9, 73, 0.6), nt(3, 0.9, 72, 0.56)],
    [nt(0, 0.9, 69, 0.62), nt(1, 0.9, 72, 0.58), nt(2, 0.9, 71, 0.6), nt(3, 0.9, 67, 0.56)],
    [nt(0.5, 1.0, 76, 0.7), nt(1.5, 0.5, 79, 0.6), nt(2, 0.5, 81, 0.58), nt(2.5, 0.5, 79, 0.56), nt(3, 0.9, 76, 0.6)],
    [nt(0, 0.9, 79, 0.64), nt(1, 0.9, 82, 0.6), nt(2, 0.9, 81, 0.62), nt(3, 0.9, 79, 0.56)],
    [nt(0, 0.9, 81, 0.66), nt(1, 0.9, 79, 0.58), nt(2, 0.9, 80, 0.62), nt(3, 0.9, 77, 0.58)],
    [nt(0, 0.9, 74, 0.62), nt(1, 0.9, 77, 0.58), nt(2, 0.9, 76, 0.6), nt(3, 0.9, 79, 0.62)],
  ].map((m, k) => vivant(m, 1600 + k, { placement: 0.012, force: 0.04 }));
  return {
    id: "mod-bossa", niveau: 0.32, temps: 4, nom: "Bossa nova : guitare et flûte", tempo: 136, mesures: 8,
    aide: "Huit mesures à 136 par minute en do majeur, avec deux accords par mesure : ré mineur 9 et sol 13, mi mineur 7 et la 7, comme dans les standards brésiliens. La batterie joue la clave (3 puis 2) à la baguette, la contrebasse alterne fondamentale et quinte, la guitare place ses accords à contretemps. La flûte garde le même contour d'une mesure à l'autre.",
    harmonie: H,
    lignes: [
      { nom: "Percussions", instrument: "batt:perc", volume: 1, mesures: batterie },
      { nom: "Contrebasse", instrument: "ech:contrebasse", volume: 0.638, mesures: basse, role: "basse" },
      { nom: "Guitare", instrument: "ech:guitare", volume: 0.25, mesures: accords, role: "accords" },
      { nom: "Flûte", instrument: "ech:souffle", volume: 0.708, mesures: M, role: "melodie" },
    ],
  };
}

// ================================================================ 5. FUNK : 100 par minute, do dorien
function funk() {
  const cm9 = seg("Do mineur 9", 36, [51, 55, 58, 62], [0, 3, 7, 10, 2, 5]), f9 = seg("Fa 9", 41, [57, 60, 63, 67], [5, 9, 0, 3, 7, 2]),
    bb9 = seg("Si bémol 9", 34, [50, 53, 56, 60], [10, 2, 5, 8, 0]), g7s9 = seg("Sol 7 (#9)", 31, [53, 59, 62, 70], [7, 11, 2, 5, 10]);
  const H = [[cm9], [cm9], [f9], [g7s9], [cm9], [bb9], [f9], [g7s9]];
  const grilles = [[0, 3, 6, 8, 11, 14], [0, 2, 3, 6, 8, 10, 13]];
  const accords = mesures8(k => vivant(grilles[k % 2].map((i, j) => [i / 4, i % 4 === 0 ? 0.2 : 0.12, i % 4 === 0 ? 0.76 : (j % 2 ? 0.34 : 0.5)]).flatMap(([t, d, v]) => plaque(segDe(H[k], t).voix, t, d, v)), 1700 + k, { placement: 0.006, force: 0.05 }));
  const basse = mesures8(k => {
    const r = H[k][0].fond, ap = approche(r, suivantDe(H, k).fond);
    const n = [nt(0, 0.22, r, 0.95), nt(0.75, 0.15, r, 0.5), nt(1.5, 0.22, r + 12, 0.8), nt(2, 0.22, r, 0.85), nt(2.5, 0.15, r + 7, 0.7), nt(2.75, 0.15, r + 10, 0.7), nt(3.5, 0.3, k === 7 ? ap : r + 12, 0.65)];
    return vivant(n, 1800 + k, { placement: 0.006, force: 0.05 });
  });
  const batterie = mesures8(k => {
    const n = [], fin = k === 3 || k === 7, accent = [0.72, 0.3, 0.5, 0.3];
    for (let i = 0; i < 16; i++) { if (fin && i >= 14) continue; n.push(nt(i / 4, 0.12, k >= 4 && i === 14 ? HO : HF, accent[i % 4] * (i % 4 === 0 ? 1 : 0.9))); }
    [0, 1.5, 2.5, 3.25].forEach((t, i) => n.push(nt(t, 0.3, K, [0.96, 0.8, 0.82, 0.6][i])));
    n.push(nt(1, 0.3, S, 0.92), nt(3, 0.3, S, 0.9)); [1.75, 2.25, 3.75].forEach(t => n.push(nt(t, 0.15, S, 0.27)));
    if (fin) { n.push(nt(3.5, 0.2, TH, 0.6), nt(3.75, 0.2, TM, 0.65), nt(3.875, 0.2, TB, 0.75)); }
    if (k === 4) n.push(nt(0, 0.9, CRASH, 0.6));
    return vivant(n, 1900 + k, { placement: 0.006, force: 0.06 });
  });
  const riff = [
    [nt(0, 0.3, 70, 0.8), nt(0.75, 0.2, 67, 0.65), nt(1.5, 0.3, 70, 0.78), nt(2, 0.25, 72, 0.8), nt(2.75, 0.2, 70, 0.65), nt(3, 0.9, 67, 0.72)],
    [nt(0, 0.3, 63, 0.75), nt(0.75, 0.2, 67, 0.65), nt(1.5, 0.3, 70, 0.78), nt(2.5, 0.4, 67, 0.7)],
    [nt(0, 0.3, 69, 0.8), nt(0.75, 0.2, 72, 0.65), nt(1.5, 0.3, 75, 0.78), nt(2, 0.25, 72, 0.7), nt(2.75, 0.2, 69, 0.65), nt(3, 0.9, 67, 0.7)],
    [nt(0, 0.3, 71, 0.8), nt(0.5, 0.2, 70, 0.62), nt(1, 0.3, 68, 0.7), nt(1.5, 0.25, 65, 0.7), nt(2, 0.9, 62, 0.75)],
    [nt(0, 0.3, 75, 0.82), nt(0.75, 0.2, 72, 0.66), nt(1.5, 0.3, 75, 0.8), nt(2, 0.25, 77, 0.82), nt(2.75, 0.2, 75, 0.66), nt(3, 0.9, 72, 0.74)],
    [nt(0, 0.3, 74, 0.8), nt(0.75, 0.2, 70, 0.65), nt(1.5, 0.3, 74, 0.78), nt(2.5, 0.4, 72, 0.7)],
    [nt(0, 0.3, 69, 0.8), nt(0.75, 0.2, 72, 0.65), nt(1.5, 0.3, 75, 0.78), nt(2, 0.25, 77, 0.8), nt(2.75, 0.2, 75, 0.65), nt(3, 0.9, 72, 0.72)],
    [nt(0, 0.3, 74, 0.82), nt(0.5, 0.2, 71, 0.65), nt(1, 0.3, 70, 0.7), nt(1.5, 0.3, 67, 0.7), nt(2, 1.4, 65, 0.8)],
  ].map((m, k) => vivant(m, 2000 + k, { placement: 0.008, force: 0.05 }));
  return {
    id: "mod-funk", niveau: 0.49, temps: 4, nom: "Funk : pianet, basse et cuivre", tempo: 100, mesures: 8,
    aide: "Huit mesures à 100 par minute en do dorien. La grosse caisse et la basse se répondent sur les doubles croches, le charleston ne s'arrête jamais et la caisse claire a des notes fantômes qu'on sent plus qu'on ne les entend. Le pianet gratte l'accord sur des doubles croches choisies ; le riff du sax ténor tourne sur do mineur 9, fa 9 puis sol 7 dièse 9, et la seconde moitié le monte.",
    harmonie: H,
    lignes: [
      { nom: "Batterie", instrument: "batt:reel", volume: 1, mesures: batterie },
      { nom: "Basse", instrument: "ech:basse-moderne", volume: 0.595, mesures: basse, role: "basse" },
      { nom: "Pianet", instrument: "ech:pianet", volume: 0.326, mesures: accords, role: "accords" },
      { nom: "Cuivre", instrument: "ech:sax-tenor", volume: 0.602, mesures: riff, role: "melodie" },
    ],
  };
}

// ================================================================ 6. BALLADE : 68 par minute, do majeur, basse qui descend
function ballade() {
  const mk = (nom, fond, rh, pcs, len = 4, t = 0) => ({ ...seg(nom, fond, rh, pcs, len, t), rh });
  const H = [
    [mk("Do (add9)", 36, [55, 60, 64], [0, 4, 7, 2])], [mk("Sol sur si", 35, [55, 59, 62], [7, 11, 2])], [mk("La mineur 7", 33, [55, 60, 64], [9, 0, 4, 7])],
    [mk("Mi mineur 7 sur sol", 31, [59, 62, 64], [4, 7, 11, 2])], [mk("Fa majeur 7", 41, [57, 60, 64], [5, 9, 0, 4])], [mk("Do sur mi", 40, [55, 60, 64], [0, 4, 7])],
    [mk("Ré mineur 7", 38, [57, 60, 65], [2, 5, 9, 0])], [mk("Sol 7 sus4", 43, [60, 62, 65], [7, 0, 2, 5], 2, 0), mk("Sol 7", 43, [59, 62, 65], [7, 11, 2, 5], 2, 2)],
  ];
  const piano = mesures8(k => {
    const s = H[k][0], v = 0.52 + 0.03 * Math.sin(k / 7 * Math.PI) * 2, haut = k >= 4 ? 0.06 : 0;
    const main = t => segDe(H[k], t).rh;   // l'arpège suit l'accord qui sonne à cet instant (la dernière mesure change d'accord au troisième temps)
    const n = [nt(0, 3.9, s.fond, 0.6 + haut), nt(0, 3.9, s.fond + 12, 0.42 + haut)];
    [[0.5, 0, v], [1, 1, v + 0.04], [1.5, 2, v + 0.06], [2, 1, v], [2.5, 0, v - 0.04], [3, 1, v], [3.5, 2, v - 0.02]].forEach(([t, i, vv]) => n.push(nt(t, t === 3.5 ? 0.5 : 0.9, main(t)[i], vv)));
    return vivant(n, 2100 + k, { placement: 0.01, force: 0.04 });
  });
  const cordes = mesures8(k => k < 4 ? [] : H[k][0].rh.map(n => nt(0, 3.9, n - 12, 0.36 + 0.03 * (k - 4))));
  const mel = [
    [nt(0, 1.5, 67, 0.55), nt(1.5, 0.5, 69, 0.5), nt(2, 1.9, 72, 0.62)], [nt(0, 1.5, 71, 0.6), nt(1.5, 0.5, 69, 0.5), nt(2, 1.9, 67, 0.55)],
    [nt(0, 1.5, 69, 0.58), nt(1.5, 0.5, 72, 0.52), nt(2, 1.9, 76, 0.7)], [nt(0, 1.0, 74, 0.62), nt(1, 1.0, 71, 0.55), nt(2, 1.9, 67, 0.58)],
    [nt(0, 2.0, 69, 0.62), nt(2, 1.0, 72, 0.6), nt(3, 0.9, 77, 0.72)], [nt(0, 1.5, 76, 0.68), nt(1.5, 0.5, 74, 0.58), nt(2, 1.9, 72, 0.66)],
    [nt(0, 1.0, 77, 0.7), nt(1, 0.5, 76, 0.58), nt(1.5, 0.5, 74, 0.58), nt(2, 1.9, 72, 0.64)], [nt(0, 1.9, 74, 0.64), nt(2, 1.9, 71, 0.55)],
  ].map((m, k) => vivant(m, 2200 + k, { placement: 0.014, force: 0.04 }));
  const batterie = mesures8(k => {
    if (k < 4) return [];
    const n = [nt(0, 0.4, K, 0.58), nt(k === 5 ? 2.75 : 2.5, 0.4, K, 0.42), nt(1, 0.3, RIM, 0.45), nt(3, 0.3, RIM, 0.45)]; if (k === 6) n.push(nt(1.75, 0.3, K, 0.32));
    for (let i = 0; i < 4; i++) n.push(nt(i + 0.5, 0.2, HF, 0.22));
    if (k === 7) n.push(nt(3.5, 0.3, TM, 0.4), nt(3.75, 0.3, TB, 0.5));
    return vivant(n, 2300 + k, { placement: 0.012, force: 0.05 });
  });
  return {
    id: "mod-ballade", niveau: 0.58, temps: 4, nom: "Ballade : piano et violoncelle", tempo: 68, mesures: 8,
    aide: "Huit mesures à 68 par minute en do majeur. La basse descend par degrés conjoints (do, si, la, sol, puis fa, mi, ré, sol) pendant que le piano arpège : c'est la mélodie de la basse qui fait avancer l'harmonie. Le violoncelle chante des notes longues vers l'aigu. À la mesure 5, les cordes et une batterie très douce arrivent, et la phrase monte jusqu'au fa.",
    harmonie: H,
    lignes: [
      { nom: "Piano", instrument: "ech:clavier", volume: 0.248, mesures: piano, role: "accords" },
      { nom: "Violoncelle", instrument: "ech:violoncelle-solo", volume: 0.344, mesures: mel, role: "melodie" },
      { nom: "Cordes", instrument: "ech:cordes", volume: 0.188, mesures: cordes, role: "accords" },
      { nom: "Batterie", instrument: "batt:jazz", volume: 0.5, mesures: batterie },
    ],
  };
}

// ================================================================ 7. ROCK : 126 par minute, do mineur, deux guitares
function rock() {
  const acc = (nom, fond, pcs) => seg(nom, fond, [fond + 12, fond + 19, fond + 24], pcs);
  const c = acc("Do 5", 36, [0, 7, 3, 10]), ab = acc("La bémol", 32, [8, 0, 3, 7]), bb = acc("Si bémol", 34, [10, 2, 5, 0]), eb = acc("Mi bémol", 39, [3, 7, 10, 2]), g = acc("Sol 7", 31, [7, 11, 2, 5]);
  const H = [[c], [c], [ab], [bb], [c], [eb], [ab], [g]];
  const riff = mesures8(k => {
    const v = H[k][0].voix, m = k >= 4, n = [];
    if (!m) { n.push(...plaque(v, 0, 0.9, 0.85)); for (const t of [1, 1.5, 2]) n.push(...plaque(v.slice(0, 2), t, 0.24, 0.5)); n.push(...plaque(v, 2.5, 0.9, 0.8), ...plaque(v.slice(0, 2), 3.5, 0.24, 0.52)); }
    else for (let i = 0; i < 8; i++) n.push(...plaque(i % 4 === 0 ? v : v.slice(0, 2), i / 2, i % 4 === 0 ? 0.48 : 0.3, i % 4 === 0 ? 0.86 : 0.56));
    return vivant(n, 2400 + k, { placement: 0.008, force: 0.05 });
  });
  const basse = mesures8(k => {
    const r = H[k][0].fond, ap = approche(r, suivantDe(H, k).fond), n = [];
    for (let i = 0; i < 8; i++) n.push(nt(i / 2, 0.42, i === 7 && k % 2 ? ap : r, i % 2 ? 0.66 : 0.84));
    return vivant(n, 2500 + k, { placement: 0.006, force: 0.05 });
  });
  const batterie = mesures8(k => {
    const n = [], fin = k === 3 || k === 7, B = k >= 4;
    (k % 2 ? [0, 0.5, 2, 2.5] : [0, 2, 2.5]).forEach((t, i) => n.push(nt(t, 0.3, K, i ? 0.8 : 0.96)));
    n.push(nt(1, 0.3, S, 0.95), nt(fin ? 2.98 : 3, 0.3, S, 0.95)); if (k % 2 === 0) n.push(nt(1.75, 0.15, S, 0.24)); else n.push(nt(3.25, 0.15, S, 0.22));
    for (let i = 0; i < 8; i++) if (!(fin && i >= 7)) n.push(nt(i / 2, 0.2, B ? RIDE : HF, i % 2 ? 0.4 : 0.66));
    if (k === 0 || k === 4) n.push(nt(0, 0.9, CRASH, 0.75));
    if (fin) [[3.25, TH], [3.5, TM], [3.75, TB], [3.875, TB]].forEach(([t, p], i) => n.push(nt(t, 0.2, p, 0.6 + 0.08 * i)));
    return vivant(n, 2600 + k, { placement: 0.008, force: 0.05 });
  });
  const mel = [
    [nt(0, 0.9, 72, 0.75), nt(1, 0.4, 70, 0.6), nt(1.5, 0.4, 67, 0.6), nt(2, 1.4, 70, 0.74)], [nt(0, 0.4, 67, 0.66), nt(0.5, 0.4, 70, 0.62), nt(1, 1.9, 72, 0.78), nt(3, 0.45, 75, 0.66), nt(3.5, 0.4, 74, 0.6)],
    [nt(0, 1.4, 72, 0.76), nt(1.5, 0.4, 75, 0.62), nt(2, 0.9, 72, 0.7), nt(3, 0.45, 70, 0.6), nt(3.5, 0.4, 68, 0.6)], [nt(0, 1.4, 70, 0.74), nt(1.5, 0.4, 72, 0.6), nt(2, 1.9, 74, 0.78)],
    [nt(0, 0.45, 75, 0.8), nt(0.5, 0.45, 77, 0.7), nt(1, 1.4, 79, 0.86), nt(2.5, 0.4, 77, 0.66), nt(3, 0.9, 75, 0.72)], [nt(0, 1.4, 79, 0.84), nt(1.5, 0.4, 77, 0.66), nt(2, 0.9, 75, 0.74), nt(3, 0.9, 70, 0.68)],
    [nt(0, 0.9, 72, 0.74), nt(1, 0.9, 75, 0.74), nt(2, 1.4, 80, 0.88), nt(3.5, 0.4, 79, 0.66)], [nt(0, 1.9, 79, 0.84), nt(2, 0.9, 77, 0.74), nt(3, 0.9, 74, 0.72)],
  ].map((m, k) => vivant(m, 2700 + k, { placement: 0.012, force: 0.04 }));
  return {
    id: "mod-rock", niveau: 0.41, temps: 4, nom: "Rock : deux guitares électriques", tempo: 126, mesures: 8,
    aide: "Huit mesures à 126 par minute en do mineur. La première guitare joue des accords de puissance : la fondamentale et la quinte, sans la tierce, ce qui leur donne ce son plein, ni majeur ni mineur. La basse martèle des croches avec la grosse caisse. À la mesure 5, le batteur passe sur la grande cymbale et la seconde guitare monte à l'octave : c'est le refrain.",
    harmonie: H,
    lignes: [
      { nom: "Batterie", instrument: "batt:rouille", volume: 1, mesures: batterie },
      { nom: "Basse", instrument: "ech:basse-moderne", volume: 0.441, mesures: basse, role: "basse" },
      { nom: "Guitare rythmique", instrument: "ech:guitare-noire", volume: 0.123, pan: -0.35, effets: { satur: { gain: 12, melange: 0.9 }, reverb: { duree: 1.2, melange: 0.2 } }, mesures: riff, role: "accords" },
      { nom: "Guitare solo", instrument: "ech:guitare-verte", volume: 0.241, pan: 0.3, effets: { satur: { gain: 8, melange: 0.8 }, echo: { temps: 0.357, retour: 0.25, melange: 0.18 } }, mesures: mel, role: "melodie" },
    ],
  };
}

// ================================================================ 8. BLUES : 84 par minute, do, ternaire (shuffle), la grille ramassée en huit mesures
function blues() {
  const sept = (nom, fond, voix) => { const f = fond % 12; return seg(nom, fond, voix, [f, f + 4, f + 7, f + 10, f + 9, f + 2]); };
  const c7 = () => sept("Do 7", 36, [52, 58, 62, 67].map((x, i) => i === 2 ? 60 : x)), f7 = () => sept("Fa 7", 41, [51, 57, 60, 65]), g7 = () => sept("Sol 7", 43, [53, 59, 62, 67]);
  const H = [[c7()], [g7()], [f7()], [f7()], [c7()], [g7()], [{ ...c7(), len: 2 }, { ...f7(), len: 2, t: 2 }], [{ ...c7(), len: 2 }, { ...g7(), len: 2, t: 2 }]];
  const T = 0.17;
  const orgue = mesures8(k => vivant(comping(H, k, k % 2 ? [[0, 1.6, 0.5], [swing(2.5, T), 0.3, 0.56]] : [[swing(0.5, T), 0.3, 0.55], [2, 1.5, 0.48]], (s, t, d, v) => plaque(s.voix, t, d, v)), 2800 + k, { placement: 0.012, force: 0.05 }));
  const basse = mesures8(k => {
    const n = [], M = H[k], suiv = suivantDe(H, k).fond;
    if (M.length === 1) { const r = M[0].fond; [r, r + 4, r + 7, approche(r, suiv)].forEach((x, i) => n.push(nt(i, 0.85, i === 3 ? x : x, [0.82, 0.7, 0.76, 0.66][i]))); if (k % 2) n.push(nt(swing(2.5, T), 0.25, r + 7, 0.42)); }
    else M.forEach((s, i) => n.push(nt(s.t, 0.85, s.fond, 0.82), nt(s.t + 1, 0.85, i ? approche(s.fond, suiv) : s.fond + 4, 0.7)));
    return vivant(n.map(x => x.t % 4 >= 3 ? { ...x, d: 0.8 } : x), 2900 + k, { placement: 0.01, force: 0.04 });
  });
  const batterie = mesures8(k => {
    const n = [], fin = k === 3 || k === 7;
    [0, 2].forEach(t => n.push(nt(t, 0.3, K, 0.85))); if (k % 2) n.push(nt(swing(2.5, T), 0.3, K, 0.55));
    n.push(nt(1.02, 0.3, S, 0.84), nt(3.02, 0.3, S, 0.84)); n.push(nt(swing(k % 2 ? 1.5 : 3.5, T), 0.15, S, 0.24));
    for (let i = 0; i < 8; i++) if (!(fin && i >= 7)) n.push(nt(swing(i / 2, T), 0.2, k >= 4 ? RIDE : HF, i % 2 ? 0.34 : 0.62));
    if (fin) [3.33, 3.5, 3.67, 3.83].forEach((t, i) => n.push(nt(t, 0.15, i < 2 ? S : TB, 0.42 + 0.1 * i)));
    if (k === 4) n.push(nt(0, 0.9, CRASH, 0.5));
    return vivant(n, 3000 + k, { placement: 0.014, force: 0.06 });
  });
  const mel = [
    [nt(0.5, 0.4, 67, 0.62), nt(1, 0.4, 70, 0.66), nt(1.5, 1.4, 72, 0.8), nt(3, 0.45, 70, 0.6), nt(3.5, 0.4, 67, 0.56)], [nt(0, 1.4, 65, 0.7), nt(1.5, 0.4, 67, 0.56), nt(2, 0.4, 65, 0.6), nt(2.5, 1.2, 62, 0.66)],
    [nt(0.5, 0.4, 67, 0.6), nt(1, 0.4, 70, 0.66), nt(1.5, 0.4, 72, 0.7), nt(2, 1.4, 75, 0.84)], [nt(0, 0.45, 72, 0.7), nt(0.5, 0.45, 70, 0.62), nt(1, 1.9, 72, 0.76)],
    [nt(0.5, 0.4, 72, 0.66), nt(1, 0.4, 75, 0.74), nt(1.5, 0.3, 76, 0.8), nt(2, 1.4, 79, 0.86)], [nt(0, 0.45, 77, 0.76), nt(0.5, 0.45, 75, 0.68), nt(1, 0.45, 72, 0.66), nt(1.5, 1.4, 74, 0.74), nt(3, 0.45, 70, 0.6)],
    [nt(0, 0.9, 72, 0.74), nt(1, 0.45, 70, 0.62), nt(1.5, 0.4, 67, 0.6), nt(2, 0.9, 69, 0.7), nt(3, 0.45, 67, 0.6), nt(3.5, 0.4, 65, 0.56)], [nt(0, 0.45, 67, 0.66), nt(0.5, 0.45, 63, 0.6), nt(1, 0.9, 60, 0.72), nt(2, 1.4, 62, 0.62)],
  ].map((m, k) => vivant(m.map(x => ({ ...x, t: swing(x.t, T), d: Math.min(x.d, 3.98 - swing(x.t, T)) })), 3100 + k, { placement: 0.02, force: 0.05 }));
  return {
    id: "mod-blues", niveau: 0.41, temps: 4, nom: "Blues : guitare et orgue", tempo: 84, mesures: 8,
    aide: "Une grille de blues ramassée en huit mesures, à 84 par minute : do 7, sol 7, fa 7, puis le retour. Tous les accords portent une septième, même celui de repos : c'est la couleur du blues. Les croches sont inégales, longue puis courte : la batterie boite et la musique avance. La guitare joue les notes bleues, mi bémol et si bémol, sur des accords qui contiennent un mi.",
    harmonie: H,
    lignes: [
      { nom: "Batterie", instrument: "batt:reel", volume: 1, mesures: batterie },
      { nom: "Basse", instrument: "ech:basse-moderne", volume: 0.436, mesures: basse, role: "basse" },
      { nom: "Orgue", instrument: "syn:orgueRock", volume: 0.056, pan: -0.25, mesures: orgue, role: "accords" },
      { nom: "Guitare", instrument: "ech:guitare-jazz", volume: 0.728, pan: 0.15, effets: { satur: { gain: 3, melange: 0.6 } }, mesures: mel, role: "melodie" },
    ],
  };
}

// ================================================================ 9. SWING : 132 par minute, un quintette de jazz (trompette, sax ténor, piano, contrebasse, batterie)
function swingJazz() {
  const dm = (len = 4, t = 0) => seg("Ré mineur 9", 38, [53, 57, 60, 64], [2, 5, 9, 0, 4], len, t), g = (len = 4, t = 0) => seg("Sol 13", 43, [53, 59, 64], [7, 11, 2, 5, 9, 4], len, t),
    c = (len = 4, t = 0) => seg("Do majeur 9", 36, [52, 55, 59, 62], [0, 4, 7, 11, 2], len, t), a = (len = 4, t = 0) => seg("La 7 (b9)", 45, [55, 58, 61, 64], [9, 1, 4, 7, 10], len, t),
    f = seg("Fa majeur 7", 41, [57, 60, 64], [5, 9, 0, 4]), fm = seg("Fa mineur 6", 41, [56, 60, 62], [5, 8, 0, 2]);
  const H = [[dm()], [g()], [c()], [a()], [f], [fm], [dm(2), g(2, 2)], [c(2), a(2, 2)]], T = 0.15;
  const piano = mesures8(k => vivant(comping(H, k, [[[0, 0.3, 0.5], [swing(1.5, T), 0.3, 0.58]], [[swing(0.5, T), 0.3, 0.55], [2, 0.9, 0.46]], [[1, 0.3, 0.5], [swing(2.5, T), 0.9, 0.56]], [[swing(1.5, T), 0.8, 0.52], [3, 0.3, 0.46]]][k % 4], (s, t, d, v) => plaque(s.voix, t, d, v)), 3200 + k, { placement: 0.014, force: 0.05 }));
  const marche = [[38, 41, 45, 44], [43, 47, 50, 49], [36, 40, 43, 46], [45, 49, 52, 42], [41, 45, 48, 45], [41, 44, 48, 39], [38, 45, 43, 47], [36, 43, 45, 49]];
  const basse = marche.map((m, k) => vivant(m.map((x, i) => nt(i, i === 3 || (i === 1 && H[k].length > 1) ? 0.86 : 0.88, x, [0.78, 0.7, 0.76, 0.7][i])), 3300 + k, { placement: 0.01, force: 0.04 }));
  const batterie = mesures8(k => {
    const n = [], fin = k === 3 || k === 7;
    [[0, 0.62], [1, 0.72], [1.5, 0.4], [2, 0.6], [3, 0.72], [3.5, 0.4]].forEach(([t, v]) => { if (!(fin && t === 3.5)) n.push(nt(swing(t, T), 0.4, RIDE, v)); });
    n.push(nt(1, 0.2, HF, 0.5), nt(3, 0.2, HF, 0.5)); for (let i = 0; i < 4; i++) n.push(nt(i, 0.3, K, 0.2));
    [[1.5], [2.5, 0.5], [3.5], [0.5]][k % 4].forEach(t => { if (!(fin && t >= 3.4)) n.push(nt(swing(t, T), 0.2, S, 0.34)); });
    if (fin) [[3.33, S], [3.5, TH], [3.67, TM], [3.85, K]].forEach(([t, p], i) => n.push(nt(t, 0.14, p, 0.45 + 0.1 * i)));
    if (k === 4) n.push(nt(0, 0.9, CRASH, 0.45));
    return vivant(n, 3400 + k, { placement: 0.012, force: 0.05 });
  });
  const theme = [
    [nt(0.5, 0.4, 69, 0.6), nt(1, 0.4, 72, 0.64), nt(1.5, 0.4, 74, 0.62), nt(2, 1.4, 77, 0.78), nt(3.5, 0.4, 76, 0.6)], [nt(0, 0.9, 74, 0.7), nt(1, 0.4, 71, 0.6), nt(1.5, 1.2, 69, 0.66), nt(3, 0.9, 67, 0.6)],
    [nt(0, 1.4, 64, 0.7), nt(1.5, 0.4, 67, 0.6), nt(2, 1.4, 71, 0.74), nt(3.5, 0.4, 72, 0.58)], [nt(0, 0.9, 73, 0.72), nt(1, 0.4, 70, 0.6), nt(1.5, 0.4, 69, 0.58), nt(2, 1.4, 67, 0.66)],
    [nt(0.5, 0.4, 72, 0.64), nt(1, 0.4, 76, 0.68), nt(1.5, 0.4, 79, 0.7), nt(2, 1.4, 81, 0.84), nt(3.5, 0.4, 79, 0.6)], [nt(0, 0.9, 80, 0.78), nt(1, 0.4, 77, 0.64), nt(1.5, 1.2, 74, 0.68), nt(3, 0.9, 72, 0.62)],
    [nt(0, 0.4, 69, 0.62), nt(0.5, 0.4, 72, 0.62), nt(1, 0.9, 77, 0.74), nt(2, 0.4, 76, 0.66), nt(2.5, 0.4, 74, 0.62), nt(3, 0.9, 71, 0.66)], [nt(0, 1.4, 72, 0.74), nt(2, 0.4, 73, 0.6), nt(2.5, 1.2, 76, 0.7)],
  ];
  const sw = (m, g, force = 1) => vivant(m.map(x => ({ ...x, t: swing(x.t, T), d: Math.min(x.d, 3.98 - swing(x.t, T)), v: x.v * force })), g, { placement: 0.012, force: 0.04 });
  // la deuxième voix : la note de l'accord juste au-dessous du thème (tierce ou quarte), comme deux souffleurs qui jouent ensemble
  const dessous = (x, k) => { const s = segDe(H[k], x.t); let n = x.n - 3; while (!s.pcs.includes(((n % 12) + 12) % 12)) n--; return { ...x, n }; };
  return {
    id: "mod-swing", niveau: 0.41, temps: 4, nom: "Swing : quintette de jazz", tempo: 132, mesures: 8,
    aide: "Huit mesures à 132 par minute pour un quintette : trompette, saxophone ténor, piano, contrebasse et batterie. La contrebasse marche, une note par temps ; la cymbale dit le swing ; le piano ponctue sans remplir. Les deux souffleurs exposent le thème ensemble, le saxophone une tierce ou une quarte plus bas. L'enchaînement ré mineur, sol 7, do est le plus courant du jazz : deux, cinq, un.",
    harmonie: H,
    lignes: [
      { nom: "Batterie", instrument: "batt:jazz", volume: 1, mesures: batterie },
      { nom: "Contrebasse", instrument: "ech:contrebasse", volume: 0.441, mesures: basse, role: "basse" },
      { nom: "Piano", instrument: "ech:clavier", volume: 0.256, pan: -0.25, mesures: piano, role: "accords" },
      { nom: "Trompette", instrument: "ech:trompette", volume: 0.379, pan: 0.2, mesures: theme.map((m, k) => sw(m, 3500 + k)), role: "melodie" },
      { nom: "Sax ténor", instrument: "ech:sax-tenor", volume: 0.338, pan: -0.1, mesures: theme.map((m, k) => sw(m.map(x => dessous(x, k)), 3600 + k, 0.9)), role: "melodie" },
    ],
  };
}

// ================================================================ 10. REGGAE : 144 par minute, la mineur transposé en do mineur, contretemps et basse chantante
function reggae() {
  const cm = seg("Do mineur", 36, [55, 60, 63], [0, 3, 7, 10]), fm = seg("Fa mineur", 41, [56, 60, 65], [5, 8, 0, 3]), bb = seg("Si bémol", 34, [53, 58, 62], [10, 2, 5, 8]), ab = seg("La bémol", 32, [56, 60, 63], [8, 0, 3, 7]), g = seg("Sol mineur", 31, [55, 58, 62], [7, 10, 2, 5]);
  const H = [[cm], [fm], [cm], [bb], [ab], [g], [ab], [bb]];
  const skank = mesures8(k => vivant([1, 3].flatMap(t => plaque(H[k][0].voix, t, 0.18, 0.72)).concat(k % 4 === 3 ? plaque(H[k][0].voix, 3.5, 0.14, 0.45) : []), 3700 + k, { placement: 0.008, force: 0.05 }));
  const orgue = mesures8(k => vivant([0.5, 1, 1.5, 2.5, 3, 3.5].flatMap((t, i) => H[k][0].voix.map(n => nt(t, 0.22, n + 12 * (i % 3 === 1), i % 3 === 1 ? 0.46 : 0.36))), 3800 + k, { placement: 0.008, force: 0.04 }));
  const basse = mesures8(k => {
    const r = H[k][0].fond, ap = approche(r, suivantDe(H, k).fond), tierce = H[k][0].pcs[1] - H[k][0].pcs[0], t3 = r + ((tierce % 12) + 12) % 12;
    const n = k % 2 ? [nt(0, 0.45, r, 0.86), nt(0.5, 0.45, r + 7, 0.7), nt(1, 0.9, r + 12, 0.78), nt(2.5, 0.4, r + 7, 0.66), nt(3, 0.4, t3, 0.66), nt(3.5, 0.4, ap, 0.62)] : [nt(0, 0.7, r, 0.9), nt(0.75, 0.2, r, 0.6), nt(1.5, 0.4, t3, 0.7), nt(2, 0.9, r + 7, 0.8), nt(3.5, 0.4, r, 0.6)];
    return vivant(n, 3900 + k, { placement: 0.01, force: 0.04 });
  });
  const batterie = mesures8(k => {
    const n = [nt(2, 0.3, K, 0.95), nt(2, 0.3, RIM, 0.8)], fin = k === 3 || k === 7;
    for (let i = 0; i < 8; i++) if (!(fin && i === 7)) n.push(nt(swing(i / 2, 0.06), 0.2, HF, i % 2 ? 0.32 : 0.6));
    n.push(nt(swing(k % 2 ? 0.75 : 2.75, 0.06), 0.12, HF, 0.26)); if (k % 2) n.push(nt(3.75, 0.15, RIM, 0.28)); if (k === 5) n.push(nt(1.5, 0.3, HO, 0.4));
    if (fin) [[3.25, S], [3.5, TH], [3.667, TM], [3.833, TB]].forEach(([t, p], i) => n.push(nt(t, 0.15, p, 0.55 + 0.1 * i)));
    if (k === 0 || k === 4) n.push(nt(0, 0.9, CRASH, 0.5));
    return vivant(n, 4000 + k, { placement: 0.01, force: 0.05 });
  });
  const mel = [
    [nt(0.5, 0.45, 67, 0.62), nt(1, 0.45, 70, 0.64), nt(1.5, 1.4, 72, 0.74)], [nt(0, 0.9, 72, 0.7), nt(1, 0.45, 70, 0.6), nt(1.5, 1.4, 68, 0.68)], [nt(0.5, 0.45, 67, 0.62), nt(1, 0.45, 70, 0.64), nt(1.5, 0.9, 75, 0.76), nt(2.5, 1.2, 72, 0.7)], [nt(0, 1.9, 74, 0.72), nt(2, 0.45, 72, 0.6), nt(2.5, 1.2, 70, 0.64)],
    [nt(0, 0.9, 75, 0.74), nt(1, 0.9, 72, 0.68), nt(2, 1.4, 68, 0.7)], [nt(0, 0.9, 74, 0.72), nt(1, 0.9, 70, 0.66), nt(2, 1.4, 67, 0.68)], [nt(0, 0.45, 68, 0.64), nt(0.5, 0.45, 70, 0.64), nt(1, 0.9, 72, 0.7), nt(2, 1.4, 75, 0.76)], [nt(0, 1.4, 77, 0.78), nt(1.5, 0.45, 75, 0.62), nt(2, 1.4, 74, 0.72)],
  ].map((m, k) => vivant(m, 4100 + k, { placement: 0.014, force: 0.04 }));
  return {
    id: "mod-reggae", niveau: 0.49, temps: 4, nom: "Reggae : guitare, orgue et trombone", tempo: 144, mesures: 8,
    aide: "Huit mesures à 144 par minute en do mineur, mais on danse deux fois plus lentement. La grosse caisse ne joue pas sur le premier temps mais sur le troisième : ce vide s'appelle le « one drop ». La guitare gratte des accords très courts sur les temps 2 et 4 (le « skank »), l'orgue répond entre les temps, comme des bulles, et c'est la basse, chantante, qui porte la mélodie du dessous. Le trombone répond par des phrases longues.",
    harmonie: H,
    lignes: [
      { nom: "Batterie", instrument: "batt:reel", volume: 1, mesures: batterie },
      { nom: "Basse", instrument: "ech:basse-moderne", volume: 0.438, mesures: basse, role: "basse" },
      { nom: "Guitare", instrument: "ech:guitare-elec", volume: 0.106, pan: 0.35, mesures: skank, role: "accords" },
      { nom: "Orgue", instrument: "syn:orgueRock", volume: 0.063, pan: -0.35, mesures: orgue, role: "accords" },
      { nom: "Trombone", instrument: "ech:trombone", volume: 0.535, effets: { echo: { temps: 0.405, retour: 0.35, melange: 0.25 } }, mesures: mel.map(m => m.map(x => ({ ...x, n: x.n - 12 }))), /* une octave plus bas : la vraie tessiture du trombone, et celle de la banque */ role: "melodie" },
    ],
  };
}

// ================================================================ 11. AFROBEAT : 108 par minute, do dorien, des ostinatos qui s'emboîtent
function afrobeat() {
  const cm = seg("Do mineur 7", 36, [51, 55, 58, 62], [0, 3, 7, 10, 2, 5]), f = seg("Fa 13", 41, [51, 55, 57, 60], [5, 9, 0, 3, 7, 2]);
  const H = [[cm], [cm], [f], [f], [cm], [cm], [f], [f]];
  const cel = [[0.5, 0.75, 1.5, 2.25, 2.75, 3.5], [0, 0.75, 1.25, 2, 2.75, 3.25]];
  const guitare = mesures8(k => vivant(cel[k % 2].map((t, i) => { const v = H[k][0].voix, seq = [3, 2, 1, 2, 0, 1]; return nt(t, 0.2, v[seq[i]] + 12, i % 2 ? 0.5 : 0.68); }), 4200 + k, { placement: 0.006, force: 0.05 }));
  const orgue = mesures8(k => vivant((k % 2 ? [[1.5, 0.3, 0.55], [2, 0.3, 0.5]] : [[0, 0.3, 0.55], [1.5, 0.9, 0.5]]).flatMap(([t, d, v]) => plaque(H[k][0].voix, t, d, v)), 4300 + k, { placement: 0.008, force: 0.05 }));
  const basse = mesures8(k => { const r = H[k][0].fond, n = k % 2 ? [nt(0, 0.4, r, 0.86), nt(0.75, 0.2, r + 7, 0.62), nt(1.5, 0.4, r + 10, 0.7), nt(2.5, 0.4, r + 7, 0.72), nt(3.25, 0.2, r + 5 + 2 * (k > 3), 0.56), nt(3.5, 0.4, approche(r, suivantDe(H, k).fond), 0.6)] : [nt(0, 0.4, r, 0.9), nt(0.75, 0.2, r, 0.56), nt(1.5, 0.4, r + 12, 0.74), nt(2.25, 0.2, r + 10, 0.6), nt(2.5, 0.8, r + 7, 0.74)]; return vivant(n, 4400 + k, { placement: 0.006, force: 0.04 }); });
  const batterie = mesures8(k => {
    const n = [], fin = k === 3 || k === 7;
    (k % 2 ? [0, 0.75, 2.5, 3.25] : [0, 1.5, 2.5]).forEach((t, i) => n.push(nt(t, 0.3, K, i ? 0.7 : 0.88)));
    [1, 1.75, 2.25, 3, 3.75].forEach((t, i) => { if (!(fin && t > 3.4)) n.push(nt(t, 0.15, S, [0.62, 0.24, 0.26, 0.66, 0.24][i])); });
    for (let i = 0; i < 16; i++) if (i % 4 !== 1 && !(fin && i >= 14)) n.push(nt(i / 4, 0.12, i % 8 === 6 ? HO : HF, i % 4 === 0 ? 0.56 : i % 2 ? 0.26 : 0.42));
    if (fin) [[3.5, TH], [3.625, TM], [3.75, TM], [3.875, TB]].forEach(([t, p], i) => n.push(nt(t, 0.14, p, 0.5 + 0.1 * i)));
    if (k === 4) n.push(nt(0, 0.8, CRASH, 0.5));
    return vivant(n, 4500 + k, { placement: 0.008, force: 0.05 });
  });
  const djembe = mesures8(k => vivant((k % 2 ? [0, 0.75, 1, 1.75, 2.5, 3, 3.5, 3.75] : [0, 0.5, 0.75, 1.5, 2, 2.75, 3, 3.5]).map((t, i) => nt(t, 0.3, [60, 64, 67, 60, 67][(i * 2 + k) % 5], i % 3 === 0 ? 0.72 : 0.42)), 4600 + k, { placement: 0.01, force: 0.05 }));
  const cuivres = [
    [], [nt(0, 0.4, 70, 0.7), nt(0.75, 0.2, 72, 0.7), nt(1.5, 1.4, 75, 0.82)], [nt(0, 0.4, 72, 0.7), nt(0.75, 0.2, 69, 0.64), nt(1.5, 1.4, 67, 0.76)], [nt(0, 0.2, 69, 0.7), nt(0.5, 0.2, 72, 0.7), nt(1, 0.9, 74, 0.76), nt(2.5, 0.4, 72, 0.66)],
    [nt(0, 0.4, 75, 0.78), nt(0.75, 0.2, 77, 0.74), nt(1.5, 1.4, 79, 0.86)], [nt(0, 0.4, 77, 0.76), nt(0.75, 0.2, 75, 0.7), nt(1.5, 0.4, 72, 0.7), nt(2.5, 1.2, 70, 0.74)], [nt(0, 0.4, 69, 0.7), nt(0.75, 0.2, 72, 0.7), nt(1.5, 0.4, 75, 0.76), nt(2, 1.4, 77, 0.84)], [nt(0, 0.9, 75, 0.78), nt(1, 0.4, 72, 0.7), nt(1.5, 0.4, 69, 0.66), nt(2, 1.2, 67, 0.72)],
  ].map((m, k) => vivant(m, 4700 + k, { placement: 0.01, force: 0.04 }));
  return {
    id: "mod-afrobeat", niveau: 0.32, temps: 4, nom: "Afrobeat : guitare, djembé et cuivres", tempo: 108, mesures: 8,
    aide: "Huit mesures à 108 par minute, sur deux accords seulement : do mineur 7 et fa 13. Rien ne presse l'harmonie, tout se passe dans l'emboîtement : la guitare, l'orgue, la basse, le djembé et la batterie répètent chacun leur ostinato, et aucun ne tombe exactement comme les autres. C'est une polyrythmie. Le cuivre entre à la deuxième mesure et lance des appels.",
    harmonie: H,
    lignes: [
      { nom: "Batterie", instrument: "batt:reel", volume: 1, mesures: batterie },
      { nom: "Djembé", instrument: "ech:djembe", volume: 0.833, pan: -0.4, mesures: djembe },
      { nom: "Basse", instrument: "ech:basse-moderne", volume: 0.729, mesures: basse, role: "basse" },
      { nom: "Guitare", instrument: "ech:guitare-elec", volume: 0.21, pan: 0.4, mesures: guitare, role: "accords" },
      { nom: "Orgue", instrument: "syn:orgueRock", volume: 0.116, pan: -0.2, mesures: orgue, role: "accords" },
      { nom: "Sax baryton", instrument: "ech:sax-baryton", volume: 0.908, mesures: cuivres.map(m => octave(m, -1)), role: "melodie" },
    ],
  };
}

// ================================================================ 12. TRAP : 140 par minute ressentis à 70, do mineur
function trap() {
  const cm = seg("Do mineur", 36, [60, 63, 67], [0, 3, 7, 2, 10]), ab = seg("La bémol majeur 7", 32, [60, 63, 67], [8, 0, 3, 7]), fm = seg("Fa mineur 9", 29, [60, 63, 68], [5, 8, 0, 3, 7]), g = seg("Sol 7 (b9)", 31, [59, 65, 68], [7, 11, 2, 5, 8]);
  const H = [[cm], [cm], [ab], [ab], [fm], [fm], [g], [g]];
  const cloches = [
    [nt(0, 0.45, 72, 0.7), nt(0.5, 0.45, 75, 0.56), nt(1, 0.45, 79, 0.66), nt(1.5, 0.45, 75, 0.5), nt(2, 0.45, 74, 0.6), nt(2.5, 0.45, 75, 0.5), nt(3, 0.85, 67, 0.62)], [nt(0, 0.45, 72, 0.7), nt(0.5, 0.45, 75, 0.56), nt(1, 0.45, 79, 0.66), nt(1.5, 0.45, 82, 0.6), nt(2, 1.4, 79, 0.66)],
    [nt(0, 0.45, 72, 0.7), nt(0.5, 0.45, 75, 0.56), nt(1, 0.45, 80, 0.7), nt(1.5, 0.45, 75, 0.5), nt(2, 0.45, 79, 0.62), nt(2.5, 0.45, 75, 0.5), nt(3, 0.85, 72, 0.6)], [nt(0, 0.45, 68, 0.66), nt(0.5, 0.45, 72, 0.56), nt(1, 0.45, 75, 0.64), nt(2, 1.4, 79, 0.68)],
    [nt(0, 0.45, 77, 0.74), nt(0.5, 0.45, 75, 0.58), nt(1, 0.45, 72, 0.62), nt(1.5, 0.45, 68, 0.52), nt(2, 0.45, 72, 0.6), nt(2.5, 0.45, 75, 0.54), nt(3, 0.85, 80, 0.7)], [nt(0, 0.45, 79, 0.7), nt(0.5, 0.45, 77, 0.58), nt(1, 0.9, 75, 0.64), nt(2, 1.4, 72, 0.64)],
    [nt(0, 0.45, 74, 0.7), nt(0.5, 0.45, 77, 0.58), nt(1, 0.45, 80, 0.7), nt(1.5, 0.45, 77, 0.54), nt(2, 0.45, 74, 0.6), nt(2.5, 0.45, 71, 0.56), nt(3, 0.85, 74, 0.62)], [nt(0, 0.9, 71, 0.68), nt(1, 0.9, 74, 0.64), nt(2, 1.4, 79, 0.74)],
  ].map((m, k) => vivant(m, 4800 + k, { placement: 0.01, force: 0.05 }));
  const nappe = mesures8(k => H[k][0].voix.map((n, i) => nt(0.02 * i, 3.9 - 0.02 * i, n, 0.36 + 0.02 * k)));
  const basse = mesures8(k => { const r = H[k][0].fond, n = k % 2 ? [nt(0, 0.7, r, 0.82), nt(1.5, 0.7, r, 0.8), nt(2.75, 0.6, r + 12, 0.66), nt(3.5, 0.4, r, 0.7)] : [nt(0, 1.4, r, 0.95), nt(2.5, 0.7, r, 0.82), nt(3.25, 0.5, r, 0.6)]; return vivant(n, 4900 + k, { placement: 0.006, force: 0.03 }); });
  const batterie = mesures8(k => {
    const n = [nt(2, 0.3, S, 0.92), nt(2.005, 0.3, CLAP, 0.7)], fin = k === 3 || k === 7;
    (k % 2 ? [0, 1.5, 2.75] : [0, 0.75, 2.5]).forEach((t, i) => n.push(nt(t, 0.3, K, i ? 0.8 : 0.96)));
    for (let i = 0; i < 8; i++) { if (fin && i === 7) continue; const t = i / 2; n.push(nt(t, 0.1, HF, i % 2 ? 0.4 : 0.6)); n.push(nt(t + 0.25, 0.1, HF, 0.27)); }
    const roul = [[1.5, 3], [3, 4], [0.5, 3], [2.5, 6]][k % 4]; for (let i = 0; i < roul[1]; i++) n.push(nt(roul[0] + i * 0.5 / roul[1], 0.06, HF, 0.24 + 0.08 * i));
    if (k % 4 === 2) n.push(nt(3.5, 0.3, HO, 0.44));
    if (fin) [3.5, 3.625, 3.75, 3.875].forEach((t, i) => n.push(nt(t, 0.1, S, 0.35 + 0.13 * i)));
    if (k === 4) n.push(nt(0, 0.9, CRASH, 0.45));
    return vivant(n, 5000 + k, { placement: 0.004, force: 0.05 });
  });
  return {
    id: "mod-trap", niveau: 0.58, temps: 4, nom: "Trap : basse 808 et célesta", tempo: 140, mesures: 8,
    aide: "Huit mesures notées à 140 par minute, mais qu'on ressent deux fois plus lent : la caisse claire ne tombe que sur le troisième temps. Les charlestons se resserrent par moments en triolets et en roulements. La basse 808 est une grosse caisse étirée qui devient une note : elle porte à la fois le rythme et l'harmonie. Le célesta tourne une phrase en do mineur, de plus en plus tendue jusqu'au sol 7.",
    harmonie: H,
    lignes: [
      { nom: "Batterie", instrument: "batt:tr808", volume: 1, mesures: batterie },
      { nom: "Basse 808", instrument: "syn:basse808", volume: 0.149, mesures: basse, role: "basse" },
      { nom: "Nappe", instrument: "syn:nappe", volume: 0.174, mesures: nappe, role: "accords" },
      { nom: "Célesta", instrument: "ech:celesta", volume: 0.281, effets: { echo: { temps: 0.321, retour: 0.35, melange: 0.25 }, reverb: { duree: 2.5, melange: 0.28 } }, mesures: cloches, role: "melodie" },
    ],
  };
}

// La salle de chaque ligne (« un peu de réverb aussi », Sébastien, 28/12/2026) : la mélodie respire, les accords restent un peu derrière, la batterie garde son attaque et la basse reste sèche, au centre.
const SALLE = { melodie: { duree: 1.8, aigus: 5200, melange: 0.28 }, accords: { duree: 1.5, aigus: 4600, melange: 0.21 }, batterie: { duree: 0.8, aigus: 5000, melange: 0.11 } };
function avecSalle(l) { const s = l.role === "basse" ? null : SALLE[l.role || "batterie"]; return s && !(l.effets && l.effets.reverb) ? { ...l, effets: { ...(l.effets || {}), reverb: { ...s } } } : l; }
export const MORCEAUX = [lofi(), house(), boombap(), bossa(), funk(), ballade(), rock(), blues(), swingJazz(), reggae(), afrobeat(), trap()].map(m => { m.lignes = m.lignes.map(avecSalle); return Object.freeze(m); });
export const morceauDe = id => MORCEAUX.find(m => m.id === id) || null;
