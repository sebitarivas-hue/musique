/* La neige de Noël (demande de Sébastien, 24/12/2026) : des flocons sur toutes les pages, et un peu de neige posée sur les deux portes de l'accueil.
   Elle s'arrête d'elle-même le 4 janvier 2027 (rentrée). Elle ne bloque aucun clic, ne tombe que trente secondes sur les pages de travail (l'accueil des deux portes la garde), s'efface sur un appareil qui peine, se met en pause quand la page est cachée, ne s'imprime pas,
   ne tombe pas si l'appareil demande moins d'animations, et un bouton au bas de la page l'arrête (le choix est gardé). */
(function () {
  "use strict";
  var FIN = new Date(2027, 0, 4), ID = "neige-noel";
  if (new Date() >= FIN || window.top !== window || document.getElementById(ID)) return;
  var lire = function () { try { return localStorage.getItem("neige") !== "non"; } catch (e) { return true; } };
  var calme = matchMedia("(prefers-reduced-motion: reduce)").matches, portes = document.querySelectorAll(".portes .porte"), active = lire();

  var st = document.createElement("style");
  st.textContent = "#" + ID + "{position:fixed;inset:0;width:100%;height:100%;background:none!important;border:0!important;border-radius:0!important;pointer-events:none;z-index:2147483000}" +
    ".neige-posee{position:absolute;left:0;bottom:calc(100% - 7px);width:100%;height:26px;pointer-events:none;transform:scaleY(.25);transform-origin:50% 75%;transition:transform 25s ease-out;fill:#fff}" +
    ".neige-posee.haute{transform:none}.neige-off .neige-posee{display:none}" +
    ".neige-b{display:block;margin:14px 0 0;padding:8px 0;border:0;background:none;color:inherit;font:inherit;text-decoration:underline;text-underline-offset:3px;cursor:pointer}" +
    "@media print{#" + ID + ",.neige-posee,.neige-b{display:none!important}}@media (prefers-reduced-motion:reduce){.neige-posee{transition:none}}";
  document.head.appendChild(st);

  var hasard = function (a, b) { return a + Math.random() * (b - a); };

  /* La neige posée : une congère irrégulière au-dessus de chaque porte, qui monte doucement. */
  Array.prototype.forEach.call(portes, function (p, k) {
    var d = "M0 26", x, h;
    for (x = 0; x <= 400; x += 8) { h = 9 + 5 * Math.sin(x / 47 + k * 2) + 3 * Math.sin(x / 17 + k); d += "L" + x + " " + (19 - h * Math.min(1, .35 + Math.min(x, 400 - x) / 40)).toFixed(1); }
    for (x = 400; x >= 0; x -= 8) d += "L" + x + " " + (23.4 + 1.6 * Math.sin(x / 13 + k * 3) + .9 * Math.sin(x / 31)).toFixed(1);
    p.style.position = "relative";
    p.insertAdjacentHTML("afterbegin", '<svg class="neige-posee" viewBox="0 0 400 26" preserveAspectRatio="none" aria-hidden="true"><path d="' + d + 'Z"/></svg>');
    setTimeout(function () { p.firstChild.classList.add("haute"); }, 600);
  });

  /* Un flocon est dessiné une fois, puis seulement recopié : un cristal à six branches, ou un simple point. Cœur blanc, bord bleu : visible sur le papier clair comme sur le noir. */
  function modele(genre) {
    var c = document.createElement("canvas"), g = c.getContext("2d"), a, b;
    c.width = c.height = 64; g.translate(32, 32); g.lineCap = "round";
    if (genre === 0) { g.beginPath(); g.arc(0, 0, 17, 0, 7); g.fillStyle = "#fff"; g.fill(); g.lineWidth = 5; g.strokeStyle = "#8D98F2"; g.stroke(); return c; }
    g.beginPath();
    for (a = 0; a < 6; a++) {
      g.save(); g.rotate(a * Math.PI / 3); g.moveTo(0, 0); g.lineTo(0, -26);
      for (b = 0; b < (genre === 1 ? 2 : 1); b++) { var y = genre === 1 ? -11 - b * 8 : -15, l = genre === 1 ? 8 - b * 2 : 9; g.moveTo(-l, y - l * .7); g.lineTo(0, y); g.lineTo(l, y - l * .7); }
      g.restore();
    }
    g.lineWidth = 8; g.strokeStyle = "#5E6CF5"; g.stroke(); g.lineWidth = 3.4; g.strokeStyle = "#fff"; g.stroke();
    return c;
  }

  var toile, ctx, L, H, D, flocons = [], image = 0, avant = 0, modeles;
  function mesurer() {
    D = Math.min(1.5, window.devicePixelRatio || 1); L = innerWidth; H = innerHeight;
    toile.width = Math.round(L * D); toile.height = Math.round(H * D);
    var n = Math.round(Math.min(1, L / 1280 + .25) * (portes.length ? 60 : 20));
    while (flocons.length < n) flocons.push(naitre(true));
    flocons.length = n;
  }
  function naitre(partout) {
    var pres = Math.random(), t = 8 + pres * pres * (portes.length ? 24 : 16);
    return { x: hasard(0, L), y: partout ? hasard(-H * .2, H) : -30, t: t, v: 14 + t * 1.8, o: hasard(0, 6.3), a: hasard(8, 26), r: hasard(0, 6.3), vr: hasard(-.5, .5), g: t < 11 ? 0 : Math.random() < .5 ? 1 : 2 };
  }
  var faible = (navigator.hardwareConcurrency || 8) <= 2 || (navigator.deviceMemory || 8) <= 2, debut = 0, lentes = 0, vues = 0;
  function fondre() { toile.style.transition = "opacity 2s"; toile.style.opacity = "0"; setTimeout(function () { active = false; arreter(); }, 2100); fondre = function () {}; }
  function tomber(t) {
    image = 0;
    if (!toile.isConnected || !active) return;
    image = requestAnimationFrame(tomber);
    if (t - avant < 30) return;   /* 30 images par seconde suffisent, et laissent la machine au son */
    debut = debut || t; vues++; if (t - avant > 70) lentes++;
    if ((!portes.length && t - debut > 30000) || (vues > 40 && lentes > vues / 2)) fondre();
    var dt = Math.min(.1, (t - avant) / 1000); avant = t;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, toile.width, toile.height);
    for (var i = 0; i < flocons.length; i++) {
      var f = flocons[i]; f.y += f.v * dt; f.o += dt * .8; f.r += f.vr * dt;
      if (f.y > H + 30) f = flocons[i] = naitre(false);
      var x = f.x + Math.sin(f.o) * f.a, c = Math.cos(f.r) * D, s = Math.sin(f.r) * D;
      ctx.setTransform(c, s, -s, c, x * D, f.y * D); ctx.globalAlpha = .55 + f.t / 50; ctx.drawImage(modeles[f.g], -f.t / 2, -f.t / 2, f.t, f.t);
    }
  }
  function marcher() { if (active && !calme && !faible && !document.hidden && !image) { avant = performance.now(); image = requestAnimationFrame(tomber); } }
  function arreter() { if (image) cancelAnimationFrame(image); image = 0; if (ctx) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, toile.width, toile.height); } }

  if (!calme) {
    toile = document.createElement("canvas"); toile.id = ID; toile.setAttribute("aria-hidden", "true"); ctx = toile.getContext("2d");
    document.body.appendChild(toile); modeles = [modele(0), modele(1), modele(2)]; mesurer();
    addEventListener("resize", mesurer);
    document.addEventListener("visibilitychange", function () { if (document.hidden) arreter(); else marcher(); });
  }
  var pied = document.querySelector("footer.sig, body > footer") || document.querySelector("footer");
  if (pied) {
    var b = document.createElement("button"); b.type = "button"; b.className = "neige-b";
    var dire = function () { b.textContent = active ? "Arrêter la neige" : "Remettre la neige"; document.documentElement.classList.toggle("neige-off", !active); };
    b.addEventListener("click", function () { active = !active; if (active && toile) { toile.style.transition = "none"; toile.style.opacity = "1"; debut = vues = lentes = 0; } try { localStorage.setItem("neige", active ? "oui" : "non"); } catch (e) { /* navigation privée */ } dire(); if (active) marcher(); else arreter(); });
    dire(); if (!calme || portes.length) pied.appendChild(b);
  } else document.documentElement.classList.toggle("neige-off", !active);
  marcher();
})();
