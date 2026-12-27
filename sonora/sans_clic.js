/* Pas de clic quand un son s'arrête (retour de Sébastien, 27/12/2026 : « il y a un bug sonore sur le site, ça fait des clics »).
   Un son coupé net, au milieu de son onde, fait un clic. Ici, toute source arrêtée « maintenant » s'éteint en 20 ms, partout : cours, jeux, TIMBRE, Harmonie, Pistes, Orchestre.
   Un arrêt programmé à l'avance garde l'enveloppe de son auteur ; un rendu hors ligne (export, mixage) n'est pas touché.
   Chargé avant tout le reste : dans la page du site (outils/site.py) et dans chaque page de SONORA (outils/espace_eleve/integrer.py). */
(function () {
  "use strict";
  var S = window.AudioScheduledSourceNode, N = window.AudioNode, P = window.AudioParam, G = window.GainNode; if (!S || !N || !P || !G || window.taire) return;
  var OFF = window.OfflineAudioContext || function () {}, DUREE = .02, relier = N.prototype.connect, delier = N.prototype.disconnect, finir = S.prototype.stop, finirB = window.AudioBufferSourceNode && Object.prototype.hasOwnProperty.call(AudioBufferSourceNode.prototype, "stop") ? AudioBufferSourceNode.prototype.stop : null;
  /* Le navigateur calcule le son par paquets : le fondu commence au paquet suivant, sinon il est déjà passé quand il est lu, et le son claque quand même (téléphone ou poste chargé). */
  function avance(c) { return Math.min(.06, Math.max(.025, 2 * (c.baseLatency || 0))); }
  function fondre(g) { var t = g.context.currentTime + avance(g.context), p = g.gain, v = p.value; try { p.cancelScheduledValues(t); p.setValueAtTime(v, t); p.linearRampToValueAtTime(0, t + DUREE); } catch (_) {} }
  S.prototype.connect = function (d) {
    if (d instanceof P || this.context instanceof OFF) return relier.apply(this, arguments);
    if (!this._fondu) { this._fondu = this.context.createGain(); relier.call(this, this._fondu); }
    return relier.apply(this._fondu, arguments);
  };
  S.prototype.disconnect = function (d) {
    var f = this._fondu, moi = this; if (!f || d instanceof P) return delier.apply(this, arguments);
    if (arguments.length) return delier.apply(f, arguments);
    this._fondu = null; if (!this._eteinte) fondre(f); setTimeout(function () { try { delier.call(moi, f); } catch (_) {} try { delier.call(f); } catch (_) {} }, 140);
  };
  function arreter(natif) { return function (quand) {
    var c = this.context; if (c instanceof OFF || (quand !== undefined && quand > c.currentTime + .002)) return natif.apply(this, arguments);
    if (this._eteinte) return;
    natif.call(this, c.currentTime + avance(c) + DUREE + .01); this._eteinte = true; if (this._fondu) fondre(this._fondu);
  }; }
  S.prototype.stop = arreter(finir); if (finirB) AudioBufferSourceNode.prototype.stop = arreter(finirB);
  /* Couper une sortie entière (plusieurs sources mélangées) : elle s'éteint, puis elle est débranchée. */
  window.taire = function (n) { if (!n) return; if (n instanceof G && !(n.context instanceof OFF)) { fondre(n); setTimeout(function () { try { n.disconnect(); } catch (_) {} }, 140); } else n.disconnect(); };
})();
