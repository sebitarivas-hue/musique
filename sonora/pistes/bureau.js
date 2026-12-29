// Pistes sur ordinateur : ce que la feuille de style ne peut pas faire seule (bureau.css).
// ① L'entrée « Ou pars de zéro » sort de l'arrangement et vient sous les styles. ② Un seul tiroir ouvert à droite à la fois.
export const BUREAU = "(min-width: 1001px) and (min-height: 600px)";
export function monterBureau($) {
  const mq = matchMedia(BUREAU), app = $("pistes-app"), debut = $("debut"), lieu = document.createComment("debut");
  debut.parentNode.insertBefore(lieu, debut);
  const ranger = () => { if (mq.matches) $("consignes").after(debut); else lieu.after(debut); };
  if (mq.addEventListener) mq.addEventListener("change", ranger); else mq.addListener(ranger);
  ranger();
  const tiroirs = ["boucles", "styles", "projets", "effets"].map(id => $(id)), fermer = { styles: () => { $("styles").hidden = true; }, boucles: () => { const b = $("boucles").querySelector('[data-b="fermer"]'); if (b) b.click(); else $("boucles").hidden = true; }, projets: () => $("projets-fermer").click(), effets: () => { const b = $("effets").querySelector(".croix-b, .fx-fermer"); if (b) b.click(); else $("effets").hidden = true; } };
  new MutationObserver(l => { if (!mq.matches) return; const ouvert = l.map(m => m.target).find(t => tiroirs.includes(t) && !t.hidden); if (l.some(m => m.target.id === "midi" && !m.target.hidden)) for (const t of tiroirs) if (!t.hidden) fermer[t.id]();   // le clavier s'ouvre en bas : la musique garde sa largeur
    if (ouvert) for (const t of tiroirs) if (t !== ouvert && !t.hidden) fermer[t.id]();
    document.body.classList.toggle("b-tiroir", tiroirs.some(t => !t.hidden)); }).observe(app, { attributes: true, attributeFilter: ["hidden"], subtree: true });
  // l'éditeur vient de s'ouvrir en bas : la mesure qu'on modifie reste visible au-dessus
  new MutationObserver(() => { if (mq.matches && !$("dock").hidden) setTimeout(() => { const c = document.querySelector('#blocs .bl-case[aria-pressed="true"]'); if (c) c.scrollIntoView({ block: "nearest" }); }, 80); }).observe($("dock"), { attributes: true, attributeFilter: ["hidden"] });
}
