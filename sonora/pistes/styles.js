// Les styles de départ de SONORA Pistes : ce qu'on montre et ce qu'on apprend avec chaque morceau de compositeur.js.
// `photo` est dans photos/ ; `fiche` ouvre une notion du cours, `atlas` une page de l'Atlas ; `entendre` dit quoi écouter, en une phrase.
// Sans DOM : testé dans Node (tests/depart_pistes.test.js).
import { MORCEAUX } from "./compositeur.js?v=62619fb928";

const S = {
  "mod-boombap": { style: "Rap boom-bap", credit: "Thomas Faivre-Duboz, CC BY-SA 2.0", c: "#FFC400", mode: "mineur", ou: "New York et Paris, vers 1990", qui: "MC Solaar", fiche: ["tempo", "Le tempo"], atlas: "boom-bap", entendre: "Écoute la caisse claire : elle tombe sur les temps 2 et 4, à peine en retard. C'est là que la tête bouge." },
  "mod-rock": { style: "Rock", credit: "KRLA Beat, domaine public", c: "#FF5638", mode: "mineur", ou: "Londres, vers 1965", qui: "The Kinks", fiche: ["voix", "Les voix"], atlas: "british-invasion", entendre: "Écoute la guitare rythmique : deux notes seulement, sans la tierce. L'accord n'est ni majeur ni mineur, il est plein." },
  "mod-afrobeat": { style: "Afrobeat", credit: "Celluloid Records, domaine public", c: "#D6FF00", mode: "dorien", ou: "Lagos, vers 1970", qui: "Fela Kuti", fiche: ["plans", "Les plans sonores"], atlas: "afrobeat", entendre: "Suis un seul instrument du début à la fin, puis un autre : chacun répète son motif, aucun ne joue celui du voisin." },
  "mod-swing": { style: "Jazz, un quintette", credit: "Tom Palumbo, CC BY-SA 2.0", c: "#8FA0FF", mode: "majeur", ou: "New York, vers 1955", qui: "Miles Davis", fiche: ["plans", "Les plans sonores"], atlas: "hard-bop", entendre: "Écoute la contrebasse : une note par temps, elle marche. Tout le groupe s'appuie sur elle." },
  "mod-reggae": { style: "Reggae", credit: "Ian Dickson, domaine public", c: "#2DC48D", mode: "mineur", ou: "Kingston, vers 1975", qui: "Bob Marley", fiche: ["tempo", "Le tempo"], atlas: "reggae", entendre: "Compte jusqu'à quatre : la grosse caisse laisse le 1 vide et tombe sur le 3. La guitare joue entre les deux." },
  "mod-house": { style: "House", credit: "Sony Music, CC BY 4.0", c: "#FF7CB8", mode: "mineur", ou: "Chicago puis Paris", qui: "Daft Punk", fiche: ["tempo", "Le tempo"], atlas: "house", entendre: "Écoute la grosse caisse à chaque temps, et la basse qui passe entre les coups." },
  "mod-blues": { style: "Blues", credit: "Marion Post Wolcott, domaine public", c: "#7C88FF", mode: "majeur", ou: "Mississippi, vers 1935", qui: "Un juke joint, en Floride", fiche: ["gammes", "Gammes et modes"], atlas: "blues", entendre: "La guitare joue un mi bémol pendant que l'accord contient un mi : ce frottement, c'est la note bleue." },
  "mod-trap": { style: "Trap", credit: "Bryan Pocius, CC BY 2.0", c: "#FF5638", mode: "mineur", ou: "Atlanta, vers 2003", qui: "La TR-808, boîte à rythmes de 1980", fiche: ["figures", "Les figures de notes"], atlas: "trap", entendre: "Écoute les charlestons se resserrer par rafales, au-dessus d'une basse qui est aussi la grosse caisse." },
  "mod-bossa": { style: "Bossa nova", credit: "Thea Paraskevaides, CC BY-SA 4.0", c: "#FFC400", mode: "majeur", ou: "Rio de Janeiro, vers 1958", qui: "Une flûte traversière", fiche: ["figures", "Les figures de notes"], atlas: "bossa-nova", entendre: "La baguette frappe trois coups puis deux : cette clave ne change jamais, tout le reste flotte autour." },
  "mod-funk": { style: "Funk", credit: "Pix Gremlin, CC BY 2.0", c: "#2DC48D", mode: "dorien", ou: "États-Unis, vers 1973", qui: "Herbie Hancock", fiche: ["figures", "Les figures de notes"], atlas: "funk", entendre: "Écoute les silences de la basse : ce qu'elle ne joue pas fait danser autant que ses notes." },
  "mod-lofi": { style: "Lo-fi", credit: "Evan-Amos, domaine public", c: "#8FA0FF", mode: "majeur", ou: "Chambres et ordinateurs, vers 2010", qui: "Les sillons d'un disque", fiche: ["gammes", "Gammes et modes"], atlas: "lofi-hiphop", entendre: "Les accords ont quatre ou cinq notes et glissent l'un dans l'autre : cherche celle qui ne bouge pas." },
  "mod-ballade": { style: "Ballade", c: "#FF7CB8", mode: "majeur", ou: "Un piano, un violoncelle", qui: "Un violoncelle", fiche: ["nuances", "Les nuances"], atlas: null, entendre: "Suis la basse du piano : elle descend marche par marche, et c'est elle qui raconte." },
};
export const STYLES = Object.keys(S).map(id => { const m = MORCEAUX.find(x => x.id === id); return Object.freeze({ id, photo: `photos/${id.slice(4)}.jpg`, tempo: m.tempo, aide: m.aide, groupe: m.lignes.map(l => l.nom), ...S[id] }); });
export const styleDe = id => STYLES.find(s => s.id === id) || null;

// ---------------------------------------------------------------- les boucles
// Chaque ligne de chaque morceau est une boucle : ses mesures pleines, jouées en rond. Toutes sont notées en temps, donc elles suivent le tempo du projet ; toutes sont écrites sur do.
export const FAMILLES_BOUCLES = [["batterie", "Rythmes"], ["basse", "Basses"], ["accords", "Accords"], ["melodie", "Mélodies"]];
export const BOUCLES = MORCEAUX.flatMap(m => m.lignes.map((l, i) => {
  const famille = l.role || "batterie", premiere = l.mesures.findIndex(x => x.length), s = S[m.id];
  return Object.freeze({ id: `${m.id}:${i}`, morceau: m.id, ligne: i, famille, nom: l.nom, style: s.style, mode: s.mode, couleur: s.c, instrument: l.instrument, volume: l.volume, pan: l.pan || 0, effets: l.effets || null, premiere, mesures: l.mesures, tempo: m.tempo });
}));
export const boucleDe = id => BOUCLES.find(b => b.id === id) || null;
// Les notes d'une boucle, mises bout à bout sur `nb` mesures à partir de sa première mesure pleine, transposées (sauf la batterie).
export function notesDeBoucle(b, nb = 2, tonique = 0) {
  const bat = b.instrument.startsWith("batt:"), out = []; for (let k = 0; k < nb; k++) for (const x of b.mesures[(b.premiere + k) % b.mesures.length]) out.push({ ...x, t: x.t + 4 * k, n: bat ? x.n : Math.max(0, Math.min(127, x.n + tonique)) });
  return out;
}
// Deux boucles vont ensemble si l'une est un rythme, ou si elles viennent du même morceau (mêmes accords, mesure par mesure). Sinon on prévient : majeur contre mineur frotte, et c'est parfois ce qu'on cherche.
export function accord(b, posees) {
  if (b.famille === "batterie") return "sûr"; const autres = posees.map(boucleDe).filter(x => x && x.famille !== "batterie"); if (!autres.length) return "sûr";
  if (autres.every(x => x.morceau === b.morceau)) return "sûr"; const min = x => x.mode !== "majeur"; return autres.every(x => min(x) === min(b)) ? "à écouter" : "frotte";
}

// ---------------------------------------------------------------- l'équilibre voulu
// En décibels par rapport à la batterie (volume perçu, LUFS) : la basse, les accords, la mélodie ; puis le niveau du mix entier, Son pro allumé.
// Un quintette de jazz ou une bossa laissent la batterie derrière ; une house ou un rock la mettent devant. Mesuré par outils/tests/niveaux.js, recalé par outils/calibrer_mix.js.
export const MIX = {
  "mod-boombap": { basse: -3, accords: -7, melodie: -3, mix: -13 }, "mod-rock": { basse: -4, accords: -4, melodie: -1, mix: -12 }, "mod-afrobeat": { basse: -3, accords: -6, melodie: -2, mix: -13 },
  "mod-swing": { basse: 0, accords: -3, melodie: 3, mix: -15 }, "mod-reggae": { basse: -1.5, accords: -6, melodie: -1, mix: -13 }, "mod-house": { basse: -4, accords: -6, melodie: -6, mix: -12 },
  "mod-blues": { basse: -2, accords: -6, melodie: 1, mix: -14 }, "mod-trap": { basse: -4, accords: -10, melodie: -4, mix: -12 }, "mod-bossa": { basse: 1, accords: 1, melodie: 4, mix: -16 },
  "mod-funk": { basse: -2.5, accords: -6, melodie: -3, mix: -12.5 }, "mod-lofi": { basse: -2, accords: -2, melodie: -1, mix: -16 }, "mod-ballade": { accords: 10, melodie: 11, mix: -17 },
};
