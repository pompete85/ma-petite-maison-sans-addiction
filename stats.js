/* Petites statistiques de visite.
   - GoatCounter (compte mapetitemaison) : comptage anonyme des visites
     et des clics d'installation, sans cookie et sans identifiant durable.
     C'est lui qui donne le vrai compteur simple à Anne. Il n'est pas
     chargé si la personne a dit « non » au bandeau / retiré son accord.
     Les chemins /ma-petite-maison-sans-addiction/… distinguent cette
     version de la première (/ma-petite-maison-test/…) dans le même compte.
   - Google Analytics : même balise que la première version, seulement
     après le « oui » explicite ; rien n'est chargé avant. */
(function () {
  "use strict";
  var ID_GA = "G-0SYY1E58ZK";
  var CLE_ACCORD = "mpm-accord-statistiques-v1";
  var gaCharge = false;
  var gcCharge = false;
  var gcFile = [];

  function accord() {
    try { return localStorage.getItem(CLE_ACCORD); } catch (e) { return null; }
  }
  function poserAccord(valeur) {
    try { localStorage.setItem(CLE_ACCORD, valeur); } catch (e) {}
  }

  function chargerAnalytics() {
    if (gaCharge) return;
    gaCharge = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", ID_GA, { anonymize_ip: true });
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + ID_GA;
    document.head.appendChild(s);
  }

  function chargerGoatCounter() {
    if (gcCharge || accord() === "non") return;
    gcCharge = true;
    var s = document.createElement("script");
    s.async = true;
    s.setAttribute("data-goatcounter",
      "https://mapetitemaison.goatcounter.com/count");
    s.src = "https://gc.zgo.at/count.js";
    s.onload = function () {
      gcFile.forEach(function (ev) {
        if (window.goatcounter && window.goatcounter.count) {
          window.goatcounter.count(ev);
        }
      });
      gcFile = [];
    };
    document.head.appendChild(s);
  }

  function evenementGoatCounter(nom) {
    if (accord() === "non") return;
    var ev = {
      path: nom.replace(/_/g, "-") + "-sans-addiction",
      title: nom,
      event: true
    };
    if (window.goatcounter && window.goatcounter.count) {
      window.goatcounter.count(ev);
    } else {
      gcFile.push(ev);
      chargerGoatCounter();
    }
  }

  /* Événement Google Analytics compté seulement si l'accord a été donné.
     Sert de compteur de téléchargements séparé pour cette version :
     clic_telecharger, installation_acceptee, app_installee. */
  window.mpmEvenement = function (nom) {
    evenementGoatCounter(nom);
    if (accord() !== "oui") return;
    chargerAnalytics();
    if (window.gtag) {
      window.gtag("event", nom, { app_version: "sans-addiction" });
    }
  };

  function bandeauAccord() {
    if (accord()) return;
    var boite = document.createElement("div");
    boite.className = "accord-stats";
    boite.setAttribute("role", "region");
    boite.setAttribute("aria-label", "Petites statistiques de visite");
    boite.innerHTML =
      "<p>De petites statistiques de visite, seulement si tu es d’accord, " +
      "pour savoir si la maison plaît. Rien sur tes compteurs : " +
      "ta maison reste sur ton téléphone ❤ " +
      "<a href=\"confidentialite.html\">En savoir plus</a></p>" +
      "<div class=\"accord-stats-boutons\">" +
      "<button type=\"button\" class=\"accord-oui\">Oui, d’accord</button>" +
      "<button type=\"button\" class=\"accord-non\">Non merci</button>" +
      "</div>";
    document.body.appendChild(boite);
    boite.querySelector(".accord-oui").addEventListener("click", function () {
      poserAccord("oui");
      boite.remove();
      chargerAnalytics();
    });
    boite.querySelector(".accord-non").addEventListener("click", function () {
      poserAccord("non");
      boite.remove();
    });
  }

  /* Retirer son accord (page confidentialite.html) */
  var boutonRetrait = document.getElementById("btn-retirer-accord");
  if (boutonRetrait) {
    boutonRetrait.addEventListener("click", function () {
      poserAccord("non");
      var mot = document.getElementById("accord-retire-mot");
      if (mot) mot.hidden = false;
      boutonRetrait.hidden = true;
    });
    if (accord() !== "oui") boutonRetrait.hidden = true;
  }

  /* Installation sur le téléphone (page telecharger.html) */
  var inviteInstallation = null;
  var boutonInstaller = document.getElementById("btn-installer");
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    inviteInstallation = e;
    if (boutonInstaller) boutonInstaller.hidden = false;
    var aide = document.getElementById("install-aide-manuelle");
    if (aide) aide.hidden = true;
  });
  if (boutonInstaller) {
    boutonInstaller.addEventListener("click", function () {
      window.mpmEvenement("clic_telecharger");
      if (!inviteInstallation) return;
      inviteInstallation.prompt();
      inviteInstallation.userChoice.then(function (choix) {
        if (choix && choix.outcome === "accepted") {
          window.mpmEvenement("installation_acceptee");
        }
        inviteInstallation = null;
        boutonInstaller.hidden = true;
      });
    });
  }
  window.addEventListener("appinstalled", function () {
    window.mpmEvenement("app_installee");
    var mot = document.getElementById("install-reussie");
    if (mot) mot.hidden = false;
    if (boutonInstaller) boutonInstaller.hidden = true;
  });

  /* Encadrés d'aide selon l'appareil / l'application d'ouverture */
  var agent = navigator.userAgent || "";
  var dansFacebook = /FBAN|FBAV|FB_IAB|Instagram|Messenger/i.test(agent);
  var encadreFb = document.getElementById("encadre-facebook");
  if (encadreFb && dansFacebook) encadreFb.hidden = false;
  var surIphone = /iPhone|iPad|iPod/i.test(agent);
  var encadreIphone = document.getElementById("encadre-iphone");
  if (encadreIphone && surIphone && !dansFacebook) encadreIphone.hidden = false;

  /* Application installable + cache doux */
  if ("serviceWorker" in navigator &&
      (location.protocol === "https:" || location.hostname === "localhost")) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("service-worker.js").catch(function () {});
    });
  }

  chargerGoatCounter();
  if (accord() === "oui") chargerAnalytics();
  bandeauAccord();
})();
