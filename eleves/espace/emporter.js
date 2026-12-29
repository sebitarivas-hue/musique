/* Emporter ce qu'on a fabriqué (29/12/2026) : un fichier son, ou une piste dans Pistes. Même chemin que la toile (toile.js), pour les autres outils.
   EMPORTER.monter(boîte, { nom, fichier, duree(), jouer(contexte, sortie, départ) }) : jouer() programme un tour ; le tour est rendu deux fois hors ligne,
   on garde le second, la fin résonne donc sur le début et la boucle est sans couture. */
window.EMPORTER = (() => {
  const wav = (C, sr) => { const n = C[0].length, b = new ArrayBuffer(44 + n * 4), v = new DataView(b), w = (o, t) => { for (let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); }; w(0, "RIFF"); v.setUint32(4, 36 + n * 4, true); w(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 2, true); v.setUint32(24, sr, true); v.setUint32(28, sr * 4, true); v.setUint16(32, 4, true); v.setUint16(34, 16, true); w(36, "data"); v.setUint32(40, n * 4, true); for (let i = 0; i < n; i++) for (let k = 0; k < 2; k++) v.setInt16(44 + i * 4 + k * 2, Math.max(-1, Math.min(1, C[k][i])) * 32767, true); return new Blob([b], { type: "audio/wav" }); };
  const decoder = (A, b) => new Promise((ok, ko) => { const p = A.decodeAudioData(b, ok, ko); if (p && p.catch) p.catch(ko); });
  let salle = null; const laSalle = A => salle || (salle = fetch(RSONS + "faust/banque/reverb.mp3").then(q => q.ok ? q.arrayBuffer() : Promise.reject()).then(b => decoder(A, b)).catch(() => { salle = null; return null; }));
  async function rendre(o, AC, boucle) {
    const SR = 44100, D = o.duree(), X = window.OfflineAudioContext || window.webkitOfflineAudioContext, A = new X(2, Math.ceil((boucle ? 2 * D : 2 * D + 2.5) * SR), SR), g = A.createGain(), rv = await laSalle(AC); g.gain.value = .7; g.connect(A.destination);
    if (rv) { const c = A.createConvolver(), m = A.createGain(); c.buffer = rv; m.gain.value = .28; g.connect(c); c.connect(m); m.connect(A.destination); }
    o.jouer(A, g, .02); o.jouer(A, g, D + .02);
    const buf = await new Promise((ok, ko) => { A.oncomplete = e => ok(e.renderedBuffer); const q = A.startRendering(); if (q && q.catch) q.catch(ko); }), a = boucle ? Math.round((D + .02) * SR) - 882 : 0;
    const C = [0, 1].map(i => buf.getChannelData(i).slice(a, boucle ? a + Math.round(D * SR) : undefined)); let m = 1e-6; C.forEach(c => { for (let i = 0; i < c.length; i++) m = Math.max(m, Math.abs(c[i])); }); const k = Math.min(4, (boucle ? .7 : .84) / m); C.forEach(c => { for (let i = 0; i < c.length; i++) c[i] *= k; }); return { sr: SR, canaux: C };
  }
  function monter(z, o) {
    z.innerHTML = `<div class="em"><button type="button" data-em="son">Garder le son</button><button type="button" data-em="pistes">Envoyer dans Pistes</button></div><p class="em-dit" aria-live="polite" hidden></p>`;
    const dire = h => { const p = z.querySelector(".em-dit"); if (p) { p.innerHTML = h; p.hidden = !h; } }, FAIT = {
      async son(AC) { const r = await rendre(o, AC, false), a = document.createElement("a"), u = URL.createObjectURL(wav(r.canaux, r.sr)); a.href = u; a.download = o.fichier + ".wav"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 20000); dire(`Ta musique est dans tes téléchargements : ${o.fichier}.wav.`); },
      async pistes(AC) { const r = await rendre(o, AC, true), racine = new URL((D.eleves ? "../" : "") + "sonora/pistes/", document.baseURI).href, { Stockage } = await import(racine + "stockage.js"), cle = "arrivee-" + Date.now().toString(36); let L = []; try { L = JSON.parse(localStorage.getItem("pistes:arrivees") || "[]"); } catch (_) {} await Stockage.ecrireSon(cle, r); L.push({ id: cle, nom: o.nom(), duree: o.duree() }); localStorage.setItem("pistes:arrivees", JSON.stringify(L)); dire(`Le son est parti, sur une piste à lui, prêt à tourner en boucle. <a href="${racine}index.html">Ouvrir Pistes</a>`); }
    };
    z.querySelectorAll("[data-em]").forEach(b => b.onclick = async () => { if (b.disabled) return; if (o.vide && o.vide()) return dire("Il n'y a encore rien à emporter."); const t = b.textContent; b.disabled = true; b.textContent = "Je prépare le son…"; dire(""); try { const AC = o.audio(); await (o.pret ? o.pret() : 0); await FAIT[b.dataset.em](AC); } catch (_) { dire("Le son n'a pas pu être préparé. Réessaie sans la navigation privée."); } finally { b.disabled = false; b.textContent = t; } });
  }
  return { monter, rendre };
})();
