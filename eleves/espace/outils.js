/* Sonora et l'Atlas avec les vraies photos du nouvel espace (27/12/2026). Chargé après la page : rien n'est retiré, les mêmes liens et les mêmes boutons prennent une autre allure. */
(() => {
  if (!document.documentElement.dataset.outil) return;   // la salle de jeux des 6e et des 5e garde son allure (integrer.py, SALLE_DE_JEUX)
  const H = document.documentElement, O = H.dataset.outil, R = H.dataset.racine, P = n => "photos/" + n, J = n => "jeux/" + n, $ = s => document.querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const COUL = [["#4658FF", "#fff"], ["#D6FF00", "#11110F"], ["#0b6d5a", "#fff"], ["#FFC400", "#11110F"], ["#FF5638", "#11110F"]], url = f => `url("${R}espace/${f}.jpg")`, utilisees = new Set();
  /* Une photo se télécharge quand on s'en approche (29/12/2026, ordinateurs et connexions modestes). */
  const veille = window.IntersectionObserver ? new IntersectionObserver(L => L.forEach(x => { if (x.isIntersecting) { x.target.style.backgroundImage = url(x.target.dataset.p); veille.unobserve(x.target); } }), { rootMargin: "60% 25%" }) : null;
  const image = (f, cl) => { const i = document.createElement("i"); i.className = cl; i.setAttribute("aria-hidden", "true"); i.style.background = "center 22%/cover no-repeat"; i.dataset.p = f; if (veille) veille.observe(i); else i.style.backgroundImage = url(f); return i; };
  const el = (h) => { const t = document.createElement("template"); t.innerHTML = h.trim(); return t.content.firstElementChild; };
  /* Les crédits des photos de la page, repliés tout en bas. */
  function credits(ou) {
    const vus = new Map(); $$("i[data-p]").forEach(i => { const [a, b] = i.dataset.p.split("/"), c = b ? ((a === "photos" ? window.PHOTOS : window.IMAGES_JEUX) || {})[b] : (window.PHOTOS_SITE || {})[a]; if (c) vus.set(c[2], c); });
    const a = $(".ea-credits"); if (a) a.remove(); if (!vus.size || !ou) return;
    const d = el(`<details class="ea-credits"><summary>Les photos de cette page</summary><ul></ul></details>`), u = d.querySelector("ul");
    vus.forEach(c => { const l = document.createElement("li"), x = document.createElement("a"); l.append(c[0] + " "); x.href = c[2]; x.target = "_blank"; x.rel = "noopener"; x.textContent = c[1]; l.append(x); u.append(l); }); ou.append(d);
  }
  const tuile = (a, f, i, titre, txt, grande) => { a.className = "o-tuile" + (grande ? " grande" : ""); a.style.setProperty("--c", COUL[i % 5][0]); a.style.setProperty("--k", COUL[i % 5][1]); a.textContent = ""; a.append(image(f, "")); const b = document.createElement("b"); b.textContent = titre; if (txt) { const e = document.createElement("em"); e.textContent = txt; b.append(e); } a.append(b); return a; };

  /* ---------- L'accueil de Sonora ---------- */
  const SON = { Apprendre: P("daisy"), "Découvertes": J("pluck-nappe"), Resonancias: P("gamelan"), Harmonie: P("basse8"), Pistes: P("ison"), Studio: P("reglages"), "Synthé": "3e-3", Science: P("onde"), Library: P("disque"), Code: P("robots"), "L'orchestre": J("orchestre"), "TIMBRE, le jeu de l'oreille": J("timbre-quiz"), "Voir la musique": P("neumes"), "Mes projets": P("couches"), "Atlas des musiques": J("quiz-lieux"), "Carte du monde": J("quiz-trajets") };
  function accueil() {
    const mur = el('<div class="o-mur"></div>'), bas = el('<div class="o-mur"></div>'); let i = 0;
    $$(".parcours li").forEach(li => { const h = li.querySelector("h2").textContent, p = li.querySelector("p").textContent, f = li.classList.contains("ferme");
      li.querySelectorAll(".liens a").forEach((a, n) => { const t = n ? a.textContent : h, x = tuile(a, SON[t] || "scene", i++, t, n ? "Cinq petites expériences pour comprendre le son." : p); if (f) x.classList.add("ferme"); if (!n) { x.classList.add("etape"); x.dataset.t = h; } mur.append(x); }); });
    $$(".plus a").forEach(a => { const t = a.textContent; bas.append(tuile(a, SON[t] || "scene", i++, t)); });
    [mur, bas].forEach(m => { if (m.children.length % 2) m.firstElementChild.classList.add("grande"); if (m.children.length === 3) m.classList.add("trois"); });
    $(".parcours").replaceWith(mur); $(".plus").replaceWith(bas); bas.before(el("<h2>Et aussi</h2>")); $("main").prepend(image("son", "o-photo"));
  }

  /* ---------- Les outils : une photo en tête, sauf sur les deux tables de travail plein écran ---------- */
  const TETE = { harmonie: P("basse8"), studio: P("reglages"), science: P("onde"), library: P("disque"), code: P("robots"), academy: P("daisy"), decouverte: J("pluck-nappe"), voir: P("neumes"), orchestre: P("orchestre") };
  const NOM = { harmonie: "Harmonie", pistes: "Pistes", studio: "Studio", science: "Science", library: "Library", code: "Code", academy: "Apprendre", decouverte: "Découvertes", voir: "Voir la musique", orchestre: "L'orchestre" };
  const DEC = [J("monte-descend"), J("nuances"), J("quel-instrument"), J("timbre-paires"), J("echo-rythmique")], LANG = { Faust: "3e-3", Csound: P("machine"), "Pure Data": J("quel-genre-rythme"), JavaScript: P("cinquieme") };
  function outil() {
    const m = $(".haut .marque .nom"); if (m && NOM[O]) m.textContent = NOM[O];
    const photo = TETE[O], bp = $(".bandeau-page"), h = $(".haut");
    if (photo && h) { const t = image(photo, "o-photo"); (bp || h)[bp ? "before" : "after"](t); }
  }
  function tuilesOutil() {
    if (O === "decouverte") $$("#choix button").forEach((b, i) => { if (!b.querySelector("i[data-p]")) b.prepend(image(DEC[i % 5], "o-vig")); });
    if (O === "code") $$("#langages button").forEach(b => { if (b.querySelector("i[data-p]")) return; const k = Object.keys(LANG).find(x => b.textContent.trim().startsWith(x)); if (k) b.prepend(image(LANG[k], "o-vig")); });
    if (O === "quiz") { const Q = [J("quiz-cours"), J("quiz-lieux"), J("quiz-ordre"), J("quiz-mots"), J("quiz-trajets")]; $$(".qa-jeu").forEach((b, i) => { if (!b.querySelector("i[data-p]")) b.prepend(image(Q[i % 5], "o-vig")); }); }
    if (O === "timbre") { const T = ["timbre-quiz", "timbre-survie", "timbre-intrus", "timbre-hautbas", "timbre-memoire", "quiz-mots", "timbre-paires"], A = $$("#affiches .affiche"); A.forEach((b, i) => { if (!b.querySelector("i[data-p]")) b.prepend(image(J(T[i] || "timbre-quiz"), "o-vig")); });
      const s = $("#selection"), n = A.findIndex(a => a.getAttribute("aria-pressed") === "true"); if (s && n >= 0) { const f = J(T[n]), v = s.querySelector("i[data-p]"); if (!v || v.dataset.p !== f) { if (v) v.remove(); s.prepend(image(f, "o-sel")); } } }
  }

  /* ---------- L'Atlas ---------- */
  const FAM = { art: P("messiaen"), jazz: "instruments", rock: P("mitraille"), pop: P("inmylife"), urban: "rythme", electronic: "son", latin: P("tango"), africa: "monde", caribbean: P("redemption"), asia: P("gamelan"), oceania: P("himene"), europe: P("bretagne"), nordamerica: P("collecte") };
  const VUE = { arbre: P("foret"), graphe: J("quiz-trajets"), frise: J("quiz-ordre"), nuage: J("quiz-ordre"), carte: J("quiz-ordre"), monde: J("quiz-lieux"), techniques: P("henry"), idees: P("henry"), ecoute: J("phonographe"), parcours: J("quiz-trajets"), genealogies: P("folklore"), passerelles: P("masse"), pa: P("masse"), sources: P("hourrite"), tout: P("disque") };
  const PORTES = [["#monde", "La carte du monde", "monde"], ["#parcours", "Les trajets guidés", "parcours"], ["#genealogies", "Les généalogies", "genealogies"], ["#frise", "La frise", "frise"], ["#ecoute", "La bibliothèque d'écoute", "ecoute"], ["#techniques", "Les techniques", "techniques"], ["#arbre", "L'arbre", "arbre"], ["#graphe/detroit-techno", "Le graphe", "graphe"], ["#passerelles", "Les passerelles", "passerelles"], ["#tout", "Tout, de A à Z", "tout"]];
  const famDe = id => { try { return FAM[E[id].family]; } catch (_) { return ""; } };
  /* Une fiche dont l'instrument se joue ici : il prend la place de la photo du haut. */
  const INSTRUMENTS = { theremin: h => THEREMINE.monter(h, { banque: R + "../faust/banque/", photo: R + "espace/photos/theremin-entiere.jpg", liens: [[R + "#seance-3e-3-2", "Le cours de 3e : thérémine et musique concrète"], [R + "#fiche-physique", "La notion : hauteur et fréquence"], ["#e/moog-modulaire", "La suite : le synthétiseur modulaire"]] }) };
  function photoVue(r, a) {
    if (r === "e" || r === "graphe" && a) return famDe(a) || P("orchestre"); if (r === "f") return FAM[a] || P("orchestre");
    if (r === "p") { try { return famDe(D.parcours.find(p => p.id === a).etapes[0].id) || VUE.parcours; } catch (_) { return VUE.parcours; } }
    return VUE[r] || "";
  }
  function atlas() {
    const app = $("#app"), h = decodeURIComponent((location.hash || "#").slice(1)), [r, a] = h.split("/"); if (!app || !app.firstElementChild) return;
    if (r === "e" && INSTRUMENTS[a] && window.THEREMINE && !$(".o-instrument")) { const h2 = document.createElement("div"), f0 = $(".fig-fiche"); h2.className = "o-instrument"; if (f0) f0.classList.add("o-absente"); app.prepend(h2); INSTRUMENTS[a](h2); }
    if ($(".une") && !$(".o-une")) {   // l'accueil : les illustrations générées laissent la place aux photos
      const u = $(".une"), i = image("monde", "o-photo o-une"); u.before(i); $$(".une-image, .une-bande, .une-credit", app).forEach(x => x.remove());
      const mur = el('<div class="o-mur"></div>'); PORTES.forEach(([h, t, f], n) => { const x = document.createElement("a"); x.href = h; mur.append(tuile(x, VUE[f], n, t)); });
      const pp = $(".parcours-pastilles"); if (pp) pp.replaceWith(mur);
      const fa = $$('#app > .pastilles a[href^="#f/"]'); if (fa.length) { const m2 = el('<div class="o-mur o-petit"></div>'), hote = fa[0].parentElement; fa.forEach((x, n) => { const nb = (x.querySelector(".petit") || {}).textContent || "", t = x.textContent.replace(nb, "").trim(); m2.append(tuile(x, FAM[x.hash.slice(3)] || "scene", n, t, nb && nb + " entrées")); }); if (m2.children.length % 2) m2.firstElementChild.classList.add("grande"); hote.replaceWith(m2); }
      const G = { voix: P("strange"), gamelan: P("gamelan"), graffiti: P("bronx") };
      $$(".pass-carte img").forEach(x => { const k = Object.keys(G).find(k => x.src.includes("pass-" + k)); if (k) x.replaceWith(image(G[k], "o-vig")); });
    } else if (!$(".une") && !$(".o-photo") && !$(".o-instrument")) {
      // Une fiche garde sa propre image quand elle en a une ; sinon, la photo de sa famille.
      const f = photoVue(r, a), fig = $(".fig-fiche"), img = fig && fig.querySelector("img"), poser = () => { if (!$("#app > .o-photo")) app.prepend(image(f, "o-photo")); };
      if (f && !$(".mosaique")) { if (!img) poser(); else { img.loading = "eager"; const sec = () => { fig.classList.add("o-absente"); poser(); }; img.addEventListener("error", sec, true); if (img.complete && !img.naturalWidth) sec(); if (fig.parentElement !== app) app.prepend(fig); } }
    }
    // Une tuile par trajet : quand deux trajets montraient la même image, on prend celle d'une autre étape du trajet.
    const prises = new Set();
    $$("#app a.tuile-p").forEach((x, n) => { if (x.dataset.o) return; x.dataset.o = "1"; x.style.setProperty("--d", COUL[n % 5][0]); const im = x.querySelector(".vig-carte"), p = D.parcours.find(p => "#p/" + p.id === x.getAttribute("href")); if (!im) return;
      if (prises.has(im.getAttribute("src")) && p) { const y = p.etapes.map(s => E[s.id] && imgDe(E[s.id])).find(y => y && !/^https?:/.test(y.src) && !prises.has(y.src)); if (y) { im.src = y.src; im.title = `${y.montre ? "Illustration : " + y.montre + ". " : ""}Image : ${y.auteur}${y.licence ? ", " + y.licence : ""}, Wikimedia Commons`; } } prises.add(im.getAttribute("src")); });
    $$("#app img").forEach(x => { if (x.dataset.e) return; x.dataset.e = "1"; const sec = () => x.classList.add("o-absente"); x.addEventListener("error", sec); if (x.complete && !x.naturalWidth) sec(); });
    if (!$(".ea-credits")) credits(app);
  }

  if (O === "accueil") { accueil(); credits($("main")); }
  else if (O === "atlas") { let t = 0; const f = () => { cancelAnimationFrame(t); t = requestAnimationFrame(atlas); }; new MutationObserver(f).observe($("#app"), { childList: true }); atlas(); }
  else { outil(); const f = () => { tuilesOutil(); if (!$(".ea-credits") && O !== "pistes" && O !== "synthe") credits($("main")); }; new MutationObserver(f).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["aria-pressed"] }); f(); }

  /* Dans l'aperçu privé, l'outil s'ouvre dans l'espace élève : revenir au cours referme l'outil. */
  if (window.parent !== window) document.addEventListener("click", e => { const a = e.target.closest && e.target.closest("a[href]"); if (!a || a.target === "_blank") return; const u = new URL(a.href, location.href), acc = new URL(R + "index.html", location.href); const nu = x => x.replace(/index\.html$/, ""); if (nu(u.pathname) === nu(acc.pathname) || /\/choix\.html$/.test(u.pathname)) { e.preventDefault(); window.parent.postMessage({ sonora: "retour", h: u.hash }, "*"); } });
})();
