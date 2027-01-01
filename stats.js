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

  /* Provenance douce (ex. QR code de l'affiche pharmacie :
       telecharger.html?source=pharmacie). Comptage anonyme seulement :
       on sait combien de visites viennent de l'affiche, jamais qui. */
    var sourceVisite = null;
    try {
      var paramSource = new URLSearchParams(location.search).get("source");
      if (paramSource && /^[a-z0-9-]{2,30}$/.test(paramSource)) {
        sourceVisite = paramSource;
        try { localStorage.setItem("mpm-source-visite", paramSource); } catch (e) {}
      } else {
        sourceVisite = localStorage.getItem("mpm-source-visite");
      }
    } catch (e) {}
    window.mpmSourceVisite = sourceVisite;

    /* Événement Google Analytics compté seulement si l'accord a été donné.
     Sert de compteur de téléchargements séparé pour cette version :
     clic_telecharger, installation_acceptee, app_installee. */
  window.mpmEvenement = function (nom) {
    evenementGoatCounter(nom);
        if (sourceVisite) {
          evenementGoatCounter(nom + "_" + sourceVisite.replace(/-/g, "_"));
        }
    if (accord() !== "oui") return;
    chargerAnalytics();
    if (window.gtag) {
      window.gtag("event", nom, {
      app_version: "sans-addiction",
      source_visite: sourceVisite || "direct"
    });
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

  /* Installation sur le téléphone (page telecharger.html).
     Le bouton répond toujours : invite directe de Chrome si elle est là,
     sinon aide douce des trois petits points, jamais un clic sans effet. */
  var agent = navigator.userAgent || "";
  var dansFacebook = /FBAN|FBAV|FB_IAB|Instagram|Messenger/i.test(agent);
  var surIphone = /iPhone|iPad|iPod/i.test(agent);
  var inviteInstallation = window.mpmInviteInstallation || null;
  var boutonInstaller = document.getElementById("btn-installer");
  var aideManuelle = document.getElementById("install-aide-manuelle");
  var messageInstall = document.getElementById("install-message");
  var dejaInstallee =
    (window.matchMedia &&
     window.matchMedia("(display-mode: standalone)").matches) ||
    navigator.standalone === true;

  function montrerMessageInstall(texte) {
    if (!messageInstall) return;
    messageInstall.textContent = texte;
    messageInstall.hidden = false;
  }
  function montrerAideInstallation() {
    var cible = dansFacebook
      ? document.getElementById("encadre-facebook")
      : (surIphone
          ? document.getElementById("encadre-iphone")
          : aideManuelle);
    if (dansFacebook) {
      montrerMessageInstall(
        "Pour installer ta maison tranquillement, ouvre d’abord cette page " +
        "dans Chrome, avec les trois petits points en haut ❤");
    } else if (surIphone) {
      montrerMessageInstall(
        "Sur iPhone, l’installation se fait avec Safari : Partager, " +
        "puis « Sur l’écran d’accueil » ❤");
    } else {
      montrerMessageInstall(
        "Chrome ne propose pas encore l’installation directe ici ❤ " +
        "Touche les trois petits points en haut, puis " +
        "« Installer l’application ». Tu peux aussi ouvrir ta maison " +
        "sans l’installer, juste en dessous.");
    }
    if (cible) {
      cible.hidden = false;
      cible.classList.add("aide-surlignee");
      if (cible.scrollIntoView) {
        cible.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      if (cible.focus) {
        try { cible.focus({ preventScroll: true }); } catch (e) {}
      }
    }
  }
  function invitePrete() {
    if (aideManuelle && !dansFacebook && !surIphone) {
      aideManuelle.hidden = true;
    }
    if (messageInstall) messageInstall.hidden = true;
  }

  if (dejaInstallee && boutonInstaller) {
    /* Bouton toujours visible (choix d'Anne le 1er janvier 2027) : même déjà installée, on garde le bouton pour montrer la page à quelqu'un sans confusion. */
    var motDeja = document.getElementById("install-reussie");
    if (motDeja) motDeja.hidden = false;
  } else if (inviteInstallation) {
    invitePrete();
  }

  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    inviteInstallation = e;
    window.mpmInviteInstallation = e;
    if (!dejaInstallee) invitePrete();
  });
  if (boutonInstaller) {
    boutonInstaller.addEventListener("click", function () {
      window.mpmEvenement("clic_telecharger");
      if (dejaInstallee && !inviteInstallation) {
        montrerMessageInstall(
          "Ta maison est déjà installée sur ce téléphone ❤ " +
          "Retrouve-la sur l’écran de ton téléphone. " +
          "Ce bouton reste visible pour montrer la page à quelqu’un.");
        return;
      }
      if (!inviteInstallation) {
        montrerAideInstallation();
        return;
      }
      var invite = inviteInstallation;
      inviteInstallation = null;
      window.mpmInviteInstallation = null;
      try {
        invite.prompt();
      } catch (e) {
        montrerAideInstallation();
        return;
      }
      Promise.resolve(invite.userChoice).then(function (choix) {
        if (choix && choix.outcome === "accepted") {
          window.mpmEvenement("installation_acceptee");
          montrerMessageInstall(
            "C’est en cours, bienvenue chez toi ❤ " +
            "Retrouve ta maison sur l’écran de ton téléphone.");
        } else {
          /* Refus ou fermeture : le bouton reste, l’aide douce revient. */
          montrerAideInstallation();
        }
      }).catch(function () {
        montrerAideInstallation();
      });
    });
  }
  window.addEventListener("appinstalled", function () {
    window.mpmEvenement("app_installee");
    var mot = document.getElementById("install-reussie");
    if (mot) mot.hidden = false;
    if (messageInstall) messageInstall.hidden = true;
  });

  /* Encadrés d'aide selon l'appareil / l'application d'ouverture */
  var encadreFb = document.getElementById("encadre-facebook");
  if (encadreFb && dansFacebook) encadreFb.hidden = false;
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

    if (sourceVisite && /telecharger\.html$/.test(location.pathname)) {
      window.mpmEvenement("arrivee");
    }
})();
