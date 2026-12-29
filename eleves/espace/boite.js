/* « Fabrique un rythme » (29/12/2026, « les jeux de soi-disant création sont à revoir », puis « c'est pas les bons sons pour les différents rythmes ! Avec toutes les percus
   qu'on a, il faut pouvoir accorder à chaque genre ses propres sons, et la grille temporelle doit être plus précise ») : une mesure de quatorze genres, avec la force et le placement
   de chaque coup (boite_rythmes.js). Chaque genre a ses huit instruments à lui (SONS), rangés par rôle : le même rythme peut donc se jouer avec les sons d'un autre.
   La grille compte en quarante-huitièmes de temps ; on la montre par 3, 4 ou 8 cases. On cherche le signe du genre, on l'enlève, puis on écrit le sien.
   Même parti que la toile : du trait nu sur fond noir. Une touche : un coup fort, puis doux, puis rien. */
window.BOITE = (() => {
  const ROUGE = "#FF5638", ACIDE = "#D6FF00", CREME = "#F5F5E9", borne = (v, a, b) => Math.max(a, Math.min(b, v)), T1 = 48, TM = 192, NL = 8;
  /* Les instruments : nom, kit, pièce, volume, place (gauche, droite). Rôles : 0 grave, 1 claquant, 2 sec, 3 continu, 4 ouvert ou secoué, 5 cymbale ou peau aiguë, 6 tambour, 7 cloche. */
  const kit = (k, o = {}) => ["Grosse caisse|kick|.95|0", "Caisse claire|snare|.8|0", "Bord de caisse|rim|.75|-.12", "Charleston|hatc|.5|.28", "Charleston ouvert|hato|.5|.28", "Cymbale|ride|.5|-.3", "Tom|tom|.85|-.25", "Cloche|cow|.5|.35"].map((t, r) => o[r] ? o[r].split("|") : [t.split("|")[0], k, ...t.split("|").slice(1)]);
  const SONS = {
    rock: kit("brute", { 7: "Tambourin|perc|ride|.6|.35" }),
    funk: kit("swirly", { 6: "Conga|perc|tomm|.7|-.3", 7: "Cloche|perc|cow|.5|.35" }),
    disco: kit("batterie", { 2: "Mains|perc|clap|1.1|-.1", 5: "Tambourin|perc|ride|.5|-.3", 6: "Conga|perc|tomm|.6|-.35", 7: "Cloche|perc|cow|.45|.35" }),
    reggae: kit("batterie", { 5: "Shaker|perc|shaker|.6|-.35", 6: "Timbales|latin|timbale|.7|-.3", 7: "Cloche|perc|cow|.45|.35" }),
    bossa: kit("balais", { 1: "Balais|balais|snare|.7|0", 2: "Bord de caisse|batterie|rim|.8|-.12", 4: "Ganzá|bresil|ganza|.2|.4", 6: "Surdo|bresil|surdo|.7|-.2", 7: "Triangle|latin|triangle|.5|.4" }),
    samba: [["Surdo", "bresil", "surdo", ".95", "0"], ["Caixa", "bresil", "caixa", ".38", ".15"], ["Tamborim", "bresil", "tamborim", ".7", "-.4"], ["Ganzá", "bresil", "ganza", ".5", ".45"], ["Pandeiro", "bresil", "platinelles", ".5", "-.2"], ["Cuíca", "bresil", "cuica", ".4", ".3"], ["Pandeiro grave", "bresil", "pouce", ".5", "-.2"], ["Agogô", "bresil", "agogo", ".55", "-.3"]],
    salsa: [["Conga grave", "perc", "tom", ".7", "-.25"], ["Conga claquée", "perc", "tomh", ".55", "-.3"], ["Clave", "latin", "clave", ".85", ".1"], ["Maracas", "latin", "maracas", ".5", ".4"], ["Güiro", "latin", "guiro", ".5", "-.45"], ["Bongo", "latin", "bongo", ".6", ".3"], ["Conga ouverte", "perc", "tomm", ".75", "-.25"], ["Cloche", "latin", "campana", ".5", ".2"]],
    afrobeat: kit("batterie", { 2: "Clave|perc|rim|.6|-.2", 4: "Cabasa|perc|hatc|.55|.4", 5: "Conga aiguë|perc|tomh|.5|-.35", 6: "Conga grave|perc|tom|.65|-.3", 7: "Agogô|latin|agogo|.5|.35" }),
    tabla: [["Tambour grave", "tabla", "kick", ".9", "-.12"], ["Na, au bord", "tabla", "snare", ".75", ".12"], ["Te, étouffé", "tabla", "rim", ".6", ".12"], ["Ke, étouffé", "tabla", "cow", ".55", "-.12"], ["Re, roulé", "tabla", "shaker", ".55", ".12"], ["Na ouvert", "tabla", "ride", ".5", ".12"], ["Tin, qui chante", "tabla", "tom", ".7", ".12"], ["Mains", "perc", "clap", "1.5", "0"]],
    fanfare: [["Grosse caisse", "orchestre", "kick", "1.35", "-.1"], ["Caisse claire", "orchestre", "snare", ".75", ".12"], ["Bord de caisse", "swirly", "rim", ".7", ".12"], ["Tambourin", "perc", "ride", ".5", ".35"], ["Cymbales", "orchestre", "crash", ".45", "-.35"], ["Petite cymbale", "swirly", "hatc", "1.2", "-.2"], ["Toms", "swirly", "tom", ".8", ".25"], ["Cloche", "perc", "cow", ".5", ".35"]],
    swing: kit("jazz", { 3: "Charleston au pied|jazz|hatc|.45|.28", 7: "Balais|balais|snare|.6|.1" }),
    house: kit("club", { 1: "Claquement|club|clap|.8|0", 2: "Bois|club|rim|.6|-.2", 5: "Shaker|club|shaker|.5|-.35", 6: "Conga|perc|tomm|.6|.3" }),
    boombap: kit("hiphop"),
    trap: kit("tr808", { 2: "Claquement|tr808|clap|.6|0", 5: "Maracas|tr808|shaker|.5|-.35" }),
    moi: kit("batterie", { 7: "Cloche|perc|cow|.5|.35" })
  };
  /* volume de chaque genre, réglé sur la mesure (outils/tests/boite.js) ; un limiteur commun retient les empilements */
  const FORCE = { rock: 1.4, funk: 1.8, disco: .95, reggae: 1.7, bossa: 2.3, samba: 1.2, salsa: 1.4, afrobeat: 1, tabla: .9, fanfare: 1.35, swing: 1, house: 1.2, boombap: 1.8, trap: 1.2, moi: 1.1 };
  const g = (r, ...c) => c.map(k => [r, k * 12]), batteur = "Un vrai batteur a joué cette mesure.";
  /* nom, tempo, cases par temps, photo, signe : [ligne, instant], ce qu'on entend, ce qui reste sans lui, page de l'Atlas, qui joue */
  const R = {
    rock: ["Rock", 120, 4, "kinks", g(1, 4, 12), "La caisse claire claque sur les temps 2 et 4. C'est le backbeat, celui sur lequel le public frappe dans ses mains.", "Le tempo est toujours là, mais plus rien ne répond à la grosse caisse.", "rock", batteur + " Le tambourin est à toi."],
    funk: ["Funk", 100, 4, 0, g(1, 1, 5, 7, 9, 13, 15), "Entre ses deux grands coups, la caisse claire murmure. Ces coups presque inaudibles s'appellent des notes fantômes.", "Le rythme devient carré. Ce qui faisait danser, c'étaient les petits coups qu'on entend à peine.", "funk", batteur + " La conga et la cloche sont à toi."],
    disco: ["Disco", 120, 4, "mozartdisco", g(4, 2, 6, 10, 14), "La grosse caisse tombe sur les quatre temps et le charleston s'ouvre exactement entre eux, à contretemps. La house a gardé cette formule.", "Il ne reste qu'une marche : la grosse caisse avance, plus rien ne rebondit.", "disco", "Un vrai batteur a joué la batterie. Les mains et la conga sont écrites."],
    house: ["House", 124, 4, 0, g(0, 0, 4, 8, 12), "La grosse caisse sur chaque temps, sans jamais s'arrêter. À Chicago, au début des années 1980, une machine prend la place du batteur de disco.", "Les aigus flottent. Sans la grosse caisse, il n'y a plus de sol sous les pieds.", "house", "Écrit sur la grille, comme avec une machine."],
    reggae: ["Reggae", 156, 4, "redemption", [[0, 96], [2, 96]], "Rien d'important sur le premier temps. Tout le poids tombe sur le troisième : c'est le one drop.", "Sans ce coup, le charleston tourne dans le vide : on ne sait plus où est la mesure.", "reggae", batteur + " Les timbales servent aux roulements : essaie."],
    bossa: ["Bossa nova", 127, 4, "bossa", g(2, 0, 4, 10), "Le bord de la caisse claire dessine un rythme irrégulier, posé sur une grosse caisse et un charleston très réguliers.", "Tout devient lisse. Le balancement venait de ces trois coups inégalement espacés.", "bossa-nova", "Un vrai batteur, et le ganzá d'un percussionniste brésilien, enregistrés à part."],
    samba: ["Samba", 84, 4, "m-pandeiro", g(0, 4, 12), "Le surdo, le plus gros tambour de l'école de samba, pèse sur les temps 2 et 4. Le premier temps, lui, est léger.", "Les petits coups courent encore, mais la mesure a perdu son poids.", "samba", "Chaque ligne est le jeu d'un vrai percussionniste brésilien. À l'agogô et à la cuíca, le coup doux donne le son grave."],
    salsa: ["Salsa", 95, 4, "cuba", g(2, 0, 3, 6, 10, 12), "Deux morceaux de bois : trois coups, puis deux. C'est la clave. On l'entend à peine, et pourtant tout le monde se cale dessus.", "Chacun joue encore sa partie, mais plus rien ne dit qui est en avance et qui attend.", "salsa", "Écrit d'après les rôles habituels de l'orchestre, sur de vraies percussions. Au güiro, le coup fort est long, le coup doux est court."],
    afrobeat: ["Afrobeat", 114, 4, "fela", g(1, 11, 13, 14), "La caisse claire ne tombe pas sur le quatrième temps : elle l'entoure, juste avant et juste après.", "La fin de la mesure se vide, et la boucle repart sans élan.", "afrobeat", "Un vrai batteur a joué la batterie. La clave, la cabasa et les congas sont écrites."],
    tabla: ["Tabla", 45, 4, 0, g(7, 0, 4, 12), "Le tintal, un cycle indien : ici, chaque case est un temps, et il y en a seize. Les mains frappent trois groupes sur quatre. Au troisième, la main reste ouverte et le tambour grave se tait.", "Le tambour tourne toujours. Retrouve seul le premier temps : c'est ce que fait le public en Inde.", "hindustani", "Écrit : c'est la formule que tout joueur de tabla apprend. Les sons sont ceux d'un vrai tabla."],
    fanfare: ["Fanfare", 99, 4, "orleans", g(0, 0, 3, 6, 8, 11, 14), "La grosse caisse groupe les cases par 3, 3 et 2, deux fois par mesure. C'est la marche des fanfares de La Nouvelle-Orléans.", "La caisse claire roule encore, comme à l'armée. La danse était dans la grosse caisse.", "jazz", "Un vrai batteur a joué cette mesure. On l'entend ici sur une grosse caisse et une caisse claire de défilé."],
    swing: ["Swing", 185, 3, "bigband", [[5, 80], [5, 176]], "Sur la cymbale, un petit coup arrive juste avant le temps. Le temps se partage en trois, pas en deux : long, bref.", "La cymbale marche au pas. Le swing tenait dans ces deux petits coups.", "jazz", batteur + " La grille a trois cases par temps : c'est un rythme ternaire."],
    boombap: ["Rap boom bap", 75, 4, "bronx", g(0, 3, 6, 9), "La caisse claire est fidèle aux temps 2 et 4, la grosse caisse tombe à côté des temps : trois syncopes.", "Il reste un coup grave, un coup sec, et beaucoup de place pour la voix. Mais plus de balancement.", "boom-bap", batteur],
    trap: ["Trap", 140, 8, "boite", [[1, 96], [2, 96]], "Un seul grand coup, sur le troisième temps : la musique paraît deux fois plus lente que ses charlestons, qui roulent par huit.", "On ne sait plus si c'est lent ou rapide. C'est ce coup qui décidait.", "trap", "Écrit sur la grille, comme avec une machine. La grille a huit cases par temps, pour les roulements."],
    moi: ["Page blanche", 100, 4, "boite", [], "Commence par le son le plus grave, écoute, puis ajoute une seule ligne à la fois.", "", "", "Ici, c'est toi qui écris. Choisis les sons du genre que tu veux."]
  };
  const ANCIENS = { batterie: "moi", swirly: "funk", brute: "rock", jazz: "swing", balais: "bossa", perc: "afrobeat", tabla: "tabla", hiphop: "boombap", tr808: "trap", club: "house" }, RYTHME = k => BOITE_R[k] || [];

  /* Un rythme H est une liste de coups [ligne, instant, force, écart] : les buts se lisent dessus, quelle que soit la grille. */
  const force = (H, r, k) => (H.find(q => q[0] === r && q[1] === k) || [0, 0, 0])[2], lignes = H => Array.from({ length: NL }, (_, r) => H.filter(q => q[0] === r).sort((a, b) => a[1] - b[1])), tous = (l, pas, n) => l.length >= n && l.every(q => q[1] % pas === 0) && Array.from({ length: n }, (_, i) => i * pas).every(k => l.some(q => q[1] === k));
  const BUTS = [
    ["Frappe les temps 2 et 4", "La caisse claire ou un son sec, forts sur 2 et 4, muets sur 1 et 3 : le backbeat du rock, de la soul et du rap.", H => [1, 2].some(r => force(H, r, 48) > 55 && force(H, r, 144) > 55) && [1, 2].every(r => force(H, r, 0) < 56 && force(H, r, 96) < 56)],
    ["Fais une syncope", "Un coup fort entre deux temps, puis rien sur la même ligne au temps suivant : l'accent arrive avant l'heure.", H => lignes(H).some((l, r) => [0, 1, 2, 6, 7].includes(r) && l.some(([, k, v]) => { const n = k - k % T1 + T1; return v > 55 && k % T1 && !l.some(q => (q[1] > k && q[1] <= n) || (n === TM && !q[1])); }))],
    ["Vide le premier temps", "Aucun coup dans la première case, et pourtant ça tourne. Il faut au moins cinq coups ailleurs.", H => H.length >= 5 && H.every(q => q[1] >= 6)],
    ["Superpose deux comptes", "Une ligne frappe toutes les trois cases, une autre sur chaque temps : c'est une polyrythmie.", H => { const l = lignes(H); return l.some(x => tous(x, 36, 5) || tous(x, 64, 3) || tous(x, 16, 12)) && l.some(x => tous(x, 48, 4)); }],
    ["Écris un roulement", "Passe à huit cases par temps et serre quatre coups de suite sur la même ligne : des triples croches.", H => lignes(H).some(l => l.some((q, i) => i > 2 && q[1] - l[i - 3][1] === 18))],
    ["Fais balancer", "Passe à trois cases par temps. Sur une ligne, frappe la première et la troisième case d'au moins trois temps, jamais celle du milieu : long, bref.", H => lignes(H).some(l => !l.some(q => q[1] % T1 === 16 || q[1] % T1 === 24) && [0, 1, 2, 3].filter(b => l.some(q => q[1] === b * T1) && l.some(q => q[1] === b * T1 + 32)).length > 2)]
  ];

  function monter(z, K, id, o) {
    let S = K.lire()[id];
    if (!S || !(S.v >= 2)) { const a = S; S = { v: 2, s: "rock", G: {}, f: {}, p: "main" }; if (a && a.g && a.g.some(l => l.length)) { S.s = "moi"; S.G.moi = Array.from({ length: NL }, () => Array(16).fill(0)); a.g.forEach((l, r) => l.forEach(i => { S.G.moi[[0, 1, 3, 6, 7][r]][2 * i] = 85; })); } }   /* le rythme d'avant (huit cases) est gardé, sur la page blanche */
    if (S.v === 2) { S.v = 3; S.D = {}; S.k = ANCIENS[S.k] || 0; Object.keys(S.G).forEach(k => { const B = RYTHME(k); S.G[k] = [].concat(...S.G[k].map((l, r) => l.map((v, i) => { const q = B.find(q => q[0] === r && q[1] === i * 12); return v ? [r, i * 12, v, q ? q[3] : 0] : 0; }).filter(Boolean))); }); }   /* les rythmes sur seize cases deviennent des listes de coups, à la même place */
    if (!R[S.s]) S.s = "rock"; S.D = S.D || {};
    const garder = () => K.garder(id, S), G = () => S.G[S.s] || RYTHME(S.s), cle = H => JSON.stringify(H.map(q => q.slice(0, 3)).sort((a, b) => a[1] - b[1] || a[0] - b[0])), change = () => !!S.G[S.s] && cle(S.G[S.s]) !== cle(RYTHME(S.s));
    const div = () => S.D[S.s] || R[S.s][2], nc = () => 4 * div(), u = () => T1 / div(), son = () => SONS[S.k] ? S.k : S.s, L = () => SONS[son()];
    z.innerHTML = `<div class="bo bt"><div class="bo-styles" role="group" aria-label="Style">${Object.keys(R).map(k => `<button type="button" data-s="${k}">${R[k][0]}</button>`).join("")}</div>
      <div class="bo-tete"><div class="bo-photo"></div><div class="bo-mots"><p class="bo-dit" aria-live="polite"></p></div></div>
      <div class="bo-regle" aria-hidden="true"></div><div class="bo-mur"><canvas aria-hidden="true"></canvas><div class="bo-noms">${Array.from({ length: NL }, (_, r) => `<button type="button" data-m="${r}"></button>`).join("")}</div><div class="bo-cases"></div></div>
      <div class="bo-pads"><div class="bo-ligne"><p></p><button type="button" class="bo-page"></button><button type="button" class="bo-toutes" aria-expanded="false">Autres sons</button></div><div class="bo-touches"></div><small>1 touche\u00a0: fort. 2\u00a0: doux. 3\u00a0: rien.</small></div>
      <div class="bo-go"><button type="button" class="bo-lance" id="ea-lance" data-t="Lancer la boucle">Lancer la boucle</button><button type="button" class="bo-sans" aria-pressed="false">Enlever le signe</button><button type="button" class="bo-refaire"></button></div>
      <div class="bo-reg"><div role="group" aria-label="Grille"><span>Un temps en</span><button type="button" data-g="4">4 cases</button><button type="button" data-g="3">3 cases</button><button type="button" data-g="8">8 cases</button></div>
        <label><span>Tempo</span><b class="bo-bpm"></b><input type="range" min="40" max="200" step="1" aria-label="Tempo, en battements par minute"></label>
        <div role="group" aria-label="Placement"><span>Placement</span><button type="button" data-f="main">Comme joué</button><button type="button" data-f="droit">Sur la grille</button><button type="button" data-f="balance">Balancé</button></div><p class="bo-place" aria-live="polite"></p>
        <div role="group" class="bo-sons" aria-label="Avec les sons de"><span>Avec les sons de</span>${Object.keys(R).map(k => `<button type="button" data-k="${k}">${k === "moi" ? "Studio" : R[k][0]}</button>`).join("")}</div></div>
      <div class="bo-emporte"></div>
      <div class="bo-corps"><section><h2>À réussir</h2><ul class="bo-buts"></ul></section><section class="bo-notion"><h2>Les mots</h2><dl><dt>Temps</dt><dd>Les colonnes les plus claires. C'est là que le pied tape.</dd><dt>Contretemps</dt><dd>Le milieu exact entre deux temps, sous le « et » de « un et deux et ».</dd><dt>Binaire, ternaire</dt><dd>Un temps qui se partage en deux, puis en quatre, est binaire. Un temps qui se partage en trois est ternaire, comme le swing.</dd><dt>Nuance</dt><dd>La force de chaque coup, la hauteur du trait. Un batteur ne frappe jamais deux fois pareil.</dd><dt>Ostinato</dt><dd>Un motif qui se répète sans changer. Ici, chaque ligne en est un.</dd></dl></section></div>
      <p class="im-qui"><b class="bo-joue"></b> Batteurs : Groove MIDI Dataset, Google Magenta, CC BY 4.0. Percussions du Brésil : Brazilian Rhythmic Instruments Dataset (L. S. Maia et d'autres), CC BY 4.0. Congas, claps et percussions de défilé : VCSL, CC0. Clave, güiro, maracas et timbales : MuseScore General, licence MIT. Les autres crédits sont dans « À propos ».</p><p class="th-liens"></p></div>`;
    const $ = s => z.querySelector(s), $$ = s => [...z.querySelectorAll(s)], cv = $("canvas"), x = cv.getContext("2d"), go = $(".bo-lance"), dit = $(".bo-dit"), tempo = $(".bo-reg input");
    let CS = [], PD = [], pg = 0, joue = 0, tour = 0, minut = 0, img = 0, AC = null, bus = null, NN = new Set(), pas = 0, tpas = 0, FILE = [], ligne = 0, sans = 0, toutes = 0, W = 1, H = 1, propre = 1, vu = 0; const muet = new Set(), la = () => document.body.contains(cv);

    const bpm = () => S.b || R[S.s][1], tic = () => 60 / bpm() / T1, signe = q => R[S.s][4].some(s => s[0] === q[0] && s[1] === q[1]);
    /* où tombe un coup, en ticks : comme joué, au milieu exact de sa case, ou balancé (la case du milieu arrive en retard) */
    const ecart = q => S.p === "main" ? q[3] * T1 / 1000 : S.p === "balance" ? (q[1] % 24 === 12 ? 4 : 0) : 0, sonne = q => muet.has(q[0]) || (sans && signe(q)) ? 0 : q[2];
    /* le coup d'une case : celui qui tombe dessus, sinon celui qui se cache dedans (une grille plus fine l'a écrit) */
    const coupDe = (r, i) => { const a = i * u(), D = G().filter(q => q[0] === r && q[1] >= a && q[1] < a + u()); return D.find(q => q[1] === a) || D[0]; };

    /* Sur téléphone, le mur ne montre que les lignes qui servent (au moins trois) : elles sont assez hautes pour le doigt, et tout tient dans l'écran. */
    const tel = () => innerWidth < 860, vues = () => { const g = G(), T0 = Array.from({ length: NL }, (_, r) => r); if (!tel() || toutes) return T0; const V = T0.filter(r => g.some(q => q[0] === r) || r === ligne); for (const r of [0, 1, 3]) if (V.length < 3 && !V.includes(r)) V.push(r); return V.sort((a, b) => a - b); };
    let VU = "";
    function ranger() { const V = vues(), n = V.join() + tel(); if (VU === n) return; VU = n; $$("[data-m]").forEach((b, r) => b.hidden = !V.includes(r)); CS.forEach(b => b.hidden = !V.includes(+b.dataset.l)); $(".bo-mur").style.height = tel() ? V.length * (innerHeight < 720 ? (V.length > 5 ? 20 : 29) : V.length > 6 ? 27 : V.length > 5 ? 34 : 40) + 4 + "px" : ""; const t = $(".bo-toutes"); t.textContent = toutes ? "Moins de sons" : "Autres sons"; t.setAttribute("aria-expanded", !!toutes); t.hidden = !toutes && V.length === NL; taille(); }

    /* La grille : 3, 4 ou 8 cases par temps. Au-dessus, on compte comme en classe : 1 et 2 et 3 et 4 et. Sur téléphone, seize touches au plus : une page pour deux temps. */
    const compte = i => { const d = div(), b = i % d; return !b ? i / d + 1 : d % 2 ? "." : b === d / 2 ? "et" : d === 8 && b % 2 ? "" : "."; }, npp = () => nc() > 16 ? 16 : nc();
    function batir() {
      const n = nc(), m = npp(); pg = 0; $(".bo-cases").innerHTML = Array.from({ length: NL * n }, (_, i) => `<button type="button" tabindex="${i % n ? -1 : 0}" data-l="${Math.floor(i / n)}" data-c="${i % n}"></button>`).join(""); $(".bo-cases").style.gridTemplateColumns = `repeat(${n}, 1fr)`;
      const R0 = $(".bo-regle"); R0.style.gridTemplateColumns = `repeat(${n}, 1fr)`; R0.innerHTML = Array.from({ length: n }, (_, i) => `<span${i % div() ? "" : ' class="t"'}>${compte(i)}</span>`).join("");
      const T = $(".bo-touches"); T.dataset.d = div(); T.innerHTML = Array.from({ length: m }, (_, i) => `<button type="button" data-p="${i}"></button>`).join(""); CS = $$(".bo-cases button"); PD = $$("[data-p]"); VU = "";
      CS.forEach(b => b.onclick = () => { if (tel()) { ligne = +b.dataset.l; return cases(); } toucher(+b.dataset.l, +b.dataset.c); }); PD.forEach((b, i) => b.onclick = () => toucher(ligne, pg * m + i));
      CS.forEach(b => b.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: n, ArrowUp: -n }[e.key]; if (!d) return; const c = CS[CS.indexOf(b) + d]; if (c) { e.preventDefault(); c.focus(); } });
      $$("[data-g]").forEach(b => b.setAttribute("aria-pressed", +b.dataset.g === div()));
    }

    /* ---------- Dessiner : un trait par coup, haut comme sa force, posé là où il tombe vraiment ---------- */
    function taille() { const r = cv.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1); W = r.width; H = r.height; cv.width = Math.round(W * d); cv.height = Math.round(H * d); x.setTransform(d, 0, 0, d, 0, 0); peindre(); }
    function peindre() {
      const V = vues(), nl = V.length, n = nc(), d = div(), hl = H / nl, wc = W / n, t = joue && AC ? AC.currentTime - (AC.outputLatency || AC.baseLatency || 0) : 0; let c = -1; for (const f of FILE) if (f[1] <= t) c = Math.min(TM, f[0] + (t - f[1]) / tic());
      x.fillStyle = "#11110F"; x.fillRect(0, 0, W, H); x.fillStyle = "#24241f"; for (let b = 0; b < 4; b++) x.fillRect(b * d * wc, 0, wc, H); x.fillStyle = "#3a3a34"; for (let r = 1; r < nl; r++) x.fillRect(0, Math.round(r * hl), W, 1); for (let i = 1; i < n; i++) if (d < 8 || wc > 14 || i % 2 === 0) x.fillRect(Math.round(i * wc), 0, i % d ? 1 : 2, H);
      if (tel()) { x.fillStyle = "rgba(143,160,255,.28)"; x.fillRect(0, V.indexOf(ligne) * hl, W, hl); if (n > 16) { x.fillStyle = "#8fa0ff"; x.fillRect(pg * W / 2, H - 4, W / 2, 4); } }
      const l = borne(wc * .2, 3, 11); for (const q of G()) { const m = V.indexOf(q[0]); if (m < 0) continue; const s = sonne(q), h = (.16 + .7 * q[2] / 100) * hl, X = (q[1] + ecart(q)) / TM * W + wc / 2, Y = m * hl + (hl - h) / 2, ici = c >= q[1] && c < q[1] + 9; x.fillStyle = !s ? "#55554c" : ici ? CREME : signe(q) ? ROUGE : ACIDE; if (!s) x.fillRect(X - 1, Y, 2, h); else if (ici) x.fillRect(X - l, Y, 2 * l, h); else x.fillRect(X - l / 2, Y, l, h); }
      if (c >= 0) { x.fillStyle = CREME; x.fillRect((c / TM * W + wc / 2) % W - 1, 0, 2, H); const i = Math.floor(c / u()) - pg * npp(); if (vu !== i) { if (PD[vu]) PD[vu].classList.remove("joue"); if (PD[i]) PD[i].classList.add("joue"); vu = i; } }
    }
    function cases() {
      const g = G(), n = v => !v ? "rien" : v > 55 ? "coup fort" : "coup doux", N = L(), d = div(), m = npp(), ou = (r, i, q) => `${N[r][0]}, temps ${Math.floor(i / d) + 1}, case ${i % d + 1} : ${n(q && q[2])}`;
      CS.forEach(b => { const r = +b.dataset.l, i = +b.dataset.c, t = ou(r, i, coupDe(r, i)); if (b.getAttribute("aria-label") !== t) b.setAttribute("aria-label", t); });
      PD.forEach((b, j) => { const i = pg * m + j, q = coupDe(ligne, i); b.className = q ? (q[2] > 55 ? "fort" : "doux") + (signe(q) ? " signe" : "") : ""; b.classList.toggle("t", i % d === 0); b.textContent = compte(i); b.setAttribute("aria-label", ou(ligne, i, q)); }); vu = -1; $(".bo-pads p").textContent = N[ligne][0];
      const P = $(".bo-page"); P.hidden = nc() <= 16; P.parentNode.classList.toggle("deux", !P.hidden); P.textContent = pg ? "Temps 1 et 2" : "Temps 3 et 4";
      $$("[data-m]").forEach((b, r) => { if (b.textContent !== N[r][0]) { b.textContent = N[r][0]; b.setAttribute("aria-label", N[r][0] + " : faire taire"); } b.setAttribute("aria-pressed", muet.has(r)); b.classList.toggle("ici", r === ligne); b.classList.toggle("vide", !g.some(q => q[0] === r)); }); $(".bo-refaire").hidden = !change(); $(".bo-refaire").textContent = S.s === "moi" ? "Tout effacer" : "Revenir au modèle"; $(".bo-sans").hidden = !R[S.s][4].length; $(".bo-sans").textContent = sans ? "Remettre le signe" : "Enlever le signe"; $(".bo-sans").setAttribute("aria-pressed", !!sans); ranger(); peindre();
    }
    function buts() { $(".bo-buts").innerHTML = BUTS.map(([t, d], i) => `<li class="${S.f[i] ? "ok" : ""}"><b>${t}</b><span>${d}</span></li>`).join(""); }
    function reglages() {
      tempo.value = bpm(); $(".bo-bpm").textContent = bpm(); $$("[data-k]").forEach(b => b.setAttribute("aria-pressed", b.dataset.k === son())); $$("[data-f]").forEach(b => b.setAttribute("aria-pressed", b.dataset.f === S.p));
      const Q = RYTHME(S.s).filter(q => q[3]), m = Q.length ? Math.round(Q.reduce((a, q) => a + Math.abs(q[3]), 0) / Q.length * 60 / bpm()) : 0; $(".bo-place").textContent = S.p === "droit" ? "Chaque coup tombe au milieu exact de sa case, comme une machine." : S.p === "balance" ? "Une case sur deux arrive en retard : le temps se partage en trois, comme dans le jazz." : m > 5 ? `Les coups joués s'écartent de la grille de ${m} millièmes de seconde en moyenne. Regarde les traits : ils ne sont pas au milieu des cases.` : m ? "Ce batteur est presque une horloge : ses coups tombent à quelques millièmes de seconde de la grille." : "Ici, personne n'a joué : tout est déjà sur la grille.";
      $(".bo-joue").textContent = R[S.s][8];
    }
    function style(k) {
      if (k) { S.s = k; S.b = S.k = 0; garder(); } sans = toutes = 0; propre = 1; muet.clear(); const q = R[S.s]; $$("[data-s]").forEach(b => b.setAttribute("aria-pressed", b.dataset.s === S.s)); { const f = $(".bo-styles"), b = f.querySelector("[aria-pressed=true]"); f.scrollLeft = b.offsetLeft - f.offsetLeft - (f.clientWidth - b.offsetWidth) / 2; } dit.textContent = q[5];
      const f = q[3] && o.photo ? o.photo(q[3]) : ""; $(".bo-photo").innerHTML = f; $(".bo-tete").classList.toggle("nue", !f); $(".th-liens").innerHTML = o.liens(q[7], q[0]).map(([h, t]) => `<a href="${h}">${t}</a>`).join(""); if (!G().some(c => c[0] === ligne)) ligne = G().length ? Math.min(...G().map(c => c[0])) : 0; batir(); cases(); reglages(); if (joue) { table(); charger(); }
    }

    /* ---------- Jouer : les coups sont programmés un cinquième de seconde à l'avance, on peut tout changer pendant que ça tourne ---------- */
    const charger = () => { const M = {}; L().forEach(l => { (M[l[1]] = M[l[1]] || []).push(l[2]); }); return Promise.all(Object.keys(M).map(k => RC.batterie(k, M[k]))); }, pret = () => L().some(l => (RC.tamb[l[1]] || {})[l[2]]);
    function coup(A, sortie, r, t, v, garde) {
      const [, k, p, vol, pan] = L()[r], e = (RC.tamb[k] || {})[p]; if (!e) return; const fort = v > 55, b = fort ? (Math.random() < .5 && e.y) || e.x || e.m : e.m || e.x; if (!b) return;
      const s = A.createBufferSource(), g = A.createGain(); s.buffer = b; s.playbackRate.value = .988 + Math.random() * .024; g.gain.value = vol * (fort ? .42 + .58 * v / 100 : .18 + v / 100); let q = g; if (+pan && A.createStereoPanner) { q = A.createStereoPanner(); q.pan.value = +pan; g.connect(q); } s.connect(g); q.connect(sortie); s.start(Math.max(0, t));
      if (garde) { const n = { s, g, p, t }; NN.add(n); s.onended = () => NN.delete(n); if (p === "hatc") NN.forEach(k => { if (k.p === "hato" && k.t < t) { k.g.gain.setTargetAtTime(0, t, .02); } }); }   /* le charleston fermé coupe l'ouvert, comme au pied */
    }
    function avancer(n) {
      if (n !== tour) return; if (!la()) return arreter(); const Q = {}; G().forEach(q => { (Q[q[1]] = Q[q[1]] || []).push(q); });
      while (tpas < AC.currentTime + .2) {
        (Q[pas] || []).forEach(q => { const v = sonne(q); if (v) coup(AC, bus, q[0], Math.max(AC.currentTime, tpas + ecart(q) * tic()), v, 1); }); if (pas % 12 === 0) { FILE.push([pas, tpas]); if (FILE.length > 40) FILE.shift(); }
        if (pas === TM - 1) { if (!propre && !sans && !muet.size) gagner(G()); propre = 0; } tpas += tic(); pas = (pas + 1) % TM;
      }
    }
    function gagner(g) { if (!change()) return; BUTS.forEach((b, i) => { if (S.f[i] || !b[2](g)) return; S.f[i] = 1; garder(); dit.textContent = b[0] + " : réussi. " + b[1]; buts(); }); }
    function table() { if (!bus || bus.context !== AC) { const l = AC.createDynamicsCompressor(), g = AC.createGain(); bus = AC.createGain(); l.threshold.value = -9; l.knee.value = 0; l.ratio.value = 20; l.attack.value = .002; l.release.value = .08; g.gain.value = .86; bus.connect(l); l.connect(g); g.connect(K.sortie()); } bus.gain.setTargetAtTime(1.15 * FORCE[S.k ? son() : S.s], AC.currentTime, .01); }
    async function lancer() {
      const n = ++tour; AC = K.audio(); K.deverrouiller(); go.textContent = "Arrêter"; go.setAttribute("aria-busy", "true"); await charger(); if (n !== tour || !la()) return; go.removeAttribute("aria-busy");
      if (!pret()) { arreter(); dit.textContent = "Le son n'est pas arrivé. Vérifie la connexion et réessaie."; return; }
      table(); joue = 1; pas = 0; propre = 1; FILE = []; tpas = AC.currentTime + .12; clearInterval(minut); avancer(n); propre = 0; minut = setInterval(() => avancer(n), 45); let der = 0; (function vue(t) { if (n !== tour || !la()) return; if (!(t - der < 30)) { der = t || 0; peindre(); } img = requestAnimationFrame(vue); })();
    }
    function arreter() { tour++; joue = 0; clearInterval(minut); cancelAnimationFrame(img); go.textContent = go.dataset.t; go.removeAttribute("aria-busy"); if (AC) NN.forEach(k => { try { k.g.gain.setTargetAtTime(0, AC.currentTime, .015); k.s.stop(AC.currentTime + .1); } catch (_) {} }); NN.clear(); FILE = []; PD.forEach(b => b.classList.remove("joue")); if (la()) peindre(); }

    async function toucher(r, i) {
      const q = coupDe(r, i), k = q ? q[1] : i * u(), v = q ? (q[2] > 55 ? 36 : 0) : 85, B = RYTHME(S.s), m = B.filter(b => b[1] === k), e = q ? q[3] : (m.find(b => b[0] === r) || [0, 0, 0, m.length ? Math.round(m.reduce((a, b) => a + b[3], 0) / m.length) : 0])[3];
      S.G[S.s] = G().filter(c => c !== q).map(c => c.slice()).concat(v ? [[r, k, v, e]] : []); garder(); ligne = r; muet.delete(r); propre = 1; cases();
      if (v && !joue) { AC = K.audio(); K.deverrouiller(); await charger(); if (!la() || joue) return; table(); coup(AC, bus, r, AC.currentTime + .01, v, 1); }
    }
    $$("[data-m]").forEach((b, r) => b.onclick = () => { if (tel() && r !== ligne) { ligne = r; return cases(); } muet.has(r) ? muet.delete(r) : muet.add(r); cases(); });
    $$("[data-s]").forEach(b => b.onclick = () => style(b.dataset.s)); $$("[data-k]").forEach(b => b.onclick = () => { S.k = b.dataset.k === S.s ? 0 : b.dataset.k; garder(); reglages(); cases(); charger().then(() => { if (joue) table(); }); }); $$("[data-f]").forEach(b => b.onclick = () => { S.p = b.dataset.f; garder(); reglages(); cases(); });
    $$("[data-g]").forEach(b => b.onclick = () => { S.D[S.s] = +b.dataset.g; garder(); batir(); cases(); });
    $(".bo-toutes").onclick = () => { toutes = toutes ? 0 : 1; cases(); }; $(".bo-page").onclick = () => { pg = pg ? 0 : 1; cases(); };
    tempo.oninput = () => { S.b = +tempo.value; reglages(); }; tempo.onchange = garder; go.onclick = () => go.textContent === "Arrêter" ? arreter() : lancer();
    $(".bo-sans").onclick = () => { sans = sans ? 0 : 1; dit.textContent = R[S.s][sans ? 6 : 5]; cases(); if (!joue) lancer(); }; $(".bo-refaire").onclick = () => { delete S.G[S.s]; garder(); cases(); };
    EMPORTER.monter($(".bo-emporte"), { nom: () => "Rythme : " + R[S.s][0], fichier: "mon-rythme", audio: () => { const a = K.audio(); K.deverrouiller(); return a; }, pret: charger, vide: () => !G().length, duree: () => 2 * TM * tic(), jouer: (A, s, t) => { for (let m = 0; m < 2; m++) G().forEach(q => { const v = sonne(q); if (v) coup(A, s, q[0], t + (m * TM + q[1] + ecart(q)) * tic(), v); }); } });
    if (window.ResizeObserver) new ResizeObserver(() => { if (la()) { VU = ""; ranger(); } }).observe(cv.parentNode); K.quitter(arreter); buts(); style(); requestAnimationFrame(() => la() && taille());
    return { S, arreter };
  }
  return { monter, R, SONS };
})();
