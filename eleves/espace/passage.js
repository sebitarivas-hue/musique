/* La barre du professeur (Sébastien, 28/12/2026 : « il faut aussi que je puisse naviguer facilement entre les menus élèves, prof, puis mes classes »).
   La même barre en haut des deux espaces : d'un geste, la même page vue par l'enseignant ou par l'élève ; d'un autre, une classe et sa prochaine séance.
   Les classes et leurs dates (outils/organisation/plans.py) ne sont écrites que dans la page enseignante, chiffrée ; elle les pose dans ce navigateur (« prof-classes »), où l'espace élève les relit.
   Un élève n'a pas cette donnée : il ne voit pas la barre et garde la porte de sa classe. « Oublier le code sur cet appareil » efface aussi les classes. */
window.PASSAGE = (() => {
  const lit = k => { try { return localStorage.getItem(k) || ""; } catch (_) { return ""; } }, ecrit = (k, x) => { try { localStorage.setItem(k, x); } catch (_) {} };
  const el = id => document.getElementById(id), NIV4 = ["6e", "5e", "4e", "3e"], P = "eleves/espace/";
  let L = [], URL_PROF = "";
  function lire() { if (L.length) return L; try { const o = JSON.parse(lit("prof-classes") || "null"); if (o && Array.isArray(o.l)) { L = o.l; URL_PROF = String(o.url || ""); } } catch (_) {} return L; }
  /* Dans l'espace élève : ce navigateur est-il celui du professeur ? */
  const prof = () => !!lit("prof-ok") && lire().length > 0 && /^\/[\w\/.-]*$/.test(URL_PROF);
  const mois = "janvier février mars avril mai juin juillet août septembre octobre novembre décembre".split(" "), jour = "dimanche lundi mardi mercredi jeudi vendredi samedi".split(" ");
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`, auj = () => iso(new Date());
  const enClair = d => { const [a, m, j] = d.split("-").map(Number), x = new Date(a, m - 1, j), y = new Date(); if (d === auj()) return "Aujourd'hui"; y.setDate(y.getDate() + 1); if (d === iso(y)) return "Demain"; return `${jour[x.getDay()]} ${j === 1 ? "1er" : j} ${mois[m - 1]}`; };
  const choisie = () => lire().find(c => c.nom === lit("prof-classe")) || null, niveau = () => { const c = choisie(); return c ? c.niv : NIV4.includes(lit("prof-classe")) ? lit("prof-classe") : ""; };
  /* La prochaine séance de cours de la classe : celle du jour jusqu'au soir, puis la suivante. */
  const prochaine = c => c.s.find(s => s[0] >= auj() && s[1]) || [...c.s].reverse().find(s => s[1]), suivante = c => c.s.find(s => s[0] >= auj());
  const quand = c => { const s = suivante(c); return s ? `${enClair(s[0])}, ${s[3]}` : "Année terminée"; };
  /* La même page dans l'autre espace. */
  function miroir(v) {
    if (D.eleves) { if (/^(aujourdhui|explore)?$/.test(v)) return "semaine"; if (/^(jeux-|chemin|orchestre|parcours|ludo-?$)/.test(v)) return "jouer"; if (/^reviser/.test(v)) return "cours-" + (maClasse() || "6e"); return v; }
    if (/^(semaine|lycee|programme|guide|accueil|themes)?($|-)/.test(v)) return "aujourdhui"; return v.replace(/^proj-([3-6]e)/, "seance-$1").replace(/^(?:eval|saisie|bilan)(-[3-6]e)?$/, "reviser$1").replace(/^projeter$/, "cours");
  }
  const page = () => decodeURIComponent((location.hash || "").slice(1)), autre = () => (D.eleves ? URL_PROF : "eleves/index.html") + "#" + miroir(page());
  /* La page où l'on arrive en changeant de classe : la même, si elle existe par niveau ; sinon la prochaine séance de cette classe. */
  function arrivee(c, k) {
    const v = page(), m = v.match(/^((?:cours|pratiquer|reviser|eval|saisie|bilan|chorale)-)[3-6]e(-.*)?$/), s = c && prochaine(c); if (m) return m[1] + k + (m[2] || "");
    if (s) return `seance-${k}-${s[1]}-${s[2]}`; return D.eleves ? "aujourdhui" : "cours-" + k;
  }
  function choisir(c, k) {
    ecrit("prof-classe", c ? c.nom : k); regler(k); if (!D.eleves && c && typeof classesDe === "function") { const x = classesDe(k).find(([, y]) => y.nom.trim().toLowerCase() === c.nom.toLowerCase()); if (x) ecrit("saisie-classe-" + k, x[0]); }
    const u = "#" + arrivee(c, k); fermer(); if (location.hash === u) rendre(); else location.hash = u;
  }
  function regler(k) { if (!k) return; ecrit("classe", k); ecrit("niv", k); if (D.eleves && D.codes) ecrit("classe-ok", D.codes[k]); }
  /* ---------- L'index des classes : quatre colonnes, une par niveau ---------- */
  let avant = null;
  function fermer() { const i = el("pz-index"); if (!i) return; i.remove(); document.documentElement.classList.remove("pz-ouvert"); const b = el("pz-cl"); if (b) b.setAttribute("aria-expanded", "false"); if (avant && avant.isConnected) avant.focus(); avant = null; }
  function ouvrir() {
    if (el("pz-index")) { fermer(); return; } avant = document.activeElement; const c = choisie(), n = niveau(), d = document.createElement("div"), R = D.eleves ? "espace/" : P;
    const ligne = x => { const s = suivante(x), a = s && s[0] === auj(); return `<li><button type="button" data-c="${esc(x.nom)}"${c === x ? ' aria-current="true"' : ""}${a ? ' class="auj"' : ""}><b>${esc(x.nom.slice(3))}</b><span>${esc(quand(x))}</span></button></li>`; };
    d.id = "pz-index"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); d.setAttribute("aria-label", "Choisir une classe");
    d.innerHTML = `<button type="button" id="pz-x">Fermer</button><div class="pz-cols">${NIV4.map(k => `<section data-k="${k}"><button type="button" class="pz-niv" data-n="${k}"${n === k && !c ? ' aria-current="true"' : ""}><i style="background-image:url(${R}${k}-${(prochaine(lire().find(x => x.niv === k)) || [0, 1])[1]}.jpg)"></i><b>${k}</b><span>Toute la ${k}</span></button><ul>${lire().filter(x => x.niv === k).map(ligne).join("")}</ul></section>`).join("")}</div>`;
    document.body.append(d); document.documentElement.classList.add("pz-ouvert"); el("pz-cl").setAttribute("aria-expanded", "true"); el("pz-x").onclick = fermer;
    d.querySelectorAll("[data-c]").forEach(b => b.onclick = () => { const x = lire().find(y => y.nom === b.dataset.c); choisir(x, x.niv); }); d.querySelectorAll("[data-n]").forEach(b => b.onclick = () => choisir(null, b.dataset.n));
    d.onkeydown = e => { if (e.key === "Escape") { e.stopPropagation(); fermer(); } if (e.key !== "Tab") return; const B = [...d.querySelectorAll("button")], i = B.indexOf(document.activeElement); if (e.shiftKey && i === 0) { e.preventDefault(); B[B.length - 1].focus(); } else if (!e.shiftKey && i === B.length - 1) { e.preventDefault(); B[0].focus(); } };
    (d.querySelector("[aria-current]") || el("pz-x")).focus();
  }
  function passer() {
    const h = document.documentElement, ici = D.eleves ? prof() : lire().length > 0 && role() === "prof" && !document.body.classList.contains("porte"); let b = el("pz");
    if (!ici || el("proj")) { if (b) b.remove(); h.classList.remove("pz"); return; }
    if (!b) { b = document.createElement("div"); b.id = "pz"; b.setAttribute("role", "navigation"); b.setAttribute("aria-label", "Barre du professeur"); const y = scrollY; h.style.overflowAnchor = "none"; document.body.prepend(b); if (y < 90) scrollTo(0, 0); setTimeout(() => { h.style.overflowAnchor = ""; }, 400); } h.classList.add("pz");
    const c = choisie(), n = niveau(), s = c && prochaine(c), u = s && `#seance-${c.niv}-${s[1]}-${s[2]}`, x = esc(autre());
    b.innerHTML = `<div class="pz-in"><div class="pz-es"><a href="${D.eleves ? x : "#semaine"}"${D.eleves ? "" : ' aria-current="true"'}>Prof</a><a href="${D.eleves ? "#aujourdhui" : x}"${D.eleves ? ' aria-current="true"' : ""}>Élève</a></div><button type="button" id="pz-cl" aria-haspopup="dialog" aria-expanded="false"><b>${c ? `<i>${esc(c.niv)}</i> ${esc(c.nom.slice(3))}` : n ? `Toute la <i>${n}</i>` : "Mes classes"}</b></button>${s ? `<a class="pz-pro" href="${u}"><b>${esc(enClair(s[0]))}</b> <span>${esc(s[3])}</span></a>${D.eleves ? "" : `<a class="pz-dia" href="#proj-${u.slice(8)}">Projeter</a>`}` : ""}</div>`;
    el("pz-cl").onclick = ouvrir;
  }
  function demarrer() {
    if (!D.eleves && window.CLASSES_PROF) { L = window.CLASSES_PROF; URL_PROF = location.pathname; }
    const poser = () => { if (!D.eleves && L.length && role() === "prof" && !document.body.classList.contains("porte") && !el("pz")) { ecrit("prof-classes", JSON.stringify({ url: URL_PROF, l: L })); if (!lit("prof-ok")) ecrit("prof-ok", "ici"); } passer(); };
    let prevu = 0; const vite = () => { if (prevu) return; prevu = 1; queueMicrotask(() => { prevu = 0; poser(); }); };
    new MutationObserver(vite).observe(el("app"), { childList: true }); addEventListener("hashchange", () => { fermer(); setTimeout(vite, 0); }); vite();
  }
  return { prof, ouvrir, demarrer, regler, niveau };
})();
