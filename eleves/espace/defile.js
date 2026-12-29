/* Le défilé de la révision (Sébastien, 29/12/2026 : « ici il faudrait un défilé temporel ! », puis « pourquoi ne pas faire comme dans la page où l'orchestre s'éclaire ? »).
   La musique avance sur deux portées, la mélodie et les violoncelles ; le motif s'allume quand on l'entend ; sur la vraie photo, celui qui joue s'éclaire, note par note, d'après la partition calée sur le disque.
   Données : outils/defile.py. Photo et contours : ceux de « Fais grandir l'orchestre » (outils/banque_orchestre.py).
   Deux œuvres (OE) : la Cinquième, et L'Hiver de Vivaldi (« fais le même défilé pour Vivaldi ») où la violoniste solo s'éclaire contre l'orchestre et sa basse (outils/defile_photo.py). */
window.DEFILE = (() => {
  // groupe : nom, centre sur la photo (1400 x 934), puis son étage dans la planche des contours, ou son rectangle dans la photo, ou "solo" (une silhouette)
  const OE = {
    cinquieme: { fichier: "defile-cinquieme", photos: ["eteint.jpg", "allume.jpg", "contours.png"], haut: "La mélodie", bas: "Les violoncelles", vu: "Un orchestre vu d'en haut. Les groupes qui jouent s'éclairent.", lu: "Deux portées qui avancent avec la musique : la mélodie en haut, les violoncelles en bas. Le motif de quatre notes est numéroté 1, 2, 3, 4.", dit: "Lance la musique. Regarde qui s'éclaire, et compte : un, deux, trois, quatre.",
      GR: { violons: ["Violons", 970, 262, 3], altos: ["Altos", 545, 318, 2], violoncelles: ["Violoncelles", 440, 160, 1], contrebasses: ["Contrebasses", 190, 258, 0], flutes: ["Flûtes, hautbois", 700, 402, 8], anches: ["Clarinettes, bassons", 745, 512, 9], cors: ["Cors", 1095, 665, 5], cuivres: ["Trompettes", 760, 672, 6], percussions: ["Timbales", 560, 790, 7] } },
    hiver: { fichier: "defile-hiver", photos: ["hiver-eteint.jpg", "hiver-allume.jpg", "hiver-soliste.png"], haut: "En haut", bas: "La basse", vu: "Une violoniste, et derrière elle deux violonistes, un altiste, un violoncelliste et un clavecin. Ceux qui jouent s'éclairent.", lu: "Deux portées qui avancent avec la musique : les violons en haut, la basse en bas. Les entrées, les rafales et la ritournelle sont écrites dessous.", dit: "Lance la musique. Tout s'éclaire : tutti. Une seule personne éclairée : le soliste.",
      GR: { soliste: ["Violon solo", 235, 800, "solo"], violons: ["Violons 1 et 2", 1060, 410, [568, 0, 832, 460]], clavecin: ["Clavecin", 704, 880, [568, 468, 272, 466]], violoncelles: ["Violoncelles", 984, 740, [848, 468, 272, 466]], altos: ["Altos", 1264, 880, [1128, 468, 272, 466]] } },
  };
  const NOIR = "#11110F", CREME = "#F5F5E9", ACIDE = "#D6FF00", ROUGE = "#FF5638", HAUT = 36, RT = 934 / 1400;
  const image = u => new Promise((ok, non) => { const i = new Image(); i.onload = () => ok(i); i.onerror = non; i.src = u; });
  /* du temps à la page, et retour */
  const inter = (L, v, a, b) => { let i = 0, j = L.length - 1; if (v <= L[0][a]) return L[0][b]; if (v >= L[j][a]) return L[j][b]; while (j - i > 1) { const m = (i + j) >> 1; if (L[m][a] <= v) i = m; else j = m; } return L[i][b] + (v - L[i][a]) / (L[j][a] - L[i][a] || 1) * (L[j][b] - L[i][b]); };
  const vue = (n = "cinquieme") => { const O = OE[n]; return `<section class="df df-${n}" id="df" data-o="${n}" aria-label="Le défilé"><div class="df-photo"><canvas id="df-p" role="img" aria-label="${O.vu}"></canvas><div class="df-noms" id="df-noms" aria-hidden="true">${Object.entries(O.GR).map(([k, g]) => `<b data-g="${k}">${g[0]}</b>`).join("")}</div></div>
    <div class="df-bande"><canvas id="df-c" role="img" aria-label="${O.lu}"></canvas><p class="df-l df-l1">${O.haut} <b id="df-qui"></b></p><p class="df-l df-l2">${O.bas}</p></div>
    <div class="df-parties" id="df-parties" role="group" aria-label="Partir d'ici"></div><p class="df-dit" id="df-dit" aria-live="polite">${O.dit}</p></section>`; };

  /* o : { base, sons, joue(depart), temps() (secondes, ou -1), taire() } */
  async function monter(o) {
    const $ = i => document.getElementById(i), z = $("df"), cb = $("df-c"), cp = $("df-p"); if (!z) return null; const O = OE[z.dataset.o], GR = O.GR; let J = null, PH = null, IM = [], t = 0, tire = null, img = 0, ech = 1, W = 0, H = 0, vuP = "", vuN = "", vuS = -1, vuQ = "", prev = 0; const LU = {}, la = () => document.body.contains(cb), g = cb.getContext("2d"), x = cp.getContext("2d");
    try { J = await fetch(`${o.sons}${O.fichier}.json`).then(r => r.ok ? r.json() : Promise.reject(new Error("defile"))); } catch (_) { z.remove(); return null; } if (!la()) return null;
    const S = J.forme, FIN = J.d - .05, partie = q => { let k = 0; S.forEach((s, i) => { if (s[0] <= q + .02) k = i; }); return k; };
    $("df-parties").innerHTML = S.map((s, i) => `<button type="button" data-t="${s[0]}" class="c-${s[1]}" style="--f:${((S[i + 1] ? S[i + 1][0] : J.d) - s[0]).toFixed(1)}">${s[2]}</button>`).join(""); const BP = [...$("df-parties").children], NO = [...$("df-noms").children]; BP.forEach(b => b.onclick = () => aller(+b.dataset.t));
    for (let n = 0; n < J.n; n++) image(`${o.sons}${O.fichier}-${n}.webp`).then(i => { IM[n] = i; if (la()) peindre(); }).catch(() => {});
    Promise.all(O.photos.map(f => image(o.base + "grandir/" + f))).then(L => { PH = L; vuP = ""; if (la()) taille(); }).catch(() => {});

    /* ---------- La photo : un groupe s'éclaire quand sa note part, puis faiblit un peu tant qu'elle dure ---------- */
    const calque = k => { if (LU[k]) return LU[k]; const w = GR[k][3], nb = 14, hc = PH[2].height / nb, l = PH[1].width, h = PH[1].height, c = document.createElement("canvas"), q = c.getContext("2d"); c.width = l; c.height = h; const e = l / 1400; if (typeof w === "number") q.drawImage(PH[2], 0, w * hc, 480, hc, 0, 0, l, h); else if (w === "solo") q.drawImage(PH[2], 0, 0, l, h); else q.fillRect(w[0] * e, w[1] * e, w[2] * e, w[3] * e); q.globalCompositeOperation = "source-in"; q.drawImage(PH[1], 0, 0); if (Array.isArray(w)) { q.globalCompositeOperation = "destination-out"; q.drawImage(PH[2], 0, 0, l, h); } return LU[k] = c; };
    const cadre = () => { const l = Math.max(cp.width, cp.height / RT), h = l * RT; return [(cp.width - l) / 2, Math.min(0, (cp.height - h) * .55), l, h]; };
    const lumiere = (k, q) => { const L = J.jeu[k]; let i = 0, j = L.length - 1; if (!L.length || L[0][0] > q) return 0; while (i < j) { const m = (i + j + 1) >> 1; if (L[m][0] <= q) i = m; else j = m - 1; } if (q > L[i][1] && !(L[i + 1] && L[i + 1][0] - L[i][1] < .05 && L[i][1] - L[i][0] < .2)) return 0;   /* des notes très serrées ne clignotent pas */
      const f = (J.force[Math.min(J.force.length - 1, Math.floor(L[i][0] * 5) + 1)] || 0) / 9; return Math.round((.42 + .3 * f + .28 * Math.exp(-(q - L[i][0]) / .22)) * 12) / 12; };
    function photo() {
      if (!PH || !cp.width) return; const q = o.temps() >= 0 || t > 0, F = Object.keys(GR).map(k => q ? lumiere(k, t) : .8), s = F.join(); if (s === vuP) return; vuP = s;
      const [a, b, l, h] = cadre(); x.globalAlpha = 1; x.drawImage(PH[0], a, b, l, h); Object.keys(GR).forEach((k, i) => { if (!F[i]) return; x.globalAlpha = F[i]; x.drawImage(calque(k), a, b, l, h); });
      const n = F.map(f => +!!f).join(""); if (n !== vuN) { vuN = n; NO.forEach((e, i) => e.className = F[i] ? "on" : ""); }
    }
    /* ---------- La bande ---------- */
    const tete = () => Math.min(260, W * .3);
    function bande() {
      const px = inter(J.x, t, 0, 1), a = px - tete() / ech, b = a + W / ech, Y = v => (v - HAUT) * ech, X = v => (v - a) * ech; g.fillStyle = CREME; g.fillRect(0, 0, W, H);
      for (let n = Math.max(0, Math.floor(a / 2000)); n < J.n && n * 2000 < b; n++) if (IM[n]) g.drawImage(IM[n], X(n * 2000), Y(0), IM[n].width * ech, IM[n].height * ech);
      S.forEach((s, i) => { if (!i) return; const u = X(inter(J.x, s[0], 0, 1) - 14); if (u > 0 && u < W) { g.fillStyle = NOIR; g.fillRect(u, 0, 3, H); } });
      g.textAlign = "center"; g.textBaseline = "middle"; g.font = `900 ${Math.round(33 * ech)}px "Archivo Variable", Impact, sans-serif`; try { g.fontStretch = "condensed"; } catch (_) {}
      J.c.forEach((L, k) => { const y = Y(J.y[k][1] + (k ? 42 : 48)), h = 38 * ech; L.forEach(c => { const f = c[c.length - 1]; if (f[1] < a - 40 || c[0][1] > b) return; const x0 = X(c[0][1] - 10), x1 = X(f[1] + 28); g.fillStyle = NOIR; g.fillRect(x0, y, x1 - x0, h); c.forEach((q, i) => { const on = q[0] <= t + .02, u = i ? (X(c[i - 1][1]) + X(q[1])) / 2 + 9 * ech : x0, v = i < c.length - 1 ? (X(q[1]) + X(c[i + 1][1])) / 2 + 9 * ech : x1; if (on) { g.fillStyle = ACIDE; g.fillRect(u - .5, y + 3 * ech, v - u + 1, h - 6 * ech); } g.fillStyle = on ? NOIR : CREME; g.fillText(q[2], X(q[1] + 9), y + h / 2 + 1); }); }); });
      if (J.m) { const y = Y(J.y[0][1] + 46), h = 40 * ech; g.textAlign = "left"; const M = J.m.map((m, i) => [...m, m[0] <= t + .02 && !(J.m[i + 1] && J.m[i + 1][0] <= t + .02)]).reverse().sort((p, q) => p[3] - q[3]); M.forEach(([, v, mot, on]) => { if (v > b || v < a - 700) return; const l = g.measureText(mot.toUpperCase()).width + 20 * ech, u = X(v - 12); if (u + l < 0) return; g.fillStyle = on ? ACIDE : NOIR; g.fillRect(u, y, l, h); g.fillStyle = on ? NOIR : CREME; g.fillText(mot.toUpperCase(), u + 10 * ech, y + h / 2 + 1); }); }
      g.fillStyle = ROUGE; g.fillRect(Math.round(tete()) - 2, 0, 4, H);
    }
    function textes() { const k = partie(t); if (k !== vuS) { vuS = k; BP.forEach((b, i) => b.setAttribute("aria-pressed", i === k)); if (t > 0 || o.temps() >= 0) $("df-dit").textContent = S[k][3]; } let q = J.qui[0][1]; for (const l of J.qui) if (l[0] <= t + .02) q = l[1]; if (q !== vuQ) { vuQ = q; $("df-qui").textContent = q; } }
    function peindre() { if (!W) return; photo(); bande(); textes(); }
    function taille() { const d = Math.min(2, window.devicePixelRatio || 1); W = cb.clientWidth; H = cb.clientHeight; if (!W) return; cb.width = Math.round(W * d); cb.height = Math.round(H * d); g.setTransform(d, 0, 0, d, 0, 0); ech = H / (J.h - HAUT); const e = Math.min(1.5, d); cp.width = Math.round(cp.clientWidth * e); cp.height = Math.round(cp.clientHeight * e); vuP = ""; const [a, b, l] = cadre(); NO.forEach(n => { const q = GR[n.dataset.g]; n.style.left = (a + q[1] / 1400 * l) / e + "px"; n.style.top = (b + q[2] / 1400 * l) / e + "px"; }); peindre(); }
    function tour() { cancelAnimationFrame(img); if (!la()) return; const q = o.temps(); if (q < 0) return; t = Math.min(FIN, q); peindre(); img = requestAnimationFrame(tour); }
    function aller(q) { t = Math.max(0, Math.min(FIN, q)); vuS = -1; o.joue(t); peindre(); }
    /* Toucher la page : y aller. La faire glisser : la parcourir. */
    cb.addEventListener("pointerdown", e => { const r = cb.getBoundingClientRect(); tire = { x: e.clientX, t, c: e.clientX - r.left, b: 0, j: o.temps() >= 0 }; try { cb.setPointerCapture(e.pointerId); } catch (_) {} });
    cb.addEventListener("pointermove", e => { if (!tire) return; const d = e.clientX - tire.x; if (!tire.b && Math.abs(d) < 7) return; if (!tire.b) { tire.b = 1; if (tire.j) o.taire(); } t = Math.min(FIN, Math.max(0, inter(J.x, inter(J.x, tire.t, 0, 1) - d / ech, 1, 0))); peindre(); });
    cb.addEventListener("pointerup", () => { const q = tire; tire = null; if (!q) return; if (!q.b) aller(inter(J.x, inter(J.x, t, 0, 1) + (q.c - tete()) / ech, 1, 0)); else if (q.j) aller(t); }); cb.addEventListener("pointercancel", () => { tire = null; });
    if (window.ResizeObserver) new ResizeObserver(() => la() && taille()).observe(z); taille(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => la() && taille());
    return { depart: () => t >= FIN - .3 ? 0 : t, lance: () => { vuS = -1; tour(); }, fini: () => { cancelAnimationFrame(img); if (t > FIN - .6) { t = 0; vuS = -1; } if (la()) peindre(); }, ici: () => t };
  }
  return { vue, monter, noms: OE.cinquieme.GR };
})();
