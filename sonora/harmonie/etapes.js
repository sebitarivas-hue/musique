// Le chemin de l'harmonie : douze étapes, de deux notes à la musique d'aujourd'hui. Données seulement (textes, sons, questions) : testé dans Node.
// Chaque étape : une idée, un enregistrement réel, un essai au clavier, une histoire datée, trois questions d'oreille, des liens.
import * as H from "./theorie.js?v=62619fb928";

// ---- petites phrases musicales : { t, duree, notes } en secondes
const suite = (notes, d = 0.42) => notes.map((n, i) => ({ t: i * d, duree: d * 0.96, notes: [].concat(n) }));
const tenu = (notes, duree = 1.9) => [{ t: 0, duree, notes }];
const apres = (a, b, silence = 0.15) => { const fin = Math.max(...a.map(e => e.t + e.duree)) + silence; return [...a, ...b.map(e => ({ ...e, t: e.t + fin }))]; };
const accords = (l, d = 1.05) => l.map((n, i) => ({ t: i * d, duree: d * 0.97, notes: n }));
const tr = (l, k) => l.map(x => Array.isArray(x) ? tr(x, k) : x + k);
const DO = [48, 55, 60, 64], FA = [53, 57, 60, 65], SOL = [55, 59, 62, 67], LAm = [57, 60, 64, 69];
const tirer = (l, h) => l[Math.floor(h() * l.length)];
const AIR = [62, 64, 65, 67, 65, 64, 62];
const contre = AIR.map((n, i) => ({ t: i * 0.45, duree: 0.43, notes: [n, [62, 60, 57, 55, 57, 60, 62][i] - (i === 0 || i === 6 ? 12 : 0)] }));
const bourdon = l => { const s = suite(l, 0.45); return [{ t: 0, duree: l.length * 0.45, notes: [50] }, ...s]; };
const quintes = l => l.map((n, i) => ({ t: i * 0.45, duree: 0.43, notes: [n - 7, n] }));
const grille = (id, ton = 0, d = 0.95) => H.voicing(H.accordsProgression(H.PROGRESSIONS.find(p => p.id === id), H.TONIQUES[ton])).map((v, i) => ({ t: i * d, duree: d * 0.97, notes: [v.basse, ...v.voix] }));
const DO7 = [48, 58, 64, 67], FA7 = [53, 57, 63, 69], SOL7 = [55, 59, 65, 67];
const mode = (id, fond = 50) => [{ t: 0, duree: 8 * 0.36 + 0.4, notes: [fond] }, ...suite([...H.MODES[id].pas, 12].map(p => fond + 12 + p), 0.36)];

export const CHAPITRES = [
  { titre: "Ensemble", texte: "Ce qui se passe quand deux sons se rencontrent." },
  { titre: "L'accord", texte: "Empiler des notes, et changer la couleur." },
  { titre: "Le voyage", texte: "Enchaîner des accords pour partir et revenir." },
  { titre: "Les couleurs", texte: "D'autres gammes, d'autres maisons." },
];

export const ETAPES = [
  { id: "deux-notes", ch: 0, titre: "Deux notes ensemble", photo: "photos/corde",
    idee: "Quand deux notes sonnent en même temps, elles peuvent se fondre ou frotter.",
    ecoute: [["consonance", "Consonance, dissonance, puis consonance", "chœur, VocalSet, Northwestern University"], ["octave", "L'octave : do grave, do aigu, puis ensemble", "chœur, VocalSet, Northwestern University"], ["quinte", "La quinte : do, sol, puis ensemble", "chœur, VocalSet, Northwestern University"]],
    guide: "Au milieu, l'air se met à vibrer : les notes sont trop proches et se gênent. À la fin, tout se calme.",
    comprendre: ["Deux notes qui se fondent forment une consonance. Deux notes qui frottent forment une dissonance.", "Une dissonance n'est pas une faute. Elle crée une tension, et la musique avance grâce à elle, comme une histoire avance grâce à un problème à résoudre."],
    essai: "Compare ces cinq couples de notes, toujours à partir du même do.",
    manip: [["Do et do", tenu([48, 60]), "L'octave. Les deux notes se ressemblent tant qu'elles portent le même nom."], ["Do et sol", tenu([48, 55]), "La quinte. Très stable, presque vide."], ["Do et mi", tenu([60, 64]), "La tierce. Douce et pleine : c'est elle qui fera la couleur des accords."], ["Do et fa dièse", tenu([60, 66]), "Le triton. Instable, il veut bouger."], ["Do et ré bémol", tenu([60, 61]), "La seconde mineure. Le frottement le plus serré du clavier.", "re-bemol"]],
    histoire: ["Vers 530 avant notre ère", "On raconte que Pythagore, en Grèce, a comparé des cordes tendues. Une corde coupée en deux donne l'octave. Coupée aux deux tiers, elle donne la quinte. Le récit a été écrit bien après lui, mais l'idée a marqué l'Europe pendant deux mille ans : derrière un bel accord, il y a un rapport de nombres simples."],
    question: h => { const c = h() < 0.5, k = c ? tirer([7, 12, 4, 9], h) : tirer([1, 6, 11, 13], h), f = 54 + Math.floor(h() * 8); return { texte: "Ces deux notes se fondent ou frottent ?", son: tenu([f, f + k]), choix: ["Elles se fondent", "Elles frottent"], bonne: c ? 0 : 1, retour: c ? "Une consonance : le son est calme." : "Une dissonance : le son est tendu." }; },
    fiche: ["maths", "Musique et mathématiques"], atlas: ["western-classical", "Tradition classique occidentale"], jeu: ["../../eleves/index.html#ludo-dissonance", "Jouer à consonance ou dissonance"] },

  { id: "a-plusieurs", ch: 0, titre: "Chanter à plusieurs", photo: "photos/organum",
    idee: "Avant les accords, il y a eu des voix qu'on ajoute à une mélodie.",
    ecoute: [["organum", "Une voix seule, puis la même doublée à la quinte", "Quatuor vocal Cantoría"], ["bourdon", "Une mélodie chantée sur un bourdon", "Quatuor vocal Cantoría"]],
    guide: "La mélodie ne change pas. C'est ce qu'on place dessous qui change toute la couleur.",
    comprendre: ["Le bourdon est une note tenue sans bouger sous la mélodie. L'organum ajoute une deuxième voix qui suit la première.", "Quand une voix monte pendant que l'autre descend, chacune garde sa liberté. Toute l'harmonie européenne est née de ce jeu entre des lignes."],
    essai: "La même mélodie de sept notes, de quatre façons.",
    manip: [["Seule", suite(AIR, 0.45), "Une seule ligne : c'est une monodie."], ["Avec un bourdon", bourdon(AIR), "Le ré grave ne bouge pas. Certaines notes se posent dessus, d'autres frottent."], ["Doublée à la quinte", quintes(AIR), "Les deux voix montent et descendent ensemble, toujours à la même distance."], ["En sens contraire", contre, "Une voix monte quand l'autre descend."]],
    histoire: ["Vers 1200", "À Paris, pendant qu'on construit Notre-Dame, Léonin puis Pérotin écrivent des musiques à deux, trois et même quatre voix. Le Viderunt omnes de Pérotin aurait résonné à Noël 1198. L'harmonie n'a pourtant pas un seul lieu de naissance : les Aka en Afrique centrale et les chanteurs de Géorgie ont construit leurs propres façons de chanter ensemble."],
    question: h => { const k = Math.floor(h() * 3), l = tr(AIR.slice(0, 5), Math.floor(h() * 5) - 2); return { texte: "Qu'entends-tu avec la mélodie ?", son: [suite(l, 0.45), [{ t: 0, duree: 2.25, notes: [l[0] - 12] }, ...suite(l, 0.45)], quintes(l)][k], choix: ["Rien, elle est seule", "Un bourdon", "Une voix à la quinte"], bonne: k, retour: ["Une seule ligne, sans accompagnement.", "Une note grave reste tenue du début à la fin.", "La deuxième voix suit la première pas à pas."][k] }; },
    fiche: ["plans", "Monodie, polyphonie et plans sonores"], atlas: ["ecole-notre-dame", "L'école de Notre-Dame"], jeu: ["../../eleves/index.html#ludo-jeu-organum", "Jouer avec l'organum"] },

  { id: "la-gamme", ch: 0, titre: "La gamme et sa maison", photo: "photos/guido",
    idee: "Une gamme est une échelle de notes. L'une d'elles est la maison : on a envie d'y revenir.",
    ecoute: [["gamme-majeure", "La gamme de do majeur, puis son arpège", "soprano, VocalSet, Northwestern University"], ["hexacorde", "Ut, ré, mi, fa, sol, la, montés puis descendus", "chanteuse, VocalSet, Northwestern University"]],
    guide: "Écoute la dernière note. Tout le monde sent que c'est fini, sans l'avoir appris.",
    comprendre: ["La note maison s'appelle la tonique. En do majeur, c'est do.", "Les marches de l'échelle n'ont pas toutes la même hauteur. Entre mi et fa, puis entre si et do, il n'y a qu'un demi-ton. C'est pour cela que le si semble tirer vers le do : on l'appelle la note sensible."],
    essai: "Écoute la deuxième proposition et attends un peu : la fin te manque.",
    manip: [["Do majeur", suite([60, 62, 64, 65, 67, 69, 71, 72]), "Tu pars de la maison et tu y reviens, une octave plus haut."], ["Arrêtée sur si", suite([60, 62, 64, 65, 67, 69, 71]), "La sensible reste en l'air. Joue toi-même le do aigu sur le clavier."], ["La mineur", suite([57, 59, 60, 62, 64, 65, 67, 69]), "Les mêmes touches blanches, mais la maison a changé : c'est la."], ["Cinq notes", suite([60, 62, 64, 67, 69, 72]), "La gamme pentatonique. Sans demi-ton, presque rien ne frotte."]],
    histoire: ["Vers 1026", "Le moine Guido d'Arezzo cherche comment apprendre un chant plus vite. Il prend le début de chaque vers d'un hymne : ut, ré, mi, fa, sol, la. Le si arrive bien plus tard, et ut devient do au XVIIe siècle. Tu utilises encore son invention à chaque cours."],
    question: h => { const fini = h() < 0.5, k = Math.floor(h() * 6) - 2, l = tirer([[60, 64, 67, 65, 62], [67, 65, 64, 62], [60, 62, 64, 65, 62, 59]], h); return { texte: "La mélodie est-elle rentrée à la maison ?", son: apres(tenu(tr([48, 55, 64], k), 1.1), suite(tr([...l, fini ? 60 : tirer([62, 59, 65], h)], k), 0.4)), choix: ["Oui, c'est fini", "Non, il manque la fin"], bonne: fini ? 0 : 1, retour: fini ? "La dernière note est la tonique." : "La mélodie s'arrête en chemin, sur une autre note que la tonique." }; },
    fiche: ["gammes", "Gammes et modes"], atlas: ["guido-d-arezzo", "Guido d'Arezzo"], jeu: ["../../eleves/index.html#ludo-monte-descend", "Jouer à ça monte ou ça descend"] },

  { id: "l-accord", ch: 1, titre: "Trois notes : l'accord", photo: "jeux/clavier",
    idee: "Une note, on en saute une, une autre, on en saute une, une autre : voilà un accord.",
    ecoute: [["quatre-voix", "Basses, ténors, altos, sopranos, puis tout le chœur : Bruckner, Locus iste", "Chœur Anton Bruckner de Barcelone"]],
    guide: "Chaque pupitre chante une ligne simple. Quand les quatre se réunissent, l'accord apparaît.",
    comprendre: ["Do, mi, sol : la note du bas donne son nom à l'accord, c'est la fondamentale. Celle du milieu est la tierce, celle du haut la quinte.", "On peut jouer les notes ensemble, c'est l'accord plaqué, ou l'une après l'autre, c'est l'arpège. On peut aussi changer celle qui est en bas : l'accord garde son nom, il est renversé."],
    essai: "Construis l'accord de do étage par étage.",
    manip: [["La fondamentale", tenu([60]), "Do. Elle porte l'accord."], ["Plus la quinte", tenu([60, 67]), "Do et sol. Solide, mais on ne sait pas encore si c'est clair ou sombre."], ["Plus la tierce", tenu([60, 64, 67]), "Do, mi, sol. L'accord est complet."], ["En arpège", suite([60, 64, 67, 72, 67, 64, 60], 0.3), "Les mêmes notes, l'une après l'autre."], ["Renversé", tenu([64, 67, 72]), "Mi est passé en bas. C'est toujours do majeur, avec un appui plus léger."]],
    histoire: ["1558", "À Venise, Gioseffo Zarlino explique la tierce par des nombres simples, comme on le faisait déjà pour la quinte et l'octave, et met l'accord de trois sons au cœur de ses Istitutioni harmoniche. Au Moyen Âge, on évitait encore la tierce à la fin d'un morceau. Les musiciens, eux, la chantaient déjà depuis longtemps : la théorie arrive souvent après l'oreille."],
    question: h => { const k = Math.floor(h() * 3), f = 55 + Math.floor(h() * 8), a = [f, f + 4, f + 7]; return { texte: "Comment les notes sont-elles jouées ?", son: [tenu(a), suite([...a, f + 12], 0.32), tenu([f, f + 7])][k], choix: ["Accord plaqué", "Arpège", "Deux notes seulement"], bonne: k, retour: ["Trois notes au même instant.", "Les notes de l'accord arrivent l'une après l'autre.", "Fondamentale et quinte : il manque la tierce."][k] }; },
    fiche: ["gammes", "Gammes et modes"], atlas: ["renaissance", "La Renaissance"], jeu: ["#explorer", "Voir tous les accords d'une gamme"] },

  { id: "majeur-mineur", ch: 1, titre: "Majeur, mineur", photo: "photos/erlkonig",
    idee: "Baisse une seule note d'une seule touche, et tout change de lumière.",
    ecoute: [["accords", "Accord majeur, puis mineur, deux fois", "chœur, VocalSet, Northwestern University"]],
    guide: "Fixe ton attention sur la voix du milieu. C'est la seule qui descend.",
    comprendre: ["Tout se joue sur la tierce. Quatre demi-tons au-dessus de la fondamentale : l'accord est majeur. Trois demi-tons : il est mineur.", "On dit souvent que le majeur est gai et le mineur triste. C'est une habitude d'écoute européenne, pas une loi. Beaucoup de danses très joyeuses sont en mineur, et un accord majeur peut faire froid dans le dos."],
    essai: "Passe de l'un à l'autre et regarde la touche qui bouge.",
    manip: [["Do majeur", tenu([60, 64, 67]), "Do, mi, sol."], ["Do mineur", tenu([60, 63, 67]), "Do, mi bémol, sol. Une seule touche a changé."], ["L'un puis l'autre", accords([[60, 64, 67], [60, 63, 67], [60, 64, 67], [60, 63, 67]], 1), "Majeur, mineur, majeur, mineur."], ["La mineur", tenu([57, 60, 64]), "Uniquement des touches blanches, et pourtant c'est mineur."]],
    histoire: ["1815", "Schubert a dix-huit ans quand il met en musique Le Roi des aulnes, un poème de Goethe. Un père galope dans la nuit avec son enfant malade. L'enfant crie en mineur. Le Roi, lui, veut l'attirer : il chante en majeur, doucement, comme une berceuse. Le majeur devient ici ce qu'il y a de plus inquiétant."],
    question: h => { const M = h() < 0.5, f = 53 + Math.floor(h() * 10); return { texte: "Majeur ou mineur ?", son: apres(tenu([f, f + (M ? 4 : 3), f + 7], 1.6), suite([f, f + (M ? 4 : 3), f + 7], 0.35)), choix: ["Majeur", "Mineur"], bonne: M ? 0 : 1, retour: M ? "Quatre demi-tons entre les deux premières notes." : "Trois demi-tons entre les deux premières notes." }; },
    fiche: ["gammes", "Gammes et modes"], atlas: ["schubert", "Schubert"], jeu: ["#jeu", "Continuer au jeu d'oreille"] },

  { id: "sept-accords", ch: 1, titre: "Un accord sur chaque marche", photo: "jeux/basse-continue",
    idee: "Pose un accord sur chaque note de la gamme : tu obtiens sept accords qui vont bien ensemble.",
    ecoute: [["clavecin", "Le clavecin avec le violon : Bach, Sonate en si mineur, Allegro", "MusicNet"]],
    guide: "Suis le clavecin plutôt que le violon. La main gauche tient la basse, la droite remplit l'harmonie.",
    comprendre: ["On numérote les accords avec des chiffres romains, selon leur marche : I, ii, iii, IV, V, vi, vii. Les grands chiffres sont majeurs, les petits sont mineurs.", "Le I, le IV et le V sont majeurs. Avec eux seuls, on accompagne déjà des milliers de chansons."],
    essai: "Monte l'escalier en do majeur. On n'utilise que les touches blanches.",
    manip: [["Les sept, puis do", accords([[48, 52, 55], [50, 53, 57], [52, 55, 59], [53, 57, 60], [55, 59, 62], [57, 60, 64], [59, 62, 65], [60, 64, 67]], 0.75), "I, ii, iii, IV, V, vi, vii, et retour au I."], ["I : do", tenu([60, 64, 67]), "Majeur. La maison."], ["IV : fa", tenu([53, 57, 60]), "Majeur."], ["V : sol", tenu([55, 59, 62]), "Majeur. Il contient le si, la note sensible."], ["vi : la", tenu([57, 60, 64]), "Mineur. Il partage deux notes avec do majeur."], ["vii : si", tenu([59, 62, 65]), "Diminué. Deux tierces mineures : le plus instable des sept."]],
    histoire: ["Vers 1600", "En Italie, on cesse d'écrire toutes les notes de l'accompagnement. On donne au claveciniste, au luthiste ou au joueur de théorbe une ligne de basse avec des chiffres : à lui d'inventer les accords. C'est la basse continue. Les grilles des guitaristes d'aujourd'hui reposent sur la même confiance."],
    question: h => { const k = Math.floor(h() * 3), f = 53 + Math.floor(h() * 9), a = [[0, 4, 7], [0, 3, 7], [0, 3, 6]][k]; return { texte: "Quelle est la couleur de cet accord ?", son: tenu(a.map(x => f + x)), choix: ["Majeur", "Mineur", "Diminué"], bonne: k, retour: ["Majeur, comme le I, le IV et le V.", "Mineur, comme le ii, le iii et le vi.", "Diminué, comme le vii : il ne tient pas en place."][k] }; },
    fiche: ["formes", "Les formes musicales"], atlas: ["baroque", "La musique baroque"], jeu: ["#composer", "Essayer ces accords dans Composer"] },

  { id: "partir-revenir", ch: 2, titre: "Partir, s'éloigner, revenir", photo: "photos/rameau",
    idee: "Chaque accord a un rôle dans le voyage : la maison, le départ, le chemin du retour.",
    ecoute: [["quatuor", "Haydn, Menuet du quatuor L'Alouette", "MusicNet"]],
    guide: "Lève la main chaque fois que la phrase semble se poser. Tu suis l'harmonie sans connaître un seul nom d'accord.",
    comprendre: ["Le I est la tonique : le repos. Le IV est la sous-dominante : on s'éloigne. Le V est la dominante : la tension est au plus haut et appelle le retour.", "Pourquoi le V tire-t-il si fort ? Parce qu'il contient la note sensible, le si, à un demi-ton de la maison."],
    essai: "Écoute où la musique te laisse à la fin.",
    manip: [["Maison", accords([DO], 1.8), "I. On pourrait s'arrêter là."], ["Maison, départ", accords([DO, FA]), "I, IV. On est sorti."], ["Maison, départ, tension", accords([DO, FA, SOL]), "I, IV, V. Impossible d'en rester là."], ["Le voyage entier", accords([DO, FA, SOL, DO]), "I, IV, V, I. Rentré."]],
    histoire: ["1722", "Jean-Philippe Rameau, organiste et compositeur, publie son Traité de l'harmonie. Il cherche des lois simples derrière des siècles de pratique : chaque accord a une fondamentale, et les accords se suivent selon un ordre qu'on peut comprendre. On discute encore ses idées, mais nous parlons toujours sa langue : tonique, dominante, sous-dominante."],
    question: h => { const r = h() < 0.5, k = Math.floor(h() * 7) - 3, l = tirer([[DO, FA, SOL], [DO, LAm, SOL], [DO, SOL, DO, SOL], [DO, FA, DO, SOL]], h); return { texte: "Où s'arrête la musique ?", son: accords(tr(r ? [...l, DO] : l, k), 0.95), choix: ["À la maison", "En suspens"], bonne: r ? 0 : 1, retour: r ? "Le dernier accord est la tonique." : "Le dernier accord est la dominante : la tension reste ouverte." }; },
    fiche: ["formes", "Les formes musicales"], atlas: ["rameau", "Rameau"], jeu: ["#progressions?prog=rock", "Écouter I, IV, V avec une batterie"] },

  { id: "cadences", ch: 2, titre: "La ponctuation : les cadences", photo: "photos/bach",
    idee: "La fin d'une phrase musicale a sa ponctuation : un point, une virgule, une surprise.",
    ecoute: [["homophonie", "Bruckner, Locus iste", "Chœur Anton Bruckner de Barcelone"]],
    guide: "Les quatre voix parlent ensemble. Repère le moment où elles respirent : c'est une cadence.",
    comprendre: ["La cadence parfaite, V puis I, est un point final. La demi-cadence s'arrête sur le V : c'est une virgule, ou une question.", "La cadence plagale, IV puis I, est celle de l'amen des cantiques. La cadence rompue promet le I et donne le vi : on t'a fait une feinte."],
    essai: "Les quatre fins possibles, dans la même tonalité.",
    manip: [["Parfaite", accords([FA, SOL, DO]), "V, I : un point final."], ["Demi-cadence", accords([DO, FA, SOL]), "La phrase s'arrête sur le V."], ["Plagale", accords([DO, FA, DO]), "IV, I : l'amen."], ["Rompue", accords([FA, SOL, LAm]), "V, vi : tu attendais do, voilà la mineur."]],
    histoire: ["Vers 1725", "À Leipzig, Jean-Sébastien Bach écrit de nouvelles cantates presque chaque semaine. Il y harmonise à quatre voix des chorals que toute l'assemblée connaît. La mélodie est simple, l'harmonie dessous est d'une richesse étonnante, et chaque vers se termine par une cadence. Les étudiants apprennent encore l'harmonie dans ces pages."],
    question: h => { const k = Math.floor(h() * 3), t = Math.floor(h() * 7) - 3; return { texte: "Comment la phrase se termine-t-elle ?", son: accords(tr([[FA, SOL, DO], [DO, FA, SOL], [FA, SOL, LAm]][k], t), 1), choix: ["Un point final", "Une virgule", "Une surprise"], bonne: k, retour: ["Cadence parfaite : V, I.", "Demi-cadence : arrêt sur le V.", "Cadence rompue : V, vi."][k] }; },
    fiche: ["formes", "Les formes musicales"], atlas: ["bach", "Bach"], jeu: ["#jeu", "Quelle cadence ? au jeu d'oreille"] },

  { id: "la-grille", ch: 2, titre: "La grille qui tourne", photo: "photos/didon",
    idee: "Quelques accords qui reviennent en boucle suffisent à porter tout un morceau.",
    ecoute: [["basse-obstinee", "Le Canon de Pachelbel : la basse seule, puis trois violons qui se suivent", "Colibrì Ensemble, note à note, The Spheres Dataset"]],
    guide: "Chante la basse avec eux. Quand elle recommence, la mélodie, elle, a déjà changé.",
    comprendre: ["Une suite d'accords qu'on répète s'appelle une grille. Quand c'est la basse qui se répète, on parle de basse obstinée.", "La boucle rassure, et la mélodie peut tout se permettre au-dessus. Une boucle qui descend n'a pas le même effet qu'une boucle qui remonte vers le V."],
    essai: "Quatre grilles qui ont traversé les siècles.",
    manip: [["Pachelbel", grille("pachelbel", 0, 0.8), "I, V, vi, iii, IV, I, IV, V. Huit accords, fin du XVIIe siècle."], ["La Folia", grille("folia", 3, 0.8), "Une danse venue de la péninsule Ibérique, variée par Lully, Corelli et Vivaldi."], ["Années 1950", grille("doo-wop"), "I, vi, IV, V. La grille de Stand by Me."], ["Pop", grille("axe-pop"), "I, V, vi, IV. Celle de Let It Be et de centaines d'autres."]],
    histoire: ["1689", "À Londres, on joue Didon et Énée de Purcell. À la fin, la reine Didon chante qu'elle va mourir. Sous sa voix, une basse de cinq mesures descend marche après marche, puis recommence, encore et encore. La boucle ne la console pas : elle l'entraîne. Trois siècles plus tard, tant de chansons font pleurer avec le même moyen."],
    question: h => { const t = h() < 0.5, k = Math.floor(h() * 5) - 2, A = [DO, LAm, FA, SOL], B = [DO, SOL, LAm, FA], [x, y] = h() < 0.5 ? [A, B] : [B, A]; return { texte: "Quatre accords, puis quatre autres. La grille est-elle la même ?", son: accords(tr([...x, ...(t ? x : y)], k), 0.62), choix: ["Oui, elle tourne", "Non, elle a changé"], bonne: t ? 0 : 1, retour: t ? "Les quatre mêmes accords reviennent dans le même ordre." : "Ce sont les mêmes accords, mais leur ordre a changé." }; },
    fiche: ["formes", "Les formes musicales"], atlas: ["purcell", "Purcell"], jeu: ["#composer", "Composer ta propre grille"] },

  { id: "le-blues", ch: 3, titre: "Le blues et ses douze mesures", photo: "photos/bessie",
    idee: "Trois accords, douze mesures, et une tension qu'on ne cherche plus à résoudre.",
    ecoute: [["blues", "Un blues de douze mesures, deux fois : l'une accompagne, l'autre improvise", "deux guitares, GuitarSet, New York University"]],
    guide: "Compte les mesures. À la cinquième, l'accord change : c'est le moment le plus reconnaissable du blues.",
    comprendre: ["Le blues ajoute une quatrième note à chaque accord : la septième mineure. Chez Mozart, un tel accord réclame une suite. Dans le blues, il devient la maison.", "Les chanteurs glissent entre les notes du piano, juste sous la tierce ou la septième. On les appelle les blue notes. Le clavier ne peut que s'en approcher."],
    essai: "Trois lignes de quatre mesures, puis la grille entière.",
    manip: [["Do, puis do septième", accords([DO, DO7], 1.4), "Le si bémol change tout."], ["Ligne 1", accords([DO7, DO7, DO7, DO7], 0.8), "I, I, I, I. On installe."], ["Ligne 2", accords([FA7, FA7, DO7, DO7], 0.8), "IV, IV, I, I. On répète, sur un autre sol."], ["Ligne 3", accords([SOL7, FA7, DO7, SOL7], 0.8), "V, IV, I, V. On conclut, et on repart."], ["Les douze mesures", grille("blues", 0, 0.7), "La forme complète."]],
    histoire: ["1914", "Le blues est né chez les Noirs américains du Sud des États-Unis, avec des racines dans les chants de travail et les chants religieux. W. C. Handy publie St. Louis Blues en 1914. En 1925, Bessie Smith l'enregistre avec Louis Armstrong au cornet. De ces douze mesures viennent une grande part du jazz, le rock'n'roll et la soul."],
    question: h => { const s = h() < 0.5, f = 50 + Math.floor(h() * 8), a = [f, f + 7, f + 12, f + 16]; return { texte: "Accord simple, ou accord avec septième, comme dans le blues ?", son: apres(tenu(s ? [f, f + 10, f + 16, f + 19] : a, 1.5), suite(s ? [f, f + 4, f + 7, f + 10] : [f, f + 4, f + 7, f + 12], 0.35)), choix: ["Accord simple", "Avec septième"], bonne: s ? 1 : 0, retour: s ? "La dernière note est la septième mineure : elle laisse l'accord ouvert." : "La dernière note est la même que la première, une octave plus haut." }; },
    fiche: ["formes", "Les formes musicales"], atlas: ["bessie-smith", "Bessie Smith"], jeu: ["../../eleves/index.html#ludo-jeu-blues", "Jouer un blues"] },

  { id: "les-modes", ch: 3, titre: "D'autres gammes : les modes", photo: "photos/miles",
    idee: "Le majeur et le mineur ne sont que deux couleurs. Il en existe beaucoup d'autres.",
    ecoute: [["bourdon", "Riu riu chiu, une mélodie sur un bourdon de voix", "Quatuor vocal Cantoría"]],
    guide: "Peu d'accords, presque pas de mouvement. C'est la couleur de l'échelle qu'on écoute.",
    comprendre: ["Un mode est une façon de ranger les tons et les demi-tons autour de la note maison. Change une marche, et la lumière change.", "Dans une musique modale, on ne cherche plus à partir et à revenir. On s'installe dans une couleur et on l'explore. Le raga en Inde et le maqam du monde arabe vont bien plus loin que le clavier : leurs notes et leurs ornements ont leurs propres règles."],
    essai: "La même maison, ré, avec quatre échelles différentes au-dessus.",
    manip: [["Majeur", mode("ionien"), "La référence."], ["Dorien", mode("dorien"), "Mineur, mais la sixième note est plus haute : moins sombre."], ["Phrygien", mode("phrygien"), "La deuxième note est tout près de la maison. On pense au flamenco."], ["Mixolydien", mode("mixolydien"), "Majeur, avec la septième abaissée : celle de Norwegian Wood des Beatles."]],
    histoire: ["1959", "Miles Davis enregistre So What, sur l'album Kind of Blue. Le jazz de l'époque court d'un accord à l'autre. Lui propose le contraire : seize mesures de ré dorien, huit mesures un demi-ton plus haut, puis huit pour revenir. Avec si peu d'accords, chaque note du soliste prend du poids."],
    question: h => { const ids = ["ionien", "dorien", "phrygien"], k = Math.floor(h() * 3), f = 46 + Math.floor(h() * 7); return { texte: "Quelle est la couleur de cette échelle ?", son: mode(ids[k], f), choix: ["Majeur", "Dorien", "Phrygien"], bonne: k, retour: ["La tierce est majeure, et la septième note tire vers la maison.", "Mineur, avec une sixième note haute.", "Mineur, avec une deuxième note très proche de la maison."][k] }; },
    fiche: ["gammes", "Gammes et modes"], atlas: ["miles-davis", "Miles Davis"], jeu: ["#explorer?ton=ré&mode=dorien", "Explorer les quinze échelles"] },

  { id: "sortir", ch: 3, titre: "Et si l'on quittait la maison ?", photo: "photos/debussy",
    idee: "Depuis cent cinquante ans, des compositeurs cherchent d'autres façons de tenir des sons ensemble.",
    ecoute: [],
    guide: "Essaie les quatre propositions ci-dessous. Aucune ne te ramène à une tonique comme avant.",
    comprendre: ["Dans Tristan, Wagner retarde le repos pendant des heures. Debussy, lui, pose les accords pour leur couleur, sans les obliger à avancer. Schoenberg traite les douze notes à égalité. Grisey part de l'intérieur d'un son et en fait un accord.", "Ce sont des chemins différents, pas les marches d'un escalier. Aucun n'a effacé les autres. Au même moment, Gershwin, Ravel, les Beatles ou Björk gardent une maison et en changent les meubles. Toutes ces musiques vivent encore ensemble aujourd'hui."],
    essai: "Quatre idées, quatre mondes.",
    manip: [["Wagner", [{ t: 0, duree: 1.7, notes: [53, 59, 63, 68] }, { t: 1.75, duree: 0.55, notes: [53, 59, 63, 69] }, { t: 2.32, duree: 0.6, notes: [52, 56, 62, 70] }, { t: 2.95, duree: 1.9, notes: [52, 56, 62, 71] }], "Le début de Tristan et Isolde, 1865. Une tension s'ouvre, et la réponse est encore une tension.", "diese"], ["Debussy", [...suite([60, 62, 64, 66, 68, 70, 72], 0.3), { t: 2.2, duree: 2, notes: [48, 58, 64, 68, 72] }], "La gamme par tons : toutes les marches sont égales, plus de demi-ton, donc plus de maison."], ["Schoenberg", suite([64, 65, 67, 61, 66, 63, 68, 62, 71, 60, 69, 70], 0.32), "Douze notes, chacune une seule fois. Celles-ci ouvrent sa Suite pour piano opus 25, vers 1921."], ["Grisey", [40, 52, 59, 64, 68, 71, 74, 76, 78].map((n, i) => ({ t: i * 0.35, duree: 5 - i * 0.35, notes: [n] })), "L'intérieur d'un mi grave, déplié note par note, d'après l'idée de Partiels, 1975. Ici les hauteurs sont arrondies : dans l'œuvre, certaines notes passent entre les touches."]],
    histoire: ["1894", "À Paris, une flûte seule ouvre le Prélude à l'après-midi d'un faune. Elle descend, remonte, et l'orchestre ne la presse pas. Pierre Boulez écrira que la musique moderne s'éveille avec cette flûte. Debussy avait beaucoup écouté : Wagner, les Russes, et le gamelan de Java entendu à l'Exposition universelle de 1889."],
    question: h => { const m = h() < 0.5, k = Math.floor(h() * 6) - 2, a = tirer([[60, 64, 67, 65, 62, 59, 60], [67, 64, 65, 62, 64, 59, 60]], h), b = tirer([[60, 66, 62, 68, 64, 70, 66], [61, 67, 60, 66, 71, 65, 69]], h); return { texte: "Sens-tu une maison ?", son: suite(tr(m ? a : b, k), 0.38), choix: ["Oui, une note attire les autres", "Non, je flotte"], bonne: m ? 0 : 1, retour: m ? "La mélodie tourne autour de sa tonique et s'y pose." : "Aucune note ne s'impose : les distances ne donnent pas de centre." }; },
    fiche: ["gammes", "Gammes et modes"], atlas: ["claude-debussy", "Debussy"], jeu: ["#composer", "Composer ta musique"] },
];

// ---- une photo et une histoire pour chaque échelle de l'onglet Explorer
export const HISTOIRES_MODES = {
  ionien: ["photos/surprise", "1547", "Le savant suisse Glarean donne le nom d'ionien à cette échelle que les chanteurs utilisaient déjà. Elle devient ensuite la gamme majeure de Haydn, de Mozart et de la plupart des chansons.", "haydn", "Haydn"],
  dorien: ["photos/miles", "1959", "So What, de Miles Davis, tient presque entier sur ré dorien. Le même mode colore des chants médiévaux et beaucoup d'airs traditionnels.", "miles-davis", "Miles Davis"],
  phrygien: ["photos/rosalia", "Flamenco", "Le demi-ton tout près de la tonique donne au flamenco sa couleur. Les guitaristes finissent souvent la phrase sur un accord majeur, posé sur cette même note.", "flamenco", "Le flamenco"],
  lydien: ["photos/beethoven", "1825", "Beethoven sort d'une grave maladie. Dans son quatuor opus 132, il écrit un chant de reconnaissance dans le mode lydien, lent et sans pesanteur.", "beethoven", "Beethoven"],
  mixolydien: ["photos/inmylife", "1965", "Norwegian Wood, des Beatles, garde une tierce majeure et abaisse la septième. On retrouve cette couleur dans beaucoup d'airs de cornemuse et de rock.", "the-beatles", "Les Beatles"],
  eolien: ["photos/bretagne", "Chants de tradition orale", "Le mineur sans note sensible se rencontre dans de nombreux chants d'Europe. En Bretagne, plusieurs échelles voisines se côtoient, et les chanteurs les colorent à leur façon.", "", ""],
  locrien: ["photos/bjork", "1995", "Presque personne n'y habite : sa quinte est diminuée, la maison tremble. Björk en fait pourtant la basse d'Army of Me, lourde et menaçante.", "bjork", "Björk"],
  mineurHarmonique: ["photos/erlkonig", "1815", "On hausse la septième note du mineur pour retrouver une vraie sensible. L'accord de dominante redevient majeur et tire fort : Schubert s'en sert dans Le Roi des aulnes.", "schubert", "Schubert"],
  mineurMelodique: ["photos/bach", "Vers 1710", "Pour éviter le grand saut du mineur harmonique, on hausse aussi la sixième note en montant. Écoute la Bourrée en mi mineur pour luth de Bach.", "bach", "Bach"],
  phrygienDominant: ["photos/oum", "Autour de la Méditerranée", "Cette échelle évoque le maqam hijaz, chanté par Oum Kalthoum et tant d'autres. Sur le clavier, on n'en a que la silhouette : les vraies hauteurs sont plus fines.", "oum-kalthoum", "Oum Kalthoum"],
  pentaMajeure: ["jeux/pentatonique", "Partout ou presque", "Cinq notes sans frottement : beaucoup de peuples ont trouvé des échelles de ce genre, chacun avec son accord propre. Celui d'un balafon change parfois d'un village à l'autre.", "griot-traditions", "Les griots"],
  pentaMineure: ["photos/andes", "Des Andes au rock", "De nombreux huaynos des Andes tournent sur cinq notes. Le blues et le rock ont fait des mêmes intervalles leur terrain d'improvisation.", "musique-andine", "La musique andine"],
  blues: ["photos/bessie", "1925", "Bessie Smith chante St. Louis Blues avec Louis Armstrong. Entre deux touches du piano, sa voix trouve des notes que la gamme écrite ne fait qu'indiquer.", "bessie-smith", "Bessie Smith"],
  parTons: ["photos/debussy", "Vers 1910", "Voiles, un prélude pour piano de Debussy, repose presque entièrement sur cette gamme. Sans demi-ton, rien n'attire l'oreille d'un côté plutôt que de l'autre.", "claude-debussy", "Debussy"],
  octatonique: ["photos/messiaen", "1944", "Olivier Messiaen décrit ses modes à transpositions limitées. Celui-ci se répète si régulièrement qu'il n'existe qu'en trois versions. Il y entendait des couleurs, au sens propre.", "messiaen", "Messiaen"],
};
// ---- et pour chaque progression
export const HISTOIRES_PROGRESSIONS = {
  "cadence-parfaite": ["photos/rameau", "1722", "Rameau en fait le modèle de toute l'harmonie : la dominante tombe sur la tonique, et l'oreille se repose.", "rameau", "Rameau"],
  "cadence-plagale": ["photos/gospel", "L'amen", "Sans note sensible, l'arrivée est plus douce. On la chante à la fin des cantiques, et le gospel l'a gardée.", "", ""],
  "demi-cadence": ["photos/surprise", "Fin du XVIIIe siècle", "Haydn et Mozart construisent souvent leurs thèmes en deux moitiés : la première s'arrête en suspens sur la dominante, la seconde répond.", "haydn", "Haydn"],
  "cadence-rompue": ["photos/bach", "L'art de la feinte", "Bach s'en sert pour relancer la musique au moment où l'on croyait la pièce finie.", "bach", "Bach"],
  pachelbel: ["photos/basse8", "Fin du XVIIe siècle", "Pachelbel était organiste. Son Canon est resté presque oublié jusqu'aux années 1960, avant de devenir l'une des grilles les plus reprises du monde.", "", ""],
  folia: ["photos/roi", "1672", "Née dans la péninsule Ibérique, la Folia arrive à la cour de Louis XIV, où Lully en fait un air pour hautbois. Corelli la varie en 1700.", "baroque-francais", "Le baroque français"],
  cercle: ["photos/didon", "Le grand tour", "D'accord en accord, la basse descend d'une quinte et la musique semble rouler toute seule. Purcell, Vivaldi et Bach en raffolent, et la chanson la reprend.", "purcell", "Purcell"],
  "axe-pop": ["photos/inmylife", "1970", "Let It Be, des Beatles, commence sur ces quatre accords. Ils ont servi à tant de chansons qu'un trio australien, The Axis of Awesome, les a enchaînées en une seule.", "the-beatles", "Les Beatles"],
  "doo-wop": ["photos/goodvib", "1961", "Ben E. King chante Stand by Me sur cette boucle. Les groupes vocaux des années 1950 l'avaient déjà beaucoup chantée, et les Beach Boys la reprennent dans Surfer Girl en 1963.", "", ""],
  rock: ["photos/hitroad", "Trois accords", "Le blues, la country, le gospel et le rock'n'roll partagent ces trois accords. La différence se fait ailleurs : le rythme, le son, la voix.", "", ""],
  "pop-mineur": ["jeux/clavier", "Années 2000", "On prend la boucle précédente en commençant par l'accord mineur. L'oreille hésite entre deux maisons, et la chanson gagne en mélancolie.", "", ""],
  blues: ["photos/bessie", "1925", "Bessie Smith, l'impératrice du blues, chante sur ces douze mesures. Deux vers identiques, puis un troisième qui répond.", "bessie-smith", "Bessie Smith"],
  "ii-v-i": ["jeux/basse-obstinee", "Le pas du jazz", "Les standards de Broadway joués par les jazzmen sont pleins de cet enchaînement. Le contrebassiste marche dessus, une note par temps.", "", ""],
  andalouse: ["photos/rosalia", "Quatre marches", "Une descente de quatre accords, au cœur du flamenco. Ray Charles la chante en 1961 dans Hit the Road Jack.", "flamenco", "Le flamenco"],
  "dorien-i-iv": ["photos/cuba", "1962", "Tito Puente enregistre Oye cómo va sur deux accords, un mineur et un majeur. Santana en fait un succès du rock en 1970.", "", ""],
  "mixo-bvii": ["photos/kinks", "Années 1960", "L'accord posé sur la septième abaissée donne au rock britannique un air de vieille chanson. On l'entend dans la fin de Hey Jude.", "the-beatles", "Les Beatles"],
};
