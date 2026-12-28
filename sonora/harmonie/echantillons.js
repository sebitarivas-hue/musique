// De vrais instruments pour le jeu d'harmonie : la banque du site (VS Chamber Orchestra, Community Edition, domaine public CC0, voir outils/banque_vsco.py).
// Retour de Sébastien du 02/11/2026 : « la partie harmonie, les sons, c'est pas beau ». Un accord joué par des sinus additionnés ne ressemble à aucun instrument ;
// ici chaque note est un enregistrement réel, transposé au plus près de la hauteur demandée, bouclé s'il est tenu, relâché en douceur.
// La partie qui mélange (choisir, mixer, rendreSuiteEch) est synchrone et sans DOM : testée dans Node avec des tampons fabriqués. Le chargement (fetch et décodage) est séparé.

import { INSTRUMENTS_ECH } from "./instruments_banque.js?v=62619fb928";

// Instruments de l'harmonie -> instrument de la banque. Les clés sont celles déjà gardées dans le navigateur (piano, orgue, cordes).
export const BANQUE = { piano: "clavier", orgue: "orgue", cordes: "cordes", harpe: "harpe", guitare: "guitare", clavecin: "clavecin", violoncelle: "violoncelle", flute: "souffle", guitareElec: "guitare-elec", guitareJazz: "guitare-jazz", guitareFolk: "guitare-folk", violonsOrch: "violons-ens", corsOrch: "cors-ens", clarinettesOrch: "clarinettes-ens", choeur: "choeur-f", celesta: "celesta" };
// Niveau relatif et durée de relâchement (secondes) de chaque instrument de la banque : les mêmes valeurs que celles du site (outils/site_gabarit.html, tables NIVEAU et RELACHE).
export const NIVEAU = { triangle: 2.2, "caisse-claire": 1.2, "tambour-basque": 1.3, fouet: 1.4, "blocs-chinois": 1, piccolo: 1, "guitare-elec": 1.2, "guitare-jazz": 1.2, "guitare-folk": 1.2, "clarinettes-ens": 1, "choeur-f": 1, "cors-ens": 1, "trompettes-ens": 1, "trombones-ens": 1, "flutes-ens": 1, "hautbois-ens": 1, "bassons-ens": 1, "choeur-h": 1, "altos-ens": 1, "celli-ens": 1, basse: 1.4, "violons-ens": 0.9, "violons-stacc": 1, "violons-piz": 1.2, "violons-trem": 0.9, "celli-piz": 1.2, "basses-piz": 1.3, "basses-ens": 1.1, celesta: 1.1, souffle: 1, cordes: 1, clavier: 1, "piano-droit": 1, orgue: 0.9, guitare: 1.2, clavecin: 1.1, violoncelle: 1, harpe: 1 };
export const RELACHE = { celesta: 2.2, cloche: 2.0, triangle: 1.6, cymbales: 1.4, "tam-tam": 2.6, "grosse-caisse": 0.9, "caisse-claire": 0.25, "tambour-basque": 0.3, fouet: 0.2, "blocs-chinois": 0.25, "sax-tenor": 0.25, "sax-soprano": 0.25, "sax-baryton": 0.25, rhodes: 0.4, wurlitzer: 0.35, "guitare-verte": 0.4, "guitare-noire": 0.4, "violoncelle-solo": 0.3, "voix-ah": 0.3, voix: 0.5, "voix-e": 0.5, "voix-i": 0.5, "voix-o": 0.5, "voix-ou": 0.5, pianet: 0.3, cp80: 0.4, "basse-moderne": 0.18, "sax-alto": 0.25, synthe: 0.35, "guitare-elec": 0.5, "guitare-jazz": 0.5, "guitare-folk": 0.6, basse: 0.16, "violons-ens": 0.6, "violons-stacc": 0.3, "violons-piz": 0.4, "violons-trem": 0.5, "altos-ens": 0.6, "celli-ens": 0.6, "celli-piz": 0.4, "basses-ens": 0.6, "basses-piz": 0.4, "cors-ens": 0.5, "trompettes-ens": 0.35, "trombones-ens": 0.4, "flutes-ens": 0.35, "hautbois-ens": 0.35, "clarinettes-ens": 0.35, "bassons-ens": 0.4, "choeur-h": 0.7, "choeur-f": 0.7, celesta: 0.8, souffle: 0.3, cordes: 0.5, clavier: 0.6, "piano-droit": 0.6, orgue: 0.25, guitare: 0.6, clavecin: 0.5, violoncelle: 0.5, harpe: 1.2 };

// Tous les autres instruments de la banque, sous leur propre nom : les menus d'Harmonie les proposent tous (28/12/2026).
for (const [b] of INSTRUMENTS_ECH) if (!Object.values(BANQUE).includes(b)) BANQUE[b] = b;
for (const [b, , f] of INSTRUMENTS_ECH) { NIVEAU[b] = NIVEAU[b] ?? 1; RELACHE[b] = RELACHE[b] ?? (/-roul$/.test(b) ? 0.8 : /-(col|stc)$/.test(b) ? 0.3 : f === "Orchestre" ? 0.5 : 0.4); }   // une valeur neutre pour ceux qui n'ont pas de réglage à eux

const hz = m => 440 * Math.pow(2, (m - 69) / 12);

// Le tampon dont la hauteur d'origine est la plus proche (en octaves) de la hauteur demandée. tampons : [{ f, canal, sr, off, a, b }]
// Un instrument peut avoir plusieurs couches d'intensité (champ `c` : 1 douce, 2 forte, ...) : on joue la couche qui correspond à la vitesse de la note (une note douce n'est pas une note forte
// baissée : le timbre change), puis, dans cette couche, l'enregistrement le plus proche en hauteur. Sans couches, ou sans vitesse, tous les tampons sont candidats.
export const seuilCouche = (couches, vitesse) => { const n = couches.length; if (n <= 1 || vitesse == null) return couches[n - 1]; const i = Math.min(n - 1, Math.max(0, Math.floor(vitesse * n / 1.02))); return couches[i]; };
export function choisir(tampons, h, vitesse, graine = 0) {
  let liste = tampons;
  if (vitesse != null && tampons.some(t => t.c)) { const couches = [...new Set(tampons.map(t => t.c).filter(Boolean))].sort((a, b) => a - b), voulue = seuilCouche(couches, vitesse), dans = tampons.filter(t => t.c === voulue); if (dans.length) liste = dans; }
  // Le tampon le plus proche en hauteur ; s'il y en a plusieurs à égalité (les variantes d'un même coup de batterie), `graine` choisit : une prise différente à chaque coup, mais toujours la même suite.
  let d = Infinity, egaux = [];
  for (const t of liste) { const x = Math.abs(Math.log2(h / t.f)); if (x < d - 1e-9) { d = x; egaux = [t]; } else if (Math.abs(x - d) <= 1e-9) egaux.push(t); }
  return egaux.length > 1 ? egaux[(graine >>> 0) % egaux.length] : (egaux[0] || null);
}

// Mélange des notes en deux voies. evenements : [{ t, duree, notes: [midi], vitesse }] (secondes). Un son tenu au-delà de ce que dure l'enregistrement est bouclé entre ses points a et b ;
// un son qui décroît seul (piano, harpe, guitare, clavecin) s'éteint à son rythme. La note est relâchée par une décroissance exponentielle de constante relâche / 4, comme sur le site.
// Un léger étalement stéréo place les graves à gauche et les aigus à droite (comme un instrument vu du public) : puissance constante, au plus ± 35 %.
// Jeu humain, sans hasard (le même accord sonne toujours pareil) : dans un accord, les notes partent du grave à l'aigu avec un léger décalage (`strum`, secondes),
// et chaque note a une vitesse un peu différente (± 7 %, suite fixe). Un piano joué à la machine, toutes notes au même instant et au même volume, sonne mécanique.
const VARIATION = [0, 0.05, -0.04, 0.07, -0.06, 0.02, -0.03, 0.06];
export function mixer(evenements, tampons, { sr = 44100, duree, instrument = "clavier", etale = 0.35, gain = 0.5, strum = 0.012, relache, niveau: niveauImpose, variation = true } = {}) {
  const niveau = niveauImpose ?? NIVEAU[instrument] ?? 1, rel = relache ?? RELACHE[instrument] ?? 0.4, tau = rel / 4;   // relache, niveau et variation : pour les instruments de synthèse de Pistes, et un clip joué à la main (sans variation de vitesse)
  const fin = duree ?? Math.max(...evenements.map(e => e.t + e.duree)) + rel * 1.5 + 0.2, n = Math.round(fin * sr), L = new Float32Array(n), R = new Float32Array(n), att = Math.max(1, Math.round(0.004 * sr));
  let coup = 0;   // le rang du coup : il choisit la prise d'une batterie à plusieurs variantes
  for (const e of evenements) { const tries = [...e.notes].sort((a, b) => a - b); for (const [k, m] of e.notes.entries()) {
    const h = e.hz && e.hz[k] ? e.hz[k] : hz(m), tp = choisir(tampons, h, e.vitesse ?? 0.8, coup++); if (!tp) continue;   // e.hz : hauteurs exactes (gammes non tempérées)
    const rang = tries.indexOf(m), decal = tries.length > 1 ? rang * strum : 0, taux = (h / tp.f) * (tp.sr / sr), d0 = Math.round((e.t + decal) * sr), dNote = Math.max(1, Math.round((e.duree - decal) * sr)), queue = Math.round(rel * 1.5 * sr), vit = (e.vitesse ?? 0.8) * (variation ? 1 + VARIATION[(m + rang) % VARIATION.length] : 1) * niveau * gain;
    const x = tp.canal, debut = tp.off * tp.sr, dN = tp.ponctuel ? Math.max(dNote, Math.ceil((x.length - debut) / taux)) : dNote, bouclable = tp.a && tp.b && e.duree + 0.3 > tp.b, d1 = (tp.off + (tp.a || 0)) * tp.sr, d2 = (tp.off + (tp.b || 0)) * tp.sr;
    const p = Math.max(-1, Math.min(1, (m - 60) / 36)) * etale, ang = (p + 1) * Math.PI / 4, gl = Math.cos(ang), gr = Math.sin(ang);
    let pos = debut;
    for (let i = 0; i < dN + queue; i++) {
      if (bouclable && pos >= d2) pos = d1 + (pos - d2);
      const j = Math.floor(pos); if (j + 1 >= x.length) break;
      const o = d0 + i; if (o >= n) break; if (o < 0) { pos += taux; continue; }
      // quatre points (Catmull-Rom) quand la note est transposée : l'interpolation linéaire écrase les aigus et ajoute du repliement, d'où un son terne
      const f = pos - j; let s;
      if (taux > 0.9999 && taux < 1.0001) s = x[j] + (x[j + 1] - x[j]) * f;
      else { const p0 = x[j > 0 ? j - 1 : 0], p1 = x[j], p2 = x[j + 1], p3 = x[j + 2 < x.length ? j + 2 : j + 1]; s = p1 + 0.5 * f * (p2 - p0 + f * (2 * p0 - 5 * p1 + 4 * p2 - p3 + f * (3 * (p1 - p2) + p3 - p0))); }
      const env = Math.min(1, i / att) * (i < dN ? 1 : Math.exp(-(i - dN) / sr / tau)), v = s * env * vit;
      L[o] += v * gl; R[o] += v * gr; pos += taux;
    }
  } }
  return [L, R];
}

// Une petite salle : quatre peignes et deux passe-tout par voie (le schéma de Schroeder), décalés à gauche et à droite pour élargir l'image.
// Elle donne de l'air à des notes enregistrées de près ; mix : part du son réverbéré (0,12 : discrète). Sans hasard, sans état entre deux appels.
export function salle(canaux, sr = 44100, { mix = 0.12, duree = 1.4 } = {}) {
  const D = [[1116, 1188, 1277, 1356], [1139, 1211, 1300, 1379]], AP = [[556, 441], [579, 464]], k = Math.pow(0.001, 1 / (duree * sr / 1200)) ;  // k : retour des peignes pour que la traîne tombe de 60 dB en `duree` secondes
  return canaux.map((x, v) => {
    const n = x.length, sortie = new Float32Array(n), echelle = sr / 44100;
    const peignes = D[v].map(d => ({ t: new Float32Array(Math.round(d * echelle)), i: 0, a: 0 }));
    for (let i = 0; i < n; i++) {
      let s = 0; for (const c of peignes) { const y = c.t[c.i]; c.a = y * 0.8 + c.a * 0.2; c.t[c.i] = x[i] * 0.25 + c.a * Math.min(0.93, k); c.i = (c.i + 1) % c.t.length; s += y; }
      sortie[i] = s * 0.25;
    }
    let y = sortie; for (const d of AP[v]) { const t = new Float32Array(Math.round(d * echelle)), z = new Float32Array(n); let j = 0; for (let i = 0; i < n; i++) { const b = t[j]; const w = y[i] + b * 0.5; z[i] = b - w * 0.5; t[j] = w; j = (j + 1) % t.length; } y = z; }
    const o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = x[i] * (1 - mix * 0.5) + y[i] * mix * 3; return o;
  });
}

// Comme rendreSuite de son.js : `boucle` replie la queue qui dépasse au début de la boucle, sans couture.
export function rendreSuiteEch(evenements, tampons, { instrument = "clavier", sr = 44100, duree, boucle = false, etale = 0.35, gain = 0.5, strum = 0.012, reverb = 0.12, relache, niveau, variation = true } = {}) {
  const rel = relache ?? RELACHE[instrument] ?? 0.4, fin = duree ?? Math.max(...evenements.map(e => e.t + e.duree)) + rel * 1.5 + 0.2, queue = boucle ? 2 : 0, n = Math.round(fin * sr);
  const dry = mixer(evenements, tampons, { sr, duree: fin + queue + (reverb ? 1.5 : 0), instrument, etale, gain, strum, relache, niveau, variation }), c = reverb ? salle(dry, sr, { mix: reverb }) : dry;
  if (!boucle) return c.map(x => x.slice(0, n));
  return c.map(x => { const y = x.slice(0, n); for (let i = n; i < x.length; i++) y[i - n] += x[i]; return y; });
}

// ---------------------------------------------------------------- chargement : le catalogue et les MP3 de la banque du site, décodés une seule fois
const CACHE = { catalogue: null, instruments: {} };
export function racineBanque() { return new URL("../../faust/banque/", import.meta.url).href; }
export function catalogue(base = racineBanque()) {
  CACHE.catalogues = CACHE.catalogues || {};
  if (!CACHE.catalogues[base]) CACHE.catalogues[base] = fetch(base + "catalogue.json").then(r => { if (!r.ok) throw new Error("catalogue"); return r.json(); }).catch(() => { delete CACHE.catalogues[base]; return null; });   // un échec n'est pas gardé : on réessaie au prochain son
  return CACHE.catalogues[base];
}
// Charge tous les échantillons d'un instrument de la banque. Renvoie la liste de tampons (vide si la banque n'est pas servie : l'appelant garde alors la synthèse).
// Décodage à 32 kHz, la fréquence de la banque : un tiers de mémoire en moins qu'à 48 kHz (la fréquence habituelle d'un iPhone). Le mélange tient compte de cette fréquence.
function decodeur(ctx) {
  const OAC = typeof window !== "undefined" && (window.OfflineAudioContext || window.webkitOfflineAudioContext);
  if (!OAC) return ctx;
  try { return CACHE.decodeur || (CACHE.decodeur = new OAC(1, 1, 32000)); } catch (e) { return ctx; }
}
/* La boucle d'un son tenu, sans clic : après décodage, le raccord prévu à la fabrication ne tombe plus au même endroit de l'onde (54 sons sur 170, mesuré le 27/12/2026).
   On cherche, près du début de la boucle, l'endroit où l'onde ressemble le plus à celle de la fin, puis on fond 40 ms de l'une dans l'autre. x est modifié ; renvoie les deux points, en échantillons. */
export function boucleNette(x, sr, a, b) {
  const F = Math.round(.04 * sr), W = Math.round(.035 * sr), B = Math.min(x.length - 2, Math.round(b)), A = Math.round(a); if (A - W - F < 0 || B - F <= A + W) return [a, b];
  const note = (d, pas) => { let s = 0, e = 1e-9; for (let i = 0; i < F; i += pas) { const u = x[d - F + i]; s += u * x[B - F + i]; e += u * u; } return s / Math.sqrt(e); };
  let m = A, v = -Infinity; for (let d = A - W; d <= A + W; d += 3) { const n = note(d, 5); if (n > v) { v = n; m = d; } }
  let q = m; v = -Infinity; for (let d = m - 4; d <= m + 4; d++) { const n = note(d, 1); if (n > v) { v = n; q = d; } }
  const debut = x.slice(q - F, q + 2); for (let i = 0; i < F; i++) { const w = (i + 1) / F; x[B - F + i] = x[B - F + i] * (1 - w) + debut[i] * w; } x[B] = debut[F]; x[B + 1] = debut[F + 1];
  return [q, B];
}
export function chargerInstrument(nomBanque, ctx, base = racineBanque()) {
  if (CACHE.instruments[nomBanque]) return CACHE.instruments[nomBanque];
  const charger = async () => {
    const cat = await catalogue(base);
    if (!cat) { delete CACHE.instruments[nomBanque]; return []; }   // catalogue injoignable : rien n'est gardé, on réessaie au prochain son
    // Le chœur : à chaque hauteur, le pupitre qui y chante naturellement (soprano 3, alto 0, ténor 4, basse 1), sur « a ». Sans ce tri, la note prendrait une voyelle et un pupitre au hasard.
    const pupitre = f => f >= 290 ? 3 : f >= 220 ? 0 : f >= 140 ? 4 : 1;
    let entrees = cat.filter(e => e.i === nomBanque); if (nomBanque === "voix" && entrees.some(e => e.t !== undefined)) entrees = entrees.filter(e => e.v === 0 && e.t === pupitre(e.f));
    // 02/12/2026 (sons muets signalés sur Android et Ordival) : un fichier qui échoue est retenté une fois ; les MP3 sont décodés par groupes de 8,
    // pas tous à la fois (moins de mémoire à l'instant du décodage sur un téléphone modeste) ; un instrument qui ne charge rien est signalé à la page.
    const telecharger = async url => { for (let essai = 0; essai < 2; essai++) { try { const r = await fetch(url); if (r.ok) return await r.arrayBuffer(); } catch (_) {} await new Promise(ok => setTimeout(ok, 400)); } throw new Error("mp3"); };
    const un = async e => {
      try {
        const b = await telecharger(`${base}${e.id}.mp3`);
        const dec = decodeur(ctx), buf = await new Promise((ok, ko) => { const p = dec.decodeAudioData(b, ok, ko); if (p && p.catch) p.catch(ko); });
        const canal = buf.getChannelData(0); let m = 0; for (let i = 0; i < canal.length; i++) m = Math.max(m, Math.abs(canal[i]));
        let o = 0; while (o < canal.length && Math.abs(canal[o]) < m * 0.003) o++; // le silence du début (retard du codeur MP3) est sauté
        const sr = buf.sampleRate; let a = e.a, b2 = e.b; if (a && b2) { const z = boucleNette(canal, sr, o + a * sr, o + b2 * sr); a = (z[0] - o) / sr; b2 = (z[1] - o) / sr; }
        return { id: e.id, f: e.f, canal, sr, off: o / sr, a, b: b2, c: e.c };
      } catch (err) { return null; }
    };
    const lot = async l => { const L = []; for (let i = 0; i < l.length; i += 8) L.push(...await Promise.all(l.slice(i, i + 8).map(un))); return L.filter(Boolean); };
    // 28/12/2026 : le piano compte plus de 170 fichiers ; sur un réseau lent, il restait muet plus d'une minute. Un gros instrument sonne dès que seize notes réparties du grave à l'aigu sont là ;
    // les autres arrivent ensuite dans la même liste. `complet` attend le tout : l'export et les mesures s'en servent, pour un résultat toujours identique.
    if (entrees.length > 32) {
      const tri = [...entrees].sort((x, y) => x.f - y.f), choix = new Set(Array.from({ length: 16 }, (_, k) => tri[Math.round(k * (tri.length - 1) / 15)])), tete = await lot([...choix]);
      if (tete.length) {
        tete.sort((x, y) => x.f - y.f);
        const complet = lot(entrees.filter(e => !choix.has(e))).then(suite => { tete.push(...suite); tete.sort((x, y) => x.f - y.f); if (tete.length < entrees.length) delete CACHE.instruments[nomBanque]; return tete; });
        Object.defineProperty(tete, "complet", { value: complet, enumerable: false }); return tete;
      }
    }
    const ok = await lot(entrees);
    if (entrees.length && !ok.length && typeof window !== "undefined" && window.dispatchEvent) { try { window.dispatchEvent(new CustomEvent("sons-indisponibles", { detail: { instrument: nomBanque } })); } catch (_) {} }
    if (ok.length < entrees.length) delete CACHE.instruments[nomBanque];   // un fichier manquant : on réessaie au prochain son
    return ok.sort((x, y) => x.f - y.f);
  };
  CACHE.instruments[nomBanque] = charger();
  return CACHE.instruments[nomBanque];
}
export const tamponsPrets = nomBanque => CACHE.instruments[nomBanque] && CACHE.instruments[nomBanque].resolved;
// Mémorise le résultat une fois chargé, pour que les appels synchrones de la page sachent si l'instrument est prêt.
// `vite` : rendre l'instrument dès ses premières notes (la lecture de Pistes). Sinon, on attend toutes les notes : ce qui est calculé une fois pour toutes doit l'être avec les meilleures.
export async function preparer(nomBanque, ctx, base, vite) { const L = await chargerInstrument(nomBanque, ctx, base); if (!vite && L.complet) await L.complet; if (CACHE.instruments[nomBanque]) CACHE.instruments[nomBanque].resolved = L.length ? L : null; return L.length ? L : null; }
