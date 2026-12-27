/* Les jeux en mode jeu vidéo (demande de Sébastien du 27/12/2026 : « remets les jeux en mode gaming, pour les 6e c'est important »).
   Fond de nuit, boutons en relief, réussites à la suite, éclats, étoiles qui tombent, points qui montent. Les vraies photos restent.
   Les points ne changent pas : les règles de gagner() sont les mêmes, une série de bonnes réponses se voit mais ne rapporte rien de plus. */
window.ARCADE = (() => {
  const el = id => document.getElementById(id), calme = () => matchMedia("(prefers-reduced-motion: reduce)").matches, COUL = ["#D6FF00", "#FF5638", "#4658FF", "#FFC400", "#F5F5E9"];
  let suite = 0, toile = null, P = [], boucle = 0;
  const est = v => /^(jouer|jeux-|ludo-|chemin|parcours|orchestre)/.test(v);
  /* ---------- Les éclats : des petits carrés, une seule toile, retirée dès qu'elle est vide ---------- */
  function eclats(x, y, n, force) {
    if (calme()) return; if (!toile) { toile = document.createElement("canvas"); toile.className = "ea-eclats"; toile.setAttribute("aria-hidden", "true"); toile.width = innerWidth; toile.height = innerHeight; document.body.append(toile); }
    for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = (.3 + Math.random()) * force; P.push({ x, y, u: Math.cos(a) * v, w: Math.sin(a) * v - force * .6, t: 5 + Math.random() * 9, c: COUL[i % 5], r: Math.random() * 6, z: Math.random() * .3 - .15, vie: 60 + Math.random() * 30 }); }
    if (!boucle) boucle = requestAnimationFrame(dessiner);
  }
  function dessiner() {
    const g = toile.getContext("2d"); g.clearRect(0, 0, toile.width, toile.height); P = P.filter(p => p.vie-- > 0 && p.y < toile.height + 20);
    P.forEach(p => { p.x += p.u; p.y += p.w; p.w += .34; p.u *= .985; p.r += p.z; g.save(); g.globalAlpha = Math.min(1, p.vie / 18); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.fillRect(-p.t / 2, -p.t / 2, p.t, p.t); g.restore(); });
    if (P.length) boucle = requestAnimationFrame(dessiner); else { boucle = 0; toile.remove(); toile = null; }
  }
  const vibrer = x => { try { if (navigator.vibrate) navigator.vibrate(x); } catch (_) {} };
  function tableau(E) { const s = el("ea-score"), c = el("ea-serie"); if (s) s.textContent = `Score ${E.score}`; if (c) { c.hidden = suite < 2; c.textContent = `${suite} à la suite`; if (suite > 1) { c.classList.remove("bat"); void c.offsetWidth; c.classList.add("bat"); } } }
  /* Après chaque réponse. E.score compte déjà la réponse. */
  function coup(E, ok) {
    if (E.manche === 0) suite = 0; suite = ok ? suite + 1 : 0; tableau(E); vibrer(ok ? 25 : [40, 50, 40]);
    const z = document.querySelector(".ea-partie"), fb = el("lj-fb"); if (!z) return; z.classList.remove("juste", "rate"); void z.offsetWidth; z.classList.add(ok ? "juste" : "rate"); if (fb) fb.dataset.ok = ok ? "oui" : "non";
    if (ok) { const b = z.querySelector(".btn2.ok") || el("lj-pad") || el("lj-verif") || z, r = b.getBoundingClientRect(); eclats(r.left + r.width / 2, Math.min(innerHeight - 90, Math.max(80, r.top + r.height / 2)), suite >= 3 ? 46 : 24, suite >= 3 ? 10 : 7); }
  }
  /* Le bilan : les étoiles tombent une à une, les points montent, la barre du niveau se remplit. */
  function bilan(gagne, xp0) {
    const z = document.querySelector(".ea-fin"); if (!z) return; const j = jeu(), n = niveauDe(j.xp), bas = NIVEAUX_JEU[n][0], sv = NIVEAUX_JEU[n + 1], part = x => sv ? Math.max(0, Math.min(100, (x - bas) / (sv[0] - bas) * 100)) : 100;
    const b = document.createElement("div"); b.className = "ea-xp"; b.innerHTML = `<b>Niveau ${n + 1}, ${esc(NIVEAUX_JEU[n][1])}</b><span class="ea-barre"><i style="width:${part(xp0)}%"></i></span><small>${sv ? `${j.xp} XP sur ${sv[0]}` : `${j.xp} XP`}</small>`; const h = z.querySelector(".ea-gain") || z.querySelector("p"); h.after(b);
    setTimeout(() => { b.querySelector("i").style.width = part(j.xp) + "%"; }, 350);
    if (!gagne) return; const g = z.querySelector(".ea-gain b"), d = j.xp - xp0; if (g && d > 0 && !calme()) { const t0 = performance.now(), pas = t => { const k = Math.min(1, (t - t0) / 900); g.textContent = `+${Math.round(d * k)} XP`; if (k < 1 && g.isConnected) requestAnimationFrame(pas); }; requestAnimationFrame(pas); }
    [.25, .5, .75].forEach((x, i) => setTimeout(() => { if (z.isConnected) eclats(innerWidth * x, innerHeight * .3, 40, 10); }, 150 + i * 220)); vibrer([30, 60, 30, 60, 60]);
  }
  return { est, eclats, coup, bilan, zero: () => { suite = 0; } };
})();
