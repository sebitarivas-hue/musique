// Tous les instruments enregistrés de la banque : une seule liste pour tous les menus de sons, dans SONORA comme sur le site (outils/site.py la lit).
// Demande de Sébastien (28/12/2026) : « dans les menus où il y a des sons, qu'il y soient tous ». Un nouvel instrument s'ajoute ici et apparaît partout ; tests/bibliotheque_pistes.test.js refuse un oubli.
// [identifiant dans la banque, nom affiché, famille, note de départ (60 = do4)]
export const INSTRUMENTS_ECH = [
  ["clavier", "Piano", "Claviers", 60], ["piano-droit", "Piano droit", "Claviers", 60], ["rhodes", "Piano Rhodes", "Claviers", 60], ["wurlitzer", "Piano électrique Wurlitzer", "Claviers", 60], ["pianet", "Pianet", "Claviers", 60], ["cp80", "Piano électrique CP80", "Claviers", 60], ["orgue", "Orgue", "Claviers", 48], ["clavecin", "Clavecin", "Claviers", 60],
  ["harpe", "Harpe", "Cordes", 60], ["guitare", "Guitare", "Cordes", 52], ["violon", "Violon", "Cordes", 69], ["cordes", "Cordes frottées, ensemble", "Cordes", 60], ["violoncelle", "Violoncelle", "Cordes", 48], ["contrebasse", "Contrebasse", "Cordes", 36],
  ["souffle", "Flûte", "Vents", 72], ["hautbois", "Hautbois", "Vents", 69], ["anche", "Clarinette", "Vents", 64], ["basson", "Basson", "Vents", 48], ["cor", "Cor", "Vents", 48], ["trompette", "Trompette", "Vents", 66], ["trombone", "Trombone", "Vents", 48], ["tuba", "Tuba", "Vents", 46],
  ["marimba", "Marimba", "Percussions à hauteurs", 60], ["vibraphone", "Vibraphone", "Percussions à hauteurs", 65], ["xylophone", "Xylophone", "Percussions à hauteurs", 79], ["glockenspiel", "Glockenspiel", "Percussions à hauteurs", 84], ["balafon", "Balafon", "Percussions à hauteurs", 65], ["kalimba", "Kalimba", "Percussions à hauteurs", 72], ["cloche", "Cloches", "Percussions à hauteurs", 72],
  ["djembe", "Djembé", "Percussions", 48], ["timbale", "Timbale", "Percussions", 40],
  ["voix", "Chœur, sur « a »", "Voix", 64], ["voix-e", "Chœur, sur « é »", "Voix", 64], ["voix-i", "Chœur, sur « i »", "Voix", 64], ["voix-o", "Chœur, sur « o »", "Voix", 64], ["voix-ou", "Chœur, sur « ou »", "Voix", 64],
  ["basse-moderne", "Basse électrique moderne", "Cordes", 36], ["sax-alto", "Saxophone alto", "Vents", 69], ["sax-tenor", "Saxophone ténor", "Vents", 60], ["sax-soprano", "Saxophone soprano", "Vents", 72], ["sax-baryton", "Saxophone baryton", "Vents", 48], ["synthe", "Synthétiseur Cosmonaut", "Synthés et basses", 60],
  ["guitare-verte", "Guitare électrique claire", "Cordes", 52], ["guitare-noire", "Guitare électrique chaude", "Cordes", 52], ["violoncelle-solo", "Violoncelle solo", "Cordes", 48], ["voix-ah", "Voix « ah » (solo)", "Voix", 60],
  ["basse", "Basse électrique", "Cordes", 36], ["guitare-elec", "Guitare électrique", "Cordes", 52], ["guitare-jazz", "Guitare jazz", "Cordes", 52], ["guitare-folk", "Guitare acoustique", "Cordes", 52],
  ["violons-ens", "Violons, section", "Orchestre", 67], ["violons-stacc", "Violons, staccato", "Orchestre", 67], ["violons-piz", "Violons, pizzicato", "Orchestre", 67], ["violons-trem", "Violons, trémolo", "Orchestre", 67],
  ["altos-ens", "Altos, section", "Orchestre", 60], ["celli-ens", "Violoncelles, section", "Orchestre", 48], ["celli-piz", "Violoncelles, pizzicato", "Orchestre", 48],
  ["basses-ens", "Contrebasses, section", "Orchestre", 36], ["basses-piz", "Contrebasses, pizzicato", "Orchestre", 36],
  ["cors-ens", "Cors, section", "Orchestre", 55], ["trompettes-ens", "Trompettes, section", "Orchestre", 64], ["trombones-ens", "Trombones, section", "Orchestre", 52],
  ["flutes-ens", "Flûtes, section", "Orchestre", 72], ["hautbois-ens", "Hautbois, section", "Orchestre", 69], ["clarinettes-ens", "Clarinettes, section", "Orchestre", 62], ["bassons-ens", "Bassons, section", "Orchestre", 48],
  ["choeur-soprano", "Sopranos du chœur", "Voix", 72], ["choeur-alto", "Altos du chœur", "Voix", 64], ["choeur-tenor", "Ténors du chœur", "Voix", 57], ["choeur-basse", "Basses du chœur", "Voix", 48], ["choeur-h", "Chœur d'hommes", "Voix", 52], ["choeur-f", "Chœur de femmes", "Voix", 74], ["celesta", "Célesta", "Claviers", 72],
  ["cor-anglais", "Cor anglais", "Vents", 60], ["clarinette-basse", "Clarinette basse", "Vents", 48], ["piccolo", "Piccolo", "Vents", 84],
  // Les façons de jouer de l'orchestre : col legno (le bois de l'archet), harmoniques, staccato, marcato, trémolo.
  ["violons-col", "Violons, col legno", "Orchestre", 67], ["altos-col", "Altos, col legno", "Orchestre", 60], ["basses-col", "Contrebasses, col legno", "Orchestre", 36],
  ["violons-hrm", "Violons, harmoniques", "Orchestre", 79], ["altos-hrm", "Altos, harmoniques", "Orchestre", 72], ["celli-hrm", "Violoncelles, harmoniques", "Orchestre", 64],
  ["violas-trm", "Altos, trémolo", "Orchestre", 60], ["celli-trm", "Violoncelles, trémolo", "Orchestre", 48], ["basses-trm", "Contrebasses, trémolo", "Orchestre", 36],
  ["violas-stc", "Altos, staccato", "Orchestre", 60], ["celli-stc", "Violoncelles, staccato", "Orchestre", 48], ["basses-stc", "Contrebasses, staccato", "Orchestre", 36],
  ["violons-mrc", "Violons, marcato", "Orchestre", 67], ["violas-mrc", "Altos, marcato", "Orchestre", 60], ["celli-mrc", "Violoncelles, marcato", "Orchestre", 48], ["basses-mrc", "Contrebasses, marcato", "Orchestre", 36],
  // Les percussions d'orchestre : elles n'ont pas de hauteur précise, la note choisie change seulement leur couleur.
  ["caisse-claire", "Caisse claire", "Percussions", 60], ["caisse-claire-roul", "Caisse claire, roulement", "Percussions", 60], ["grosse-caisse", "Grosse caisse", "Percussions", 60], ["cymbales", "Cymbales", "Percussions", 60], ["cymbales-roul", "Cymbale, roulement", "Percussions", 60],
  ["tam-tam", "Tam-tam", "Percussions", 60], ["triangle", "Triangle", "Percussions", 60], ["triangle-roul", "Triangle, roulement", "Percussions", 60], ["tambour-basque", "Tambour de basque", "Percussions", 60], ["tambour-basque-roul", "Tambour de basque, roulement", "Percussions", 60],
  ["fouet", "Fouet", "Percussions", 60], ["blocs-chinois", "Blocs chinois", "Percussions", 60], ["castagnettes", "Castagnettes", "Percussions", 60],
];
export const FAMILLES_ECH = ["Claviers", "Cordes", "Vents", "Voix", "Orchestre", "Percussions à hauteurs", "Percussions", "Synthés et basses"];
export const NOM_ECH = Object.fromEntries(INSTRUMENTS_ECH.map(([b, nom]) => [b, nom]));
