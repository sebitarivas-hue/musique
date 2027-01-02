// Le plan de l'orchestre, pupitre par pupitre (Sébastien, 31/12/2026 : « laisse l'orchestre bien visible au centre et améliore ses graphismes, pupitre par pupitre »).
// Une scène noire, des gradins de la couleur de chaque famille ; dans chaque pupitre, les vraies photos des instruments aussi grandes que la place le permet, debout, et le nom en capitales, toujours horizontal.
// `kx` étire la scène en largeur sans déformer les instruments : 1,3 dans la page, 1,72 en projection, où le plan remplit l'écran.
import { INSTRUMENTS, FAMILLES } from "./donnees.js?v=04eb9e37f6";
import { PLACES } from "./plan_places.js?v=04eb9e37f6";
import { PHOTOS } from "./photos.js?v=04eb9e37f6";
import { dessin } from "./icones.js?v=04eb9e37f6";

// Où poser chaque photo et chaque nom : calculé d'avance par outils/orchestre_plan.mjs (plan_places.js), rien à chercher au chargement.
export const CX = 500, CY = 540, RAD = Math.PI / 180, ECART = 0.55, RANGS = [[80, 198], [204, 288], [294, 366], [372, 436], [442, 502], [508, 574]];
const VIVE = { cordes: "#FFB057", bois: "#C6A0FF", cuivres: "#8EDB5B", percussions: "#78B6FF", voix: "#FF7759" }, esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
export const aspect = id => PHOTOS[id] ? PHOTOS[id].w / PHOTOS[id].h : 1;

export function chemin(inst, kx, dy = 0) {
  const [r0, r1] = RANGS[inst.rang], a0 = (inst.g0 + ECART) * RAD, a1 = (inst.g1 - ECART) * RAD, p = (r, a) => (CX + kx * r * Math.sin(a)).toFixed(1) + " " + (CY + dy - r * Math.cos(a)).toFixed(1), arc = (r, sens, a) => " A" + (kx * r).toFixed(1) + " " + r + " 0 0 " + sens + " " + p(r, a);
  return "M" + p(r0, a0) + " L" + p(r1, a0) + arc(r1, 1, a1) + " L" + p(r0, a1) + arc(r0, 0, a0) + " Z";
}

const CACHE = {};
export function svgPlan(kx, large) {
  const cle = kx + "/" + large; if (CACHE[cle]) return CACHE[cle];
  const demi = Math.round(kx * 432 * Math.sin(80 * RAD)) + 14, haut = CY - 574 - 8;
  let s = '<svg class="scene-orchestre" viewBox="' + (CX - demi) + " " + haut + " " + 2 * demi + " " + (CY + 34 - haut) + '" role="group" aria-label="Plan de l\'orchestre vu de derrière le chef, le chœur au fond">';
  for (const i of INSTRUMENTS.slice().sort((a, b) => b.rang - a.rang)) {
    const f = FAMILLES[i.fam], P = PLACES[kx][i.id], asp = aspect(i.id); let g = "";
    if (P) {
      for (const [x, y] of P.i) g += PHOTOS[i.id] ? '<image class="photo-svg" href="photos/' + PHOTOS[i.id].f + '" x="' + (x - P.t * asp / 2).toFixed(1) + '" y="' + (y - P.t / 2).toFixed(1) + '" width="' + (P.t * asp).toFixed(1) + '" height="' + P.t + '"/>' : '<g transform="translate(' + (x - P.t / 2).toFixed(1) + " " + (y - P.t / 2).toFixed(1) + ") scale(" + (P.t / 100).toFixed(3) + ')">' + dessin(i.id) + "</g>";
      g = '<g class="ico">' + g + '</g><text class="etiq" style="font-size:' + P.f + 'px">' + P.l.map((l, n) => '<tspan x="' + P.x + '" y="' + (P.y + n * P.f * 0.92).toFixed(1) + '">' + esc(l) + "</tspan>").join("") + "</text>";
    }
    s += '<g class="sect" data-id="' + i.id + '" data-fam="' + i.fam + '" role="button" tabindex="0" aria-pressed="false" aria-label="' + esc(i.nom + ", " + f.court.toLowerCase()) + '" style="--c:' + VIVE[i.fam] + ";--p:" + f.pale + '"><path class="marche" d="' + chemin(i, kx, 7) + '"/><path class="sol" d="' + chemin(i, kx) + '"><title>' + esc(i.nom) + "</title></path>" + g + "</g>";
  }
  const l = kx * 63;
  s += '<g class="chef" aria-hidden="true"><path class="fleche" d="M' + (CX - l) + " 514 H" + (CX + l) + '"/><text x="' + (CX - l) + '" y="507" class="bout g">Plus aigu</text><text x="' + (CX + l) + '" y="507" class="bout d">Plus grave</text><rect x="' + (CX - 38) + '" y="496" width="76" height="36"/><text x="500" y="520" class="nom">Le chef</text><text x="500" y="560" class="salle">Le public est ici, derrière le chef</text></g></svg>';
  return CACHE[cle] = s;
}
