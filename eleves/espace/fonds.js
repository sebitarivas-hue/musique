/* Les photos arrivent quand on s'en approche (29/12/2026, ordinateurs et connexions modestes) : la page Jouer demandait 4 Mo de photos d'un coup.
   Une photo posée en fond (style="background-image:…") attend d'être à moins d'un demi-écran environ. Rien ne change dans le code des pages : tout se passe ici.
   Sans IntersectionObserver, ou à l'impression, toutes les photos sont là tout de suite. */
(() => {
  if (!window.IntersectionObserver || !window.MutationObserver) return;
  const Q = '[style*="background-image"]:not(.fond-vu):not(#bl-photo)', R = document.documentElement, s = document.createElement("style");
  s.textContent = `.fonds-au-fil ${Q}{background-image:none!important;-webkit-mask-image:none!important;mask-image:none!important}`; document.head.appendChild(s); R.classList.add("fonds-au-fil");
  const vu = e => { e.classList.add("fond-vu"); io.unobserve(e); if (window.FORMES) FORMES.refaire(e); };   /* la silhouette détourée se pose quand sa photo est là */
  const io = new IntersectionObserver(L => L.forEach(x => {
    if (!x.isIntersecting) return; const e = x.target; vu(e);
    /* une bande qui glisse de côté : ses autres photos viennent avec la première */
    for (let p = e.parentElement, i = 0; p && p !== document.body && i < 4; p = p.parentElement, i++) if (p.scrollWidth > p.clientWidth + 8 && /auto|scroll/.test(getComputedStyle(p).overflowX)) { p.querySelectorAll(Q).forEach(vu); break; }
  }), { rootMargin: "60% 0px" });
  const suivre = d => { if (d.nodeType !== 1) return; if (d.matches(Q)) io.observe(d); d.querySelectorAll(Q).forEach(e => io.observe(e)); };
  suivre(R); new MutationObserver(L => L.forEach(m => m.addedNodes.forEach(suivre))).observe(R, { childList: true, subtree: true });
  addEventListener("beforeprint", () => document.querySelectorAll(Q).forEach(vu));
})();
