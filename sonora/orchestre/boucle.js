// SONORA Orchestre : la cadence en boucle, modifiable pendant qu'elle joue.
// Deux parties. 1) `planifierCadence` : les événements de chaque section pour une cadence (sans DOM, testé dans Node) ; la lecture
// d'une fois et la boucle utilisent le même calcul. 2) `Boucle` : la boucle en direct. Chaque section a son tampon d'une durée égale à la cadence,
// joué en boucle ; une modification (section ajoutée ou retirée, pizzicato, roulement, nuance, tempo, cadence…) refait le rendu et se met en place
// au tour suivant, au même instant pour toutes les sections : la boucle ne s'arrête pas et ne se décale pas.
import { ROULEMENTS, ROULEMENTS_RECONSTITUES } from "./donnees.js?v=b7147eab24";
import { appliquerNuance, evenementsMotif, arpege } from "./expression.js?v=b7147eab24";
import { voicerCadence } from "./cadences.js?v=b7147eab24";
import { contexte, rendreMelodie, sommer, placer, equilibrer, reverberation, filtrerLr } from "./audio.js?v=b7147eab24";

// Un roulement : des coups rapprochés (13 par seconde), aux nuances qui varient sans hasard, de t0 à t0 + duree.
export const NUANCES_ROUL = [0.62, 0.55, 0.68, 0.58, 0.72, 0.6, 0.66, 0.57];
export function roulement(t0, duree, note) {
  const ev = []; for (let k = 0, t = t0; t < t0 + duree; k++, t += 1 / 13) ev.push({ t, duree: 0.3, notes: [note], vitesse: NUANCES_ROUL[k % NUANCES_ROUL.length] });
  return ev;
}
// La frappe d'accent qui termine un roulement de caisse claire.
export const FIN_ACCENTUEE = ["caisseClaire"];
export function frappeFinale(i, t) {
  return FIN_ACCENTUEE.includes(i.id) ? { inst: { banque: i.coup.banque, nom: i.nom }, ev: [{ t, duree: 0.6, notes: [60], vitesse: 0.95 }] } : null;
}
// Les événements d'une percussion sans hauteur : un roulement (enregistré ou reconstitué) si roul, sinon null (des frappes).
export function pisteRoulement(i, debuts, duree, roul) {
  if (roul && ROULEMENTS[i.id]) return { inst: { banque: ROULEMENTS[i.id], nom: i.nom }, ev: debuts.map(t => ({ t, duree, notes: [60], vitesse: 0.8 })) };
  if (roul && ROULEMENTS_RECONSTITUES.includes(i.id)) return { inst: { banque: i.coup.banque, nom: i.nom }, ev: debuts.flatMap(t => roulement(t, duree, 60)) };
  return null;
}

// La cadence, une fois : `o` décrit l'état de l'écran (voir orchestre.js, planifierCadenceEcran).
//   instruments : les sections à hauteur précise (déjà dans leur version de jeu) ; percs : les percussions sans hauteur choisies
//   cadence, disposition, motif (déjà résolu), nuance, roul, dec (Map : décalage d'entrée par section), pulse (secondes par noire),
//   art(duree) -> { duree, vitesse } (l'articulation de l'écran), filtre(id) -> nom du filtre ou null, T (secondes par accord)
// Renvoie { L, retard, accords, pistes }. Chaque piste : { meta (l'instrument de l'écran, pour la place et le niveau), inst (le son), ev, filtre }.
// Le tampon d'une cadence dure L = nombre d'accords × T ; les décalages d'entrée (retard) s'ajoutent à la fin d'une lecture unique.
export function planifierCadence(o) {
  const T = o.T, v = voicerCadence(o.instruments, o.cadence, undefined, o.disposition, o.decal || null);
  const d0 = id => o.dec.get(id) || 0, retard = Math.max(0, ...o.dec.values());
  // Les deux sens de la cascade, à ne pas mélanger :
  //  harmonie : l'accord se construit. Chaque section entre à son décalage sur le premier accord, puis la cadence joue ensemble (pas de décalage ensuite).
  //  imitation : un canon. Chaque section reprend le même dessin (un arpège si le motif est tenu), décalé de son entrée, sur toute la cadence.
  const entree = (id, k) => o.cascadeType === "imitation" ? d0(id) : (o.cascadeType === "harmonie" && k === 0 ? d0(id) : 0);
  const X = inst => o.expr(inst);   // les réglages d'expression de la section : motif, nuance, rapport, articulation, filtre
  const parIns = new Map();
  // Chaque section garde toutes ses attaques ; la nuance court sur la phrase entière (un crescendo traverse les accords).
  v.forEach((acc, k) => acc.parts.forEach(p => {
    if (!parIns.has(p.inst.id)) parIns.set(p.inst.id, { inst: p.inst, ev: [] });
    const e = parIns.get(p.inst.id).ev, dk = entree(p.inst.id, k), t0 = k * T + dk, fin = T * 0.95 - dk, x = X(p.inst);
    let mot = x.motif; if (o.cascadeType === "imitation" && mot === "tenu") mot = "arpege";   // le canon reprend un dessin, pas une note tenue
    if (o.roul && ROULEMENTS_RECONSTITUES.includes(p.inst.id)) e.push(...roulement(t0, fin, p.m));
    else if (mot === "tenu") { const a = x.art(fin); e.push({ t: t0, duree: a.duree, notes: [p.m], vitesse: 1 }); }
    else if (mot === "arpege") e.push(...arpege(p.inst, acc.accord.classes, t0, fin, o.pulse, x.ratio, o.forme || "alterne"));
    else e.push(...evenementsMotif(mot, t0, fin, p.m, o.pulse, x.ratio));
  }));
  const pistes = [...parIns.values()].map(q => { const x = X(q.inst); return { meta: q.inst, inst: q.inst, ev: appliquerNuance(q.ev, x.nuance), filtre: x.filtre }; });
  for (const i of o.percs) {
    const x = X(i);
    if (o.roul && FIN_ACCENTUEE.includes(i.id)) {
      const f = frappeFinale(i, (v.length - 1) * T + T * 0.95 + entree(i.id, v.length - 1));
      pistes.push({ meta: i, inst: f.inst, ev: appliquerNuance(f.ev, x.nuance), filtre: null });
    }
    const r = pisteRoulement(i, v.map((_, k) => k * T + entree(i.id, k)), T * 0.95, o.roul);
    pistes.push(r
      ? { meta: i, inst: r.inst, ev: appliquerNuance(r.ev, x.nuance), filtre: null }
      : { meta: i, inst: { banque: i.coup.banque, nom: i.nom }, ev: appliquerNuance(v.map((_, k) => ({ t: k * T + entree(i.id, k), duree: 0.9, notes: [60], vitesse: 1 })), x.nuance), filtre: null });
  }
  return { L: v.length * T, retard, accords: v.map(x => x.accord.nom), pistes };
}

// Rend une piste sur la durée d'un tour : les événements au-delà de la durée sont ramenés au début (la boucle est fermée).
function surUnTour(ev, L) { return ev.map(e => ({ ...e, t: ((e.t % L) + L) % L })); }

// La boucle en direct. `cfg.planifier()` renvoie le planifierCadence de l'écran au moment de la demande, ou null s'il n'y a rien à jouer ;
// `cfg.ids()` renvoie les identifiants des sections qui doivent jouer (pour couper tout de suite celles qu'on retire) ; `cfg.statut(texte)` affiche l'état.
// Règles : une section retirée s'éteint immédiatement (fondu de 40 ms) ; toute autre modification (ajout, pizzicato, roulement, nuance…) est
// rendue, puis mise en place au tour suivant, en même temps pour toutes les sections. Chaque source passe par son propre gain. Aucun tampon ne survit
// à la mise en place suivante : tous les anciens sont coupés à la même frontière (ou tout de suite s'ils n'ont pas encore commencé).
export class Boucle {
  constructor(cfg) {
    this.cfg = cfg; this.actif = false; this.version = 0; this.vivants = new Set(); this.t0 = 0; this.L = 0;
    this.master = null; this.minuteur = null; this.derniere = null;
  }
  demarrer() {
    if (this.actif) return; this.actif = true; this.version++;
    const c = contexte();
    if (!this.master) { this.master = c.createGain(); this.master.gain.value = 0.8; this.master.connect(c.destination); this.master.connect(reverberation(c)); }
    this.cfg.statut("Boucle lancée : la mise en place arrive dans un instant.");
    this.reconstruire();
  }
  arreter() {
    if (!this.actif) return;
    this.actif = false; this.version++; clearTimeout(this.minuteur);
    const t = contexte().currentTime;
    for (const v of this.vivants) this.eteindre(v, t);
    this.vivants.clear(); this.t0 = 0; this.L = 0; this.derniere = null;
    this.cfg.statut("Boucle arrêtée.");
  }
  // Une modification de l'écran : les sections retirées s'éteignent tout de suite ; le reste est rendu après un court délai.
  demander() {
    if (!this.actif) return;
    this.eteindreRetirees();
    clearTimeout(this.minuteur);
    this.minuteur = setTimeout(() => this.reconstruire(), 120);
    this.cfg.statut("Boucle : modification prise en compte, elle joue au tour suivant.");
  }
  eteindreRetirees() {
    if (!this.cfg.ids) return;
    const garder = new Set(this.cfg.ids()), t = contexte().currentTime;
    for (const v of [...this.vivants]) if (!garder.has(v.id)) { this.vivants.delete(v); this.eteindre(v, t); }
  }
  // Fondu de 40 ms puis arrêt de la source.
  eteindre(v, t) {
    try {
      v.gain.gain.cancelScheduledValues(t); v.gain.gain.setValueAtTime(v.gain.gain.value, t); v.gain.gain.linearRampToValueAtTime(0, t + 0.04);
      v.src.stop(t + 0.05);
    } catch (e) {}
  }
  async reconstruire() {
    const v = ++this.version, p = this.cfg.planifier();
    if (!this.actif || v !== this.version) return;
    if (!p || !p.pistes.length || !(p.L > 0)) { this.poser([], 0, v, null, []); this.cfg.statut("Boucle : rien à jouer. Choisis des instruments sur le plan."); return; }
    const L = p.L;
    const rendus = await Promise.all(p.pistes.map(q => rendreMelodie(q.inst, surUnTour(q.ev, L), L).then(lr => filtrerLr(lr, q.filtre)).catch(() => null)));
    if (!this.actif || v !== this.version) return;   // une modification plus récente a pris la place
    const valides = p.pistes.map((q, k) => ({ q, lr: rendus[k] })).filter(x => x.lr);
    const manques = p.pistes.length - valides.length;
    if (!valides.length) { this.poser([], 0, v, null, []); this.cfg.statut("Boucle : les sons de ces sections ne sont pas encore chargés. Réessaie dans un instant."); return; }
    const eq = equilibrer(valides.map(x => x.lr), valides.map(x => x.q.meta.id));
    const bufs = valides.map((x, k) => ({ id: x.q.meta.id, banque: x.q.inst.banque, buf: sommer([placer(eq[k], x.q.meta)], L) }));
    this.poser(bufs, L, v, p.accords, manques);
  }
  // Pose les tampons : tous commencent au même instant B (le prochain tour, ou tout de suite si l'ancien tour n'a pas encore commencé).
  poser(bufs, L, v, accords, manques = 0) {
    if (!this.actif || v !== this.version) return;
    const c = contexte(), maintenant = c.currentTime, marge = 0.2;
    let B;
    if (!this.vivants.size || !this.L) B = maintenant + marge;
    else if (this.t0 >= maintenant + marge) B = this.t0;                       // l'ancien tour n'a pas commencé : on le remplace tout de suite
    else B = this.t0 + Math.max(1, Math.ceil((maintenant + marge - this.t0) / this.L)) * this.L;
    for (const old of this.vivants) {                                          // coupure propre à la frontière, sans clic
      try { old.gain.gain.cancelScheduledValues(B - 0.03); old.gain.gain.setValueAtTime(1, B - 0.03); old.gain.gain.linearRampToValueAtTime(0, B); old.src.stop(B); } catch (e) {}
    }
    this.vivants = new Set();
    for (const { id, buf } of bufs) {
      const src = c.createBufferSource(), gain = c.createGain();
      src.buffer = buf; src.loop = true; src.connect(gain); gain.connect(this.master); src.start(B);
      this.vivants.add({ id, src, gain });
    }
    this.t0 = B; this.L = L;
    this.derniere = { ids: bufs.map(b => b.id), banques: bufs.map(b => b.banque), L };
    const n = bufs.length, attente = Math.max(0, B - maintenant).toFixed(1).replace(".", ",");
    this.cfg.statut(n ? "Boucle en cours : " + (accords && accords.length ? accords.join(", ") + ". " : "") + n + " section" + (n > 1 ? "s" : "") + ". Changement au prochain tour (dans " + attente + " s)." + (manques ? " " + manques + " son(s) pas encore chargé(s)." : "")
                      : "Boucle : silence, aucune section ne joue.");
  }
}
