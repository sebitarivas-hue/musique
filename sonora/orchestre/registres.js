// SONORA Orchestre : où se trouve chaque instrument sur le plan, à quelle hauteur il joue, et quel timbre il a (sans DOM, testé dans Node).
// Les mots de timbre viennent de la liste de TIMBRE (timbres_logique.js : MOTS_TIMBRE). Ce sont des repères pédagogiques pour l'oreille, pas une analyse acoustique.
// Le plan est vu comme dans le reste de l'orchestre : cordes devant, bois, cuivres, percussions au fond, chœur derrière ; les graves sont à droite, comme les contrebasses.
import { INSTRUMENTS, FAMILLES, ORDRE_FAMILLES, nomNote } from "./donnees.js?v=379cfc08b9";
import { MOTS_TIMBRE } from "./timbres_logique.js?v=379cfc08b9";

export const TIMBRE_MOTS = {
  violons1: ["lisse", "chaleureux", "scintillant"], violons2: ["lisse", "chaleureux", "rond"], altos: ["chaud", "rond", "lisse"],
  violoncelles: ["chaleureux", "rond", "puissant"], contrebasses: ["puissant", "rond", "chaud"], harpe: ["scintillant", "résonnant", "lisse"],
  piccolo: ["perçant", "strident", "éclatant"], flutes: ["lisse", "rond", "scintillant"], hautbois: ["nasillard", "perçant", "chaud"],
  corAnglais: ["nasillard", "chaud", "rond"], clarinettes: ["rond", "lisse", "chaud"], clarinetteBasse: ["rond", "chaud", "puissant"],
  bassons: ["nasillard", "granuleux", "chaud"], cors: ["chaud", "rond", "résonnant"], trompettes: ["éclatant", "strident", "puissant"],
  trombones: ["puissant", "rond", "éclatant"], tuba: ["puissant", "résonnant", "rond"], timbales: ["résonnant", "puissant", "explosif"],
  caisseClaire: ["sec", "granuleux", "explosif"], grosseCaisse: ["puissant", "résonnant", "sec"], cymbales: ["métallique", "scintillant", "résonnant"],
  tamTam: ["métallique", "résonnant", "puissant"], xylophone: ["sec", "perçant", "scintillant"], cloches: ["métallique", "résonnant", "rond"],
  celesta: ["scintillant", "lisse", "métallique"], triangle: ["métallique", "perçant", "scintillant"], tambourBasque: ["sec", "granuleux", "scintillant"],
  castagnettes: ["sec", "explosif", "perçant"], blocsChinois: ["sec", "explosif", "nasillard"], fouet: ["sec", "explosif", "grinçant"],
  sopranos: ["éclatant", "lisse", "rond"], altosVoix: ["chaud", "rond", "lisse"], tenors: ["éclatant", "chaleureux", "puissant"], basses: ["résonnant", "chaud", "puissant"],
};

// La place sur le plan : la rangée (devant, au milieu, derrière, au fond) et le côté (à gauche, au centre, à droite), d'après les angles du plan.
const RANGEES = ["devant", "au deuxième rang", "au troisième rang", "au fond", "tout au fond", "derrière l'orchestre"];
export function placeSurLePlan(i) {
  const rang = RANGEES[i.rang] || "au fond";
  const m = (i.g0 + i.g1) / 2;
  const cote = m < -30 ? "à gauche" : m > 30 ? "à droite" : "au centre";
  return rang + ", " + cote;
}

// Le registre : de la note la plus grave à la plus aiguë de la tessiture ; les percussions sans hauteur le disent.
export function registreDe(i) {
  return i.tess ? nomNote(i.tess[0]) + " à " + nomNote(i.tess[1]) : "sans hauteur précise";
}

// Une ligne par instrument : son nom, sa famille, sa place, son registre, et ses trois mots de timbre (vérifiés contre la liste de TIMBRE).
export function ligneSituer(i) {
  const mots = TIMBRE_MOTS[i.id] || [];
  return { id: i.id, nom: i.nom, fam: i.fam, famille: FAMILLES[i.fam].nom, place: placeSurLePlan(i), registre: registreDe(i), mots };
}

// Toutes les lignes, familles dans l'ordre de l'orchestre (cordes, bois, cuivres, percussions).
export function lignesSituer() {
  const out = []; for (const f of ORDRE_FAMILLES) for (const i of INSTRUMENTS) if (i.fam === f) out.push(ligneSituer(i));
  return out;
}
