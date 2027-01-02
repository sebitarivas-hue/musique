// Partition en accords (grand portée : clé de sol et clé de fa), dessinée en SVG. Sans DOM : testé dans Node.
// Une colonne par accord, avec son nom au-dessus ; les altérations sont écrites devant chaque note altérée (pas d'armure : choix simple et lisible).
import { nomNote } from "./theorie.js?v=04eb9e37f6";
const NATURELS = [0, 2, 4, 5, 7, 9, 11], pc = m => ((m % 12) + 12) % 12;
const ESPACE = 10, PAS = ESPACE / 2;
// Vraies clés de sol et de fa : contours de la police Bravura (Steinberg, licence SIL OFL 1.1), posés sur la ligne du sol et sur celle du fa.
const CLE_SOL = "M15 -16.6Q15 -17 15 -17.1Q15.1 -17.2 15.3 -17.4Q18.6 -20.4 20.7 -24.2Q22.8 -28 22.9 -32.6Q22.9 -35.2 22.2 -37.7Q21.5 -40.1 20.3 -41.9Q19.8 -42.6 19.2 -43.2Q18.6 -43.9 18.2 -43.9Q17.8 -43.9 17 -43.3Q16.2 -42.7 15.6 -42Q13.4 -39.5 12.5 -36.1Q11.6 -32.8 11.7 -29.6Q11.7 -27.8 11.8 -26Q12 -24.3 12.2 -23Q12.3 -22.7 12.3 -22.5Q12.2 -22.3 11.9 -22Q7.4 -18.5 3.8 -14Q0.2 -9.5 0 -3.5Q0 1.9 3.6 5.9Q7.2 9.9 14.6 10.1Q15.3 10.1 16 10Q16.7 10 17.3 9.8Q17.6 9.8 17.8 9.8Q17.9 9.8 17.9 10.2Q18.3 12.3 18.6 14.5Q19 16.8 19 18.2Q18.8 22.5 16.7 23.8Q14.6 25 12.6 24.9Q11 24.8 10.2 24.5Q9.4 24.1 9.4 23.7Q9.4 23.5 9.7 23.4Q10 23.2 10.7 23Q11.7 22.8 12.5 21.9Q13.4 21 13.4 19.3Q13.4 17.6 12.4 16.4Q11.4 15.2 9.6 15.2Q7.5 15.2 6.4 16.6Q5.3 17.9 5.3 19.8Q5.2 21.9 6.8 24Q8.4 26.2 12.9 26.3Q15.1 26.4 17.8 24.9Q20.5 23.3 20.8 18.3Q20.7 16.5 20.4 14.1Q20 11.7 19.6 9.8Q19.5 9.4 19.6 9.3Q19.7 9.2 20.1 9.1Q23.2 7.8 25 5.4Q26.8 3 26.8 -0.4Q26.8 -4.4 24.2 -7.2Q21.7 -10 17.2 -10.1Q16.4 -10 16.3 -10.2Q16.1 -10.3 16 -10.8ZM18.8 -37.7Q19.8 -37.7 20.5 -36.9Q21.2 -36.1 21.2 -34.4Q21.1 -31.1 18.9 -28.4Q16.8 -25.7 14.2 -23.6Q14 -23.4 13.9 -23.5Q13.8 -23.6 13.7 -24Q13.6 -24.8 13.6 -25.7Q13.5 -26.7 13.5 -27.6Q13.6 -32.4 15.2 -35Q16.9 -37.7 18.8 -37.7ZM14.4 -10.5Q14.6 -10 14.4 -9.8Q14.4 -9.7 13.8 -9.5Q11.2 -8.6 9.6 -6.5Q8.1 -4.4 8 -1.8Q8.1 1 9.3 2.8Q10.6 4.6 12.6 5.3Q12.9 5.4 13.2 5.5Q13.5 5.6 13.7 5.6Q14 5.6 14.1 5.4Q14.2 5.3 14.2 5.1Q14.2 4.9 14 4.8Q13.8 4.7 13.6 4.6Q12.3 4 11.5 2.9Q10.8 1.7 10.7 0.3Q10.8 -1.4 11.8 -2.6Q12.9 -3.8 14.7 -4.4Q15.2 -4.5 15.3 -4.4Q15.5 -4.4 15.5 -4L17.5 7.9Q17.6 8.2 17.5 8.3Q17.4 8.4 17 8.4Q16.5 8.5 15.9 8.6Q15.3 8.6 14.7 8.6Q9.4 8.6 6.3 6Q3.3 3.4 3.2 -0.8Q3.1 -2.6 3.8 -4.9Q4.5 -7.2 6.9 -10.1Q8.7 -12 10.2 -13.4Q11.6 -14.6 13 -15.8Q13.3 -16 13.4 -16Q13.6 -15.9 13.6 -15.6ZM17.2 -4.1Q17.1 -4.5 17.2 -4.6Q17.3 -4.7 17.6 -4.7Q20.1 -4.4 21.8 -2.6Q23.5 -0.8 23.6 1.8Q23.5 3.8 22.5 5.2Q21.5 6.7 19.8 7.5Q19.4 7.7 19.3 7.7Q19.2 7.6 19.2 7.3Z", CLE_FA = "M10.1 -10.5Q4.9 -10.3 2.4 -7.5Q-0 -4.6 0 -1.6Q0 0.9 1.2 2.6Q2.5 4.3 4.9 4.4Q6.8 4.4 8 3.2Q9.1 2 9.2 0.2Q9.1 -1.8 8 -2.9Q6.8 -4 5.3 -4Q4.5 -4 4.1 -3.9Q3.7 -3.7 3.3 -3.7Q2.9 -3.7 2.8 -3.9Q2.7 -4.1 2.7 -4.4Q2.7 -5.8 4.4 -7.3Q6.1 -8.8 9.2 -9Q12.3 -8.9 13.8 -6.1Q15.2 -3.3 15.2 1.5Q15.2 9.7 11.3 15Q7.4 20.3 0.4 24.2Q0.1 24.4 -0 24.5Q-0.2 24.7 -0.2 24.9Q-0.2 25.1 -0.1 25.2Q0 25.4 0.3 25.4Q0.6 25.4 1 25.2Q8.7 21.7 14.8 15.9Q20.9 10.2 21.2 1.1Q21.2 -4.2 18.2 -7.3Q15.3 -10.4 10.1 -10.5ZM25.2 -7.2Q24.2 -7.2 23.6 -6.6Q23 -6 23 -5Q23 -4 23.6 -3.4Q24.2 -2.8 25.2 -2.8Q26.1 -2.8 26.7 -3.4Q27.3 -4 27.4 -5Q27.3 -6 26.7 -6.6Q26.1 -7.2 25.2 -7.2ZM25.2 2.8Q24.2 2.8 23.6 3.4Q23 4 23 5Q23 6 23.6 6.6Q24.2 7.2 25.2 7.2Q26.2 7.2 26.8 6.6Q27.4 6 27.4 5Q27.4 4 26.8 3.4Q26.2 2.8 25.2 2.8Z";
// Écrit une hauteur midi avec l'orthographe de l'accord (Fa♯ ou Sol♭ selon l'accord) : { lettre, alt, octave, n } où n est le numéro diatonique (do4 = 28).
export function ecrireMidi(midi, accord) {
  const note = accord && accord.notes && accord.notes.find(x => pc(x.midi) === pc(midi));
  let lettre, alt; if (note) { lettre = note.lettre; alt = note.alt; } else { const c = pc(midi), l = NATURELS.findIndex(x => x === c); if (l >= 0) { lettre = l; alt = 0; } else { lettre = NATURELS.findIndex(x => x === c - 1); alt = 1; } }
  const octave = (midi - alt - NATURELS[lettre]) / 12 - 1; return { lettre, alt, octave: Math.round(octave), n: 7 * Math.round(octave) + lettre, midi };
}
const FOND = { sol: 30, fa: 18 };   // numéro diatonique de la ligne du bas : mi4 en clé de sol, sol2 en clé de fa
export function portee(n, cle) { return n; }
const glyphe = alt => alt === 0 ? "" : alt === 1 ? "♯" : alt === -1 ? "♭" : alt === 2 ? "𝄪" : alt === -2 ? "♭♭" : "";
// colonnes : [{ nom, notes: [midi...], accord, duree: 1, 2 ou 4 temps }]. courant : indice de la colonne à mettre en valeur.
export function partitionSVG(colonnes, { courant = -1, largeurColonne = 84 } = {}) {
  const M = 64, colW = largeurColonne, W = M + colonnes.length * colW + 16, yS = 78, yF = yS + 4 * ESPACE + 74, H = yF + 4 * ESPACE + 56;
  const yLigne = (cle, k) => (cle === "sol" ? yS : yF) + k * ESPACE;              // k = 0 : ligne du haut
  const yNote = (n, cle) => (cle === "sol" ? yS + 4 * ESPACE : yF + 4 * ESPACE) - (n - FOND[cle]) * PAS;
  let s = `<svg class="partition" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Partition : ${colonnes.length} accords en clé de sol et en clé de fa">`;
  s += `<rect width="${W}" height="${H}" fill="#F0EFE8"/>`;
  colonnes.forEach((c, i) => { if (i === courant) s += `<rect class="courant" x="${M + i * colW}" y="14" width="${colW}" height="${H - 24}" fill="#D6FF00" opacity=".55"/>`; });
  for (const cle of ["sol", "fa"]) for (let k = 0; k < 5; k++) s += `<line class="ligne" x1="${M - 50}" x2="${W - 8}" y1="${yLigne(cle, k)}" y2="${yLigne(cle, k)}" stroke="#11110F" stroke-width="1.2"/>`;
  s += `<line x1="${M - 50}" x2="${M - 50}" y1="${yS}" y2="${yF + 4 * ESPACE}" stroke="#11110F" stroke-width="2"/>`;
  s += `<path class="cle" transform="translate(${M - 46} ${yS + 3 * ESPACE})" d="${CLE_SOL}" fill="#11110F"/><path class="cle" transform="translate(${M - 46} ${yF + ESPACE})" d="${CLE_FA}" fill="#11110F"/>`;
  colonnes.forEach((c, i) => {
    const x0 = M + i * colW, xc = x0 + colW / 2 + 6, notes = c.notes.map(m => ecrireMidi(m, c.accord)).map(n => ({ ...n, cle: n.midi >= 60 ? "sol" : "fa" })).sort((a, b) => a.midi - b.midi);
    s += `<g class="col" data-i="${i}">`;
    if (c.nom) s += `<text class="nom" x="${x0 + colW / 2}" y="${yS - 30}" text-anchor="middle" font-family="Instrument Sans, Arial, sans-serif" font-size="15" font-weight="700" fill="#11110F">${c.nom.replace(/&/g, "&amp;")}</text>`;
    for (const cle of ["sol", "fa"]) {
      const L = notes.filter(n => n.cle === cle); if (!L.length) continue;
      const decale = new Set(); for (let k = 1; k < L.length; k++) if (L[k].n - L[k - 1].n === 1 && !decale.has(k - 1)) decale.add(k);   // secondes : la tête du dessus se place à droite
      const accRang = []; L.slice().reverse().forEach((n, k) => { if (n.alt) accRang.push(n); });
      L.forEach((n, k) => {
        const y = yNote(n.n, cle), x = xc + (decale.has(k) ? 11 : 0), basse = FOND[cle], haut = basse + 8;
        for (let l = basse - 2; n.n <= l; l -= 2) { const yl = yNote(l, cle); s += `<line class="supp" x1="${x - 11}" x2="${x + 11}" y1="${yl}" y2="${yl}" stroke="#11110F" stroke-width="1.2"/>`; }
        for (let l = haut + 2; n.n >= l; l += 2) { const yl = yNote(l, cle); s += `<line class="supp" x1="${x - 11}" x2="${x + 11}" y1="${yl}" y2="${yl}" stroke="#11110F" stroke-width="1.2"/>`; }
        s += `<ellipse class="tete" data-midi="${n.midi}" data-note="${nomNote(n.lettre, n.alt)}${n.octave}" cx="${x}" cy="${y}" rx="6.4" ry="4.6" transform="rotate(-18 ${x} ${y})" fill="${(c.duree || 4) >= 4 || (c.duree === 2) ? "none" : "#11110F"}" stroke="#11110F" stroke-width="${(c.duree || 4) >= 4 ? 2 : 1.6}"/>`;
        if (n.alt) { const dx = accRang.indexOf(n); s += `<text class="alt" x="${xc - 18 - (dx % 2) * 11 - (decale.has(k) ? 0 : 0)}" y="${y + 5}" text-anchor="middle" font-family="Georgia, serif" font-size="17" fill="#11110F">${glyphe(n.alt)}</text>`; }
      });
      if ((c.duree || 4) < 4) { const hauts = L[L.length - 1], bas = L[0], monte = cle === "fa" ? false : false; const x = xc + 6.2, y1 = yNote(L[0].n, cle), y2 = yNote(L[L.length - 1].n, cle); s += `<line class="hampe" x1="${x}" x2="${x}" y1="${y1}" y2="${y2 - 30}" stroke="#11110F" stroke-width="1.6"/>`; }
    }
    s += `<line class="mesure" x1="${x0 + colW}" x2="${x0 + colW}" y1="${yS}" y2="${yF + 4 * ESPACE}" stroke="#11110F" stroke-width="1.4"/></g>`;
  });
  return s + `</svg>`;
}
