// Toute la banque dans un menu de sons, rangée par familles, et de quoi la faire jouer là où il faut un signal (essai d'un effet, expérience d'écoute).
import { INSTRUMENTS_ECH, FAMILLES_ECH } from "./instruments_banque.js?v=67e4f8a45d";
import { preparer, rendreSuiteEch } from "./echantillons.js?v=67e4f8a45d";

const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
// <optgroup> par famille. prefixe : pour les menus où l'instrument côtoie d'autres choix (« ech:violon »).
export const optionsBanque = (sel = "", prefixe = "ech:") => FAMILLES_ECH.map(f => `<optgroup label="${esc(f)}">${INSTRUMENTS_ECH.filter(x => x[2] === f).map(([b, nom]) => `<option value="${prefixe}${b}"${prefixe + b === sel ? " selected" : ""}>${esc(nom)}</option>`).join("")}</optgroup>`).join("");
export const estBanque = v => /^ech:/.test(v || "");
export const sansPrefixe = v => String(v || "").replace(/^ech:/, "");

// Le nombre d'octaves à ajouter pour qu'un instrument joue dans son vrai registre quand on lui demande des notes entre bas et haut (MIDI) : un tuba transposé de deux octaves n'est plus un tuba.
export function octaves(tampons, bas = 52, haut = 76) {
  const h = tampons.map(t => 69 + 12 * Math.log2(t.f / 440)), a = Math.min(...h) - 4, b = Math.max(...h) + 4; let mieux = 0, cout = Infinity;
  for (const k of [0, -1, 1, -2, 2, -3, 3]) { const c = Math.max(0, a - (bas + 12 * k)) + Math.max(0, haut + 12 * k - b); if (c < cout - 1e-6) { cout = c; mieux = k; } }
  return mieux;
}
const decodeur = () => new OfflineAudioContext(1, 1, 44100), mono = c => { const x = new Float32Array(c[0].length); for (let i = 0; i < x.length; i++) x[i] = (c[0][i] + c[1][i]) / 2; return x; };
const regle = (x, crete) => { let m = 0; for (const v of x) m = Math.max(m, Math.abs(v)); if (m > 0) for (let i = 0; i < x.length; i++) x[i] *= crete / m; return x; };

// Quatre notes (la, do dièse, mi, do dièse) jouées par l'instrument choisi, une demi-seconde chacune, répétées : le signal d'essai d'un effet. Renvoie null si la banque n'est pas servie.
export async function melodieBanque(valeur, sr, secondes, crete = 0.4) {
  const b = sansPrefixe(valeur), T = await preparer(b, decodeur()); if (!T) return null;
  const k = octaves(T, 57, 64) * 12, ev = []; for (let t = 0, i = 0; t < secondes - 0.01; t += 0.5, i++) ev.push({ t, duree: 0.46, notes: [[57, 61, 64, 61][i % 4] + k], vitesse: 0.8 });
  return regle(mono(rendreSuiteEch(ev, T, { instrument: b, sr, duree: secondes })), crete);
}
// Une note exacte : hz de base, écart en cents. Les deux sons d'un intervalle viennent du même enregistrement, l'écart entre eux est donc juste au centième.
export function noteBanque(tampons, hz, cents, secondes, sr) {
  const k = octaves(tampons, 69 + 12 * Math.log2(hz / 440), 69 + 12 * Math.log2(hz / 440)), f0 = hz * 2 ** k, t = tampons.filter(x => !x.c || x.c === 2).concat(tampons).reduce((a, x) => (!a || Math.abs(Math.log2(x.f / f0)) < Math.abs(Math.log2(a.f / f0)) - 1e-9 ? x : a), null);
  return regle(mono(rendreSuiteEch([{ t: 0, duree: secondes, notes: [60], hz: [f0 * 2 ** (cents / 1200)], vitesse: 0.8 }], [t], { sr, duree: secondes })), 0.5);
}
