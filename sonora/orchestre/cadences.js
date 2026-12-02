// SONORA Orchestre : les cadences, c'est-à-dire des enchaînements d'accords qui terminent une phrase (sans DOM, testé dans Node).
// Les cadences en do majeur, puis les cadences en la mineur (mi majeur y joue la dominante, avec le sol dièse). Chaque accord est voicé avec la règle de accord.js (une note par instrument, pas d'unisson), et chaque instrument
// garde une voix proche de sa note précédente d'un accord à l'autre : l'enchaînement sonne comme une suite de voix, pas une suite de sauts.
import { voicerAccord, ACCORDS } from "./accord.js?v=f16654efb0";

export const CADENCES = [
  { id: "parfaite", nom: "Cadence parfaite (V–I)", accords: ["sol", "do"],
    explication: "La dominante (sol) conduit à la tonique (do) : c'est la fin la plus affirmée, celle qu'on entend à la fin d'un morceau." },
  { id: "plagale", nom: "Cadence plagale (IV–I)", accords: ["fa", "do"],
    explication: "La sous-dominante (fa) revient au do : une fin plus douce, celle du « amen » des chorals." },
  { id: "rompue", nom: "Cadence rompue (V–vi)", accords: ["sol", "la"],
    explication: "Le sol appelle le do, mais le la mineur arrive : l'oreille est surprise, la phrase continue." },
  { id: "demi", nom: "Demi-cadence (I–V)", accords: ["do", "sol"],
    explication: "La phrase s'arrête sur la dominante, en suspens : on attend la suite." },
  { id: "complete", nom: "Cadence complète (I–IV–V–I)", accords: ["do", "fa", "sol", "do"],
    explication: "La progression classique : on quitte le do, on passe par la sous-dominante et la dominante, puis on revient au do." },
  { id: "ii-v-i", nom: "ii–V–I (jazz)", accords: ["re", "sol7", "do"],
    explication: "Le ré mineur (ii) prépare le sol 7 (V), qui conduit au do : la progression la plus fréquente du jazz." },
  { id: "mineure-parfaite", nom: "Cadence parfaite en la mineur (V–i)", accords: ["mi", "la"],
    explication: "Le mi majeur porte un sol dièse, qui appelle le la : une fin plus sombre que celle du do majeur." },
  { id: "mineure-plagale", nom: "Cadence plagale en la mineur (iv–i)", accords: ["re", "la"],
    explication: "Le ré mineur revient au la mineur : une fin douce et grave." },
  { id: "mineure-rompue", nom: "Cadence rompue en la mineur (V–VI)", accords: ["mi", "fa"],
    explication: "Le mi majeur appelle le la, mais le fa majeur arrive : la phrase rebondit." },
  { id: "mineure-complete", nom: "Cadence complète en la mineur (i–iv–V–i)", accords: ["la", "re", "mi", "la"],
    explication: "La progression classique, transposée en mineur : la mineur, ré mineur, mi majeur, puis retour au la mineur." },
  // Cadences plus complexes (ajoutées pour l'écriture : progressions longues, accords de septième, dominantes secondaires).
  { id: "pachelbel", nom: "Progression de Pachelbel (do sol la mi fa do fa sol)", accords: ["do", "sol", "la", "mi_m", "fa", "do", "fa", "sol"], prof: true,
    explication: "Huit accords qui tournent sans s'arrêter : la basse descend par quintes et l'oreille attend toujours le suivant. Une progression de canon, très répétée." },
  { id: "andalouse", nom: "Cadence andalouse (la–sol–fa–mi–la)", accords: ["la", "sol", "fa", "mi", "la"], prof: true,
    explication: "Les accords descendent d'un degré à chaque fois, du la mineur jusqu'au mi majeur, avant de revenir au la : la couleur espagnole du flamenco." },
  { id: "double-ii-v", nom: "Enchaînement ii–V–I–IV–V–I", accords: ["re", "sol", "do", "fa", "sol", "do"], prof: true,
    explication: "Deux fois le même mouvement : ii–V–I, puis IV–V–I. Une phrase qui se construit en deux temps et se referme." },
  { id: "septieme-do", nom: "Accord de septième de do, puis retour (I7–IV–V7–I)", accords: ["do7", "fa", "sol7", "do"], prof: true,
    explication: "Le do 7 tend l'oreille (le si bémol appelle le fa), puis la dominante avec septième (sol 7) ramène au do : une tension plus riche qu'une cadence simple." },
  { id: "mineure-cadence-trompeuse", nom: "Cadence trompeuse puis résolution (V–vi–iv–i)", accords: ["mi", "fa", "re", "la"], prof: true,
    explication: "Le mi majeur attend le la, le fa arrive à la place, puis le ré mineur redescend au la : la phrase est allongée avant la fin." },
  { id: "mineure-sol-m", nom: "Enchaînement de sol mineur (i–iv–VII–III)", accords: ["la", "re", "sol", "do"], prof: true,
    explication: "Cette progression ne quitte pas l'ambiance du la mineur et ouvre sur un do majeur : un passage de la couleur sombre à la couleur claire." },
  // Cadences avancées (niveau enseignant).
  { id: "napolitaine", nom: "Sixte napolitaine (i–N6–V–i, en la mineur)", accords: ["la", "sib", "mi", "la"], prof: true,
    explication: "Le si bémol majeur, à la place du fa, est la sixte napolitaine : une couleur chromatique qui précède la dominante et la tonique." },
  { id: "cycle-quintes", nom: "Cycle de quintes (la–ré–sol–do–fa–si♭–mi–la)", accords: ["la", "re", "sol", "do", "fa", "sib", "mi", "la"], prof: true,
    explication: "Chaque accord monte une quinte juste (ou descend d'une quinte) : le mouvement le plus fort de l'harmonie tonale, avec une dominante qui résout toujours." },
  { id: "dominante-secondaire", nom: "Dominante secondaire (V/V, ré 7 vers sol)", accords: ["do", "re7", "sol", "do"], prof: true,
    explication: "Le ré 7 est la dominante du sol : il tonicise provisoirement le sol avant qu'il ne conduise au do. Une modulation passagère." },
  { id: "chromatique", nom: "Descente chromatique (do–do7–fa–fa mineur–do)", accords: ["do", "do7", "fa", "fa_m", "do", "sol7", "do"], prof: true,
    explication: "La basse descend note à note, chaque accord glisse vers le suivant : une couleur de chromatisme, typique du romantisme." },
  { id: "coltrane", nom: "Mouvement de type Coltrane (do–mi 7–la–ré 7–sol–do)", accords: ["do", "mi7", "la", "re7", "sol", "do"], prof: true,
    explication: "Des centres tonals qui se succèdent par tierces : le mi 7 mène au la, le ré 7 au sol, le sol au do. Le mouvement est fort et n'est pas une cadence simple." },
  { id: "trompeuse-cycle", nom: "Cadence trompeuse et cycle (do–sol–la–fa–sol–do)", accords: ["do", "sol", "la", "fa", "sol", "do"], prof: true,
    explication: "La dominante va au la (trompeur), le fa rebondit, le sol reprend : l'attente est allongée avant la tonique." },
  // Enchaînements à la manière de Ligeti et de Debussy (enseignant) : des amas qui s'ouvrent et se referment, des superpositions.
  { id: "ligeti-amas", nom: "À la Ligeti : un amas qui s'ouvre et se referme", accords: ["amas3", "amas5", "amas7", "grappe", "amas7", "amas5", "amas3"], prof: true,
    explication: "Le nombre de demi-tons augmente, la grappe occupe tout le registre, puis l'amas se resserre : la masse sonore respire, sans accord fonctionnel." },
  { id: "debussy-superposition", nom: "À la Debussy : superposition d'accords", accords: ["do", "sup", "fa", "sup", "do"], prof: true,
    explication: "Un accord de do, puis le même accord superposé à un accord de fa dièse (douze notes), puis séparé : la tonalité ne s'impose pas." },
];

// Renvoie, pour chaque accord de la cadence, { accord, parts : [{ inst, m }] }. Les voix suivent d'un accord à l'autre.
export function voicerCadence(instruments, cadence, zoneDe = undefined, disposition = undefined, decal = null) {
  const precedent = new Map();
  return cadence.accords.map(cle => {
    const accord = ACCORDS[cle];
    const parts = voicerAccord(instruments, zoneDe, accord, precedent, disposition, decal);
    precedent.clear(); for (const p of parts) precedent.set(p.inst.id, p.m);
    return { accord, parts };
  });
}
