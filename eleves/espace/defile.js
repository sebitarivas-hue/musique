/* Le défilé de la révision : la partition d'orchestre complète, qui avance avec le disque (Sébastien, 29/12/2026 : « ici il faudrait un défilé temporel ! », « pourquoi ne pas faire comme dans la page où l'orchestre s'éclaire ? », « la partition partielle, tout à revoir »).
   Toutes les portées, tout le mouvement. Une portée s'éclaire quand elle joue, et sur la vraie photo le même groupe s'allume. Le motif est surligné partout où il passe. Toucher un nom agrandit sa famille.
   Données : outils/pupitre.py ; gravure : ensembles/partition/ dans la banque de sons. Photo de la Cinquième et contours : ceux de « Fais grandir l'orchestre » (outils/banque_orchestre.py) ; photo de L'Hiver : outils/defile_photo.py. */
window.DEFILE = (() => {
  // groupe de la photo : nom, centre (1400 x 934), puis son étage dans la planche des contours, ou son rectangle, ou "solo" (une silhouette) ; et ses portées. fam : première et dernière portée de chaque famille, à agrandir ensemble.
  const OE = {
    cinquieme: { photos: ["eteint.jpg", "allume.jpg", "contours.png"], vu: "Un orchestre vu d'en haut. Les groupes qui jouent s'éclairent.", dit: "Lance la musique. Une portée claire joue, une portée grise se tait. En jaune-vert : le motif. Touche un nom pour agrandir sa famille.", fam: [[0, 3], [4, 6], [7, 11]],
      GR: { violons: ["Violons", 970, 262, 3, [7, 8]], altos: ["Altos", 545, 318, 2, [9]], violoncelles: ["Violoncelles", 440, 160, 1, [10]], contrebasses: ["Contrebasses", 190, 258, 0, [11]], flutes: ["Flûtes, hautbois", 700, 402, 8, [0, 1]], anches: ["Clarinettes, bassons", 745, 512, 9, [2, 3]], cors: ["Cors", 1095, 665, 5, [4]], cuivres: ["Trompettes", 760, 672, 6, [5]], percussions: ["Timbales", 560, 790, 7, [6]] } },
    hiver: { photos: ["hiver-eteint.jpg", "hiver-allume.jpg", "hiver-soliste.png"], vu: "Une violoniste, et derrière elle deux violonistes, un altiste, un violoncelliste et un clavecin. Ceux qui jouent s'éclairent.", dit: "Lance la musique. Tout s'éclaire : tutti. Une seule portée claire : le soliste. En jaune-vert : il joue sans l'orchestre.", fam: [[0, 0], [1, 3], [4, 7]],
      GR: { soliste: ["Violon solo", 235, 800, "solo", [0]], violons: ["Violons 1 et 2", 1060, 410, [568, 0, 832, 460], [1, 2]], clavecin: ["Clavecin", 704, 880, [568, 468, 272, 466], [6, 7]], violoncelles: ["Violoncelles", 984, 740, [848, 468, 272, 466], [4]], altos: ["Altos", 1264, 880, [1128, 468, 272, 466], [3]] } },
  };
  const NOIR = "#11110F", CREME = "#F5F5E9", ACIDE = "#D6FF00", PALE = "#EDFA9B", ROUGE = "#FF5638", COUL = { a: "#D6FF00", b: "#8fa0ff", p: "#F5F5E9", c: "#FFC400", d: "#FF5638", i: "#cfcfc2" }, RUB = 26, RT = 934 / 1400;
  const image = u => new Promise((ok, non) => { const i = new Image(); i.onload = () => ok(i); i.onerror = non; i.src = u; });
  /* du temps à la page, et retour */
  const inter = (L, v, a, b) => { let i = 0, j = L.length - 1; if (v <= L[0][a]) return L[0][b]; if (v >= L[j][a]) return L[j][b]; while (j - i > 1) { const m = (i + j) >> 1; if (L[m][a] <= v) i = m; else j = m; } return L[i][b] + (v - L[i][a]) / (L[j][a] - L[i][a] || 1) * (L[j][b] - L[i][b]); };
  const vue = (n = "cinquieme") => { const O = OE[n]; return `<section class="df df-${n}" id="df" data-o="${n}" aria-label="La partition d'orchestre"><div class="df-photo"><canvas id="df-p" role="img" aria-label="${O.vu}"></canvas><div class="df-noms" id="df-noms" aria-hidden="true">${Object.entries(O.GR).map(([k, g]) => `<b data-g="${k}">${g[0]}</b>`).join("")}</div></div>
    <div class="df-texte"><p class="df-ou" id="df-ou"></p><p class="df-dit" id="df-dit" aria-live="polite">${O.dit}</p></div>
    <div class="df-score" id="df-score"><div class="df-n" id="df-n" role="group" aria-label="Agrandir une famille"></div><canvas id="df-c" role="img" aria-label="La partition d'orchestre complète, à l'endroit qu'on entend"></canvas></div>
    <div class="df-grand" id="df-grand" role="group" aria-label="Les grandes parties"></div><div class="df-parties" id="df-parties" role="group" aria-label="Partir d'ici"></div></section>`; };

  /* o : { base, sons, joue(depart, L), temps() (secondes, ou -1), taire() } */
  async function monter(o) {
    const $ = i => document.getElementById(i), z = $("df"), cb = $("df-c"), cp = $("df-p"); if (!z) return null; const O = OE[z.dataset.o], GR = O.GR, NG = Object.keys(GR), GRAV = o.sons.replace("oeuvres/rentree/", "banque/ensembles/partition/"); let J = null, P = null, PH = null, t = 0, tire = null, img = 0, W = 0, H = 0, ech = 1, seg = -1, fam = null, vuP = "", vuN = "", vuE = "", vuS = -1, vuG = -1, B0 = [0, 1]; const LU = {}, IM = {}, la = () => document.body.contains(cb), g = cb.getContext("2d"), x = cp.getContext("2d");
    try { [J, P] = await Promise.all([`${o.sons}pupitre-${z.dataset.o}.json`, `${GRAV}${z.dataset.o}.json`].map(u => fetch(u).then(r => r.ok ? r.json() : Promise.reject(new Error("partition"))))); } catch (_) { z.remove(); return null; } if (!la()) return null;
    const G = J.forme, S = [], FIN = J.d - .05, NP = P.l.length; G.forEach((q, i) => q[1].forEach(s => S.push([...s, i])));
    const partie = q => { let k = 0; S.forEach((s, i) => { if (s[0] <= q + .02) k = i; }); return k; }, section = q => { let k = 0; P.s.forEach((s, i) => { if (s.t <= q + .01) k = i; }); return k; }, fin = i => S[i + 1] ? S[i + 1][0] : J.d;
    if (G.length > 1) { $("df-grand").innerHTML = G.map((q, i) => `<button type="button" data-g="${i}" style="flex-grow:${Math.round((G[i + 1] ? G[i + 1][1][0][0] : J.d) - q[1][0][0])}">${q[0]}</button>`).join(""); [...$("df-grand").children].forEach((b, i) => b.onclick = () => aller(G[i][1][0][0])); } else $("df-grand").remove();
    const lire = (k, n) => { const c = k + "-" + n; if (n < P.s[k].n && !IM[c]) { IM[c] = new Image(); IM[c].onload = () => la() && peindre(); IM[c].src = `${GRAV}${z.dataset.o}-${c}.webp`; } return IM[c]; };
    Promise.all(O.photos.map(f => image(o.base + "grandir/" + f))).then(L => { PH = L; vuP = ""; if (la()) taille(); }).catch(() => {});

    /* ---------- Qui joue ? J.jeu : par portée, attaque et durée en centièmes, à la suite ---------- */
    const derniere = (L, c) => { let i = 0, j = L.length / 2 - 1; if (j < 0 || L[0] > c) return -1; while (i < j) { const m = (i + j + 1) >> 1; if (L[2 * m] <= c) i = m; else j = m - 1; } return i; };
    const joue = (p, q) => { const L = J.jeu[p], c = q * 100, i = derniere(L, c); return i >= 0 && c <= L[2 * i] + L[2 * i + 1] + 45 || i + 1 < L.length / 2 && L[2 * i + 2] - c < 25; };   /* la portée reste claire entre deux notes proches */
    const lumiere = (p, q) => { const L = J.jeu[p], c = q * 100, i = derniere(L, c); if (i < 0) return 0; const a = L[2 * i], d = L[2 * i + 1], s = L[2 * i + 2]; if (c > a + d && !(s !== undefined && s - a - d < 5 && d < 20)) return 0;   /* des notes très serrées ne clignotent pas */
      const f = +(J.force[Math.min(J.force.length - 1, Math.floor(a / 20) + 1)] || 0) / 9; return Math.round((.42 + .3 * f + .28 * Math.exp(-(c - a) / 22)) * 12) / 12; };

    /* ---------- La photo : un groupe s'éclaire quand sa note part, puis faiblit un peu tant qu'elle dure ---------- */
    const calque = k => { if (LU[k]) return LU[k]; const w = GR[k][3], hc = PH[2].height / 14, l = PH[1].width, h = PH[1].height, c = document.createElement("canvas"), q = c.getContext("2d"), e = l / 1400; c.width = l; c.height = h; if (typeof w === "number") q.drawImage(PH[2], 0, w * hc, 480, hc, 0, 0, l, h); else if (w === "solo") q.drawImage(PH[2], 0, 0, l, h); else q.fillRect(w[0] * e, w[1] * e, w[2] * e, w[3] * e); q.globalCompositeOperation = "source-in"; q.drawImage(PH[1], 0, 0); if (Array.isArray(w)) { q.globalCompositeOperation = "destination-out"; q.drawImage(PH[2], 0, 0, l, h); } return LU[k] = c; };
    const cadre = () => { const l = Math.max(cp.width, cp.height / RT), h = l * RT; return [(cp.width - l) / 2, Math.min(0, (cp.height - h) * .55), l, h]; };
    function photo(vif) {
      if (!PH || !cp.width) return; const F = NG.map(k => vif ? Math.max(...GR[k][4].map(p => lumiere(p, t))) : .8), s = F.join(); if (s === vuP) return; vuP = s;
      const [a, b, l, h] = cadre(); x.globalAlpha = 1; x.drawImage(PH[0], a, b, l, h); NG.forEach((k, i) => { if (!F[i]) return; x.globalAlpha = F[i]; x.drawImage(calque(k), a, b, l, h); });
      const n = F.map(f => +!!f).join(""); if (n !== vuN) { vuN = n; [...$("df-noms").children].forEach((e, i) => e.className = F[i] ? "on" : ""); }
    }

    /* ---------- La partition : une tranche de la page gravée, toutes les portées ou une famille ---------- */
    const bord = (s, i) => i <= 0 ? Math.max(0, s.y[0] - 66) : i >= NP ? Math.min(s.h, s.y[NP - 1] + 60) : s.y[i - 1] + (s.y[i] - s.y[i - 1]) * .56, tete = () => Math.min(230, W * .28);
    function placer(k) {
      seg = k; const s = P.s[k], [a, b] = fam || [0, NP - 1], y0 = bord(s, a), y1 = bord(s, b + 1); ech = Math.min(1.3, (H - RUB) / (y1 - y0)); B0 = [y0, y1, a, b, RUB + (H - RUB - (y1 - y0) * ech) / 2]; vuE = "";
      $("df-n").innerHTML = `<button type="button" class="df-tout" id="df-tout"${fam ? "" : " hidden"}>Tout voir</button>` + O.fam.map((f, n) => { if (f[1] < a || f[0] > b) return ""; const h = i => Math.round(B0[4] + (bord(s, i) - y0) * ech), d = h(f[0]); return `<button type="button" data-f="${n}" style="top:${d}px;height:${h(f[1] + 1) - d}px">` + P.l.map((l, i) => i < f[0] || i > f[1] ? "" : `<b data-p="${i}" style="top:${h(i) - d}px;height:${h(i + 1) - h(i)}px">${l[0].replace("Clavecin, main gauche", "main gauche")}</b>`).join("") + "</button>"; }).join("");   /* un bouton par famille : assez grand pour un doigt */
      $("df-tout").onclick = () => zoom(null); $("df-n").querySelectorAll("[data-f]").forEach(b => b.onclick = () => zoom(fam ? null : O.fam[+b.dataset.f]));
    }
    function zoom(f) { fam = f; placer(seg < 0 ? 0 : seg); peindre(); }
    function bande(vif) {
      const k = section(t); if (k !== seg) placer(k); const s = P.s[k], [y0, y1, pa, pb, haut] = B0, px = inter(s.x, t, 0, 1), a = px - tete() / ech, b = a + W / ech, X = v => (v - a) * ech, Y = v => haut + (v - y0) * ech, E = [];
      g.fillStyle = CREME; g.fillRect(0, 0, W, H);
      const t1 = P.s[k + 1] ? P.s[k + 1].t : 1e9;
      for (const m of J.mo) { if (m[0] < s.t - .01 || m[0] >= t1 || m[3] < pa || m[3] > pb) continue; const u = X(inter(s.x, m[0], 0, 1) - 9), v = X(inter(s.x, m[1], 0, 1) + 24); if (v < 0) continue; if (u > W) break; g.fillStyle = vif && m[0] <= t + .02 && t <= m[2] ? ACIDE : PALE; g.fillRect(u, Y(s.y[m[3]] - 36), v - u, 72 * ech); }
      for (let n = Math.max(0, Math.floor(a / 2000)); n < s.n && n * 2000 < b; n++) { const i = lire(k, n); if (i && i.complete && i.naturalWidth) g.drawImage(i, 0, y0, i.naturalWidth, y1 - y0, X(n * 2000), haut, i.naturalWidth * ech, (y1 - y0) * ech); } lire(k, Math.floor(b / 2000) + 1); if (P.s[k + 1] && t > t1 - 15) lire(k + 1, 0);
      for (let p = pa; p <= pb; p++) { const on = !vif || joue(p, t); E.push(+on); if (!on) { g.fillStyle = "rgba(196,196,184,.72)"; g.fillRect(0, Y(bord(s, p)), W, (bord(s, p + 1) - bord(s, p)) * ech + .5); } }
      const e = (vif ? 1 : 0) + E.join(""); if (e !== vuE) { vuE = e; $("df-n").querySelectorAll("[data-p]").forEach((n, i) => n.classList.toggle("on", !!E[i])); }
      /* au-dessus, le ruban de la forme */
      g.fillStyle = NOIR; g.fillRect(0, 0, W, RUB); g.font = '900 16px "Archivo Variable", Impact, sans-serif'; try { g.fontStretch = "condensed"; } catch (_) {} g.textBaseline = "middle"; g.textAlign = "left";
      S.forEach((q, i) => { if (q[0] < s.t - .05 || q[0] >= t1 - .01) return; const f = fin(i), u = X(inter(s.x, q[0], 0, 1) - 12), v = f >= t1 - .05 || f >= J.d ? X(s.w) : X(inter(s.x, f, 0, 1) - 12); if (v < 0 || u > W) return; g.fillStyle = COUL[q[1]]; g.fillRect(u, 0, v - u, RUB - 3); g.fillStyle = NOIR; g.fillRect(u, 0, 3, H); const d = Math.max(8, u + 9); if (v - d > 30) g.fillText(q[2].toUpperCase(), d, RUB / 2 - 1, v - d - 4); });
      g.fillStyle = ROUGE; g.fillRect(Math.round(tete()) - 2, RUB, 4, H - RUB);
    }
    function textes(vif) {
      const k = partie(t); if (k === vuS) return; vuS = k; const s = S[k], q = s[5];
      if (q !== vuG) { vuG = q; const D = $("df-parties"); D.innerHTML = G[q][1].map((u, i) => `<button type="button" data-t="${u[0]}" class="c-${u[1]}" style="flex-grow:${Math.round((G[q][1][i + 1] ? G[q][1][i + 1][0] : G[q + 1] ? G[q + 1][1][0][0] : J.d) - u[0])}">${u[2]}</button>`).join(""); [...D.children].forEach(b => b.onclick = () => aller(+b.dataset.t)); if ($("df-grand")) [...$("df-grand").children].forEach((b, i) => b.setAttribute("aria-pressed", i === q)); }
      [...$("df-parties").children].forEach(b => { const on = +b.dataset.t === s[0]; b.setAttribute("aria-pressed", on); });
      if (vif) { $("df-ou").innerHTML = `<b>${s[2]}</b><span>${G[q][0] ? G[q][0] + ", " : ""}${s[3]}</span>`; $("df-dit").textContent = s[4]; }
    }
    function peindre() { if (!W) return; const vif = o.temps() >= 0 || t > 0; photo(vif); bande(vif); textes(vif); }
    function taille() { const d = Math.min(2, window.devicePixelRatio || 1); W = cb.clientWidth; H = cb.clientHeight; if (!W) return; cb.width = Math.round(W * d); cb.height = Math.round(H * d); g.setTransform(d, 0, 0, d, 0, 0); placer(section(t)); const e = Math.min(1.5, d); cp.width = Math.round(cp.clientWidth * e); cp.height = Math.round(cp.clientHeight * e); vuP = ""; const [a, b, l] = cadre(); [...$("df-noms").children].forEach(n => { const q = GR[n.dataset.g]; const m = n.offsetWidth / 2; n.style.left = Math.max(m, Math.min(cp.clientWidth - m, (a + q[1] / 1400 * l) / e)) + "px"; n.style.top = (b + q[2] / 1400 * l) / e + "px"; }); peindre(); }
    function tour() { cancelAnimationFrame(img); if (!la()) return; const q = o.temps(); if (q < 0) return; t = Math.min(FIN, q); peindre(); img = requestAnimationFrame(tour); }
    function aller(q) { t = Math.max(0, Math.min(FIN, q)); vuS = -1; o.joue(t, J.sons); peindre(); }
    /* Toucher la page : y aller. La faire glisser : la parcourir. */
    const ou = (q, dx) => { const s = P.s[section(q)]; return Math.max(s.t, Math.min(FIN, inter(s.x, inter(s.x, q, 0, 1) + dx / ech, 1, 0))); };
    cb.addEventListener("pointerdown", e => { const r = cb.getBoundingClientRect(); tire = { x: e.clientX, t, c: e.clientX - r.left, b: 0, j: o.temps() >= 0 }; try { cb.setPointerCapture(e.pointerId); } catch (_) {} });
    cb.addEventListener("pointermove", e => { if (!tire) return; const d = e.clientX - tire.x; if (!tire.b && Math.abs(d) < 7) return; if (!tire.b) { tire.b = 1; if (tire.j) o.taire(); } t = ou(tire.t, -d); if (-d > 60 && t === inter(P.s[section(tire.t)].x, 1e9, 1, 0) && P.s[section(tire.t) + 1]) { t = P.s[section(tire.t) + 1].t + .02; tire.t = t; tire.x = e.clientX; } peindre(); });
    cb.addEventListener("pointerup", () => { const q = tire; tire = null; if (!q) return; if (!q.b) aller(ou(t, q.c - tete())); else if (q.j) aller(t); }); cb.addEventListener("pointercancel", () => { tire = null; });
    if (window.ResizeObserver) new ResizeObserver(() => la() && taille()).observe(z); taille(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => la() && taille());
    return { sons: J.sons, depart: () => t >= FIN - .3 ? 0 : t, lance: () => { vuS = -1; tour(); }, fini: () => { cancelAnimationFrame(img); if (t > FIN - .8) { t = 0; vuS = -1; } if (la()) peindre(); }, ici: () => t };
  }
  return { vue, monter };
})();
