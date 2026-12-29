/* Un joueur d'échantillons pour les escales de création (29/12/2026) : la vraie note la plus proche dans la banque, tenue par sa boucle quand elle en a une,
   toujours éteinte en douceur. JOUEUR.creer(K) → { table, charger, coup, taire, AC } ; coup(A, sortie, { i instrument, p côté, v volume, f filtre en Hz }, midi, départ, durée, force). */
window.JOUEUR = (() => {
  /* le volume qui met chaque instrument au même niveau à l'oreille (mesuré, outils/tests) */
  const VOL = { souffle: .4, hautbois: .29, "clarinette-basse": .37, basson: .4, trompette: .38, cor: .42, trombone: .4, tuba: .46, violon: .44, violoncelle: .42, contrebasse: .43, harpe: .78, marimba: .82, "voix-o": .58, djembe: .6, clavier: .6 };
  const choisir = (n, m) => { const f = 440 * 2 ** ((m - 69) / 12); let b = null; (BANQUE.cat || []).forEach(e => { if (e.i !== n || !e.f || !BANQUE.tampons[e.id]) return; const d = Math.abs(Math.log2(f / e.f)) + (e.c === 1 ? .01 : 0); if (!b || d < b.d) b = { d, e }; }); return b && { e: b.e, T: BANQUE.tampons[b.e.id], taux: f / b.e.f }; };
  function creer(K) {
    const NN = new Set(), J = { AC: null, bus: null };
    J.table = () => { J.AC = K.audio(); K.deverrouiller(); if (!J.bus || J.bus.context !== J.AC) { const c = J.AC.createDynamicsCompressor(); J.bus = J.AC.createGain(); c.threshold.value = -9; c.knee.value = 6; c.ratio.value = 8; c.attack.value = .004; c.release.value = .16; J.bus.connect(c); c.connect(K.sortie()); } return J.AC; };
    J.charger = L => K.charger([...new Set(L)]);
    J.source = (A, s, g) => { if (A !== J.AC) return; const k = { s, g }; NN.add(k); s.onended = () => NN.delete(k); };
    J.coup = (A, sortie, o, m, t, d, force) => {
      const c = choisir(o.i, m); if (!c) return; const s = A.createBufferSource(), g = A.createGain(), n = (VOL[o.i] || .4) * (o.v || 1) * (force || 1), tenu = !!c.e.a, off = c.T.off || 0; s.buffer = c.T.buf; s.playbackRate.value = c.taux; if (tenu) { s.loop = true; s.loopStart = off + c.e.a; s.loopEnd = off + c.e.b; }
      const at = tenu ? Math.min(.05, d * .3) : .002, re = tenu ? .06 : .2; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(n, t + at); g.gain.setTargetAtTime(0, t + Math.max(at, d - (tenu ? .03 : 0)), re); let q = s; if (o.f) { const b = A.createBiquadFilter(); b.type = "lowpass"; b.frequency.value = o.f; b.Q.value = .3; s.connect(b); q = b; } q.connect(g); let z = g; if (o.p && A.createStereoPanner) { z = A.createStereoPanner(); z.pan.value = o.p; g.connect(z); } z.connect(sortie); s.start(t, off); s.stop(t + d + re * 7); J.source(A, s, g);
    };
    J.taire = () => { if (J.AC) NN.forEach(k => { try { k.g.gain.cancelScheduledValues(0); k.g.gain.setTargetAtTime(0, J.AC.currentTime, .015); k.s.stop(J.AC.currentTime + .1); } catch (_) {} }); NN.clear(); };
    return J;
  }
  return { creer, choisir };
})();
