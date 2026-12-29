// L'allure des décors en 3D (29/12/2026) : les élèves jouent sur des ordinateurs du collège et des téléphones modestes. Le décor mesure lui-même le temps
// entre deux images ; si l'appareil ne suit pas, il dessine moins fin et moins souvent, pour laisser la machine au son et aux clics. Sur un bon appareil, rien ne change.
// Le palier trouvé est gardé pour la visite (sessionStorage), pas au-delà : une machine un moment occupée n'est pas punie le lendemain.
const CLE = "allure-3d";
const FINESSE = [1, .8, .6, .45], PAS = [0, 33, 50, 100], SEUIL = [30, 55, 85, 125];   // finesse du dessin, délai minimal entre deux images (ms), et délai au-delà duquel on descend d'un palier
const lire = () => { try { return Math.max(0, Math.min(4, +sessionStorage.getItem(CLE) || 0)); } catch (_) { return 0; } };
let palier = lire();
const marquer = () => { if (palier && globalThis.document) document.documentElement.classList.add("allure-legere"); }; marquer();   // la feuille de style coupe alors les flous

export const lent = () => palier >= 2;    // pour couper les effets coûteux (flous, éclats)
export function allure(changer) {
  let avant = 0, vues = 0, lentes = 0, debut = 0, essai = 0;
  return {
    finesse: max => { const d = Math.min(globalThis.devicePixelRatio || 1, max); return palier ? Math.min(d, 1) * FINESSE[Math.min(3, palier)] : d; },
    fige: () => palier >= 4,   // même au plus léger, l'appareil peine : le décor ne bouge plus que pour répondre au joueur
    /* Vrai s'il faut dessiner cette image. */
    passer(t) {
      const ecart = t - avant, pas = PAS[Math.min(3, palier)]; if (pas && ecart < pas - 6) return false; avant = t;
      if (!essai) essai = t; if (ecart > 1500 || t - essai < 900) { vues = lentes = 0; debut = t; return true; }   // les premières images préparent la carte graphique, et un retour d'onglet n'est pas une lenteur
      vues++; if (ecart > SEUIL[Math.min(3, palier)]) lentes++;
      const duree = t - debut; if (duree < 1200 || vues < 5) return true;   // on juge sur un peu plus d'une seconde, quelle que soit la cadence
      if (lentes >= vues * .67 && palier < 4) { palier = Math.min(4, palier + (duree / vues > 180 ? 2 : 1)); try { sessionStorage.setItem(CLE, palier); } catch (_) { /* navigation privée */ } marquer(); if (changer) changer(); essai = 0; }
      vues = lentes = 0; debut = t;
      return true;
    },
  };
}
