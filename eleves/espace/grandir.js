/* « Fais grandir l'orchestre » (29/12/2026) : trois histoires d'orchestre, un vrai orchestre, chaque musicien enregistré séparément.
   Une vraie photo d'orchestre vue d'en haut, où celui qui joue s'éclaire. On touche un groupe, il entre ou il sort, la musique ne s'arrête pas.
   Une œuvre (P) a des moments (M) ; un moment a ses groupes (q), ses buts (m). Sons, photo et contours : outils/banque_orchestre.py. */
window.GRANDIR = (() => {
  // clé du groupe : nom, centre sur la photo (1400 x 934)
  const GR = { violons: ["Violons", 960, 270], altos: ["Altos", 545, 300], violoncelles: ["Violoncelles", 420, 170], contrebasses: ["Contrebasses", 210, 270], bois: ["Bois", 690, 440], cors: ["Cors", 1095, 665], cuivres: ["Trompettes, trombones", 760, 672], percussions: ["Percussions", 640, 850],
    flutes: ["Flûte, hautbois", 715, 414], anches: ["Clarinettes, bassons", 735, 505], clar1: ["Première clarinette", 732, 505], clar2: ["Seconde clarinette", 792, 505], bas1: ["Premier basson", 603, 498], bas2: ["Second basson", 665, 512] };
  const TOUS = ["violons", "altos", "violoncelles", "contrebasses", "bois", "cors", "cuivres", "percussions"], CORDES = TOUS.slice(0, 4), MOZ = [...CORDES, "flutes", "anches", "cors"], ORDRE = ["contrebasses", "violoncelles", "altos", "violons", "bois", "cors", "cuivres", "percussions", "flutes", "anches", "clar1", "clar2", "bas1", "bas2"];
  const NOIR = "#11110F", CREME = "#F5F5E9", ACIDE = "#D6FF00", RT = 934 / 1400;
  /* Les buts : une liste de groupes (les garder seuls), ou « grandir » (de peu à tous), « creux » (presque personne, puis tout le monde), « entre » (faire entrer des groupes au bon instant), « suivre » (garder celui qui a le thème). */
  const M = {
    a: { t: "La première fois", s: "Cinq groupes, tout bas", q: TOUS, dit: "Tout le monde joue. Retire des groupes, un par un, jusqu'à trouver qui a la mélodie.", tous: 1, m: [
      ["Garde seulement la mélodie", ["altos", "bois"], "Oui : les altos, avec une sourdine, et le cor anglais, un grand hautbois grave. Deux timbres sombres pour une seule mélodie. C'est une doublure."],
      ["Garde seulement l'accompagnement", ["violoncelles", "contrebasses", "cors"], "Les cors tiennent l'accord, les cordes graves le posent. Sans la mélodie, il reste un fond qui attend quelqu'un."]] },
    b: { t: "La deuxième fois", s: "Six groupes, plus de lumière", q: TOUS, dit: "Le même thème, plus aigu. Qui le joue maintenant ? Et qui lui répond ?", tous: 1, m: [
      ["Garde seulement la mélodie", ["bois"], "Les flûtes et les hautbois. Les altos, qui avaient le thème la première fois, ondulent maintenant avec les violons : le même groupe a changé de rôle."],
      ["Garde seulement le groupe qui soupire", ["cors"], "Un cor répète deux notes qui descendent, comme un soupir. C'est un contrechant : une deuxième mélodie, qui répond à la première."]] },
    c: { t: "La dernière fois", s: "Huit groupes, tout l'orchestre", q: TOUS, dit: "Les violons commencent seuls. À toi de faire entrer les autres, un groupe après l'autre.", p: [["Le thème", 0], ["La montée", 18.2], ["Le sommet", 43.2], ["Le thème, tous ensemble", 50.4]], m: [
      ["Fais grandir : pars d'un ou deux groupes, finis avec les huit", "grandir", "Tu as construit un crescendo d'orchestre : la musique monte parce que les musiciens s'ajoutent, pas seulement parce qu'ils jouent plus fort."],
      ["Garde seulement la mélodie", ["violons", "altos", "violoncelles"], "Trois groupes de cordes jouent le même thème, à plusieurs hauteurs en même temps. Voilà pourquoi il passe au-dessus de tout l'orchestre."],
      ["Retrouve les soupirs", ["cors"], "Les mêmes cors, les mêmes deux notes que la deuxième fois. Le thème et son contrechant sont restés ensemble."],
      ["Creuse un trou : presque plus personne, puis tout le monde", "creux", "Après un presque silence, l'orchestre paraît deux fois plus grand. C'est le contraste qui fait la force."]] },
    d: { t: "Le moine", s: "Quatre musiciens", q: ["clar1", "clar2", "bas1", "bas2"], dit: "Le second basson commence seul, tout en bas. Ajoute les trois autres, un par un, et écoute l'accord se remplir.", un: 3, m: [
      ["Construis l'accord : un musicien, puis deux, puis trois, puis quatre", "grandir", "C'est un choral : quatre mélodies qui avancent ensemble, comme dans un chant d'église. Tchaïkovski présente ainsi le frère Laurent, le moine qui marie Roméo et Juliette."],
      ["Garde seulement la mélodie", ["clar1"], "La première clarinette, dans son registre grave. Retiens le début, quatre notes qui montent : tu vas les retrouver deux fois."],
      ["Garde seulement la basse", ["bas2"], "Le second basson. Écoute-le en pensant à la mélodie : quand elle bouge, il bouge aussi, mais par son propre chemin."]] },
    e: { t: "La bataille", s: "Deux camps, puis tout l'orchestre", q: TOUS, dit: "Au début, un accord d'un côté, un accord de l'autre. Sépare les deux camps.", tous: 1, p: [["Accord contre accord", 0], ["La poursuite", 6.8], ["Tout le monde s'en mêle", 21], ["Les épées", 44]], m: [
      ["Garde seulement le premier camp", CORDES, "Toutes les cordes. Elles lancent un accord et se taisent aussitôt, puis les violons et les graves se poursuivent."],
      ["Garde seulement ceux qui leur répondent", ["bois", "cors"], "Les bois et les cors renvoient l'accord, comme un coup rendu. Deux familles d'instruments pour deux familles ennemies, les Montaigu et les Capulet."],
      ["Retrouve les coups d'épée", ["percussions"], "Ils arrivent tard, et entre les temps : on ne peut pas les prévoir. C'est une syncope, et tout l'orchestre frappe avec elle."],
      ["Fais grandir : pars d'un ou deux groupes, finis avec les huit", "grandir", "Tchaïkovski fait la même chose : d'abord un camp, puis l'autre, et les cymbales seulement à la fin. Il garde des forces pour le choc."]] },
    f: { t: "Le moine, de loin", s: "Une mélodie derrière la bataille", q: TOUS, dit: "Quelqu'un joue la mélodie de la clarinette, celle du moine. Retrouve qui.", tous: 1, p: [["Une fois", 0], ["Deux fois", 21], ["Trois fois", 35.8]], m: [
      ["Garde seulement la mélodie du moine", ["cors"], "Les cors, doucement. Ce sont les mêmes notes que la clarinette du début. Elle revient trois fois : la deuxième s'arrête en chemin, la troisième commence un peu plus haut."],
      ["Garde seulement la bataille", CORDES, "Les cordes ont gardé le rythme haché du combat. Deux idées en même temps : le moine essaie de se faire entendre, la querelle continue."]] },
    g: { t: "Le moine dans la bataille", s: "Tout l'orchestre", q: TOUS, dit: "Tout le monde joue très fort, et la mélodie du moine est là, quelque part. Cherche-la.", tous: 1, m: [
      ["Retrouve la mélodie du moine", ["cuivres"], "Les trompettes, à pleine puissance, bien plus haut que la clarinette. Au début c'était une prière à quatre. Maintenant il faut crier."],
      ["Enlève-lui la parole : tout le monde, sauf ce groupe", TOUS.filter(g => g !== "cuivres"), "Sans les trompettes et les trombones, il ne reste que le combat. Remets-les : c'est la même musique, et elle ne raconte plus la même chose."],
      ["Creuse un trou : presque plus personne, puis tout le monde", "creux", "Après un presque silence, l'orchestre paraît deux fois plus grand. C'est le contraste qui fait la force."]] },
    h: { t: "Un murmure, puis l'éclat", s: "Le premier thème", q: MOZ, dit: "Une phrase que tu connais peut-être. Qui la joue ? Et qui fait battre le fond ?", tous: 1, p: [["Le thème, tout bas", 0], ["Les vents s'invitent", 16.8], ["Le thème, encore", 24.6], ["L'éclat", 34.2]], m: [
      ["Garde seulement la mélodie", ["violons"], "Les premiers et les seconds violons, la même mélodie à une octave d'écart. Au début, personne d'autre ne la joue."],
      ["Garde seulement ce qui bat dessous", ["altos", "violoncelles", "contrebasses"], "Les altos battent des notes rapides, partagés en deux ; les basses posent une seule note par mesure. L'accompagnement commence même avant la mélodie, ce qui surprenait en 1788."],
      ["Garde les cordes seules, et fais entrer tous les vents au moment de l'éclat", { entre: ["flutes", "anches", "cors"], a: 34.2 }, "Au bon moment. Les cordes chuchotaient, et d'un coup tout le monde joue fort. Mozart passe du piano au forte sans prévenir."]] },
    i: { t: "Une phrase à plusieurs", s: "Le second thème", q: MOZ, dit: "La musique devient majeure et s'adoucit. Écoute les violons seuls : la phrase est-elle complète ?", tous: 1, m: [
      ["Garde seulement les violons", ["violons"], "Il y a des trous. Les violons commencent une phrase, s'arrêtent, et quelqu'un d'autre la termine."],
      ["Ajoute ceux qui remplissent les trous, et personne d'autre", ["violons", "flutes", "anches"], "Les bois. Ils finissent la phrase des violons, puis la commencent à leur tour, et les violons finissent la leur. Une seule mélodie, plusieurs timbres."],
      ["Garde seulement le fond", ["altos", "violoncelles", "contrebasses", "cors"], "Lui aussi se tait quand les bois ont la parole. Les cors, eux, attendent la fin pour entrer."]] },
    j: { t: "Le thème change de camp", s: "Le développement", q: MOZ, dit: "Le premier thème est coupé en morceaux. Il passe du grave à l'aigu, et de l'aigu au grave.", tous: 1, m: [
      ["Garde le thème quand il est au fond de l'orchestre", ["altos", "violoncelles", "contrebasses"], "Altos, violoncelles et contrebasses commencent avec lui. Quatre mesures plus loin, ils le perdent et se mettent à courir."],
      ["Garde les violons", ["violons"], "Ils font l'inverse : d'abord ils courent, puis ils prennent le thème."],
      ["Suis le thème : garde toujours le camp qui l'a, et fais taire l'autre", { suivre: [[0, 4.6, 0], [5.3, 9.3, 1], [10, 14, 0], [14.8, 22.5, 1]], camps: [["altos", "violoncelles", "contrebasses"], ["violons"]] }, "Tu as suivi le thème d'un camp à l'autre. Le thème et la course échangent leurs places : c'est du contrepoint, et Mozart avait beaucoup lu Bach."]] }
  };
  const P = {
    amour: { t: "Le thème d'amour", s: "Tchaïkovski, Roméo et Juliette", ms: "abc", g: "Trois fois le même thème", qui: " La première fois est jouée très doucement : le son a été un peu remonté.", h: "Un thème, trois orchestres", x: `<p>La mélodie ne change presque pas. Ce qui change, c'est qui la joue, qui l'accompagne et combien ils sont. Choisir cela, c'est orchestrer.</p><table><thead><tr><th scope="col"></th><th scope="col">La mélodie</th><th scope="col">Autour</th></tr></thead><tbody><tr><th scope="row">1</th><td>Altos et cor anglais, dans le grave</td><td>Des accords de cors, quelques notes graves</td></tr><tr><th scope="row">2</th><td>Flûtes et hautbois, plus haut</td><td>Les cordes ondulent, un cor soupire</td></tr><tr><th scope="row">3</th><td>Violons, altos et violoncelles ensemble</td><td>Les quatre cors soupirent, les bois répètent des accords, puis trompettes, trombones et cymbales arrivent au sommet</td></tr></tbody></table>
        <p>Tchaïkovski, Roméo et Juliette, 1870, version définitive de 1880 : une ouverture d'après Shakespeare. Ce thème est celui des deux amoureux. Entre la première et la dernière fois, il y a eu la bataille des deux familles.</p>` },
    bataille: { t: "Le moine et la bataille", s: "Tchaïkovski, Roméo et Juliette", ms: "defg", g: "Une mélodie et une bataille", qui: " Le choral du début est joué doucement : le son a été un peu remonté.", h: "Une mélodie, trois rôles", x: `<p>La mélodie du moine reste la même. L'orchestre autour d'elle change, et la fait passer de la prière au cri. Reconnaître un thème sous un autre habit, c'est la moitié du travail quand on écoute une grande œuvre.</p><table><thead><tr><th scope="col"></th><th scope="col">Le moine</th><th scope="col">Autour</th></tr></thead><tbody><tr><th scope="row">1</th><td>Une clarinette, dans le grave</td><td>Trois autres bois, la même allure pour tous</td></tr><tr><th scope="row">2</th><td>Personne : il n'est pas là</td><td>Cordes contre vents, puis les cymbales entre les temps</td></tr><tr><th scope="row">3</th><td>Les cors, doucement</td><td>Les cordes gardent le rythme de la bataille</td></tr><tr><th scope="row">4</th><td>Les trompettes, très fort</td><td>Tout l'orchestre frappe</td></tr></tbody></table>
        <p>La même ouverture que le thème d'amour. Tchaïkovski n'illustre pas la pièce scène par scène : il donne à chaque idée un timbre, et laisse les timbres s'affronter.</p>` },
    mozart: { t: "La Symphonie n° 40", s: "Mozart, premier mouvement", ms: "hij", g: "Trois moments du premier mouvement", qui: "", h: "Un petit orchestre, beaucoup de rôles", x: `<p>Pas de trompettes, pas de timbales : une trentaine de musiciens suffisait en 1788. Mozart ne cherche pas la puissance. Il fait changer les rôles, sans arrêt.</p><table><thead><tr><th scope="col"></th><th scope="col">La mélodie</th><th scope="col">Autour</th></tr></thead><tbody><tr><th scope="row">1</th><td>Violons, à l'octave</td><td>Les altos battent, les vents n'arrivent que pour appuyer</td></tr><tr><th scope="row">2</th><td>Violons et bois, qui se passent la phrase</td><td>Les cordes graves, discrètes</td></tr><tr><th scope="row">3</th><td>Tantôt les graves, tantôt les violons</td><td>L'autre camp court en notes détachées</td></tr></tbody></table>
        <p>La symphonie a été écrite en quelques semaines de l'été 1788, avec deux autres. Mozart y a ajouté des clarinettes un peu plus tard : c'est cette seconde version que tu entends.</p>` }
  };
  const OE = m => Object.keys(P).find(k => P[k].ms.includes(m));
  const image = u => new Promise((ok, non) => { const i = new Image(); i.onload = () => ok(i); i.onerror = non; i.src = u; });

  function monter(z, K, id, o) {
    const v0 = K.lire()[id], S = v0 && v0.v === 3 ? v0 : { v: 3, f: {}, r: {} }, garder = () => K.garder(id, S), base = D.sons_oeuvres || "faust/oeuvres/"; let m = "a", G = [], NG = 0, E = null, ON = [], AC = null, bus = null, R = [], B = null, BM = "", t0 = 0, p0 = 0, joue = 0, tour = 0, img = 0, trace = null, rejoue = null, tenu = 0, vu = 0, cle = "", W = 1, H = 1, X = 1, Y = 1, PH = null, LU = {}, trou = 0;
    z.innerHTML = `<div class="gr"><div class="gr-oeuvres" role="group" aria-label="Choisir une œuvre">${Object.keys(P).map(k => `<button type="button" data-o="${k}"><span>${P[k].t}</span><small>${P[k].s}</small><i></i></button>`).join("")}</div><div class="gr-moments" role="group"></div>
      <div class="gr-scene"><div class="gr-photo"><canvas class="gr-c" aria-hidden="true"></canvas><p class="gr-dit" aria-live="polite"></p></div>
        <div class="gr-rangs"><canvas class="gr-t" aria-hidden="true"></canvas></div></div>
      <div class="gr-go"><button type="button" class="gr-lance">Lancer l'orchestre</button><button type="button" class="gr-tous">Tout l'orchestre</button><button type="button" class="gr-moi" hidden>Réécouter ma version</button></div>
      <div class="gr-parties" role="group" aria-label="Partir d'ici"></div>
      <div class="gr-corps"><section><h2 class="gr-h">À toi</h2><ol class="gr-buts"></ol></section>
      <section class="gr-notion"></section></div>
      ${o.liens.length ? `<p class="th-liens">${o.liens.map(([h, t]) => `<a href="${h}">${t}</a>`).join("")}</p>` : ""}
      <p class="im-qui">Orchestre : Colibrì Ensemble, chaque musicien enregistré à part (The Spheres Dataset, CC BY-SA 4.0 ; extraits, niveaux réglés, même licence).<span class="gr-rem"></span> Photo : un autre orchestre, vu d'en haut, Antoine Montulé, CC BY-SA 4.0, recolorée.</p></div>`;
    const $ = s => z.querySelector(s), $$ = s => [...z.querySelectorAll(s)], cv = $(".gr-c"), x = cv.getContext("2d"), ct = $(".gr-t"), y = ct.getContext("2d"), go = $(".gr-lance"), dit = $(".gr-dit"), zr = $(".gr-rangs"), la = () => document.body.contains(cv); let RG = []; const Q = l => l.map(k => G.findIndex(g => g[0] === k)).sort((a, b) => a - b).join(), present = i => !E || !!E.m[m].e[G[i][0]], DU = () => E ? E.m[m].d : 1, actifs = () => ON.map((v, i) => v && present(i) ? i : -1).filter(i => i >= 0);
    const temps = () => joue ? Math.max(0, Math.min(DU(), AC.currentTime - t0 + p0 - (AC.outputLatency || AC.baseLatency || 0))) : -1;

    /* ---------- La photo : éteinte partout, allumée là où l'on joue, plus ou moins selon la force réelle du groupe ---------- */
    function taille() { const d = Math.min(2, window.devicePixelRatio || 1); let r = cv.getBoundingClientRect(); W = r.width; H = r.height; cv.width = Math.round(W * d); cv.height = Math.round(H * d); x.setTransform(d, 0, 0, d, 0, 0); r = ct.getBoundingClientRect(); X = r.width; Y = r.height; ct.width = Math.round(X * d); ct.height = Math.round(Y * d); y.setTransform(d, 0, 0, d, 0, 0); peindre(); }
    const cadre = () => { const l = Math.max(W, H / RT), h = l * RT; return [(W - l) / 2, (H - h) * .42, l, h]; };
    const force = (i, t) => { const e = E && E.m[m].e[G[i][0]]; return e ? (e[Math.min(e.length - 1, Math.floor(t * E.p))] || 0) / 99 : 0; };
    /* Ordinateurs lents (29/12/2026) : les calques sont mis une fois à la taille de l'écran, la photo n'est refaite que si une lumière change, et les bandes ne redessinent que ce que la tête vient de passer. */
    let AJ = {}, ajuste = "", vuP = "", vuB = "", colB = 0; const BANDE = document.createElement("canvas"), yb = BANDE.getContext("2d");
    const net = (k, im) => { const [a, b, l, h] = cadre(), q = [cv.width, cv.height, l].join(); if (q !== ajuste) { ajuste = q; AJ = {}; } if (AJ[k]) return AJ[k]; if (!im || !cv.width) return null; const o = document.createElement("canvas"); o.width = cv.width; o.height = cv.height; const g = o.getContext("2d"), d = cv.width / W; g.setTransform(d, 0, 0, d, 0, 0); g.drawImage(im, a, b, l, h); return AJ[k] = o; };
    function photo(t) {
      const F = PH ? ON.map((v, i) => { if (!v || !present(i)) return 0; const f = t < 0 ? .7 : force(i, t); return f < .04 ? .24 : Math.round(Math.min(1, .42 + f * .9) * 25) / 25; }) : [], q = [m, W, H, cv.width, !!PH, PH ? G.map(g => +!!calque(g[0])).join("") : "", F.join()].join("|"); if (q === vuP) return; vuP = q;
      x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.fillStyle = NOIR; x.fillRect(0, 0, cv.width, cv.height); if (PH) { const f0 = net("photo", PH[0]); f0 && x.drawImage(f0, 0, 0); F.forEach((f, i) => { if (!f) return; const c = net(G[i][0], calque(G[i][0])); if (c) { x.globalAlpha = f; x.drawImage(c, 0, 0); } }); } x.restore();
    }
    function colonnes(t, de, a) { const hl = Y / NG, n = Math.floor(X / 3), d = DU(); for (let i = 0; i < NG; i++) { const e = E && E.m[m].e[G[i][0]], c = (i + .5) * hl; if (e) for (let k = de; k < Math.min(a, n); k++) { const q = k / n * d, v = e[Math.floor(q * E.p)] / 99 || 0, on = t >= 0 && q <= t && trace ? etat(i, q) : ON[i], g = Math.max(1.5, v * v * hl * .86); yb.fillStyle = NOIR; yb.fillRect(k * 3, i * hl + 1, 3, hl - 1); yb.fillStyle = on ? ACIDE : "#55554d"; yb.globalAlpha = t >= 0 && q > t && on ? .5 : 1; yb.fillRect(k * 3, c - g / 2, 1.6, g); yb.globalAlpha = 1; } } (M[m].p || []).slice(1).forEach(q => { const X1 = Math.round(q[1] / d * X); if (X1 >= de * 3 - 3 && X1 <= a * 3) { yb.fillStyle = "#77776d"; yb.fillRect(X1, 0, 1, Y); } }); }
    function peindre() {
      const t = temps(), n = Math.floor(X / 3), d = DU(), fin = t < 0 ? 0 : Math.floor(t / d * n) + 1, q = [m, ON.join(), ct.width, ct.height, t < 0, tour, !!E].join("|"); photo(t); if (!ct.width) return;
      if (q !== vuB || fin < colB) { vuB = q; BANDE.width = ct.width; BANDE.height = ct.height; const r = ct.width / X; yb.setTransform(r, 0, 0, r, 0, 0); yb.fillStyle = NOIR; yb.fillRect(0, 0, X, Y); yb.fillStyle = "#34342f"; for (let i = 1; i < NG; i++) yb.fillRect(0, Math.round(i * Y / NG), X, 1); colonnes(t, 0, n); } else if (fin > colB) colonnes(t, Math.max(0, colB - 1), fin); colB = fin;
      y.save(); y.setTransform(1, 0, 0, 1, 0, 0); y.drawImage(BANDE, 0, 0); y.restore(); if (t >= 0) { y.fillStyle = CREME; y.fillRect(t / d * X - 1, 0, 2.5, Y); }
    }
    /* Ce que l'élève a fait à l'instant q : l'état de départ, puis chaque geste. */
    const etat = (i, q) => { let v = trace.i[i]; for (const g of trace.g) if (g[0] <= q && g[1] === i) v = g[2]; return v; };
    const compte = (T, q) => G.filter((_, i) => { let v = T.i[i]; for (const g of T.g) if (g[0] <= q && g[1] === i) v = g[2]; return v && E.m[m].e[G[i][0]]; }).length;

    /* ---------- L'écran ---------- */
    function rangs() { RG.forEach((b, i) => { const p = present(i); b.disabled = !p; b.setAttribute("aria-pressed", !!(ON[i] && p)); b.setAttribute("aria-label", `${G[i][1]} : ${p ? ON[i] ? "joue" : "se tait" : "ne joue pas à ce moment"}`); }); peindre(); }
    function buts() { $(".gr-buts").innerHTML = M[m].m.map(([t, , s], i) => { const f = S.f[m + i]; return `<li class="${f ? "ok" : ""}"><b>${t}</b>${f ? `<span>${s}</span>` : ""}</li>`; }).join(""); $(".gr-moi").hidden = !S.r[m]; $$(".gr-oeuvres button").forEach(b => { const l = P[b.dataset.o].ms.split(""), f = l.reduce((a, k) => a + M[k].m.filter((_, i) => S.f[k + i]).length, 0), t = l.reduce((a, k) => a + M[k].m.length, 0); b.setAttribute("aria-pressed", b.dataset.o === OE(m)); b.querySelector("i").textContent = `${f} sur ${t}`; }); }
    let oeuvre = "";
    function choisir(k) {
      arreter(); m = k; G = M[k].q.map(c => [c, ...GR[c]]); NG = G.length; ON = G.map((g, i) => M[k].tous ? 1 : +(i === (M[k].un || 0))); trace = null; const o = OE(k); S.m = k; garder();
      if (o !== oeuvre) { oeuvre = o; const q = P[o], zm = $(".gr-moments"); zm.style.setProperty("--n", q.ms.length); zm.dataset.n = q.ms.length; zm.setAttribute("aria-label", q.g); zm.innerHTML = q.ms.split("").map((c, i) => `<button type="button" data-m="${c}"><b>${i + 1}</b><span>${M[c].t}</span><small>${M[c].s}</small></button>`).join(""); $(".gr-notion").innerHTML = `<h2>${q.h}</h2>${q.x}`; $(".gr-rem").textContent = q.qui; }
      zr.querySelectorAll("button").forEach(b => b.remove()); zr.insertAdjacentHTML("beforeend", G.map((g, i) => `<button type="button" data-g="${i}"><span>${g[1]}</span></button>`).join("")); zr.dataset.n = NG; RG = $$(".gr-rangs button"); RG.forEach((b, i) => b.onclick = () => basculer(i));
      $$(".gr-moments button").forEach(b => b.setAttribute("aria-pressed", b.dataset.m === k)); const L = M[k].p || [], zp = $(".gr-parties"); zp.innerHTML = L.map(q => `<button type="button" data-p="${q[1]}">${q[0]}</button>`).join(""); $$(".gr-parties button").forEach(b => b.onclick = () => partir(+b.dataset.p)); parts(); dit.textContent = M[k].dit; buts(); taille(); rangs();
    }
    /* La barre des parties suit la durée réelle de chacune, sans jamais trop serrer un nom. */
    function parts() { const L = M[m].p || []; $(".gr-parties").style.setProperty("--p", L.map((q, i) => `minmax(max-content, ${((L[i + 1] ? L[i + 1][1] : DU()) - q[1]).toFixed(1)}fr)`).join(" ") || "none"); }
    function gagner(i) { if (S.f[m + i]) return; S.f[m + i] = 1; garder(); buts(); dit.textContent = M[m].m[i][2]; }

    /* ---------- La musique : les groupes tournent tous, chacun derrière son robinet ---------- */
    function regler(i, q) { const g = R[i] && R[i].g; if (g) { g.gain.cancelScheduledValues(q); g.gain.setTargetAtTime(ON[i] ? 1 : 0, q, ON[i] ? .16 : .1); } }
    function basculer(i, v) { if (!present(i)) return; ON[i] = v === undefined ? +!ON[i] : +v; if (joue) { regler(i, AC.currentTime); if (trace && !rejoue) trace.g.push([+temps().toFixed(2), i, ON[i]]); } else if (v === undefined) dit.textContent = `${G[i][1]} : ${ON[i] ? "ils jouent" : "ils se taisent"}. Lance l'orchestre pour entendre.`; rangs(); }
    function arreter() { tour++; if (joue) { const q = AC.currentTime; R.forEach(r => { try { r.h.gain.cancelScheduledValues(q); r.h.gain.setTargetAtTime(0, q, .02); r.s.stop(q + .15); } catch (_) {} }); } R = []; joue = 0; rejoue = null; cancelAnimationFrame(img); go.textContent = "Lancer l'orchestre"; go.removeAttribute("aria-busy"); }
    async function charger() {
      if (B && BM === m) return; const k = m, dec = (() => { try { return new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, window.innerWidth < 700 ? 24000 : 32000); } catch (_) { return AC; } })(); B = null;   /* sur un téléphone, 24 kHz : huit pistes tiennent en mémoire */
      const N = {}; await Promise.all(Object.keys(E.m[k].e).map(g => fetch(`${base}grandir-${k}-${g}.mp3`).then(r => r.ok ? r.arrayBuffer() : Promise.reject(new Error(g))).then(o => new Promise((ok, non) => { const q = dec.decodeAudioData(o, ok, non); if (q && q.catch) q.catch(non); })).then(b => N[g] = b))); B = N; BM = k;
    }
    async function partir(p, T) {
      arreter(); K.stop(); K.deverrouiller(); AC = K.audio(); const n = ++tour; go.textContent = "Arrêter"; go.setAttribute("aria-busy", "true"); if (!B || BM !== m) dit.textContent = "Les musiciens s'installent.";
      try { await pret; await charger(); } catch (_) { if (n === tour) { arreter(); dit.textContent = "Le son n'est pas arrivé. Vérifie la connexion et réessaie."; } return; } if (n !== tour || !la()) return; go.removeAttribute("aria-busy");
      if (!bus) { bus = AC.createGain(); bus.connect(K.sortie()); } if (T) { ON = T.i.slice(); rejoue = T.g.slice(); }
      t0 = AC.currentTime + .1; p0 = p; joue = 1; trace = { i: ON.slice(), g: [], d: p }; tenu = 0; cle = ""; trou = 0;
      R = G.map((g, i) => { const b = B[g[0]]; if (!b) return null; const s = AC.createBufferSource(), v = AC.createGain(), h = AC.createGain(); s.buffer = b; v.gain.value = ON[i] ? 1 : 0; h.gain.setValueAtTime(0, t0); h.gain.linearRampToValueAtTime(1, t0 + (p ? .06 : .01)); s.connect(h); h.connect(v); if (AC.createStereoPanner) { const w = AC.createStereoPanner(); w.pan.value = (g[2] / 1400 - .5) * 1.3; v.connect(w); w.connect(bus); } else v.connect(bus); s.start(t0, p); return { s, h, g: v }; }).map(r => r || { s: { stop() {} }, h: { gain: { cancelScheduledValues() {}, setTargetAtTime() {} } }, g: null });
      dit.textContent = T ? "Ta version." : M[m].dit; rangs(); vue(n);
    }
    function vue(n) {
      if (n !== tour) return; if (!la()) return arreter(); const t = temps();
      while (rejoue && rejoue.length && rejoue[0][0] <= t) { const g = rejoue.shift(); ON[g[1]] = g[2]; regler(g[1], AC.currentTime); trace.g.push(g); rangs(); }
      if (!rejoue) { const c = actifs().join(); if (c !== cle) { cle = c; tenu = 0; vu = t; } else { if (actifs().some(i => force(i, t) > .08)) tenu += Math.min(.1, Math.max(0, t - vu)); vu = t; if (tenu > 2.5) M[m].m.forEach((q, i) => Array.isArray(q[1]) && Q(q[1]) === c && gagner(i)); }   /* le temps ne compte que si le groupe joue vraiment */
        const cx = M[m].m.findIndex(q => q[1] === "creux"); if (cx >= 0) { const k = actifs().length; if (k <= 1) { if (!trou) trou = t; else if (trou > 0 && t - trou > 1.5 && trace.g.length > 3) trou = -1; } else if (trou > 0) trou = 0; if (trou === -1 && k >= 6 && t > 6) { trou = 0; gagner(cx); } }
        M[m].m.forEach((q, i) => { if (q[1].entre && !S.f[m + i] && !trace.d && t > q[1].a + 2.6 && entres(q[1])) gagner(i); }); }
      if (t >= DU() - .02) return finir(); peindre(); img = requestAnimationFrame(() => vue(n));
    }
    /* Trois buts qui se jugent sur les gestes : entrer au bon instant, suivre le thème, faire grandir. */
    const a_t = (k, q) => etat(G.findIndex(g => g[0] === k), q);
    const entres = o => { for (let q = 3; q < o.a - 1.8; q += .5) if (o.entre.some(k => a_t(k, q)) || !a_t("violons", q)) return false; return o.entre.every(k => a_t(k, o.a + 2.4)); };
    const suivi = o => o.suivre.every(([a, b, c]) => { let n = 0, ok = 0; for (let q = a; q < b; q += .1) { n++; if (o.camps[c].every(k => a_t(k, q)) && !o.camps[1 - c].some(k => a_t(k, q))) ok++; } return ok / n > .55; });
    const grandi = T => { const Z = []; for (let q = 0; q < DU(); q += .5) Z.push(compte(T, q)); return Z[0] > 0 && Z[0] <= 2 && Z[Z.length - 2] === G.filter((_, i) => present(i)).length && Z.every((v, i) => !i || v >= Z[i - 1] - 1); };
    function finir() {
      const T = trace, moi = !rejoue; let mot = moi ? "Fini. Réécoute ta version, ou recommence autrement." : "C'était ta version. Compare avec tout l'orchestre.";
      if (moi && !T.d) { S.r[m] = { i: T.i, g: T.g }; garder(); M[m].m.forEach((q, i) => { if (!S.f[m + i] && (q[1] === "grandir" && grandi(T) || q[1].suivre && suivi(q[1]))) { mot = q[2]; S.f[m + i] = 1; garder(); } }); }
      const suite = moi && M[m].m.every(q => Array.isArray(q[1])) && M[m].m.some((_, i) => !S.f[m + i]); arreter(); trace = T; buts(); rangs(); if (suite) return partir(0); dit.textContent = mot;
    }

    z.querySelector(".gr-moments").onclick = e => { const b = e.target.closest("button"); if (b) choisir(b.dataset.m); };
    $(".gr-oeuvres").onclick = e => { const b = e.target.closest("button"); if (b && b.dataset.o !== OE(m)) choisir(P[b.dataset.o].ms[0]); }; go.onclick = () => joue || go.textContent === "Arrêter" ? (arreter(), trace = null, dit.textContent = M[m].dit, peindre()) : partir(0);
    $(".gr-tous").onclick = () => { G.forEach((_, i) => basculer(i, 1)); if (!joue) partir(0); }; $(".gr-moi").onclick = () => partir(0, S.r[m]);
    cv.onclick = e => { if (!PH) return; const r = cv.getBoundingClientRect(), [a, b, l, h] = cadre(), u = (e.clientX - r.left - a) / l * 1400, w = (e.clientY - r.top - b) / h * 934; let q = -1, best = 90; for (let i = 0; i < NG; i++) { const k = PH[2]; if (k && dedans(G[i][0], u, w)) { q = i; best = 0; break; } const s = Math.hypot(u - G[i][2], w - G[i][3]); if (s < best) { best = s; q = i; } } if (q >= 0) basculer(q); };
    let PX = null; const dedans = (g, u, w) => { if (!PX) return false; const i = ORDRE.indexOf(g), X = Math.floor(u / 1400 * 480), Yy = Math.floor(w / 934 * PX.h); return X >= 0 && X < 480 && Yy >= 0 && Yy < PX.h && PX.d[((i * PX.h + Yy) * 480 + X) * 4 + 3] > 110; };
    /* Un calque par groupe, fabriqué quand il sert : la photo allumée, découpée au contour. */
    function calque(g) { if (LU[g] || !PH) return LU[g]; const hc = PH[2].height / ORDRE.length, l = PH[1].width, h = PH[1].height, c = document.createElement("canvas"), q = c.getContext("2d"); c.width = l; c.height = h; q.drawImage(PH[2], 0, ORDRE.indexOf(g) * hc, 480, hc, 0, 0, l, h); q.globalCompositeOperation = "source-in"; q.drawImage(PH[1], 0, 0); return LU[g] = c; }
    Promise.all(["eteint.jpg", "allume.jpg", "contours.png"].map(f => image("espace/grandir/" + f))).then(L => { const c = document.createElement("canvas"), q = c.getContext("2d"); c.width = 480; c.height = L[2].height; q.drawImage(L[2], 0, 0); PX = { h: L[2].height / ORDRE.length, d: q.getImageData(0, 0, 480, L[2].height).data }; PH = L; if (la()) peindre(); }).catch(() => {});
    const pret = fetch(base + "grandir.json").then(r => r.ok ? r.json() : Promise.reject(new Error("grandir"))).then(j => { E = j; if (la()) { parts(); rangs(); } }); pret.catch(() => {});
    if (window.ResizeObserver) new ResizeObserver(() => la() && taille()).observe(cv.parentNode); K.quitter(arreter); choisir(S.m && M[S.m] ? S.m : "a"); taille(); requestAnimationFrame(() => la() && taille());
  }
  return { monter };
})();
