/* Le sous-menu de l'ordinateur (28/12/2026) : les pages de la rubrique allumée, en une ligne sous le menu. Les adresses viennent de navigation.py (D.nav) : aucune liste à tenir ici.
   Le Labo a déjà sa barre de cinq verbes : sur la page Labo, ce sous-menu se tait. */
window.BUREAU = (() => {
  const court = { "Les écoutes de la classe": "Écoutes de la classe", "L'Atlas des musiques": "L'Atlas", "Le chœur, voix par voix": "Le chœur", "Les ensembles, piste par piste": "Les ensembles", "Les grandes œuvres, de l'intérieur": "Les grandes œuvres", "Les ressources du professeur": "Ressources" };
  const ici = (h, v) => h === "#" + v;
  function liens(on, k, prof) {
    const car = r => (D.nav.carrefours[r] || [0, 0, []])[2].filter(x => prof ? x[3] !== "eleve" : x[3] !== "prof").map(([a, t]) => [a[0] === "@" ? D[a.slice(1)] : "#" + a.replace("{k}", k), court[t] || t]).filter(x => x[0]), N = D.niveaux[k];
    const niv = p => ["6e", "5e", "4e", "3e"].map(x => [`#${p}-${x}`, x]);
    if (on === "cours") return prof ? niv("cours").concat([["#lycee", "Lycée"], ["#programme", "Programme"], ["#fiches", "Fiches de notions"], ["#fils", "Les fils"], ["#projets", "Projets"], ["#vocabulaire", "Vocabulaire"]]) : (N ? [[`#cours-${k}`, "L'année"], ...N.sequences.map((s, i) => [`#cours-${k}-${i + 1}`, s.titre.split(",")[0]])] : []).concat([["#fiches", "Fiches"], [`#reviser-${k}`, "Réviser"]]);
    if (on === "ecouter") return car("ecouter");
    if (on === "jouer") return prof ? car("jouer") : [["#jouer", "Mes jeux"], ["#jeux-instruments", "Qui joue ?"], ["#jeux-oreille", "Tends l'oreille"], ["#jeux-monde", "Le tour du monde"], ["#jeux-son", "Fabrique un son"], ["#jeux-rythme", "Tape le rythme"], ["#orchestre", "Mon orchestre"], ["#parcours", "Ma progression"], ["#galaxie", "Ma galaxie"]];
    if (on === "labo") return [["#labo-jouer", "Jouer"], ["#labo-dessiner", "Dessiner"], ["#labo-composer", "Composer"], ["#labo-fabriquer", "Fabriquer"], ["#labo-explorer", "Explorer"]];
    if (on === "eval") return niv("eval"); if (on === "projeter") return [];
    return prof ? [["#semaine", "Cette semaine"], ["#guide", "Le guide"], ["#tutos", "Les tutoriels"]] : [["#aujourdhui", "Cette semaine"], ["#explore", "Explorer"], ["#escales", "Se perdre"], ["#parcours", "Ma progression"], ["#guide", "Le guide"]];
  }
  function sous(v, on, k, prof, apres) {
    let n = document.getElementById("ea-sous"); if (!n) { n = document.createElement("nav"); n.id = "ea-sous"; n.setAttribute("aria-label", "Pages de la rubrique"); apres.after(n); }
    const L = /^labo/.test(v) || prof && /^(cours|eval)/.test(v) /* ces pages ont déjà la barre des niveaux */ ? [] : liens(on, k, prof); n.hidden = !L.length; if (!L.length) { n.innerHTML = ""; return; }
    /* la page exacte, sinon la page mère : cours-4e-2 pour seance-4e-2-1, fiches pour fiche-voix, ensembles pour ensemble-rock */
    const mere = v.replace(/^(?:seance|quiz)-([3-6]e-\d+).*/, "cours-$1").replace(/^fiche-.*/, "fiches").replace(/^choeur-.*/, "choeur").replace(/^chorale-.*/, "chorale").replace(/^theme-.*/, "themes").replace(/^ensemble-.*/, typeof EN_OEUVRES !== "undefined" && EN_OEUVRES.some(x => "ensemble-" + x.id === v) ? "oeuvres" : "ensembles").replace(/^escale-.*/, "escales").replace(/^(cours|eval)-([3-6]e)-.*/, prof ? "$1-$2" : "$&").replace(/^ludo.*/, prof ? "ludo-" + k : "$&");
    const vu = L.find(x => ici(x[0], v)) || L.find(x => ici(x[0], mere));
    n.innerHTML = L.map(x => `<a href="${esc(x[0])}"${x === vu ? ' aria-current="page"' : ""}>${esc(x[1])}</a>`).join("");
    const a = n.querySelector("[aria-current]"); if (a) n.scrollLeft = Math.max(0, a.offsetLeft - 200);
  }
  return { sous };
})();
