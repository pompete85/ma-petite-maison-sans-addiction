
function maintenant(){ return new Date(); }
function isoLocal(d){
  function p(n){ return (n < 10 ? "0" : "") + n; }
  return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
}
function departMaintenant(){
  var n = maintenant();
  function p(x){ return (x < 10 ? "0" : "") + x; }
  return {date: isoLocal(n), heure: p(n.getHours()) + ":" + p(n.getMinutes())};
}

var donnees = {
  tabac: {
    nom: "Tabac", sansPrefix: "Sans fumer depuis",
    dateLibelle: "Date de ma dernière cigarette", heureLibelle: "Heure de ma dernière cigarette",
    departTitre: "Mon départ — tabac",
    departSous: "On compte les cigarettes et le paquet, et tes économies avancent chaque jour.",
    formTitre: "Ton tabac, en douceur",
    rythmeNote: "Le tabac coûte cher chaque jour, alors la maison se meuble vite.",
    rythmeTexte: "Une envie traversée à la fois, et ta maison grandit ❤",
    evitesLib: "cigarettes évitées",
    champs: [
      {cle:"parJour", libelle:"Cigarettes par jour", aide:"exemple : 14 par jour", valeur:14, pas:1, min:1, max:60},
      {cle:"prixPaquet", libelle:"Prix du paquet", aide:"en euros, exemple : 13,20 €", valeur:13, pas:0.1, min:1, max:30},
      {cle:"parPaquet", libelle:"Cigarettes par paquet", aide:"exemple : 20", valeur:20, pas:1, min:5, max:40}
    ],
    parJourEco: function(v){ return v.parJour * v.prixPaquet / v.parPaquet; },
    evites: function(v, jours){ return Math.round(v.parJour * jours); }
  },
  vape: {
    nom: "Vapotage", sansPrefix: "Sans vapoter depuis",
    dateLibelle: "Date de ma dernière bouffée", heureLibelle: "Heure de ma dernière bouffée",
    departTitre: "Mon départ — vapotage",
    departSous: "On compte la vapoteuse et le chargeur au départ, puis les piles, les flacons et les résistances.",
    formTitre: "Ton vapotage, en douceur",
    rythmeNote: "La vapoteuse et le chargeur évités donnent un coup de pouce unique dès le départ ; ensuite, les économies avancent plus lentement que le tabac — sans être moins belles.",
    rythmeTexte: "Ta maison se meuble en douceur, un petit meuble à la fois ❤",
    evitesLib: "flacons non achetés",
    champs: [
      {cle:"prixVapoteuse", libelle:"Prix de la vapoteuse au départ", aide:"à régler selon toi, par exemple 40 €", valeur:0, pas:5, min:0, max:200},
      {cle:"prixChargeur", libelle:"Prix du chargeur", aide:"à régler selon toi, par exemple 15 €", valeur:0, pas:5, min:0, max:100},
      {cle:"prixPiles", libelle:"Prix des piles ou accus", aide:"exemple : 10 € le jeu", valeur:10, pas:1, min:0, max:60},
      {cle:"moisPiles", libelle:"Piles changées tous les… mois", aide:"exemple : tous les 3 mois", valeur:3, pas:1, min:1, max:24},
      {cle:"flacons", libelle:"Flacons de recharge par semaine", aide:"exemple : 2 flacons", valeur:2, pas:1, min:1, max:14},
      {cle:"prixFlacon", libelle:"Prix d’un flacon", aide:"en euros, exemple : 6,50 €", valeur:6, pas:0.1, min:1, max:20},
      {cle:"resistances", libelle:"Résistances par mois", aide:"exemple : 1 par mois", valeur:1, pas:1, min:0, max:10},
      {cle:"prixResistance", libelle:"Prix d’une résistance", aide:"en euros, exemple : 3,20 €", valeur:3, pas:0.1, min:0, max:15}
    ],
    parJourEco: function(v){ return v.flacons * v.prixFlacon / 7 + v.resistances * v.prixResistance / 30 + v.prixPiles / (v.moisPiles * 30); },
    evites: function(v, jours){ return (v.flacons * jours / 7).toFixed(1).replace(".", ","); }
  },
  alcool: {
    nom: "Alcool", sansPrefix: "Sans alcool depuis",
    dateLibelle: "Date de mon dernier verre", heureLibelle: "Heure de mon dernier verre",
    departTitre: "Mon départ — alcool",
    departSous: "On compte les verres par semaine et le prix d’une bouteille, en douceur.",
    formTitre: "Ton alcool, en douceur",
    rythmeNote: "Les économies dépendent des verres de la semaine : douces, régulières, sans pression.",
    rythmeTexte: "Un jour à la fois, ta maison garde la trace de chaque semaine traversée ❤",
    evitesLib: "verres évités",
    champs: [
      {cle:"verres", libelle:"Verres par semaine", aide:"exemple : 7 verres", valeur:7, pas:1, min:1, max:70},
      {cle:"prixBouteille", libelle:"Prix d’une bouteille", aide:"en euros, exemple : 8,50 €", valeur:8, pas:0.1, min:1, max:60},
      {cle:"verresBouteille", libelle:"Verres dans une bouteille", aide:"environ 6 verres", valeur:6, pas:1, min:2, max:12}
    ],
    parJourEco: function(v){ return v.verres / v.verresBouteille * v.prixBouteille / 7; },
    evites: function(v, jours){ return Math.round(v.verres * jours / 7); }
  }
};

var valeurs = {};
Object.keys(donnees).forEach(function(k){
  valeurs[k] = {};
  donnees[k].champs.forEach(function(c){ valeurs[k][c.cle] = c.valeur; });
});

var actuel = "tabac";
var enviesPar = {
  tabac: {total: 0, aujourdhui: 0},
  vape: {total: 0, aujourdhui: 0},
  alcool: {total: 0, aujourdhui: 0}
};
var jourCompteurs = isoLocal(maintenant());
var deductionsPassees = {tabac: 0, vape: 0, alcool: 0};
var joursEcartPasses = {tabac: 0, vape: 0, alcool: 0};
var fumeesAujourdhui = 0;
var vapotagesAujourdhui = 0;
var verresBusAujourdhui = 0;
var capsBienfaitsVus = {tabac: [], vape: [], alcool: []};
var capsBienfaitsMaxMinutes = {tabac: 0, vape: 0, alcool: 0};
/* Un compteur ne compte que si la personne l'a vraiment choisi/réglé
   (remarque d'Anne le 2 janvier 2027 : pas de fausses économies
   vapotage ou alcool pour quelqu'un qui n'est pas concerné). */
var cheminsActifs = {tabac: false, vape: false, alcool: false};
function activerChemin(k, garderDepart){
  if (cheminsActifs[k]) return;
  cheminsActifs[k] = true;
  if (!garderDepart) departs[k] = departMaintenant();
}
var bulleCapAffichee = null;

var departs = {
  tabac: departMaintenant(),
  vape: departMaintenant(),
  alcool: departMaintenant()
};
function dateDepart(k){
  var d = departs[k].date.split("-"), h = departs[k].heure.split(":");
  if (d.length !== 3 || h.length !== 2) return null;
  var date = new Date(+d[0], +d[1] - 1, +d[2], +h[0], +h[1], 0);
  return isNaN(date.getTime()) ? null : date;
}
function departDansFutur(k){
  var d = dateDepart(k);
  return !d || d > maintenant();
}
function minutesEcoulees(k){
  var d = dateDepart(k);
  if (!d) return 0;
  return Math.max(0, Math.floor((maintenant() - d) / 60000));
}
function joursEcoules(k){ return minutesEcoulees(k) / 1440; }
function jourActuel(k){ return Math.max(0, Math.floor(joursEcoules(k))); }
function joursSans(k, ecartAujourdhui){
  return Math.max(0, Math.floor(joursEcoules(k)) - joursEcartPasses[k] - (ecartAujourdhui ? 1 : 0));
}
function joursAffilee(k, ecartAujourdhui){
  
  return ecartAujourdhui ? 0 : Math.max(0, joursSans(k, false) - 1);
}
function texteJours(n){ return n + (n > 1 ? " jours" : " jour"); }
function dureeTexte(k){
  var total = minutesEcoulees(k);
  var j = Math.floor(total / 1440), h = Math.floor(total % 1440 / 60), m = total % 60;
  var mm = (m < 10 ? "0" : "") + m;
  if (j > 0) return j + " j " + h + " h " + mm + " min";
  if (h > 0) return h + " h " + mm + " min";
  return m + " min";
}
function dateTexte(k){
  var d = dateDepart(k);
  if (!d) return "";
  var jour = new Intl.DateTimeFormat("fr-FR", {weekday:"long", day:"numeric", month:"long", year:"numeric"}).format(d);
  var mm = d.getMinutes() < 10 ? "0" + d.getMinutes() : "" + d.getMinutes();
  return jour + " à " + d.getHours() + " h " + mm;
}

var bienfaits = {
  tabac: {
    intro: "Les bienfaits, à ton rythme ❤ Chaque cap passé reste dans ta frise, même après un écart : sans jugement, sans retour à zéro.",
    sourceTexte: "Repères de Tabac Info Service. Une envie traversée à la fois, ta maison grandit avec tes économies. Tabac Info Service : 39 89, du lundi au samedi, de 8 h à 20 h.",
    sourceLibelle: "Voir les bienfaits sur Tabac Info Service",
    sourceUrl: "https://www.tabac-info-service.fr/questions-reponses/04_questions-mises-en-ligne/bienfaits-de-l-arret-de-fumer2",
    caps: [
      {id:"20-minutes", minutes:20, quand:"20 minutes", texte:"Dans les 20 minutes qui suivent l’arrêt du tabac, ton rythme cardiaque et ta pression sanguine diminuent."},
      {id:"12-heures", minutes:12 * 60, quand:"12 heures", texte:"Dans les 12 heures suivantes, ton taux sanguin de monoxyde de carbone redevient normal."},
      {id:"2-semaines", minutes:14 * 1440, quand:"2 à 12 semaines", texte:"Au bout de 2 à 12 semaines, ta circulation s’améliore et ta fonction pulmonaire augmente."},
      {id:"1-mois", minutes:30 * 1440, quand:"1 à 9 mois", texte:"Dans les 1 à 9 mois, la toux et l’essoufflement diminuent."},
      {id:"1-an", minutes:365 * 1440, quand:"1 an", texte:"Dans l’année, ton risque de cardiopathie coronarienne diminue de près de moitié."},
      {id:"5-ans", minutes:5 * 365 * 1440, quand:"5 à 15 ans", texte:"Dans les 5 à 15 ans, ton risque d’accident vasculaire cérébral redevient le même que pour un non-fumeur."},
      {id:"10-ans", minutes:10 * 365 * 1440, quand:"10 ans", texte:"Dans les 10 ans, ton risque de cancer du poumon tombe à près de la moitié de celui d’un fumeur, et ton risque de cancer de la bouche, de la gorge, de l’œsophage, de la vessie, du col de l’utérus et du pancréas diminue."},
      {id:"15-ans", minutes:15 * 365 * 1440, quand:"15 ans", texte:"Dans les 15 ans, ton risque de cardiopathie coronarienne redevient le même que pour un non-fumeur."}
    ]
  },
  vape: {
    intro: "Des repères doux, à ton rythme ❤ On manque encore de recul sur tous les effets du vapotage : ces caps ne sont pas des promesses de santé, mais des pas qui comptent, économies et habitudes comprises. Un écart n’efface rien.",
    sourceTexte: "Santé publique France rappelle le manque de recul et de données robustes sur le vapotage. Pour la nicotine et le vapotage, Tabac Info Service : 39 89, du lundi au samedi, de 8 h à 20 h.",
    sourceLibelle: "Voir Santé publique France",
    sourceUrl: "https://www.santepubliquefrance.fr/tabac/sevrage-tabagique-quels-sont-les-traitements-efficaces",
    caps: [
      {id:"20-minutes", minutes:20, quand:"20 minutes", texte:"Première petite pause traversée : une envie à la fois, tu desserres doucement le geste automatique."},
      {id:"24-heures", minutes:1440, quand:"24 heures", texte:"Une journée entière sans vapoter : tes économies commencent à meubler ta maison."},
      {id:"72-heures", minutes:3 * 1440, quand:"72 heures", texte:"Trois journées traversées : chaque envie passée peut rendre la suivante un peu moins envahissante."},
      {id:"1-semaine", minutes:7 * 1440, quand:"1 semaine", texte:"Une semaine à ton rythme : flacons, résistances et piles évités commencent à se voir dans ta maison."},
      {id:"2-semaines", minutes:14 * 1440, quand:"2 semaines", texte:"Deux semaines de petits pas : tu peux remarquer les moments où le geste te manque moins."},
      {id:"1-mois", minutes:30 * 1440, quand:"1 mois", texte:"Un mois traversé : une belle étape pour tes économies, ta maison et ta confiance."},
      {id:"3-mois", minutes:90 * 1440, quand:"3 mois", texte:"Trois mois à ton rythme : continue en douceur, avec de l’aide si la nicotine te manque encore."},
      {id:"6-mois", minutes:180 * 1440, quand:"6 mois", texte:"Six mois de chemin : ta maison garde la trace de tout ce que tu as déjà traversé."},
      {id:"1-an", minutes:365 * 1440, quand:"1 an", texte:"Un an sans vapoter : un cap immense, un pas à la fois, sans jugement."}
    ]
  },
  alcool: {
    intro: "Les bienfaits de l’arrêt de l’alcool, à ton rythme ❤ Chaque personne est différente, et un écart n’efface rien. Si tu bois tous les jours ou beaucoup, ou si tu as des tremblements ou des sueurs quand tu ne bois pas, demande l'avis d'un médecin avant d'arrêter : un arrêt brutal peut être dangereux. En cas de confusion, d'hallucinations ou de convulsions, appelle le 15 ou le 112. Alcool Info Service : 0 980 980 930, de 8 h à 2 h, 7 jours sur 7, anonyme et gratuit.",
    sourceTexte: "Une envie traversée à la fois, ta maison grandit avec tes économies. Si tu bois tous les jours ou beaucoup, ou si tu as des tremblements ou des sueurs quand tu ne bois pas, demande l'avis d'un médecin avant d'arrêter : un arrêt brutal peut être dangereux. En cas de confusion, d'hallucinations ou de convulsions, appelle le 15 ou le 112. Alcool Info Service : 0 980 980 930, de 8 h à 2 h, 7 jours sur 7, anonyme et gratuit.",
    sourceLibelle: "Voir les bénéfices sur Alcool Info Service",
    sourceUrl: "https://www.alcool-info-service.fr/agir-sur-sa-consommation/comment-reduire-votre-consommation/boire-moins-quels-benefices",
    caps: [
      {id:"premieres-heures", minutes:60, quand:"Dès les premières heures, pendant 4 à 10 jours", texte:"Dès les premières heures, pendant 4 à 10 jours : possibles symptômes de sevrage, si tu buvais régulièrement."},
      {id:"4-a-10-jours", minutes:4 * 1440, quand:"4 à 10 jours en moyenne", texte:"4 à 10 jours en moyenne : fatigue et irritabilité, qui ne touchent pas tout le monde."},
      {id:"25-jours", minutes:25 * 1440, quand:"Environ 25 jours", texte:"Environ 25 jours : les gamma-GT ont diminué de moitié."},
      {id:"1-mois", minutes:30 * 1440, quand:"Environ un mois", texte:"Environ un mois : certains rythmes du sommeil se recalent ; les bénéfices d’un mois sans alcool sont observables."},
      {id:"quelques-semaines", minutes:42 * 1440, quand:"Quelques semaines à quelques mois", texte:"Quelques semaines à quelques mois : récupération, au moins partielle, de la mémoire et de la concentration."},
      {id:"6-mois", minutes:180 * 1440, quand:"Six mois et au-delà", texte:"Six mois et au-delà : le sommeil continue de s’améliorer, parfois jusqu’à deux ans."}
    ]
  }
};
function majCapsBienfaits(k){
  if (!departDansFutur(k)){
    capsBienfaitsMaxMinutes[k] = Math.max(
      capsBienfaitsMaxMinutes[k] || 0, minutesEcoulees(k));
  }
  return capsBienfaitsMaxMinutes[k] || 0;
}
function capBienfaitAtteint(k, cap){
  return majCapsBienfaits(k) >= cap.minutes;
}
function prochainCapBienfait(k){
  var caps = bienfaits[k].caps;
  for (var i = 0; i < caps.length; i++){
    if (!capBienfaitAtteint(k, caps[i])) return caps[i];
  }
  return null;
}
function dernierCapBienfaitNonVu(k){
  var dernier = null;
  bienfaits[k].caps.forEach(function(cap){
    if (capBienfaitAtteint(k, cap) && capsBienfaitsVus[k].indexOf(cap.id) === -1){
      dernier = cap;
    }
  });
  return dernier;
}
function rendreBienfaits(){
  ["tabac", "vape", "alcool"].forEach(majCapsBienfaits);
  var infos = bienfaits[actuel];
  var prochain = prochainCapBienfait(actuel);
  document.getElementById("bienfaits-prochain").textContent = prochain
    ? "prochain cap : " + prochain.quand
    : "tous les caps traversés ❤";
  document.getElementById("bienfaits-intro").textContent = infos.intro;

  var frise = document.getElementById("bienfaits-frise");
  frise.innerHTML = "";
  infos.caps.forEach(function(cap){
    var atteint = capBienfaitAtteint(actuel, cap);
    var estProchain = prochain && cap.id === prochain.id;
    var ligne = document.createElement("li");
    ligne.className = "bienfait-cap" + (atteint ? " atteint" : estProchain ? " prochain" : "");
    var point = document.createElement("span");
    point.className = "bienfait-point";
    point.setAttribute("aria-hidden", "true");
    point.textContent = atteint ? "✓" : estProchain ? "•" : "";
    var corps = document.createElement("span");
    var quand = document.createElement("span");
    quand.className = "bienfait-quand";
    quand.textContent = cap.quand;
    var texte = document.createElement("span");
    texte.className = "bienfait-texte";
    texte.textContent = cap.texte;
    var etat = document.createElement("span");
    etat.className = "bienfait-etat";
    etat.textContent = atteint ? "cap traversé ❤" : estProchain ? "prochain cap" : "à venir, en douceur";
    corps.appendChild(quand);
    corps.appendChild(texte);
    corps.appendChild(etat);
    ligne.appendChild(point);
    ligne.appendChild(corps);
    frise.appendChild(ligne);
  });

  var source = document.getElementById("bienfaits-source");
  source.innerHTML = "";
  source.appendChild(document.createTextNode(infos.sourceTexte + " "));
  var lien = document.createElement("a");
  lien.href = infos.sourceUrl;
  lien.target = "_blank";
  lien.rel = "noopener noreferrer";
  lien.textContent = infos.sourceLibelle;
  source.appendChild(lien);
  source.appendChild(document.createTextNode("."));

  var bulle = document.getElementById("bulle-cap");
  var capAmontrer = dernierCapBienfaitNonVu(actuel);
  if (!capAmontrer){
    bulle.hidden = true;
    if (bulleCapAffichee && bulleCapAffichee.chemin === actuel){
      bulleCapAffichee = null;
    }
    return;
  }
  if (!bulleCapAffichee || bulleCapAffichee.chemin !== actuel ||
      bulleCapAffichee.id !== capAmontrer.id){
    bulleCapAffichee = {chemin: actuel, id: capAmontrer.id};
    document.getElementById("bulle-cap-titre").textContent =
      "Bravo, cap des " + capAmontrer.quand + " ❤";
    document.getElementById("bulle-cap-message").textContent =
      capAmontrer.texte + " Une envie traversée à la fois, ta maison grandit.";
  }
  bulle.hidden = false;
}

function fractionAujourdhui(k){
  var d = dateDepart(k);
  var n = maintenant();
  if (!d || d > n) return 0;
  var debutJour = new Date(n.getFullYear(), n.getMonth(), n.getDate());
  var debut = d > debutJour ? d : debutJour;
  return (n - debut) / 86400000;
}
var depense = 0;
var objetsChoisis = {};

function euros(n){
  return n.toFixed(2).replace(".", ",").replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " €";
}
function coutsUniquesVape(){ return valeurs.vape.prixVapoteuse + valeurs.vape.prixChargeur; }
function ecoDepuisDepart(k){
  if (!cheminsActifs[k]) return 0;
  if (departDansFutur(k)) return 0;
  var base = donnees[k].parJourEco(valeurs[k]) * joursEcoules(k);
  return k === "vape" ? base + coutsUniquesVape() : base;
}
function prixCigarette(){ return valeurs.tabac.prixPaquet / valeurs.tabac.parPaquet; }
function deductionTabac(){ return fumeesAujourdhui * prixCigarette(); }
function prixJourneeVape(){ return donnees.vape.parJourEco(valeurs.vape); }
function deductionVape(){ return vapotagesAujourdhui * prixJourneeVape(); }
function flaconsDeduits(){ return vapotagesAujourdhui * valeurs.vape.flacons / 7; }
function prixVerre(){ return valeurs.alcool.prixBouteille / valeurs.alcool.verresBouteille; }
function deductionAlcool(){ return verresBusAujourdhui * prixVerre(); }
function ecoNette(k){
  var deduction = k === "tabac" ? deductionTabac() : k === "vape" ? deductionVape() : deductionAlcool();
  return Math.max(0, ecoDepuisDepart(k) - deductionsPassees[k] - deduction);
}
function verifierChangementJour(){
  var auj = isoLocal(maintenant());
  if (jourCompteurs === auj) return false;
  deductionsPassees.tabac += deductionTabac();
  deductionsPassees.vape += deductionVape();
  deductionsPassees.alcool += deductionAlcool();
  if (fumeesAujourdhui > 0) joursEcartPasses.tabac++;
  if (vapotagesAujourdhui > 0) joursEcartPasses.vape++;
  if (verresBusAujourdhui > 0) joursEcartPasses.alcool++;
  fumeesAujourdhui = 0; vapotagesAujourdhui = 0; verresBusAujourdhui = 0;
  ["tabac","vape","alcool"].forEach(function(k){ enviesPar[k].aujourdhui = 0; });
  jourCompteurs = auj;
  return true;
}
function remplirFrise(id, enviesAujourdhui, k){
  var frise = document.getElementById(id);
  var heureActuelle = maintenant().getHours();
  frise.setAttribute("aria-label", "Frise de la journée : heures déjà traversées jusqu’à " +
    heureActuelle + " heures, heure en cours en doré" +
    (enviesAujourdhui > 0 ? ", envie traversée aujourd’hui" : ""));
  frise.innerHTML = "";
  for (var h = 0; h < 24; h++){
    var barre = document.createElement("div");
    barre.className = "heure" + (h < heureActuelle ? " passee" : h === heureActuelle ? " encours" : "");
    barre.title = h + " h";
    if (h === heureActuelle && enviesAujourdhui > 0){
      var point = document.createElement("span"); point.className = "point";
      barre.appendChild(point);
    }
    frise.appendChild(barre);
  }
}
function nombre(n, decimales){ return n.toFixed(decimales).replace(".", ","); }

function montrer(id){
  document.querySelectorAll(".ecran").forEach(function(e){ e.classList.toggle("actif", e.id === id); });
  document.querySelectorAll(".etapes button").forEach(function(b){
    if (b.getAttribute("data-aller") === id) b.setAttribute("aria-current", "step");
    else b.removeAttribute("aria-current");
  });
  window.scrollTo({top:0, behavior:"smooth"});
}
document.querySelectorAll("[data-aller]").forEach(function(b){
  b.addEventListener("click", function(){ montrer(b.getAttribute("data-aller")); });
});
document.querySelectorAll("[data-choix]").forEach(function(b){
  b.addEventListener("click", function(){ choisir(b.getAttribute("data-choix"), true); montrer("ecran2"); });
});
document.querySelectorAll("[data-onglet]").forEach(function(b){
  b.addEventListener("click", function(){ choisir(b.getAttribute("data-onglet")); });
});

(function(){
  var bouton = document.getElementById("btn-contribution");
  var mot = document.getElementById("contribution-mot");
  if (!bouton || !mot) return;
  bouton.addEventListener("click", function(){
    var ouvert = bouton.getAttribute("aria-expanded") === "true";
    bouton.setAttribute("aria-expanded", ouvert ? "false" : "true");
    mot.hidden = ouvert;
  });
})();

function choisir(k, activer){
  actuel = k;
  if (activer) activerChemin(k, false);
  document.querySelectorAll("[data-onglet]").forEach(function(b){
    b.setAttribute("aria-pressed", b.getAttribute("data-onglet") === k ? "true" : "false");
  });
  rendreDepart(); rendreCompteur(); rendreMaison();
}

document.getElementById("btn-chemin-actif").addEventListener("click", function(){
  if (cheminsActifs[actuel]) cheminsActifs[actuel] = false;
  else activerChemin(actuel, false);
  rendreDepart(); rendreCompteur(); rendreMaison(); sauvegarderAuto(true);
});
function majResumeDepart(){
  var resume = document.getElementById("quand-resume");
  if (!resume) return;
  if (departDansFutur(actuel)){
    resume.textContent = "Cette date est dans le futur : choisis une date déjà passée, et tout se recalcule aussitôt, sans jugement.";
  } else {
    resume.textContent = donnees[actuel].sansPrefix + " le " + dateTexte(actuel) +
      " — ça fait " + dureeTexte(actuel) + ", jour " + jourActuel(actuel) + " ❤";
  }
  document.getElementById("btn-voir-compteur").textContent =
    "Voir mon compteur au jour " + jourActuel(actuel) + " →";
}
function rendreDepart(){
  var d = donnees[actuel];
  document.getElementById("depart-titre").textContent = d.departTitre;
  document.getElementById("depart-sous").textContent = d.departSous;
  document.getElementById("form-titre").textContent = d.formTitre;
  document.getElementById("mot-medecin").hidden = actuel !== "alcool";
  document.getElementById("rythme-note").textContent = d.rythmeNote;
  document.getElementById("rythme-texte").textContent = d.rythmeTexte;
  var btnChemin = document.getElementById("btn-chemin-actif");
  if (btnChemin) btnChemin.textContent = cheminsActifs[actuel]
    ? "Ce chemin ne me concerne pas, ne plus le compter"
    : "Ce chemin me concerne, commencer à le compter";

  
  var quand = document.getElementById("depart-quand");
  quand.innerHTML = "";
  var grille = document.createElement("div"); grille.className = "quand";
  function champQuand(type, id, libelle, valeur){
    var bloc = document.createElement("div"); bloc.className = "quand-champ";
    var lab = document.createElement("label");
    lab.setAttribute("for", id); lab.textContent = libelle;
    var input = document.createElement("input");
    input.type = type; input.id = id; input.value = valeur;
    if (type === "date") input.max = isoLocal(maintenant());
    input.addEventListener("input", function(){
      if (!input.value) return;
      if (type === "date") departs[actuel].date = input.value;
      else departs[actuel].heure = input.value;
      activerChemin(actuel, true);
      majResumeDepart(); rendreRythme(); rendreCompteur(); rendreMaison();
    });
    input.addEventListener("change", function(){
      if (!input.value) return;
      if (type === "date") departs[actuel].date = input.value;
      else departs[actuel].heure = input.value;
      activerChemin(actuel, true);
      majResumeDepart(); rendreRythme(); rendreCompteur(); rendreMaison();
    });
    bloc.appendChild(lab); bloc.appendChild(input);
    return bloc;
  }
  grille.appendChild(champQuand("date", "date-depart", d.dateLibelle, departs[actuel].date));
  grille.appendChild(champQuand("time", "heure-depart", d.heureLibelle, departs[actuel].heure));
  quand.appendChild(grille);
  var resume = document.createElement("p");
  resume.className = "quand-resume"; resume.id = "quand-resume";
  resume.setAttribute("aria-live", "polite");
  quand.appendChild(resume);
  majResumeDepart();

  var zone = document.getElementById("champs");
  zone.innerHTML = "";
  d.champs.forEach(function(c){
    var ligne = document.createElement("div"); ligne.className = "champ";
    var lab = document.createElement("label");
    lab.innerHTML = c.libelle + "<small>" + c.aide + "</small>";
    var pas = document.createElement("div"); pas.className = "stepper";
    var moins = document.createElement("button"); moins.type = "button"; moins.textContent = "−";
    moins.setAttribute("aria-label", "Diminuer : " + c.libelle);
    var champ = document.createElement("input");
    champ.type = "text"; champ.inputMode = "decimal"; champ.autocomplete = "off";
    champ.value = c.pas < 1 ? valeurs[actuel][c.cle].toFixed(2).replace(".", ",") : String(valeurs[actuel][c.cle]).replace(".", ",");
    champ.setAttribute("aria-label", c.libelle);
    var plus = document.createElement("button"); plus.type = "button"; plus.textContent = "+";
    plus.setAttribute("aria-label", "Augmenter : " + c.libelle);
    function fixer(n){
      n = Math.min(c.max, Math.max(c.min, Math.round(n * 100) / 100));
      activerChemin(actuel, false);
      valeurs[actuel][c.cle] = n;
      champ.value = c.pas < 1 ? n.toFixed(2).replace(".", ",") : String(n).replace(".", ",");
      rendreRythme(); rendreCompteur(); rendreMaison();
    }
    moins.addEventListener("click", function(){ fixer(valeurs[actuel][c.cle] - c.pas); });
    plus.addEventListener("click", function(){ fixer(valeurs[actuel][c.cle] + c.pas); });
    champ.addEventListener("change", function(){
      var n = parseFloat(champ.value.replace(",", "."));
      fixer(isNaN(n) ? c.valeur : n);
    });
    pas.appendChild(moins); pas.appendChild(champ); pas.appendChild(plus);
    ligne.appendChild(lab); ligne.appendChild(pas);
    zone.appendChild(ligne);
  });
  rendreRythme();
}
function rendreRythme(){
  var parJour = donnees[actuel].parJourEco(valeurs[actuel]);
  document.getElementById("par-jour").textContent = euros(parJour);
  document.getElementById("par-semaine").textContent = euros(parJour * 7);
  document.getElementById("par-mois").textContent = euros(parJour * 30);
  document.getElementById("depart-label").textContent =
    "Depuis ton départ — jour " + jourActuel(actuel) + ", déjà";
  document.getElementById("depart-montant").textContent = euros(ecoNette(actuel));
  var detailCouts = document.getElementById("detail-couts");
  detailCouts.hidden = actuel === "tabac";
  if (actuel === "alcool"){
    var va = valeurs.alcool;
    document.getElementById("detail-couts-titre").textContent = "Le détail, simplement";
    document.getElementById("detail-couts-note").textContent =
      "Défi de janvier : un mois sans alcool, en douceur ❤";
    var lignesA = [
      ["Verres par semaine", String(va.verres)],
      ["Prix d’une bouteille", euros(va.prixBouteille)],
      ["Verres dans une bouteille", String(va.verresBouteille)],
      ["Prix d’un verre", euros(prixVerre())],
      ["Ce qui avance chaque semaine", euros(parJour * 7)],
      ["Ce qui avance chaque mois", euros(parJour * 30)],
      ["Depuis ton départ", euros(ecoNette("alcool"))]
    ];
    document.getElementById("couts-lignes").innerHTML = lignesA.map(function(l, i){
      return "<div class='ligne" + (i === lignesA.length - 1 ? " dispo" : "") + "'><span class='quoi'>" + l[0] +
             "</span><span class='combien'>" + l[1] + "</span></div>";
    }).join("");
  }
  if (actuel === "vape"){
    document.getElementById("detail-couts-titre").textContent = "Le détail : mine de rien, ça monte";
    document.getElementById("detail-couts-note").textContent =
      "Vapoteuse et chargeur comptés une seule fois, dès le départ.";
    var v = valeurs.vape;
    var lignes = [
      ["Vapoteuse évitée, une seule fois", euros(v.prixVapoteuse)],
      ["Chargeur évité, une seule fois", euros(v.prixChargeur)],
      ["Coûts uniques dès le départ", euros(coutsUniquesVape())],
      ["Recharges / flacons, par semaine", euros(v.flacons * v.prixFlacon)],
      ["Résistances, par mois", euros(v.resistances * v.prixResistance)],
      ["Piles ou accus (" + euros(v.prixPiles) + " tous les " + v.moisPiles + " mois), par mois", euros(v.prixPiles / v.moisPiles)],
      ["Ce qui avance chaque semaine", euros(parJour * 7)],
      ["Ce qui avance chaque mois", euros(parJour * 30)],
      ["Une journée de vapotage, si écart (pas un flacon entier)", euros(prixJourneeVape())],
      ["Depuis ton départ : uniques + le reste", euros(ecoNette("vape"))]
    ];
    document.getElementById("couts-lignes").innerHTML = lignes.map(function(l, i){
      return "<div class='ligne" + (i === lignes.length - 1 ? " dispo" : "") + "'><span class='quoi'>" + l[0] +
             "</span><span class='combien'>" + l[1] + "</span></div>";
    }).join("");
  }
}

function rendreCompteur(){
  var d = donnees[actuel];
  document.getElementById("jour-geant").textContent = "Jour " + jourActuel(actuel);
  document.getElementById("temps-sans").textContent = departDansFutur(actuel)
    ? "Ton départ est dans le futur, choisis une date déjà passée dans Mon départ"
    : d.sansPrefix + " " + dureeTexte(actuel) + " · depuis le " + dateTexte(actuel);
  document.getElementById("derniere-" + actuel).textContent = dateTexte(actuel);
  document.getElementById("eco-montant").textContent = euros(ecoNette(actuel));
  document.getElementById("ch-evites").textContent = actuel === "tabac"
    ? Math.max(0, d.evites(valeurs[actuel], joursEcoules(actuel)) - fumeesAujourdhui)
    : actuel === "vape"
      ? nombre(Math.max(0, valeurs.vape.flacons * joursEcoules("vape") / 7 - flaconsDeduits()), 1)
      : Math.max(0, d.evites(valeurs[actuel], joursEcoules(actuel)) - verresBusAujourdhui);
  document.getElementById("ch-evites-lib").textContent = d.evitesLib;
  document.getElementById("ch-envies").textContent = enviesPar[actuel].total;
  var ecartAujourdhui = actuel === "tabac" ? fumeesAujourdhui : actuel === "vape" ? vapotagesAujourdhui : verresBusAujourdhui;
  document.getElementById("ch-affilee").textContent = texteJours(joursAffilee(actuel, ecartAujourdhui > 0));

  var estTabac = actuel === "tabac";
  var estVape = actuel === "vape";
  var estAlcool = actuel === "alcool";
  document.getElementById("detail-tabac").hidden = !estTabac;
  document.getElementById("detail-vape").hidden = !estVape;
  document.getElementById("detail-alcool").hidden = !estAlcool;
  document.getElementById("chiffres-simples").style.display = "none";
  document.getElementById("eco-libelle").textContent = "d’économies depuis le départ, pour ta maison";
  document.getElementById("btn-craque").textContent = estTabac
    ? "J’ai fumé une cigarette, sans jugement"
    : estVape ? "J’ai vapoté, sans jugement" : "J’ai bu un verre, sans jugement";
  if (estTabac){
    var v = valeurs.tabac;
    document.getElementById("t-evites-jour").textContent = nombre(Math.max(0, v.parJour * fractionAujourdhui("tabac") - fumeesAujourdhui), 1);
    document.getElementById("t-argent-jour").textContent = euros(Math.max(0, donnees.tabac.parJourEco(v) * fractionAujourdhui("tabac") - deductionTabac()));
    document.getElementById("t-fumees-jour").textContent = fumeesAujourdhui;
    document.getElementById("t-fumees-lib").textContent = fumeesAujourdhui > 1
      ? "cigarettes fumées aujourd’hui" : "cigarette fumée aujourd’hui";
    document.getElementById("t-envies-jour").textContent = enviesPar.tabac.aujourdhui;
    document.getElementById("t-evites-total").textContent = Math.max(0, donnees.tabac.evites(v, joursEcoules("tabac")) - fumeesAujourdhui);
    document.getElementById("t-jours-sans").textContent = texteJours(joursSans("tabac", fumeesAujourdhui > 0));
    document.getElementById("t-jours-affilee").textContent = texteJours(joursAffilee("tabac", fumeesAujourdhui > 0));
    document.getElementById("t-envies-total").textContent = enviesPar.tabac.total;
    document.getElementById("t-eco-total").textContent = euros(ecoNette("tabac"));
    document.getElementById("t-deduction-lib").textContent = fumeesAujourdhui > 0
      ? "Déduit pour " + fumeesAujourdhui + (fumeesAujourdhui > 1 ? " cigarettes fumées" : " cigarette fumée") +
        " (" + euros(prixCigarette()) + " l’une)"
      : "Si tu fumes une cigarette, on déduit juste son prix (" + euros(prixCigarette()) + ")";
    document.getElementById("t-deduction").textContent = "− " + euros(deductionTabac());
    document.getElementById("t-eco-maison").textContent = euros(depense);
    document.getElementById("t-eco-dispo").textContent = euros(Math.max(0, ecoNette("tabac") - depense));
    remplirFrise("frise", enviesPar.tabac.aujourdhui, "tabac");
  }
  if (estVape){
    var vv = valeurs.vape;
    document.getElementById("v-evites-jour").textContent =
      nombre(Math.max(0, vv.flacons / 7 * fractionAujourdhui("vape") - flaconsDeduits()), 1);
    document.getElementById("v-argent-jour").textContent =
      euros(Math.max(0, donnees.vape.parJourEco(vv) * fractionAujourdhui("vape") - deductionVape()));
    document.getElementById("v-vapotages-jour").textContent = vapotagesAujourdhui;
    document.getElementById("v-vapotages-lib").textContent = vapotagesAujourdhui > 1
      ? "vapotages aujourd’hui" : "vapotage aujourd’hui";
    document.getElementById("v-envies-jour").textContent = enviesPar.vape.aujourdhui;
    document.getElementById("v-evites-total").textContent =
      nombre(Math.max(0, vv.flacons * joursEcoules("vape") / 7 - flaconsDeduits()), 1);
    document.getElementById("v-jours-sans").textContent = texteJours(joursSans("vape", vapotagesAujourdhui > 0));
    document.getElementById("v-jours-affilee").textContent = texteJours(joursAffilee("vape", vapotagesAujourdhui > 0));
    document.getElementById("v-envies-total").textContent = enviesPar.vape.total;
    document.getElementById("v-cout-vapoteuse").textContent = euros(vv.prixVapoteuse);
    document.getElementById("v-cout-chargeur").textContent = euros(vv.prixChargeur);
    document.getElementById("v-couts-uniques").textContent = euros(coutsUniquesVape());
    document.getElementById("v-cout-flacons").textContent = euros(vv.flacons * vv.prixFlacon / 7 * joursEcoules("vape"));
    document.getElementById("v-cout-resistances").textContent = euros(vv.resistances * vv.prixResistance / 30 * joursEcoules("vape"));
    document.getElementById("v-cout-piles-lib").textContent =
      "Piles ou accus évités (" + euros(vv.prixPiles) + " tous les " + vv.moisPiles + " mois)";
    document.getElementById("v-cout-piles").textContent = euros(vv.prixPiles / (vv.moisPiles * 30) * joursEcoules("vape"));
    document.getElementById("v-eco-total").textContent = euros(ecoNette("vape"));
    document.getElementById("v-deduction-lib").textContent = vapotagesAujourdhui > 0
      ? "Une journée de vapotage déduite, pas un flacon entier" +
        (vapotagesAujourdhui > 1 ? " (" + vapotagesAujourdhui + " journées notées, " : " (") +
        euros(prixJourneeVape()) + " la journée)"
      : "Si tu vapotes, on déduit juste une journée de vapotage (" + euros(prixJourneeVape()) +
        "), pas un flacon entier (" + euros(vv.prixFlacon) + ")";
    document.getElementById("v-deduction").textContent = "− " + euros(deductionVape());
    document.getElementById("v-eco-maison").textContent = euros(depense);
    document.getElementById("v-eco-dispo").textContent = euros(Math.max(0, ecoNette("vape") - depense));
    remplirFrise("frise-vape", enviesPar.vape.aujourdhui, "vape");
  }

  if (estAlcool){
    var va2 = valeurs.alcool;
    document.getElementById("a-evites-jour").textContent =
      nombre(Math.max(0, va2.verres / 7 * fractionAujourdhui("alcool") - verresBusAujourdhui), 1);
    document.getElementById("a-argent-jour").textContent =
      euros(Math.max(0, donnees.alcool.parJourEco(va2) * fractionAujourdhui("alcool") - deductionAlcool()));
    document.getElementById("a-bus-jour").textContent = verresBusAujourdhui;
    document.getElementById("a-bus-lib").textContent = verresBusAujourdhui > 1
      ? "verres bus aujourd’hui" : "verre bu aujourd’hui";
    document.getElementById("a-envies-jour").textContent = enviesPar.alcool.aujourdhui;
    document.getElementById("a-evites-total").textContent =
      Math.max(0, donnees.alcool.evites(va2, joursEcoules("alcool")) - verresBusAujourdhui);
    document.getElementById("a-jours-sans").textContent = texteJours(joursSans("alcool", verresBusAujourdhui > 0));
    document.getElementById("a-jours-affilee").textContent = texteJours(joursAffilee("alcool", verresBusAujourdhui > 0));
    document.getElementById("a-envies-total").textContent = enviesPar.alcool.total;
    document.getElementById("a-prix-verre-lib").textContent =
      "Prix d’un verre (" + euros(va2.prixBouteille) + " la bouteille, " + va2.verresBouteille + " verres)";
    document.getElementById("a-prix-verre").textContent = euros(prixVerre());
    document.getElementById("a-par-semaine").textContent = euros(donnees.alcool.parJourEco(va2) * 7);
    document.getElementById("a-par-mois").textContent = euros(donnees.alcool.parJourEco(va2) * 30);
    document.getElementById("a-eco-total").textContent = euros(ecoNette("alcool"));
    document.getElementById("a-deduction-lib").textContent = verresBusAujourdhui > 0
      ? "Déduit pour " + verresBusAujourdhui + (verresBusAujourdhui > 1 ? " verres bus" : " verre bu") +
        " (" + euros(prixVerre()) + " l’un)"
      : "Si tu bois un verre, on déduit juste son prix (" + euros(prixVerre()) + ")";
    document.getElementById("a-deduction").textContent = "− " + euros(deductionAlcool());
    document.getElementById("a-eco-maison").textContent = euros(depense);
    document.getElementById("a-eco-dispo").textContent = euros(Math.max(0, ecoNette("alcool") - depense));
    remplirFrise("frise-alcool", enviesPar.alcool.aujourdhui, "alcool");
  }

  rendreBienfaits();

  var joursCompare = ["tabac","vape","alcool"].map(function(k){ return jourActuel(k); });
  document.getElementById("compare-titre").textContent =
    (joursCompare[0] === joursCompare[1] && joursCompare[1] === joursCompare[2])
      ? "Au jour " + joursCompare[0] + ", trois rythmes"
      : "Trois départs, trois rythmes";
  document.getElementById("compare-aide").textContent =
    "Chaque euro meuble la même maison, à ton rythme ❤";
  var couleurs = {tabac:"#4e7f47", vape:"#3f7d8c", alcool:"#b8566f"};
  var max = Math.max(ecoNette("tabac"), ecoNette("vape"), ecoNette("alcool"), 1);
  var zone = document.getElementById("barres");
  zone.innerHTML = "";
  ["tabac","vape","alcool"].forEach(function(k){
    var bloc = document.createElement("div"); bloc.className = "barre-ligne";
    var tete = document.createElement("div"); tete.className = "barre-tete";
    tete.innerHTML = "<span>" + donnees[k].nom + (k === actuel ? " · ton chemin" : "") + "</span>" +
                     "<span class='montant'>" + euros(ecoNette(k)) + "</span>";
    var piste = document.createElement("div"); piste.className = "piste";
    var remp = document.createElement("div"); remp.className = "remplissage";
    remp.style.width = Math.max(4, ecoNette(k) / max * 100) + "%";
    remp.style.background = couleurs[k];
    piste.appendChild(remp);
    bloc.appendChild(tete); bloc.appendChild(piste);
    zone.appendChild(bloc);
  });
}

function message(genre, titre, texte){
  var m = document.getElementById("message");
  m.className = "message visible " + genre;
  m.innerHTML = "<strong>" + titre + "</strong>" + texte;
}
document.getElementById("bulle-cap-fermer").addEventListener("click", function(){
  if (!bulleCapAffichee) return;
  var chemin = bulleCapAffichee.chemin;
  var capFerme = null;
  bienfaits[chemin].caps.forEach(function(cap){
    if (cap.id === bulleCapAffichee.id) capFerme = cap;
  });
  if (capFerme){
    bienfaits[chemin].caps.forEach(function(cap){
      if (cap.minutes <= capFerme.minutes &&
          capsBienfaitsVus[chemin].indexOf(cap.id) === -1){
        capsBienfaitsVus[chemin].push(cap.id);
      }
    });
  }
  bulleCapAffichee = null;
  document.getElementById("bulle-cap").hidden = true;
  rendreBienfaits();
  sauvegarderAuto(true);
});
document.getElementById("btn-envie").addEventListener("click", function(){
  enviesPar[actuel].total++; enviesPar[actuel].aujourdhui++; rendreCompteur();
  message("bravo", "Envie traversée, bravo ❤",
    "Ça fait " + enviesPar[actuel].total + " envies traversées. Une à la fois, c’est exactement comme ça que ta maison grandit.");
});
document.getElementById("btn-craque").addEventListener("click", function(){
  if (actuel === "tabac"){
    fumeesAujourdhui++; rendreCompteur(); rendreMaison();
    message("tendre", "Une cigarette fumée, et tu es toujours là ❤",
      "On continue ensemble, un pas à la fois.");
  } else if (actuel === "vape"){
    vapotagesAujourdhui++; rendreCompteur(); rendreMaison();
    message("tendre", "Tu as vapoté, et tu es toujours là ❤",
      "On continue ensemble, un pas à la fois.");
  } else {
    verresBusAujourdhui++; rendreCompteur(); rendreMaison();
    message("tendre", "Un verre bu, et tu es toujours là ❤",
      "On continue ensemble, un pas à la fois.");
  }
});
function ouvrirSos(){
  montrer("ecran3");
  var blocSos = document.getElementById("sos");
  blocSos.classList.add("visible");
  document.getElementById("message").className = "message";
  setTimeout(function(){
    blocSos.scrollIntoView({behavior:"smooth", block:"center"});
  }, 80);
}
document.getElementById("btn-sos").addEventListener("click", ouvrirSos);
var boutonSosFlottant = document.getElementById("btn-sos-flottant");
if (boutonSosFlottant) boutonSosFlottant.addEventListener("click", ouvrirSos);
document.getElementById("sos-fermer").addEventListener("click", function(){
  document.getElementById("sos").classList.remove("visible");
  enviesPar[actuel].total++; enviesPar[actuel].aujourdhui++; rendreCompteur();
  message("bravo", "La vague est passée ❤",
    "Tu viens de traverser une envie, ça fait " + enviesPar[actuel].total + ". Respire encore un peu, tu as tenu bon.");
});

var pieces = {
  facade: {titre:"La façade", texte:"Pose tes objets un par un, avec tes économies, et déplace-les au doigt. Touche un objet pour le ranger. ❄️ Kit d’hiver, 2,99 € une seule fois, débloque tout le kit, jardin et façade. Ton petit chat peut se promener devant la maison.",
    img:"assets/img-008.webp", alt:"Aquarelle du devant de la maison vide de face : maison crème au toit terracotta, volets vert sauge ouverts, quatre fenêtres nues, porte dorée simple sans couronne au centre, arbres verts sur les côtés, grande pelouse verte entièrement vide et chemin de pierres au premier plan, à aménager",
    meublable:true, titreMeubler:"Aménager le devant de ta maison",
    dans:"Devant ta maison", poserDans:"Poser devant ma maison", horsDe:"de devant la maison", poseDans:"posé devant la maison"},
  salon: {titre:"Le salon", texte:"Pose tes meubles un par un, avec tes économies, et déplace-les au doigt. Touche un meuble pour le ranger. 🎁 Cadeau de la semaine, un petit cadeau pour toi, gratuit. Ton petit chat peut se promener dans la pièce.",
    img:"assets/img-009.webp", alt:"Aquarelle du salon vide de face : mur crème, grande fenêtre à gauche avec rideaux à carreaux verts, sol en bois clair, pièce entièrement vide à meubler",
    meublable:true, titreMeubler:"Habiller ton salon",
    dans:"Dans ton salon", poserDans:"Poser dans mon salon", horsDe:"hors du salon", poseDans:"posé dans le salon"},
  chambre: {titre:"La chambre", texte:"Pose tes meubles un par un, avec tes économies, et déplace-les au doigt. Touche un meuble pour le ranger. 🎁 Cadeau de la semaine, un petit cadeau pour toi, gratuit. Ton petit chat peut se promener dans la pièce.",
    img:"assets/img-010.webp", alt:"Aquarelle de la chambre vide de face : mur crème, fenêtre à gauche avec rideau rouge doux à carreaux, sol en bois clair, pièce entièrement vide à meubler",
    meublable:true, titreMeubler:"Habiller ta chambre",
    dans:"Dans ta chambre", poserDans:"Poser dans ma chambre", horsDe:"hors de la chambre", poseDans:"posé dans la chambre"},
  cuisine: {titre:"La cuisine", texte:"Pose tes meubles et petits objets un par un, avec tes économies, et déplace-les au doigt. Touche un meuble pour le ranger. Ton petit chat peut se promener dans la pièce.",
    img:"assets/img-011.webp", alt:"Aquarelle de la cuisine vide de face : mur crème, fenêtre au centre avec rideaux jaunes pétants à carreaux, sol en carreaux terracotta qui respire au premier plan, pièce profonde entièrement vide à meubler",
    meublable:true, titreMeubler:"Habiller ta cuisine",
    dans:"Dans ta cuisine", poserDans:"Poser dans ma cuisine", horsDe:"hors de la cuisine", poseDans:"posé dans la cuisine"},
  bain: {titre:"La salle de bain", texte:"Pose tes meubles et petits objets un par un, avec tes économies, et déplace-les au doigt. Touche un meuble pour le ranger. Ton petit chat peut se promener dans la pièce.",
    img:"assets/img-012.webp", alt:"Aquarelle de la salle de bain vide de face : mur crème, fenêtre avec rideaux bleu doux à carreaux noués, sol en carreaux bleu tendre et crème qui respire au premier plan, pièce profonde entièrement vide à meubler",
    meublable:true, titreMeubler:"Habiller ta salle de bain",
    dans:"Dans ta salle de bain", poserDans:"Poser dans ma salle de bain", horsDe:"hors de la salle de bain", poseDans:"posé dans la salle de bain"},
  jardin: {titre:"Le jardin", texte:"Pose tes objets un par un, avec tes économies, et déplace-les au doigt. Touche un objet pour le ranger. ❄️ Kit d’hiver, 2,99 € une seule fois, débloque tout le kit, jardin et façade. Ton petit chat peut se promener dans le jardin.",
    img:"assets/img-013.webp", alt:"Aquarelle du jardin vide de face : ciel doux, arbres verts derrière la clôture en bois clair horizontale, grande pelouse verte entièrement vide qui respire au premier plan, à aménager",
    meublable:true, titreMeubler:"Aménager ton jardin",
    dans:"Dans ton jardin", poserDans:"Poser dans mon jardin", horsDe:"hors du jardin", poseDans:"posé dans le jardin"}
};
var pieceActuelle = "salon";

var meublesSalon = [
  {cle:"tapis", nom:"Le tapis fleuri", prix:20, img:"assets/img-014.webp",
   alt:"Tapis crème à fleurs", x:50, y:89, w:64, z:1,
   minW:30, maxW:78},
  {cle:"tableau", nom:"Le tableau du paysage", prix:15, img:"assets/img-015.webp",
   alt:"Tableau encadré du paysage campagnard", x:51.5, y:28, w:18, z:2,
   minW:12, maxW:30},
  {cle:"bibliotheque", nom:"La bibliothèque en bois", prix:60, img:"assets/img-016.webp",
   alt:"Bibliothèque en bois clair avec livres et plantes", x:86.5, y:47, w:23, z:3,
   minW:14, maxW:32},
  {cle:"lampadaire", nom:"Le lampadaire doré", prix:30, img:"assets/img-017.webp",
   alt:"Lampadaire doré à abat-jour crème", x:74, y:49, w:11, z:4,
   minW:7, maxW:16},
  {cle:"canape", nom:"Le canapé vert", prix:80, img:"assets/img-018.webp",
   alt:"Canapé vert sauge avec coussins terracotta et plaid", x:49, y:64, w:57, z:5,
   minW:38, maxW:70},
  {cle:"plante", nom:"La grande plante", prix:8, img:"assets/img-019.webp",
   alt:"Grande plante verte en pot de terre cuite", x:7, y:63, w:15, z:6,
   minW:9, maxW:24},
  {cle:"table", nom:"La petite table d’appoint", prix:25, img:"assets/img-020.webp",
   alt:"Petite table ronde en bois avec une plante", x:78, y:66, w:11, z:7,
   minW:7, maxW:18},
  {cle:"panier", nom:"Le panier en osier", prix:18, img:"assets/img-021.webp",
   alt:"Panier en osier avec couverture à carreaux", x:86, y:78, w:16, z:8,
   minW:10, maxW:26},
  
  {cle:"cadeau-fauteuil", nom:"Le fauteuil douillet", prix:0, cadeau:true, img:"assets/img-022.webp",
   alt:"Fauteuil douillet crème entier, coussin vert sauge, plaid terracotta doux et pieds en bois clair, cadeau gratuit de la semaine", x:20, y:72, w:30, z:9,
   minW:18, maxW:44}
];

var meublesChambre = [
  {cle:"tapis", nom:"Le tapis fleuri", prix:20, img:"assets/img-023.webp",
   alt:"Tapis crème à petites fleurs orange", x:47, y:88.5, w:62, z:1,
   minW:34, maxW:76},
  {cle:"tableau", nom:"Le tableau du paysage", prix:15, img:"assets/img-024.webp",
   alt:"Tableau encadré entier du paysage campagnard au-dessus du lit", x:50, y:27, w:19, z:2,
   minW:12, maxW:28},
  {cle:"armoire", nom:"L’armoire en bois clair", prix:60, img:"assets/img-025.webp",
   alt:"Armoire en bois clair entière, cornice, deux portes et pieds visibles", x:87.5, y:48.5, w:19.5, z:3,
   minW:14, maxW:28},
  {cle:"chevet-gauche", nom:"La table de chevet de gauche", prix:25, img:"assets/img-026.webp",
   alt:"Table de chevet en bois clair avec tiroir", x:26, y:64.5, w:12, z:4,
   minW:8, maxW:18},
  {cle:"chevet-droit", nom:"La table de chevet de droite", prix:25, img:"assets/img-026.webp",
   alt:"Table de chevet en bois clair avec tiroir", x:73, y:64.5, w:12, z:4,
   minW:8, maxW:18},
  {cle:"lit", nom:"Le lit douillet", prix:80, img:"assets/img-027.webp",
   alt:"Lit douillet crème aux coussins vert sauge et terracotta, plaids vert et terracotta", x:50, y:62.5, w:55, z:5,
   minW:40, maxW:68},
  {cle:"lampe-gauche", nom:"La lampe de chevet de gauche", prix:12, img:"assets/img-028.webp",
   alt:"Lampe de chevet à abat-jour crème et pied en céramique fleurie", x:27.5, y:47, w:8, z:6,
   minW:5.5, maxW:12},
  {cle:"lampe-droite", nom:"La lampe de chevet de droite", prix:12, img:"assets/img-028.webp",
   alt:"Lampe de chevet à abat-jour crème et pied en céramique fleurie", x:70.5, y:47, w:8, z:6,
   minW:5.5, maxW:12},
  {cle:"panier", nom:"Le panier en osier", prix:18, img:"assets/img-029.webp",
   alt:"Panier en osier avec couverture crème à franges", x:81, y:74, w:11, z:7,
   minW:7, maxW:18},
  {cle:"plante", nom:"La plante verte", prix:8, img:"assets/img-030.webp",
   alt:"Plante verte en pot crème à côté de l’armoire", x:93.5, y:70, w:9.5, z:8,
   minW:6, maxW:16},
  
  {cle:"cadeau-fauteuil", nom:"Le fauteuil douillet", prix:0, cadeau:true, img:"assets/img-022.webp",
   alt:"Fauteuil douillet crème entier, coussin vert sauge, plaid terracotta doux et pieds en bois clair, cadeau gratuit de la semaine", x:19, y:72, w:28, z:9,
   minW:18, maxW:44}
];

var meublesCuisine = [
  {cle:"suspension", nom:"La suspension dorée", prix:18, img:"assets/img-031.webp",
   alt:"Suspension dorée en dôme avec son cordon", x:50, y:8, w:10.5, z:2,
   minW:7, maxW:16},
  {cle:"tableau-paysage", nom:"Le tableau du paysage", prix:10, img:"assets/img-032.webp",
   alt:"Tableau encadré entier du paysage campagnard", x:29, y:22.5, w:8.5, z:2,
   minW:6, maxW:14},
  {cle:"tableau-plante", nom:"Le tableau de la plante", prix:10, img:"assets/img-033.webp",
   alt:"Tableau encadré entier de la plante en pot", x:69, y:22.5, w:8.5, z:2,
   minW:6, maxW:14},
  {cle:"placard", nom:"Le placard haut vert sauge", prix:40, img:"assets/img-034.webp",
   alt:"Placard haut vert sauge entier, deux portes et boutons dorés", x:86, y:26, w:15, z:2,
   minW:10, maxW:22},
  {cle:"etagere-gauche", nom:"L’étagère de gauche", prix:10, img:"assets/img-035.webp",
   alt:"Étagère en bois avec ses deux équerres", x:27, y:38.5, w:13.5, z:2,
   minW:9, maxW:20},
  {cle:"etagere-droite", nom:"L’étagère de droite", prix:10, img:"assets/img-035.webp",
   alt:"Étagère en bois avec ses deux équerres", x:71.5, y:38.5, w:13.5, z:2,
   minW:9, maxW:20},
  {cle:"vaisselle", nom:"Les bols et pichets de l’étagère", prix:9, img:"assets/img-036.webp",
   alt:"Bols, pichets et assiettes crème entiers posés sur l’étagère de gauche", x:27, y:31.8, w:12, z:3, petit:true,
   minW:7, maxW:17},
  {cle:"bocaux", nom:"Les bocaux et bols de l’étagère", prix:8, img:"assets/img-037.webp",
   alt:"Deux bocaux en verre et bols crème entiers posés sur l’étagère de droite", x:71.5, y:31.7, w:11.5, z:3, petit:true,
   minW:7, maxW:16},
  {cle:"frigo", nom:"Le réfrigérateur crème", prix:55, img:"assets/img-038.webp",
   alt:"Réfrigérateur crème rétro entier, poignées dorées", x:13.5, y:57.6, w:12.5, z:3,
   minW:9, maxW:18},
  {cle:"comptoir", nom:"Le comptoir vert sauge et son évier", prix:75, img:"assets/img-039.webp",
   alt:"Comptoir vert sauge entier avec plan de travail crème, évier blanc, robinet doré et torchon", x:57, y:61.8, w:72, z:3,
   minW:50, maxW:84},
  {cle:"herbes", nom:"Le pot d’herbes du plan de travail", prix:6, img:"assets/img-040.webp",
   alt:"Petit pot crème d’herbes vertes posé sur le plan de travail", x:24, y:48.2, w:4.2, z:4, petit:true,
   minW:3, maxW:8},
  {cle:"planches", nom:"Les planches en bois", prix:7, img:"assets/img-041.webp",
   alt:"Deux planches en bois entières posées sur le plan de travail", x:29.5, y:48, w:4.8, z:4, petit:true,
   minW:3.5, maxW:9},
  {cle:"bocal", nom:"Le petit bocal crème", prix:4, img:"assets/img-042.webp",
   alt:"Petit bocal crème à couvercle posé sur le plan de travail", x:32.5, y:50, w:2.6, z:4, petit:true,
   minW:2, maxW:6},
  {cle:"bouilloire", nom:"La bouilloire crème", prix:9, img:"assets/img-043.webp",
   alt:"Bouilloire crème à anse dorée posée sur le plan de travail", x:39, y:49.3, w:5.5, z:4, petit:true,
   minW:4, maxW:10},
  {cle:"ustensiles", nom:"Le pot d’ustensiles", prix:7, img:"assets/img-044.webp",
   alt:"Pot crème d’ustensiles en bois posé sur le plan de travail", x:65.5, y:48, w:3.8, z:4, petit:true,
   minW:3, maxW:8},
  {cle:"citrons", nom:"Le bol de citrons", prix:6, img:"assets/img-045.webp",
   alt:"Bol en bois entier plein de citrons jaunes posé sur le plan de travail", x:82, y:49.4, w:5.6, z:4, petit:true,
   minW:3.5, maxW:10},
  {cle:"petit-vase", nom:"Le petit vase du plan de travail", prix:5, img:"assets/img-046.webp",
   alt:"Petit vase en verre avec un brin de verdure, posé sur le plan de travail", x:87.5, y:48.9, w:3.6, z:4, petit:true,
   minW:2.5, maxW:7},
  {cle:"table", nom:"La table en bois", prix:38, img:"assets/img-047.webp",
   alt:"Table en bois de campagne avec un torchon crème", x:50, y:78.8, w:39, z:5,
   minW:28, maxW:52},
  {cle:"vase", nom:"Le vase de fleurs", prix:9, img:"assets/img-048.webp",
   alt:"Vase en céramique avec des marguerites blanches et jaunes", x:50, y:58.2, w:12, z:6, petit:true,
   minW:8, maxW:18},
  {cle:"chaise-gauche", nom:"La chaise de gauche", prix:16, img:"assets/img-049.webp",
   alt:"Chaise en bois vue de dos", x:41, y:79.9, w:11, z:7,
   minW:8, maxW:17},
  {cle:"chaise-droite", nom:"La chaise de droite", prix:16, img:"assets/img-049.webp",
   alt:"Chaise en bois vue de dos", x:59, y:79.9, w:11, z:7,
   minW:8, maxW:17},
  {cle:"panier", nom:"Le panier en osier", prix:16, img:"assets/img-050.webp",
   alt:"Panier en osier avec un linge crème", x:94, y:74.4, w:9.5, z:8,
   minW:7, maxW:16},
  {cle:"plante", nom:"La plante en pot de terre cuite", prix:8, img:"assets/img-051.webp",
   alt:"Grande plante verte en pot de terre cuite", x:4.5, y:73.4, w:7.5, z:8,
   minW:5.5, maxW:13}
];

var meublesBain = [
  {cle:"tapis", nom:"Le tapis de bain fleuri", prix:15, img:"assets/img-052.webp",
   alt:"Tapis de bain crème à petites fleurs bleues et bord à carreaux bleus, à plat au sol devant la baignoire", x:53, y:89.5, w:46, z:1,
   minW:30, maxW:62},
  {cle:"tableau", nom:"Le tableau des fleurs bleues", prix:12, img:"assets/img-053.webp",
   alt:"Tableau encadré entier de fleurs bleues et blanches dans un pichet crème", x:42.5, y:31, w:10.5, z:2,
   minW:7, maxW:16},
  {cle:"miroir", nom:"Le miroir rond doré", prix:25, img:"assets/img-054.webp",
   alt:"Miroir rond entier au cadre doré complet tout autour, reflétant les rideaux à carreaux bleus", x:25, y:31.5, w:17.5, z:2,
   minW:11, maxW:24},
  {cle:"porte-serviettes", nom:"Le porte-serviettes doré", prix:15, img:"assets/img-055.webp",
   alt:"Porte-serviettes doré entier avec deux serviettes crème à bord à carreaux bleus", x:88, y:44, w:15, z:2,
   minW:10, maxW:22},
  {cle:"etagere", nom:"L’étagère en bois", prix:10, img:"assets/img-056.webp",
   alt:"Étagère en bois clair avec ses deux équerres", x:24, y:18, w:25, z:3,
   minW:16, maxW:34},
  {cle:"vasque", nom:"Le meuble vasque en bois clair", prix:55, img:"assets/img-057.webp",
   alt:"Meuble vasque en bois clair entier, plateau crème, vasque ovale, robinet doré, tiroirs, portes et pieds, rien de coupé", x:24, y:64, w:21, z:4,
   minW:13, maxW:27},
  {cle:"baignoire", nom:"La baignoire aux pieds dorés", prix:70, img:"assets/img-058.webp",
   alt:"Baignoire blanche entière aux pieds dorés, robinetterie dorée et serviette à carreaux bleus sur le bord", x:53.5, y:63.5, w:40, z:4,
   minW:28, maxW:52},
  {cle:"tabouret", nom:"Le tabouret en bois", prix:18, img:"assets/img-059.webp",
   alt:"Tabouret rond en bois clair à trois pieds", x:76.5, y:70.5, w:10.5, z:5,
   minW:7, maxW:16},
  {cle:"panier-osier", nom:"Le grand panier en osier", prix:16, img:"assets/img-060.webp",
   alt:"Grand panier en osier entier avec une serviette crème à bord à carreaux bleus", x:88, y:70.5, w:13.5, z:5,
   minW:9, maxW:20},
  {cle:"plante", nom:"La grande plante en pot de terre cuite", prix:10, img:"assets/img-061.webp",
   alt:"Grande plante verte entière en pot de terre cuite à bord de dentelle", x:7.5, y:64, w:13.5, z:6,
   minW:8, maxW:20},
  {cle:"plante-bleue", nom:"La plante au pot fleuri bleu", prix:8, img:"assets/img-062.webp",
   alt:"Plante verte entière en pot crème à fleurs bleues", x:94.5, y:73, w:8.5, z:6,
   minW:5.5, maxW:14},
  {cle:"plante-retombante", nom:"La plante retombante de l’étagère", prix:7, img:"assets/img-063.webp",
   alt:"Plante retombante entière en pot crème posée sur l’étagère", x:14, y:16, w:10.5, z:7, petit:true,
   minW:6, maxW:16},
  {cle:"serviettes-pliees", nom:"Les serviettes pliées de l’étagère", prix:6, img:"assets/img-064.webp",
   alt:"Pile de trois serviettes pliées crème à bandes à carreaux bleus posée sur l’étagère", x:24, y:12, w:9, z:7, petit:true,
   minW:5.5, maxW:14},
  {cle:"panier-serviettes", nom:"Le panier de serviettes roulées", prix:8, img:"assets/img-065.webp",
   alt:"Petit panier en osier entier avec trois serviettes crème roulées, posé sur l’étagère", x:32.5, y:11.8, w:8.5, z:7, petit:true,
   minW:5.5, maxW:13},
  {cle:"flacons", nom:"Les flacons du meuble vasque", prix:6, img:"assets/img-066.webp",
   alt:"Deux flacons entiers, bleu pâle et ambré, à pompes dorées, posés sur le meuble vasque", x:17.5, y:51, w:5, z:7, petit:true,
   minW:3.5, maxW:9},
  {cle:"petite-plante", nom:"La petite plante du meuble vasque", prix:5, img:"assets/img-067.webp",
   alt:"Petite plante verte entière en pot crème posée sur le meuble vasque", x:28, y:51.5, w:5.5, z:7, petit:true,
   minW:3.5, maxW:9},
  {cle:"savon", nom:"Le savon sur sa coupelle", prix:4, img:"assets/img-068.webp",
   alt:"Savon ovale vert pâle entier sur sa coupelle crème posée sur le meuble vasque", x:29.8, y:53.7, w:4.5, z:7, petit:true,
   minW:3, maxW:8},
  {cle:"brosse", nom:"La brosse et le pot de coton", prix:5, img:"assets/img-069.webp",
   alt:"Brosse à cheveux en bois entière et petit pot à carreaux bleus de coton, posés sur le meuble vasque", x:32.2, y:50.8, w:3.8, z:7, petit:true,
   minW:2.8, maxW:7},
  {cle:"vase", nom:"Le vase pichet de fleurs", prix:9, img:"assets/img-070.webp",
   alt:"Pichet crème entier avec de petites fleurs blanches et de la verdure, posé sur le tabouret", x:76.5, y:55.5, w:7.5, z:7, petit:true,
   minW:5, maxW:12},
  {cle:"serviettes-bleues", nom:"Les serviettes bleues du tabouret", prix:6, img:"assets/img-071.webp",
   alt:"Pile de deux serviettes pliées à carreaux bleus sous le tabouret", x:76.5, y:74.5, w:8, z:7, petit:true,
   minW:5, maxW:13},
  {cle:"plante-fenetre", nom:"La petite plante de la fenêtre", prix:5, img:"assets/img-072.webp",
   alt:"Petit pot entier de fleurs blanches avec un brin retombant, posé sur le rebord de la fenêtre", x:63.5, y:41.5, w:6, z:7, petit:true,
   minW:4, maxW:10}
];

var meublesJardin = [
  {cle:"guirlande", nom:"La guirlande lumineuse", prix:18, img:"assets/img-073.webp",
   alt:"Guirlande lumineuse entière entre deux poteaux en bois, petites ampoules dorées", x:60, y:35, w:40, z:2,
   minW:24, maxW:58},
  {cle:"serre", nom:"La serre de jardin", prix:75, img:"assets/img-074.webp",
   alt:"Serre de jardin entière de face, bois clair, toit vitré pointu, porte vitrée et plantes en pots à l’intérieur, base en pierre", x:19, y:42, w:27, z:3,
   minW:17, maxW:38},
  {cle:"parasol", nom:"Le parasol crème", prix:25, img:"assets/img-075.webp",
   alt:"Parasol de jardin crème entier à bord festonné, mât en bois et pied", x:52, y:43, w:25, z:3,
   minW:15, maxW:36},
  {cle:"banc", nom:"Le banc de jardin", prix:30, img:"assets/img-076.webp",
   alt:"Banc de jardin en bois clair entier avec un coussin crème", x:74, y:51, w:19, z:4,
   minW:12, maxW:28},
  {cle:"piscine", nom:"La piscine", prix:95, img:"assets/img-077.webp",
   alt:"Petite piscine ovale entière, eau bleu turquoise, bord en pierre crème complet et échelle", x:79, y:66, w:34, z:5,
   minW:22, maxW:46},
  {cle:"table", nom:"La table de jardin", prix:35, img:"assets/img-078.webp",
   alt:"Table de jardin ronde en bois clair, plateau vide et quatre pieds entiers", x:52, y:58, w:20, z:6,
   minW:13, maxW:30},
  {cle:"chaise-gauche", nom:"La chaise de jardin de gauche", prix:15, img:"assets/img-079.webp",
   alt:"Chaise de jardin en bois clair entière à dossier à lattes", x:40.5, y:57, w:8.5, z:7,
   minW:5.5, maxW:14},
  {cle:"chaise-droite", nom:"La chaise de jardin de droite", prix:15, img:"assets/img-079.webp",
   alt:"Chaise de jardin en bois clair entière à dossier à lattes", x:63.5, y:57, w:8.5, z:7,
   minW:5.5, maxW:14},
  {cle:"arrosoir", nom:"L’arrosoir", prix:6, img:"assets/img-080.webp",
   alt:"Arrosoir en métal gris-bleu entier, anse et long bec", x:30, y:64, w:7, z:8, petit:true,
   minW:4.5, maxW:12},
  {cle:"panier", nom:"Le panier en osier", prix:8, img:"assets/img-081.webp",
   alt:"Panier en osier tressé entier avec ses anses", x:12, y:75, w:9, z:8, petit:true,
   minW:5.5, maxW:15},
  {cle:"vase", nom:"Le vase de marguerites de la table", prix:7, img:"assets/img-082.webp",
   alt:"Petit vase en verre entier avec un bouquet de marguerites jaunes et blanches, posé sur la table", x:55.5, y:48.2, w:6, z:8, petit:true,
   minW:4, maxW:11},
  {cle:"herbes", nom:"Le petit pot d’herbes de la table", prix:5, img:"assets/img-083.webp",
   alt:"Petit pot crème entier d’herbes vertes posé sur la table", x:48.5, y:48.8, w:5, z:8, petit:true,
   minW:3.5, maxW:9},
  {cle:"serviettes", nom:"Les serviettes de piscine", prix:6, img:"assets/img-084.webp",
   alt:"Serviettes de piscine crème roulées, entières, posées au bord de la piscine", x:86, y:71, w:8.5, z:8, petit:true,
   minW:5, maxW:14},
  {cle:"roses", nom:"Le pot de roses", prix:8, img:"assets/img-085.webp",
   alt:"Pot en terre cuite entier de roses roses et blanches", x:7.5, y:61, w:9.5, z:8, petit:true,
   minW:6, maxW:15},
  {cle:"marguerites", nom:"Le pot de marguerites", prix:7, img:"assets/img-086.webp",
   alt:"Pot en terre cuite entier de marguerites blanches à cœur jaune", x:15.5, y:66, w:8.5, z:8, petit:true,
   minW:5.5, maxW:14},
  {cle:"lavande", nom:"Le pot de lavande", prix:7, img:"assets/img-087.webp",
   alt:"Pot en terre cuite entier de lavande violette", x:36.5, y:58, w:7.5, z:8, petit:true,
   minW:5, maxW:13},
  {cle:"geraniums", nom:"Le pot de géraniums rouges", prix:7, img:"assets/img-088.webp",
   alt:"Pot en terre cuite entier de géraniums rouges doux", x:43, y:64, w:7.5, z:8, petit:true,
   minW:5, maxW:13},
  {cle:"tournesols", nom:"Le pot de tournesols", prix:9, img:"assets/img-089.webp",
   alt:"Grand pot en terre cuite entier de tournesols jaunes", x:35, y:47, w:8.5, z:8, petit:true,
   minW:5.5, maxW:14},
  {cle:"hortensias", nom:"Le pot d’hortensias bleus", prix:8, img:"assets/img-090.webp",
   alt:"Pot en terre cuite entier d’hortensias bleus", x:66, y:58.5, w:8.5, z:8, petit:true,
   minW:5.5, maxW:14},
  {cle:"jardiniere", nom:"La jardinière fleurie", prix:9, img:"assets/img-091.webp",
   alt:"Jardinière rectangulaire en bois clair entière, pleine de petites fleurs roses, blanches et rouges", x:25, y:71, w:13, z:8, petit:true,
   minW:8, maxW:20},
  {cle:"corbeille", nom:"La corbeille de fleurs", prix:8, img:"assets/img-092.webp",
   alt:"Corbeille en osier entière pleine de fleurs roses et blanches", x:81.5, y:56, w:9.5, z:8, petit:true,
   minW:6, maxW:15},
  {cle:"fleurs-roses", nom:"Le pot de petites fleurs roses", prix:7, img:"assets/img-093.webp",
   alt:"Pot en terre cuite entier de petites fleurs roses", x:93, y:59, w:7.5, z:8, petit:true,
   minW:5, maxW:13},
  {cle:"petites-blanches", nom:"Le petit pot de fleurs blanches", prix:6, img:"assets/img-094.webp",
   alt:"Petit pot crème entier de petites fleurs blanches et verdure", x:94.5, y:73, w:7.5, z:8, petit:true,
   minW:5, maxW:13},
  
  {cle:"hiver-sapin", nom:"Le sapin enneigé", prix:0,kit:"hiver", img:"assets/img-095.webp",
   alt:"Sapin entier enneigé, branches vertes douces sous la neige, tronc visible, du kit d’hiver", x:90, y:47, w:15, z:4,
   minW:9, maxW:26},
  {cle:"hiver-banc", nom:"Le banc enneigé", prix:0,kit:"hiver", img:"assets/img-096.webp",
   alt:"Banc de jardin en bois clair entier, coussin crème, neige sur le dossier, les accoudoirs et l’assise, du kit d’hiver", x:29, y:54, w:19, z:4,
   minW:12, maxW:28},
  {cle:"hiver-piscine", nom:"La piscine enneigée", prix:0,kit:"hiver", img:"assets/img-097.webp",
   alt:"La même piscine ovale entière, eau bleu turquoise, bord en pierre crème couvert de neige et échelle dorée, du kit d’hiver", x:79, y:66, w:34, z:5,
   minW:22, maxW:46},
  {cle:"hiver-bonhomme", nom:"Le bonhomme de neige", prix:0,kit:"hiver", img:"assets/img-098.webp",
   alt:"Bonhomme de neige entier à l’écharpe rouge, nez en carotte et bras en brindilles, du kit d’hiver", x:16, y:73, w:13, z:8, petit:true,
   minW:8, maxW:22},
  {cle:"hiver-marguerites", nom:"Le pot de marguerites roses enneigé", prix:0,kit:"hiver", img:"assets/img-099.webp",
   alt:"Pot en terre cuite entier de marguerites roses, neige sur le bord du pot et sur les fleurs, du kit d’hiver", x:42, y:82, w:8.5, z:8, petit:true,
   minW:5.5, maxW:14},
  {cle:"hiver-lavande", nom:"Le pot de lavande enneigé", prix:0,kit:"hiver", img:"assets/img-100.webp",
   alt:"Pot en terre cuite entier de lavande violette, neige sur le bord du pot, du kit d’hiver", x:53, y:84, w:8, z:8, petit:true,
   minW:5, maxW:13},
  {cle:"hiver-marguerites-2", nom:"Le second pot de marguerites roses enneigé", prix:0,kit:"hiver", img:"assets/img-101.webp",
   alt:"Second pot en terre cuite entier de marguerites roses, neige sur le bord du pot et sur les fleurs, du kit d’hiver", x:64, y:82, w:8.5, z:8, petit:true,
   minW:5.5, maxW:14}
];

var meublesFacade = [
  {cle:"grimpante-roses", nom:"La plante grimpante aux roses roses", prix:10, img:"assets/img-102.webp",
   alt:"Plante grimpante entière de roses roses et feuilles vertes", x:21.5, y:56.5, w:8.5, z:2,
   minW:5.5, maxW:13, yMin:50, yMax:80},
  {cle:"grimpante-blanches", nom:"La plante grimpante aux roses blanches", prix:10, img:"assets/img-103.webp",
   alt:"Plante grimpante entière de roses blanches et feuilles vertes", x:78.5, y:56, w:8.5, z:2,
   minW:5.5, maxW:13, yMin:50, yMax:80},
  {cle:"guirlande", nom:"La guirlande lumineuse douce", prix:12, img:"assets/img-104.webp",
   alt:"Guirlande lumineuse entière, fil fin arqué, petites ampoules dorées et petites feuilles vertes", x:50, y:44, w:34, z:3,
   minW:22, maxW:48, yMin:36, yMax:58},
  {cle:"jardiniere-haute-gauche", nom:"La jardinière de la fenêtre du haut, à gauche", prix:9, img:"assets/img-105.webp",
   alt:"Jardinière de fenêtre entière débordant de marguerites blanches et de verdure retombante", x:36.5, y:38, w:12.5, z:3,
   minW:8, maxW:19, yMin:34, yMax:66},
  {cle:"jardiniere-haute-droite", nom:"La jardinière de la fenêtre du haut, à droite", prix:9, img:"assets/img-105.webp",
   alt:"Jardinière de fenêtre entière débordant de marguerites blanches et de verdure retombante", x:61.5, y:38, w:12.5, z:3,
   minW:8, maxW:19, yMin:34, yMax:66},
  {cle:"jardiniere-basse-gauche", nom:"La jardinière de la fenêtre du bas, à gauche", prix:9, img:"assets/img-106.webp",
   alt:"Jardinière de fenêtre entière débordant de roses roses et rouges et de marguerites blanches retombantes", x:36, y:60.5, w:13, z:3,
   minW:8, maxW:19, yMin:40, yMax:72},
  {cle:"jardiniere-basse-droite", nom:"La jardinière de la fenêtre du bas, à droite", prix:9, img:"assets/img-106.webp",
   alt:"Jardinière de fenêtre entière débordant de roses roses et rouges et de marguerites blanches retombantes", x:63.5, y:60.5, w:13, z:3,
   minW:8, maxW:19, yMin:40, yMax:72},
  {cle:"banc", nom:"Le banc en bois", prix:30, img:"assets/img-107.webp",
   alt:"Banc en bois clair entier avec un coussin vert sauge, un coussin crème et un plaid crème drapé", x:66.5, y:67, w:15.5, z:4,
   minW:10, maxW:24, yMin:58, yMax:90},
  {cle:"lanterne", nom:"La lanterne murale", prix:8, img:"assets/img-108.webp",
   alt:"Petite lanterne murale noire et dorée entière allumée, à côté de la porte", x:56.7, y:52, w:2.6, z:5,
   minW:1.8, maxW:4.5, yMin:38, yMax:64},
  {cle:"lavande-gauche", nom:"Le pot de lavande de gauche", prix:7, img:"assets/img-109.webp",
   alt:"Pot en terre cuite entier de lavande violette", x:13.5, y:67, w:5.5, z:8, petit:true,
   minW:3.5, maxW:9, yMin:54, yMax:94},
  {cle:"hortensias-gauche", nom:"Le pot d’hortensias bleus de gauche", prix:8, img:"assets/img-110.webp",
   alt:"Pot en terre cuite entier d’hortensias bleus", x:17.5, y:67.5, w:6.5, z:8, petit:true,
   minW:4, maxW:11, yMin:54, yMax:94},
  {cle:"geraniums-gauche", nom:"Le pot de géraniums rouges de gauche", prix:7, img:"assets/img-111.webp",
   alt:"Pot en terre cuite entier de géraniums rouges doux", x:20.5, y:65.5, w:6, z:8, petit:true,
   minW:4, maxW:10, yMin:54, yMax:94},
  {cle:"roses-gauche", nom:"Le pot de roses de gauche", prix:8, img:"assets/img-112.webp",
   alt:"Pot en terre cuite entier de roses roses", x:24.5, y:67.5, w:6.5, z:8, petit:true,
   minW:4, maxW:11, yMin:54, yMax:94},
  {cle:"arrosoir", nom:"L’arrosoir vert sauge", prix:6, img:"assets/img-113.webp",
   alt:"Arrosoir en métal vert sauge entier, anse et long bec", x:28.5, y:70, w:6, z:8, petit:true,
   minW:4, maxW:10, yMin:56, yMax:94},
  {cle:"panier", nom:"Le panier de fleurs blanches", prix:8, img:"assets/img-114.webp",
   alt:"Panier en osier tressé entier avec son anse, rempli de petites fleurs blanches", x:33.5, y:69.5, w:6.5, z:8, petit:true,
   minW:4, maxW:11, yMin:56, yMax:94},
  {cle:"roses-porte", nom:"Le pot de roses près de la porte", prix:8, img:"assets/img-112.webp",
   alt:"Pot en terre cuite entier de roses roses", x:41, y:68, w:6.5, z:8, petit:true,
   minW:4, maxW:11, yMin:54, yMax:94},
  {cle:"marguerites-porte", nom:"Le petit pot de marguerites près de la porte", prix:6, img:"assets/img-115.webp",
   alt:"Petit pot en terre cuite entier de marguerites blanches", x:44.5, y:69.5, w:4.5, z:8, petit:true,
   minW:3, maxW:8, yMin:54, yMax:94},
  {cle:"hortensias-porte", nom:"Le pot d’hortensias bleus près de la porte", prix:8, img:"assets/img-110.webp",
   alt:"Pot en terre cuite entier d’hortensias bleus", x:57, y:67, w:7, z:8, petit:true,
   minW:4.5, maxW:11, yMin:54, yMax:94},
  {cle:"marguerites-banc", nom:"Le petit pot de marguerites près du banc", prix:6, img:"assets/img-115.webp",
   alt:"Petit pot en terre cuite entier de marguerites blanches", x:74.5, y:70, w:4.5, z:8, petit:true,
   minW:3, maxW:8, yMin:54, yMax:94},
  {cle:"lavande-droite", nom:"Le pot de lavande de droite", prix:7, img:"assets/img-109.webp",
   alt:"Pot en terre cuite entier de lavande violette", x:77.5, y:67.5, w:5.5, z:8, petit:true,
   minW:3.5, maxW:9, yMin:54, yMax:94},
  {cle:"roses-droite", nom:"Le pot de roses de droite", prix:8, img:"assets/img-112.webp",
   alt:"Pot en terre cuite entier de roses roses", x:81, y:67.5, w:6.5, z:8, petit:true,
   minW:4, maxW:11, yMin:54, yMax:94},
  {cle:"geraniums-droite", nom:"Le pot de géraniums rouges de droite", prix:7, img:"assets/img-111.webp",
   alt:"Pot en terre cuite entier de géraniums rouges doux", x:84.5, y:65.5, w:6, z:8, petit:true,
   minW:4, maxW:10, yMin:54, yMax:94},
  {cle:"lampe", nom:"La lampe de jardin", prix:10, img:"assets/img-116.webp",
   alt:"Lampe de jardin noire entière sur pied fin, lanterne vitrée dorée allumée", x:88, y:71, w:3, z:8, petit:true,
   minW:2, maxW:5, yMin:58, yMax:92},
  
  {cle:"hiver-sapin", nom:"Le sapin enneigé", prix:0,kit:"hiver", img:"assets/img-095.webp",
   alt:"Sapin entier enneigé, branches vertes douces sous la neige, tronc visible, du kit d’hiver", x:90, y:63, w:12, z:4,
   minW:8, maxW:20, yMin:50, yMax:90},
  {cle:"hiver-banc", nom:"Le banc enneigé", prix:0,kit:"hiver", img:"assets/img-096.webp",
   alt:"Banc de jardin en bois clair entier, coussin crème, neige sur le dossier, les accoudoirs et l’assise, du kit d’hiver", x:25, y:72, w:15.5, z:4,
   minW:10, maxW:24, yMin:58, yMax:90},
  {cle:"hiver-bonhomme", nom:"Le bonhomme de neige", prix:0,kit:"hiver", img:"assets/img-098.webp",
   alt:"Bonhomme de neige entier à l’écharpe rouge, nez en carotte et bras en brindilles, du kit d’hiver", x:14, y:74, w:11, z:8, petit:true,
   minW:7, maxW:18, yMin:56, yMax:94},
  {cle:"hiver-marguerites", nom:"Le pot de marguerites roses enneigé", prix:0,kit:"hiver", img:"assets/img-099.webp",
   alt:"Pot en terre cuite entier de marguerites roses, neige sur le bord du pot et sur les fleurs, du kit d’hiver", x:42, y:84, w:6.5, z:8, petit:true,
   minW:4, maxW:11, yMin:56, yMax:94},
  {cle:"hiver-lavande", nom:"Le pot de lavande enneigé", prix:0,kit:"hiver", img:"assets/img-100.webp",
   alt:"Pot en terre cuite entier de lavande violette, neige sur le bord du pot, du kit d’hiver", x:51, y:85, w:6, z:8, petit:true,
   minW:4, maxW:10, yMin:56, yMax:94},
  {cle:"hiver-marguerites-2", nom:"Le second pot de marguerites roses enneigé", prix:0,kit:"hiver", img:"assets/img-101.webp",
   alt:"Second pot en terre cuite entier de marguerites roses, neige sur le bord du pot et sur les fleurs, du kit d’hiver", x:60, y:84, w:6.5, z:8, petit:true,
   minW:4, maxW:11, yMin:56, yMax:94}
];

var meublesParPiece = {facade: meublesFacade, salon: meublesSalon, chambre: meublesChambre, cuisine: meublesCuisine, bain: meublesBain, jardin: meublesJardin};
var etatsParPiece = {};
Object.keys(meublesParPiece).forEach(function(piece){
  etatsParPiece[piece] = {};
  meublesParPiece[piece].forEach(function(m){
    etatsParPiece[piece][m.cle] = {possede:false, pose:false, x:m.x, y:m.y, w:m.w, ordre:0};
  });
});
function meublesActuels(){ return meublesParPiece[pieceActuelle] || []; }
function etatActuel(){ return etatsParPiece[pieceActuelle] || {}; }

var compteurOrdrePetits = 0;
function zIndexMeuble(m, e){ return m.petit ? 10 + (e.ordre || 0) : m.z; }
function passerDevant(m, e, el){
  if (!m.petit) return;
  e.ordre = ++compteurOrdrePetits;
  if (el) el.style.zIndex = zIndexMeuble(m, e);
}
var meubleSelectionne = null;

var kitHiverDebloque = false;
var kitHiverOuvert = false;
var kitHiverMessage = null;
/* Kit d'hiver : nouveau bouton PayPal créé par Anne le 27 décembre 2026,
   2,99 €, nom, prix et URL de retour vérifiés sans payer, vente ouverte
   à sa demande. Le code en clair n'est JAMAIS dans ce fichier public :
   seule son empreinte est ici. */
var KIT_HIVER_BOUTON_PAYPAL = "EGZ4DVC2YBHKW";
var KIT_HIVER_EMPREINTES = ["23h7gxc8bxb"];
var KIT_HIVER_VENTE_OUVERTE = true;
function empreinteCodeKit(s){
  s = String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  var h1 = 0xdeadbeef ^ 7, h2 = 0x41c6ce57 ^ 7;
  for (var i = 0; i < s.length; i++){
    var c = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 2654435761);
    h2 = Math.imul(h2 ^ c, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^
       Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^
       Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}
function debloquerKitHiver(code){
  if (!code || KIT_HIVER_EMPREINTES.indexOf(empreinteCodeKit(code)) === -1)
    return false;
  kitHiverDebloque = true; kitHiverOuvert = true;
  kitHiverMessage = {genre: "bravo",
    texte: "Kit d’hiver débloqué, jardin et façade ❤ Pose tes objets enneigés où tu veux. Garde ton code de secours et ta sauvegarde exportée : ils te serviront si tu changes de téléphone."};
  dernierRemboursement = null;
  sauvegarderAuto(true);
  return true;
}
function payerKitHiver(){
  var f = document.createElement("form");
  f.method = "post"; f.action = "https://www.paypal.com/cgi-bin/webscr";
  f.target = "_blank"; f.style.display = "none";
  [["cmd", "_s-xclick"], ["hosted_button_id", KIT_HIVER_BOUTON_PAYPAL],
   ["currency_code", "EUR"]].forEach(function(paire){
    var i = document.createElement("input");
    i.type = "hidden"; i.name = paire[0]; i.value = paire[1];
    f.appendChild(i);
  });
  document.body.appendChild(f); f.submit();
  setTimeout(function(){ f.remove(); }, 1500);
}
function traiterRetourKitHiver(){
  var params;
  try { params = new URLSearchParams(window.location.search); }
  catch (e) { return; }
  var code = params.get("kit-hiver");
  if (!code) return;
  params.delete("kit-hiver");
  var propre = window.location.pathname +
    (params.toString() ? "?" + params.toString() : "") + window.location.hash;
  try { history.replaceState(null, "", propre); } catch (e2) {}
  pieceActuelle = "jardin"; kitHiverOuvert = true;
  if (kitHiverDebloque || debloquerKitHiver(code)){
    if (!kitHiverMessage) kitHiverMessage = {genre: "bravo",
      texte: "Kit d’hiver débloqué, jardin et façade ❤"};
    montrer("ecran4"); rendreMaison();
  } else {
    kitHiverMessage = {genre: "tendre",
      texte: "Le retour n’a pas débloqué le kit, sans jugement ❤ Saisis ton code de secours ci-dessous, ou écris-nous sur la page Facebook « Ma petite maison » avec ton reçu PayPal : on te répondra avec plaisir."};
    montrer("ecran4"); rendreMaison();
  }
  var sec = document.getElementById("kit-hiver");
  if (sec) sec.scrollIntoView({behavior: "auto", block: "start"});
}
var cadeauOuvert = false; 
var dernierRemboursement = null; 

var stageMeubles = null;
var stagePiece = null; 

var POSES_CHAT = {
  marche: "assets/img-117.webp",
  assis: "assets/img-118.webp",
  dort: "assets/img-119.webp"
};
Object.keys(POSES_CHAT).forEach(function(p){ var i = new Image(); i.src = POSES_CHAT[p]; });
var chat = {present:false, x:30, pose:"assis", sens:1, enPause:false, timer:null, generation:0};
var chatMouvementReduit = window.matchMedia("(prefers-reduced-motion: reduce)");

function chatElement(){
  return stagePiece ? stagePiece.querySelector(".chat-vivant") : null;
}
function chatMajBouton(){
  var b = document.getElementById("btn-chat");
  b.setAttribute("aria-pressed", chat.present ? "true" : "false");
  b.textContent = chat.present ? "🐱 Ton petit chat ❤" : "🐱 Ton petit chat";
  b.setAttribute("aria-label", chat.present
    ? "Ton petit chat se promène dans la pièce, gratuit. Toucher pour le laisser se reposer."
    : "Faire apparaître ton petit chat gratuit dans cette pièce");
}
function chatPoserPose(pose){
  chat.pose = pose;
  var el = chatElement();
  if (!el) return;
  el.className = "chat-vivant visible pose-" + pose + (chat.sens < 0 ? " sens-gauche" : "");
  el.querySelector("img").src = POSES_CHAT[pose];
}
function creerChat(stage){
  if (!chat.present || !stage) return;
  var el = document.createElement("div");
  el.className = "chat-vivant pose-" + chat.pose + (chat.sens < 0 ? " sens-gauche" : "");
  el.setAttribute("aria-hidden", "true");
  el.style.left = chat.x + "%";
  var corps = document.createElement("span"); corps.className = "chat-corps";
  var img = document.createElement("img");
  img.src = POSES_CHAT[chat.pose]; img.alt = ""; img.draggable = false;
  corps.appendChild(img); el.appendChild(corps);
  stage.appendChild(el);
  requestAnimationFrame(function(){ requestAnimationFrame(function(){
    el.classList.add("visible");
  }); });
}
function chatPlanifier(fn, delai, generation){
  clearTimeout(chat.timer);
  chat.timer = setTimeout(function(){
    if (generation === chat.generation && chat.present) fn();
  }, delai);
}

function chatAllerA(cible, vitesse, suite){
  var el = chatElement();
  if (!el || chatMouvementReduit.matches){ chat.x = cible; if (suite) suite(); return; }
  
  if (stagePiece && stagePiece.clientWidth){
    chat.x = el.offsetLeft / stagePiece.clientWidth * 100;
  }
  el.style.transition = "none";
  el.style.left = chat.x + "%";
  void el.offsetWidth;
  var distance = Math.abs(cible - chat.x);
  if (distance < 2){ chat.x = cible; el.style.left = cible + "%"; if (suite) suite(); return; }
  chat.sens = cible > chat.x ? 1 : -1;
  var duree = Math.max(900, distance * vitesse);
  el.style.transition = "left " + duree + "ms ease-in-out, opacity .6s ease, transform .6s ease, width .5s ease";
  chatPoserPose("marche");
  el.style.left = cible + "%";
  chat.x = cible;
  var generation = chat.generation;
  chatPlanifier(function(){ if (suite) suite(); }, duree + 60, generation);
}

function chatVie(){
  if (!chat.present || chat.enPause || chatMouvementReduit.matches) return;
  var generation = chat.generation;
  chatPoserPose("assis");
  chatPlanifier(function(){
    var cible = 14 + Math.random() * 72;
    if (Math.abs(cible - chat.x) < 24) cible = chat.x < 50 ? 72 + Math.random() * 14 : 14 + Math.random() * 14;
    chatAllerA(cible, 135, function(){
      if (chat.enPause) return;
      if (Math.random() < 0.34){
        chatPoserPose("dort");
        chatPlanifier(chatVie, 5200, generation);
      } else {
        chatVie();
      }
    });
  }, 2600 + Math.random() * 1800, generation);
}
function chatRelancer(){
  if (!chat.present) return;
  chat.generation++;
  clearTimeout(chat.timer);
  if (chat.enPause){
    
    chatPoserPose("assis");
    return;
  }
  chatVie();
}

function chatSeMetDeCote(){
  if (!chat.present || chat.enPause) return;
  chat.enPause = true;
  chat.generation++;
  clearTimeout(chat.timer);
  var cote = chat.x < 50 ? 12 : 88;
  chatAllerA(cote, 75, function(){ chatPoserPose("assis"); });
}
function chatReprendre(){
  if (!chat.present || !chat.enPause) return;
  chat.enPause = false;
  chat.generation++;
  var generation = chat.generation;
  chatPoserPose("assis");
  chatPlanifier(chatVie, 1400, generation);
}
document.getElementById("btn-chat").addEventListener("click", function(){
  if (!chat.present){
    
    chat.present = true;
    chat.enPause = !!meubleSelectionne;
    chat.pose = "assis";
    chatMajBouton();
    creerChat(stagePiece);
    chatRelancer();
  } else {
    
    chat.present = false;
    chat.enPause = false;
    chat.generation++;
    clearTimeout(chat.timer);
    chatMajBouton();
    var el = chatElement();
    if (el){
      el.classList.remove("visible");
      setTimeout(function(){ if (el.parentNode) el.parentNode.removeChild(el); }, 650);
    }
  }
});

function positionnerBulles(bulles, m){
  if (!stageMeubles) return;
  var el = stageMeubles.querySelector('[data-meuble="' + m.cle + '"]');
  if (!el) return;
  var sw = stageMeubles.clientWidth, sh = stageMeubles.clientHeight;
  var bw = bulles.offsetWidth, bh = bulles.offsetHeight;
  
  var gauche = Math.min(sw - bw / 2 - 6, Math.max(bw / 2 + 6, el.offsetLeft));
  var haut = el.offsetTop - el.offsetHeight / 2 - bh / 2 - 10;
  if (haut < bh / 2 + 6){
    
    haut = el.offsetTop + el.offsetHeight / 2 + bh / 2 + 10;
  }
  haut = Math.min(sh - bh / 2 - 6, Math.max(bh / 2 + 6, haut));
  bulles.style.left = gauche + "px";
  bulles.style.top = haut + "px";
}
function majBullesMeuble(){
  if (!stageMeubles || !stageMeubles.isConnected) return;
  var anciennes = stageMeubles.querySelector(".bulles-meuble");
  if (anciennes) anciennes.remove();
  var m = meublesActuels().filter(function(x){ return x.cle === meubleSelectionne; })[0];
  if (!m || !pieces[pieceActuelle].meublable || !etatActuel()[m.cle].pose) return;
  var bulles = document.createElement("div");
  bulles.className = "bulles-meuble";
  bulles.setAttribute("role", "group");
  bulles.setAttribute("aria-label", m.nom + " : ranger, réduire ou agrandir");
  function bulle(texte, classe, libelle, action){
    var b = document.createElement("button");
    b.type = "button"; b.className = classe; b.textContent = texte;
    b.setAttribute("aria-label", libelle);
    b.addEventListener("click", action);
    bulles.appendChild(b);
    return b;
  }
  bulle("Ranger", "ranger",
    m.kit === "hiver"
      ? "Ranger " + m.nom + " " + pieces[pieceActuelle].horsDe + " ; il reste dans ton kit d’hiver"
      : m.cadeau
      ? "Ranger " + m.nom
      : "Ranger " + m.nom + " " + pieces[pieceActuelle].horsDe + " et récupérer " + euros(m.prix) + " en entier",
    function(){ rangerMeuble(m.cle); });
  bulle("−", "taille", "Rendre " + m.nom + " plus petit",
    function(){ changerTaille(0.88); });
  bulle("+", "taille", "Rendre " + m.nom + " plus grand",
    function(){ changerTaille(1.14); });
  
  
  bulles.addEventListener("pointerdown", function(ev){ ev.stopPropagation(); });
  stageMeubles.appendChild(bulles);
  positionnerBulles(bulles, m);
}
function selectionnerMeuble(cle){
  meubleSelectionne = cle;
  document.querySelectorAll(".meuble-pose").forEach(function(el){
    el.classList.toggle("selectionne", el.getAttribute("data-meuble") === cle);
  });
  majBullesMeuble();
  
  if (cle) chatSeMetDeCote(); else chatReprendre();
}
window.addEventListener("resize", majBullesMeuble);
document.addEventListener("keydown", function(ev){
  if (ev.key === "Escape") selectionnerMeuble(null);
});

function sceneElement(){ return document.querySelector(".scene"); }
function estPleinEcran(){
  var scene = sceneElement();
  return !!(scene && scene.classList.contains("plein-ecran"));
}
function majBoutonPleinEcran(){
  var plein = estPleinEcran();
  document.querySelectorAll(".btn-plein-ecran").forEach(function(b){
    b.textContent = plein ? "✕ Sortir" : "⛶ Plein écran";
    b.setAttribute("aria-label", plein
      ? "Sortir du plein écran et revenir à la maison"
      : "Mettre " + pieces[pieceActuelle].titre.toLowerCase() + " en plein écran");
    b.setAttribute("aria-pressed", plein ? "true" : "false");
  });
}
function apresChangementPleinEcran(){
  majBoutonPleinEcran();
  
  requestAnimationFrame(function(){ majBullesMeuble(); });
}
function entrerPleinEcran(){
  var scene = sceneElement();
  if (!scene || scene.classList.contains("plein-ecran")) return;
  scene.classList.add("plein-ecran");
  document.body.classList.add("plein-ecran-ouvert");
  apresChangementPleinEcran();
}
function sortirPleinEcran(){
  var scene = sceneElement();
  if (scene) scene.classList.remove("plein-ecran");
  document.body.classList.remove("plein-ecran-ouvert");
  apresChangementPleinEcran();
}
function basculerPleinEcran(){
  if (estPleinEcran()) sortirPleinEcran();
  else entrerPleinEcran();
}
function creerBoutonPleinEcran(stage){
  var bouton = document.createElement("button");
  bouton.type = "button";
  bouton.className = "btn-plein-ecran";
  
  bouton.addEventListener("pointerdown", function(ev){ ev.stopPropagation(); });
  bouton.addEventListener("click", function(ev){
    ev.stopPropagation();
    basculerPleinEcran();
  });
  stage.appendChild(bouton);
  majBoutonPleinEcran();
  return bouton;
}
document.addEventListener("keydown", function(ev){
  if (ev.key === "Escape" && estPleinEcran()) sortirPleinEcran();
});

(function(){
  var sortir = document.querySelector(".btn-sortir-plein-ecran");
  if (!sortir) return;
  sortir.addEventListener("pointerdown", function(ev){ ev.stopPropagation(); });
  sortir.addEventListener("click", function(ev){
    ev.stopPropagation();
    sortirPleinEcran();
  });
})();

document.addEventListener("click", function(ev){
  var scene = sceneElement();
  if (scene && estPleinEcran() && ev.target === scene) sortirPleinEcran();
});

function rendreSceneMeublable(visuel){
  var stage = document.createElement("div");
  stage.className = "scene-stage";
  stageMeubles = stage;
  stagePiece = stage;
  var fond = document.createElement("img");
  fond.className = "fond"; fond.src = pieces[pieceActuelle].img; fond.alt = pieces[pieceActuelle].alt;
  fond.draggable = false;
  
  fond.addEventListener("pointerdown", function(){ selectionnerMeuble(null); });
  stage.appendChild(fond);
  meublesActuels().forEach(function(m){
    var e = etatActuel()[m.cle];
    if (!e.pose) return;
    var el = document.createElement("button");
    el.type = "button";
    el.className = "meuble-pose" + (meubleSelectionne === m.cle ? " selectionne" : "");
    el.setAttribute("data-meuble", m.cle);
    el.setAttribute("aria-label", m.nom + " " + pieces[pieceActuelle].poseDans + ". Glisser pour déplacer, toucher pour ranger ou changer la taille.");
    el.style.left = e.x + "%"; el.style.top = e.y + "%";
    el.style.width = e.w + "%"; el.style.zIndex = zIndexMeuble(m, e);
    var img = document.createElement("img");
    img.src = m.img; img.alt = ""; img.draggable = false;
    el.appendChild(img);
    el.addEventListener("pointerdown", function(ev){
      ev.preventDefault();
      passerDevant(m, e, el);
      selectionnerMeuble(m.cle);
      el.setPointerCapture(ev.pointerId);
      var rect = stage.getBoundingClientRect();
      var dx = ev.clientX - (rect.left + e.x / 100 * rect.width);
      var dy = ev.clientY - (rect.top + e.y / 100 * rect.height);
      function bouger(e2){
        var nx = (e2.clientX - dx - rect.left) / rect.width * 100;
        var ny = (e2.clientY - dy - rect.top) / rect.height * 100;
        if (m.cle === "tapis"){
          
          e.x = Math.min(70, Math.max(30, nx));
          e.y = Math.min(94, Math.max(81, ny));
        } else if (m.cle.indexOf("tableau") === 0){
          
          e.x = Math.min(92, Math.max(8, nx));
          e.y = Math.min(42, Math.max(12, ny));
        } else if (m.cle === "miroir" || m.cle === "etagere" || m.cle === "porte-serviettes"){
          
          e.x = Math.min(92, Math.max(8, nx));
          e.y = Math.min(58, Math.max(10, ny));
        } else if (m.cle === "suspension"){
          
          e.x = Math.min(92, Math.max(8, nx));
          e.y = Math.min(26, Math.max(5, ny));
        } else if (m.yMin !== undefined){
          
          var demiL = e.w / 2 + 1;
          var demiH = rect.height ? el.offsetHeight / rect.height * 50 + 1 : 6;
          e.x = Math.min(100 - demiL, Math.max(demiL, nx));
          e.y = Math.min(Math.min(m.yMax, 100 - demiH), Math.max(Math.max(m.yMin, demiH), ny));
        } else {
          e.x = Math.min(97, Math.max(3, nx));
          e.y = Math.min(98, Math.max(4, ny));
        }
        el.style.left = e.x + "%"; el.style.top = e.y + "%";
        var bulles = stage.querySelector(".bulles-meuble");
        if (bulles) positionnerBulles(bulles, m);
      }
      function lacher(){
        el.removeEventListener("pointermove", bouger);
        el.removeEventListener("pointerup", lacher);
        el.removeEventListener("pointercancel", lacher);
      }
      el.addEventListener("pointermove", bouger);
      el.addEventListener("pointerup", lacher);
      el.addEventListener("pointercancel", lacher);
    });
    
    el.addEventListener("click", function(){ passerDevant(m, e, el); selectionnerMeuble(m.cle); });
    stage.appendChild(el);
  });
  visuel.appendChild(stage);
  creerChat(stage);
  creerBoutonPleinEcran(stage);
  majBullesMeuble();
  chatRelancer();
}

function rangerMeuble(cle){
  var m = meublesActuels().filter(function(x){ return x.cle === cle; })[0];
  var e = etatActuel()[cle];
  if (!m || !e.pose) return;
  e.pose = false;
  e.possede = false;
  
  depense = Math.max(0, depense - m.prix);
  dernierRemboursement = {nom: m.nom, prix: m.prix,
    genre: m.kit === "hiver" ? "hiver" : m.cadeau ? "cadeau" : "normal"};
  if (meubleSelectionne === cle) meubleSelectionne = null;
  chat.enPause = false; 
  rendreMaison(); rendreCompteur();
}
function changerTaille(facteur){
  if (!meubleSelectionne) return;
  var m = meublesActuels().filter(function(x){ return x.cle === meubleSelectionne; })[0];
  var e = etatActuel()[meubleSelectionne];
  e.w = Math.min(m.maxW || 85, Math.max(m.minW || 6, e.w * facteur));
  rendrePiece();
}

function rendrePiece(){
  var p = pieces[pieceActuelle];
  document.querySelectorAll("[data-piece]").forEach(function(b){
    b.setAttribute("aria-pressed", b.getAttribute("data-piece") === pieceActuelle ? "true" : "false");
  });
  var visuel = document.getElementById("scene-visuel");
  visuel.innerHTML = "";
  if (pieces[pieceActuelle].meublable){
    rendreSceneMeublable(visuel);
  } else {
    
    stageMeubles = null;
    var stage = document.createElement("div");
    stage.className = "scene-stage";
    stagePiece = stage;
    if (p.img){
      var img = document.createElement("img");
      img.className = "fond"; img.src = p.img; img.alt = p.alt;
      img.draggable = false;
      stage.appendChild(img);
    } else {
      stage.innerHTML = "<div class='a-venir'><div><div class='coeur'>❤</div>" +
        "<p>Cette pièce attend tes économies, un meuble à la fois ❤</p></div></div>";
    }
    visuel.appendChild(stage);
    creerChat(stage);
    creerBoutonPleinEcran(stage);
    chatRelancer();
  }
  chatMajBouton();
  document.getElementById("scene-titre").textContent = p.titre;
  document.getElementById("scene-texte").textContent = p.texte;
  
  document.getElementById("scene-explication").removeAttribute("open");
}
document.querySelectorAll("[data-piece]").forEach(function(b){
  b.addEventListener("click", function(){
    pieceActuelle = b.getAttribute("data-piece");
    
    meubleSelectionne = null; chat.enPause = false; kitHiverOuvert = false; cadeauOuvert = false;
    rendreMaison();
  });
});

var objets = [
  {cle:"plante", nom:"Une plante verte", prix:8},
  {cle:"lampe", nom:"Une lampe de chevet", prix:12},
  {cle:"tapis", nom:"Un tapis doux", prix:20},
  {cle:"fauteuil", nom:"Un fauteuil cosy", prix:45},
  {cle:"biblio", nom:"Une bibliothèque", prix:60},
  {cle:"serre", nom:"La petite serre du jardin", prix:200}
];

function rendreMaison(){
  document.getElementById("maison-sous").textContent =
    donnees[actuel].nom + " au jour " + jourActuel(actuel) + " : " + euros(ecoNette(actuel)) + " d’économies pour ta maison ❤";
  var reste = ecoNette(actuel) - depense;
  var estMeublable = !!pieces[pieceActuelle].meublable;
  document.getElementById("meubler-titre").textContent = estMeublable
    ? pieces[pieceActuelle].titreMeubler
    : "Meubler avec tes économies";
  document.getElementById("modele-facade").hidden = pieceActuelle !== "facade";
  document.getElementById("modele-salon").hidden = pieceActuelle !== "salon";
  document.getElementById("modele-chambre").hidden = pieceActuelle !== "chambre";
  document.getElementById("modele-cuisine").hidden = pieceActuelle !== "cuisine";
  document.getElementById("modele-bain").hidden = pieceActuelle !== "bain";
  document.getElementById("modele-jardin").hidden = pieceActuelle !== "jardin";
  document.getElementById("reste-texte").innerHTML =
    "Il te reste <strong>" + euros(Math.max(0, reste)) + "</strong> pour ta maison. Ranger un meuble te rembourse son prix ❤";
  var avisRemboursement = document.getElementById("remboursement-texte");
  if (estMeublable && dernierRemboursement){
    avisRemboursement.hidden = false;
    avisRemboursement.textContent = dernierRemboursement.genre === "cadeau"
      ? dernierRemboursement.nom + " rangé ❤"
      : dernierRemboursement.prix === 0
      ? dernierRemboursement.nom + " rangé ❤ Il reste dans ton kit d’hiver, tes économies n’ont pas changé."
      : dernierRemboursement.nom + " rangé : " + euros(dernierRemboursement.prix) + " remboursés ❤";
  } else {
    avisRemboursement.hidden = true;
  }
  var zone = document.getElementById("objets");
  zone.innerHTML = "";
  if (estMeublable){
    function poserMeuble(m, e){
      e.possede = true; e.pose = true; depense += m.prix;
      passerDevant(m, e, null);
      dernierRemboursement = null;
      
      meubleSelectionne = null;
      chat.enPause = false;
      rendreMaison(); rendreCompteur();
      var scene = document.querySelector(".scene");
      if (scene) scene.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        block: "center"
      });
    }
    function carteMeuble(m){
      var e = etatActuel()[m.cle];
      var estHiver = m.kit === "hiver";
      var estCadeau = !!m.cadeau;
      var carte = document.createElement("div");
      carte.className = "objet" + (estHiver ? " kit-hiver" : "") + (estCadeau ? " cadeau" : "") +
        (estHiver && !kitHiverDebloque && !e.pose ? " verrouille" : "") +
        (e.pose ? " choisi" : "");
      var vignette = document.createElement("div"); vignette.className = "vignette";
      var vimg = document.createElement("img"); vimg.src = m.img; vimg.alt = m.alt;
      vignette.appendChild(vimg);
      carte.appendChild(vignette);
      if (estCadeau){
        var badgeCadeau = document.createElement("div"); badgeCadeau.className = "badge-cadeau";
        badgeCadeau.textContent = "🎁 Gratuit";
        carte.appendChild(badgeCadeau);
      }
      if (estHiver){
        var badge = document.createElement("div"); badge.className = "badge-kit";
        badge.textContent = kitHiverDebloque ? "❄️ Kit d’hiver débloqué" : "🔒 Dans le kit";
        carte.appendChild(badge);
      }
      var nom = document.createElement("div"); nom.className = "nom"; nom.textContent = m.nom;
      var prix = document.createElement("div"); prix.className = "prix";
      var bouton = document.createElement("button"); bouton.type = "button";
      if (estCadeau && e.pose){
        prix.textContent = pieces[pieceActuelle].dans + " ❤";
        bouton.textContent = "Ranger";
        bouton.className = "ranger-carte";
        bouton.setAttribute("aria-label", "Ranger " + m.nom);
        bouton.addEventListener("click", function(){ rangerMeuble(m.cle); });
      } else if (estCadeau){
        prix.textContent = "Gratuit ❤";
        bouton.textContent = pieces[pieceActuelle].poserDans + " — gratuit";
        bouton.setAttribute("aria-label", pieces[pieceActuelle].poserDans + " : " + m.nom + ", gratuit");
        bouton.addEventListener("click", function(){ poserMeuble(m, e); });
      } else if (estHiver && e.pose){
        prix.textContent = pieces[pieceActuelle].dans + " ❤ — inclus dans le kit d’hiver.";
        bouton.textContent = "Ranger";
        bouton.className = "ranger-carte";
        bouton.setAttribute("aria-label", "Ranger " + m.nom + " " + pieces[pieceActuelle].horsDe +
          " ; il reste dans ton kit d’hiver");
        bouton.addEventListener("click", function(){ rangerMeuble(m.cle); });
      } else if (estHiver && !kitHiverDebloque){
        prix.textContent = "🔒 Dans le kit d’hiver — 2,99 € une seule fois, jardin et façade.";
        bouton.textContent = "🔒 Dans le kit — 2,99 € une seule fois";
        bouton.disabled = true;
        bouton.setAttribute("aria-label", m.nom + " : dans le kit d’hiver, 2,99 € une seule fois, jardin et façade");
      } else if (estHiver){
        prix.textContent = "Dans ton kit d’hiver ❤";
        bouton.textContent = pieces[pieceActuelle].poserDans + " — inclus dans le kit";
        bouton.setAttribute("aria-label", pieces[pieceActuelle].poserDans + " : " + m.nom +
          ", inclus dans le kit d’hiver");
        bouton.addEventListener("click", function(){ poserMeuble(m, e); });
      } else if (e.pose){
        prix.textContent = pieces[pieceActuelle].dans + " ❤";
        
        bouton.textContent = "Ranger";
        bouton.className = "ranger-carte";
        bouton.setAttribute("aria-label", "Ranger " + m.nom + " " + pieces[pieceActuelle].horsDe + " et récupérer " + euros(m.prix));
        bouton.addEventListener("click", function(){ rangerMeuble(m.cle); });
      } else if (m.prix <= reste){
        prix.textContent = euros(m.prix) + " d’économies";
        bouton.textContent = pieces[pieceActuelle].poserDans + " — " + euros(m.prix);
        bouton.setAttribute("aria-label", pieces[pieceActuelle].poserDans + " : " + m.nom + ", pour " + euros(m.prix));
        bouton.addEventListener("click", function(){ poserMeuble(m, e); });
      } else {
        prix.textContent = euros(m.prix) + " d’économies";
        bouton.textContent = "Bientôt, en continuant"; bouton.disabled = true;
      }
      carte.appendChild(nom);
      carte.appendChild(prix); carte.appendChild(bouton);
      return carte;
    }
    
    
    var objetsCadeau = meublesActuels().filter(function(m){ return m.cadeau; });
    if (objetsCadeau.length){
      var enteteCadeau = document.createElement("details");
      enteteCadeau.className = "kit-hiver-entete cadeau-entete";
      enteteCadeau.id = "cadeau-semaine";
      if (cadeauOuvert) enteteCadeau.setAttribute("open", "");
      enteteCadeau.addEventListener("toggle", function(){ cadeauOuvert = enteteCadeau.open; });
      var resumeCadeau = document.createElement("summary");
      var titreCadeau = document.createElement("span");
      titreCadeau.className = "kit-hiver-titre";
      titreCadeau.textContent = "🎁 Cadeau de la semaine, un petit cadeau pour toi, gratuit.";
      resumeCadeau.appendChild(titreCadeau);
      var flecheCadeau = document.createElement("span");
      flecheCadeau.className = "kit-hiver-fleche";
      flecheCadeau.setAttribute("aria-hidden", "true");
      flecheCadeau.textContent = "▾";
      resumeCadeau.appendChild(flecheCadeau);
      enteteCadeau.appendChild(resumeCadeau);
      var corpsCadeau = document.createElement("div");
      corpsCadeau.className = "kit-hiver-corps";
      enteteCadeau.appendChild(corpsCadeau);
      var cartesCadeau = document.createElement("div");
      cartesCadeau.className = "kit-hiver-cartes";
      corpsCadeau.appendChild(cartesCadeau);
      objetsCadeau.forEach(function(m){ cartesCadeau.appendChild(carteMeuble(m)); });
      zone.appendChild(enteteCadeau);
    }
    var objetsHiver = meublesActuels().filter(function(m){ return m.kit === "hiver"; });
    if (objetsHiver.length){
      var entete = document.createElement("details");
      entete.className = "kit-hiver-entete";
      entete.id = "kit-hiver";
      if (kitHiverOuvert) entete.setAttribute("open", "");
      entete.addEventListener("toggle", function(){ kitHiverOuvert = entete.open; });
      var resume = document.createElement("summary");
      var titre = document.createElement("span");
      titre.className = "kit-hiver-titre";
      titre.textContent = "❄️ Kit d’hiver";
      resume.appendChild(titre);
      var prixReel = document.createElement("span");
      prixReel.className = "kit-hiver-prix-reel";
      prixReel.textContent = kitHiverDebloque
        ? "❄️ Débloqué"
        : "🔒 2,99 € une seule fois";
      resume.appendChild(prixReel);
      var fleche = document.createElement("span");
      fleche.className = "kit-hiver-fleche";
      fleche.setAttribute("aria-hidden", "true");
      fleche.textContent = "▾";
      resume.appendChild(fleche);
      var resumeTexte = document.createElement("span");
      resumeTexte.className = "kit-hiver-resume";
      resumeTexte.textContent = kitHiverDebloque
        ? "❄️ Kit d’hiver débloqué, jardin et façade. Pose tes objets enneigés où tu veux ❤"
        : "❄️ Kit d’hiver, 2,99 € une seule fois, débloque tout le kit, jardin et façade.";
      resume.appendChild(resumeTexte);
      entete.appendChild(resume);
      var corps = document.createElement("div");
      corps.className = "kit-hiver-corps";
      entete.appendChild(corps);
      var intro = document.createElement("p");
      intro.textContent = pieceActuelle === "jardin"
        ? "Bonhomme de neige, sapin, banc, piscine et pots enneigés, à poser où tu veux ❤"
        : "Bonhomme de neige, sapin, banc et pots enneigés, à poser où tu veux ❤";
      corps.appendChild(intro);
      if (kitHiverMessage){
        var msg = document.createElement("p");
        msg.className = "kit-hiver-message " + kitHiverMessage.genre;
        msg.setAttribute("aria-live", "polite");
        msg.textContent = kitHiverMessage.texte;
        corps.appendChild(msg);
      }
      var actions = document.createElement("div");
      actions.className = "kit-hiver-actions";
      if (!kitHiverDebloque){
        var motAchat = document.createElement("p");
        motAchat.textContent = "Paiement unique et réel de 2,99 € par PayPal, " +
          "pas un abonnement, et pas tes économies virtuelles. Après le paiement, " +
          "reviens ici : tout le kit se débloque, jardin et façade. Si le retour " +
          "ne marche pas, ton code de secours ci-dessous débloque aussi le kit, " +
          "et tu peux nous écrire sur la page Facebook « Ma petite maison » " +
          "avec ton reçu PayPal.";
        corps.appendChild(motAchat);
        var btnKit = document.createElement("button");
        btnKit.type = "button"; btnKit.className = "btn-kit-hiver";
        if (KIT_HIVER_VENTE_OUVERTE){
          btnKit.textContent = "Obtenir le kit d’hiver — 2,99 € (PayPal)";
          btnKit.addEventListener("click", payerKitHiver);
        } else {
          btnKit.textContent = "Kit d’hiver bientôt disponible ❤";
          btnKit.disabled = true;
        }
        actions.appendChild(btnKit);
        corps.appendChild(actions);
        var zoneCode = document.createElement("div");
        zoneCode.className = "kit-code";
        var blocCode = document.createElement("div");
        var labCode = document.createElement("label");
        labCode.setAttribute("for", "kit-hiver-code");
        labCode.textContent = "Tu as déjà le kit ? Ton code de secours";
        var champCode = document.createElement("input");
        champCode.type = "text"; champCode.id = "kit-hiver-code";
        champCode.placeholder = "Ton code de secours";
        champCode.autocomplete = "off"; champCode.maxLength = 24;
        blocCode.appendChild(labCode); blocCode.appendChild(champCode);
        var btnCode = document.createElement("button");
        btnCode.type = "button"; btnCode.textContent = "Valider mon code";
        function validerCode(){
          if (debloquerKitHiver(champCode.value)){
            rendreMaison();
          } else {
            kitHiverOuvert = true;
            kitHiverMessage = {genre: "tendre",
              texte: "Ce code ne fonctionne pas, sans jugement ❤ Vérifie-le et réessaie, ou écris-nous sur la page Facebook « Ma petite maison » avec ton reçu PayPal."};
            rendreMaison();
          }
          var sec2 = document.getElementById("kit-hiver");
          if (sec2) sec2.scrollIntoView({behavior: "auto", block: "start"});
        }
        btnCode.addEventListener("click", validerCode);
        champCode.addEventListener("keydown", function(ev){
          if (ev.key === "Enter") validerCode();
        });
        zoneCode.appendChild(blocCode); zoneCode.appendChild(btnCode);
        corps.appendChild(zoneCode);
        var motConditions = document.createElement("p");
        var lienConditions = document.createElement("a");
        lienConditions.href = "conditions.html";
        lienConditions.target = "_blank"; lienConditions.rel = "noopener";
        lienConditions.textContent = "Conditions du kit, remboursement et aide";
        motConditions.appendChild(lienConditions);
        corps.appendChild(motConditions);
      } else {
        var btnDebloque = document.createElement("button");
        btnDebloque.type = "button"; btnDebloque.className = "btn-kit-reverrouiller";
        btnDebloque.textContent = "Kit d’hiver débloqué ❤"; btnDebloque.disabled = true;
        actions.appendChild(btnDebloque);
        corps.appendChild(actions);
        var motRestauration = document.createElement("p");
        motRestauration.textContent = "Nouveau téléphone ? Importe ta sauvegarde " +
          "exportée, ou saisis ton code de secours dans le kit : ton kit " +
          "revient, jardin et façade, sans repayer ❤";
        corps.appendChild(motRestauration);
      }
      var cartesHiver = document.createElement("div");
      cartesHiver.className = "kit-hiver-cartes";
      corps.appendChild(cartesHiver);
      var ordreHiver = ["hiver-bonhomme", "hiver-sapin", "hiver-banc", "hiver-piscine",
        "hiver-marguerites", "hiver-lavande", "hiver-marguerites-2"];
      objetsHiver.slice().sort(function(a, b){
        return ordreHiver.indexOf(a.cle) - ordreHiver.indexOf(b.cle);
      }).forEach(function(m){ cartesHiver.appendChild(carteMeuble(m)); });
      zone.appendChild(entete);
    }
    
    meublesActuels().filter(function(m){ return m.kit !== "hiver" && !m.cadeau; })
      .slice().sort(function(a, b){ return a.prix - b.prix; })
      .forEach(function(m){ zone.appendChild(carteMeuble(m)); });
    rendrePiece();
    return;
  }
  objets.forEach(function(o){
    var carte = document.createElement("div");
    carte.className = "objet" + (objetsChoisis[o.cle] ? " choisi" : "");
    var nom = document.createElement("div"); nom.className = "nom"; nom.textContent = o.nom;
    var prix = document.createElement("div"); prix.className = "prix";
    prix.textContent = euros(o.prix) + " d’économies";
    var bouton = document.createElement("button"); bouton.type = "button";
    if (objetsChoisis[o.cle]){
      bouton.textContent = "Dans ta maison ❤"; bouton.disabled = true;
    } else if (o.prix <= reste){
      bouton.textContent = "Placer dans ma maison";
      bouton.addEventListener("click", function(){
        objetsChoisis[o.cle] = true; depense += o.prix; rendreMaison(); rendreCompteur();
      });
    } else {
      bouton.textContent = "Bientôt, en continuant"; bouton.disabled = true;
    }
    carte.appendChild(nom); carte.appendChild(prix); carte.appendChild(bouton);
    zone.appendChild(carte);
  });
  rendrePiece();
}

var VERSION_SAUVEGARDE = 4;
var CLE_SAUVEGARDE = "maPetiteMaisonSansAddictionV2";
var CLE_SAUVEGARDE_ANCIENNE = "maPetiteMaisonSansAddictionV1";
var derniereEmpreinteSauvegarde = null;
var derniereSauvegardeAuto = null;
var sauvegardeEnAttente = null; 

function copieProfonde(o){ return JSON.parse(JSON.stringify(o)); }
function nombreBorne(n, min, max, defaut){
  if (typeof n === "string") n = parseFloat(n.replace(",", "."));
  if (typeof n !== "number" || isNaN(n)) return defaut;
  return Math.min(max, Math.max(min, n));
}
function entierBorne(n, min, max, defaut){
  return Math.round(nombreBorne(n, min, max, defaut));
}
function dateValide(s){
  if (typeof s !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  var d = s.split("-");
  var date = new Date(+d[0], +d[1] - 1, +d[2]);
  return date.getFullYear() === +d[0] && date.getMonth() === +d[1] - 1 && date.getDate() === +d[2];
}
function heureValide(s){
  return typeof s === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(s);
}
function meublesPosesParPiece(etats){
  var total = 0, detail = [];
  Object.keys(meublesParPiece).forEach(function(piece){
    var n = 0;
    meublesParPiece[piece].forEach(function(m){
      var e = etats && etats[piece] && etats[piece][m.cle];
      if (e && e.pose) n++;
    });
    total += n;
    if (n > 0) detail.push(pieces[piece].titre + " : " + n);
  });
  return {total: total, detail: detail};
}
function construireSauvegarde(){
  
  var etats = {};
  Object.keys(meublesParPiece).forEach(function(piece){
    etats[piece] = {};
    meublesParPiece[piece].forEach(function(m){
      var e = etatsParPiece[piece][m.cle];
      if (e.possede || e.pose){
        etats[piece][m.cle] = {
          possede: !!e.possede, pose: !!e.pose,
          x: Math.round(e.x * 10) / 10, y: Math.round(e.y * 10) / 10,
          w: Math.round(e.w * 10) / 10, ordre: e.ordre || 0
        };
      }
    });
  });
  var poses = meublesPosesParPiece(etatsParPiece);
  return {
    application: "ma-petite-maison-sans-addiction",
    type: "sauvegarde",
    version: VERSION_SAUVEGARDE,
    exporteLe: new Date().toISOString(),
    resume: {
      cheminAffiche: actuel,
      economiesDepuisDepart: {
        tabac: Math.round(ecoNette("tabac") * 100) / 100,
        vape: Math.round(ecoNette("vape") * 100) / 100,
        alcool: Math.round(ecoNette("alcool") * 100) / 100
      },
      depenseMaison: Math.round(depense * 100) / 100,
      meublesPoses: poses.total,
      meublesPosesDetail: poses.detail,
      enviesTraversees: {
        tabac: enviesPar.tabac.total, vape: enviesPar.vape.total, alcool: enviesPar.alcool.total
      },
      ecartsAujourdhui: {
        tabac: fumeesAujourdhui, vape: vapotagesAujourdhui, alcool: verresBusAujourdhui
      },
      petitChatPresent: !!chat.present,
      kitHiver: kitHiverDebloque ? "débloqué" : "verrouillé, 2,99 € une seule fois",
      cadeauSemaine: "fauteuil douillet gratuit"
    },
    etat: {
      actuel: actuel,
      valeurs: copieProfonde(valeurs),
      departs: copieProfonde(departs),
      enviesPar: copieProfonde(enviesPar),
      ecarts: {tabac: fumeesAujourdhui, vape: vapotagesAujourdhui, alcool: verresBusAujourdhui},
      jourCompteurs: jourCompteurs,
      deductionsPassees: copieProfonde(deductionsPassees),
      joursEcartPasses: copieProfonde(joursEcartPasses),
      cheminsActifs: copieProfonde(cheminsActifs),
      capsBienfaitsVus: copieProfonde(capsBienfaitsVus),
      capsBienfaitsMaxMinutes: copieProfonde(capsBienfaitsMaxMinutes),
      pieceActuelle: pieceActuelle,
      etatsParPiece: etats,
      depense: Math.round(depense * 100) / 100,
      chat: {present: !!chat.present, x: Math.round(chat.x)},
      
      kits: {hiver: !!kitHiverDebloque},
      objetsChoisis: copieProfonde(objetsChoisis)
    }
  };
}
function empreinteSauvegarde(sauvegarde){
  var etat = copieProfonde(sauvegarde.etat);
  
  if (etat.chat) delete etat.chat.x;
  return JSON.stringify(etat);
}
function majStatutSauvegarde(texte){
  document.querySelectorAll(".sauvegarde-statut-texte").forEach(function(el){
    el.textContent = texte;
  });
}
function sauvegarderAuto(force){
  var sauvegarde = construireSauvegarde();
  var empreinte = empreinteSauvegarde(sauvegarde);
  if (!force && empreinte === derniereEmpreinteSauvegarde) return false;
  derniereEmpreinteSauvegarde = empreinte;
  derniereSauvegardeAuto = sauvegarde;
  try {
    localStorage.setItem(CLE_SAUVEGARDE, JSON.stringify(sauvegarde));
  } catch (e) {}
  var heure = new Intl.DateTimeFormat("fr-FR",
    {hour: "2-digit", minute: "2-digit", second: "2-digit"}).format(new Date());
  majStatutSauvegarde("Ta progression est sauvegardée automatiquement, sans compte.");
  return true;
}

setInterval(function(){ sauvegarderAuto(false); }, 1500);
setInterval(function(){
  var jourChange = verifierChangementJour();
  rendreCompteur(); rendreRythme(); majResumeDepart();
  if (jourChange) sauvegarderAuto(true);
}, 30000);
document.addEventListener("visibilitychange", function(){
  if (document.visibilityState === "hidden") sauvegarderAuto(false);
});
window.addEventListener("pagehide", function(){ sauvegarderAuto(false); });

function messageSauvegarde(genre, titre, texte){
  var m = document.getElementById("sauvegarde-message");
  m.className = "sauvegarde-message visible " + genre;
  m.innerHTML = "";
  var fort = document.createElement("strong"); fort.textContent = titre;
  m.appendChild(fort);
  m.appendChild(document.createTextNode(texte));
}
function dateHeureTexte(depart){
  if (!depart || !dateValide(depart.date)) return "date à choisir";
  var d = depart.date.split("-");
  var jour = new Intl.DateTimeFormat("fr-FR",
    {weekday: "long", day: "numeric", month: "long", year: "numeric"})
    .format(new Date(+d[0], +d[1] - 1, +d[2]));
  return jour + (heureValide(depart.heure)
    ? " à " + depart.heure.replace(":", " h ") : "");
}
function resumeCandidate(c){
  var poses = meublesPosesParPiece(c.etatsParPiece);
  var lignes = [
    "Départ tabac : " + dateHeureTexte(c.departs.tabac),
    "Départ vapotage : " + dateHeureTexte(c.departs.vape),
    "Départ alcool : " + dateHeureTexte(c.departs.alcool),
    "Envies traversées : tabac " + c.enviesPar.tabac.total +
      ", vapotage " + c.enviesPar.vape.total + ", alcool " + c.enviesPar.alcool.total,
    "Écarts notés aujourd’hui : tabac " + c.ecarts.tabac +
      ", vapotage " + c.ecarts.vape + ", alcool " + c.ecarts.alcool,
    "Meubles posés : " + poses.total +
      (poses.detail.length ? " (" + poses.detail.join(", ") + ")" : ""),
    "Petit chat : " + (c.chat.present ? "présent ❤" : "au repos"),
    "Kit d’hiver : " + (c.kitHiverDebloque
      ? "débloqué, jardin et façade"
      : "verrouillé, 2,99 € une seule fois, jardin et façade"),
    "Cadeau de la semaine : fauteuil douillet gratuit",
    "Caps bienfaits déjà vus : tabac " + c.capsBienfaitsVus.tabac.length +
      ", vapotage " + c.capsBienfaitsVus.vape.length +
      ", alcool " + c.capsBienfaitsVus.alcool.length
  ];
  if (c.exporteLe){
    var quand = new Date(c.exporteLe);
    if (!isNaN(quand.getTime())){
      lignes.unshift("Sauvegarde exportée le " +
        new Intl.DateTimeFormat("fr-FR",
          {day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit"})
          .format(quand));
    }
  }
  if (c.versionBrute && c.versionBrute !== VERSION_SAUVEGARDE){
    lignes.push("Ancienne sauvegarde : acceptée, sans jugement ❤");
  }
  return lignes.join("\n");
}

function normaliserSauvegarde(brut){
  if (!brut || typeof brut !== "object" || Array.isArray(brut)){
    throw new Error("format");
  }
  var source = (brut.etat && typeof brut.etat === "object") ? brut.etat
    : (brut.state && typeof brut.state === "object") ? brut.state
    : (brut.sauvegarde && typeof brut.sauvegarde === "object") ? brut.sauvegarde
    : brut;
  if (source.format || (source.items && source.start)) throw new Error("format");
  var reconnu = ["actuel","addiction","chemin","valeurs","departs","depart",
    "enviesPar","envies","etatsParPiece","meublesParPiece","meubles","pieces",
    "chat","chatPresent","chatVisible","ecarts","depense","kits","kitHiver"].some(function(cle){
      return source[cle] !== undefined;
    });
  if (!reconnu) throw new Error("format");

  var c = {
    versionBrute: (typeof brut.version === "number" ? brut.version : null),
    exporteLe: (typeof brut.exporteLe === "string" ? brut.exporteLe : null),
    actuel: "tabac",
    valeurs: {}, departs: {}, enviesPar: {},
    ecarts: {tabac: 0, vape: 0, alcool: 0},
    pieceActuelle: "salon", etatsParPiece: {},
    chat: {present: false, x: 30}, objetsChoisis: {}, depense: 0,
    kitHiverDebloque: false,
    capsBienfaitsVus: {tabac: [], vape: [], alcool: []},
    capsBienfaitsMaxMinutes: {tabac: 0, vape: 0, alcool: 0},
    cheminsActifs: {tabac: false, vape: false, alcool: false}
  };
  var actuelBrut = source.actuel || source.addiction || source.chemin;
  if (donnees[actuelBrut]) c.actuel = actuelBrut;

  ["tabac","vape","alcool"].forEach(function(k){
    c.valeurs[k] = {};
    donnees[k].champs.forEach(function(champ){
      var v = source.valeurs && source.valeurs[k]
        ? source.valeurs[k][champ.cle] : undefined;
      c.valeurs[k][champ.cle] = nombreBorne(v, champ.min, champ.max, champ.valeur);
    });
    var departBrut = (source.departs && source.departs[k]) ||
      (k === c.actuel ? source.depart : null) || null;
    var dateBrute = departBrut && (departBrut.date || departBrut.dateDepart);
    var heureBrute = departBrut && (departBrut.heure || departBrut.heureDepart);
    if (k === c.actuel && !dateBrute) dateBrute = source.dateDepart;
    if (k === c.actuel && !heureBrute) heureBrute = source.heureDepart;
    var departDefaut = departMaintenant();
    c.departs[k] = {
      date: dateValide(dateBrute) ? dateBrute : departDefaut.date,
      heure: heureValide(heureBrute) ? heureBrute : departDefaut.heure
    };
    var enviesBrutes = source.enviesPar && source.enviesPar[k]
      ? source.enviesPar[k]
      : (k === c.actuel ? source.envies : undefined);
    if (typeof enviesBrutes === "number" || typeof enviesBrutes === "string"){
      c.enviesPar[k] = {
        total: entierBorne(enviesBrutes, 0, 100000, 0),
        aujourdhui: 0
      };
    } else if (enviesBrutes && typeof enviesBrutes === "object"){
      c.enviesPar[k] = {
        total: entierBorne(enviesBrutes.total, 0, 100000, 0),
        aujourdhui: entierBorne(enviesBrutes.aujourdhui, 0, 1000, 0)
      };
    } else {
      c.enviesPar[k] = {total: 0, aujourdhui: 0};
    }
  });
  var ecartsBruts = (source.ecarts && typeof source.ecarts === "object")
    ? source.ecarts : {};
  c.ecarts.tabac = entierBorne(
    ecartsBruts.tabac !== undefined ? ecartsBruts.tabac : source.fumeesAujourdhui,
    0, 1000, 0);
  c.ecarts.vape = entierBorne(
    ecartsBruts.vape !== undefined ? ecartsBruts.vape : source.vapotagesAujourdhui,
    0, 1000, 0);
  c.ecarts.alcool = entierBorne(
    ecartsBruts.alcool !== undefined ? ecartsBruts.alcool : source.verresBusAujourdhui,
    0, 1000, 0);

  c.jourCompteurs = dateValide(source.jourCompteurs) ? source.jourCompteurs
    : (c.exporteLe && !isNaN(new Date(c.exporteLe).getTime())
        ? isoLocal(new Date(c.exporteLe)) : isoLocal(maintenant()));
  c.deductionsPassees = {tabac: 0, vape: 0, alcool: 0};
  c.joursEcartPasses = {tabac: 0, vape: 0, alcool: 0};
  ["tabac","vape","alcool"].forEach(function(k){
    if (source.deductionsPassees) c.deductionsPassees[k] =
      nombreBorne(source.deductionsPassees[k], 0, 100000, 0);
    if (source.joursEcartPasses) c.joursEcartPasses[k] =
      entierBorne(source.joursEcartPasses[k], 0, 100000, 0);
  });
  ["tabac","vape","alcool"].forEach(function(k){
    var capsVusBruts = source.capsBienfaitsVus && Array.isArray(source.capsBienfaitsVus[k])
      ? source.capsBienfaitsVus[k] : [];
    c.capsBienfaitsVus[k] = bienfaits[k].caps
      .filter(function(cap){ return capsVusBruts.indexOf(cap.id) !== -1; })
      .map(function(cap){ return cap.id; });
    c.capsBienfaitsMaxMinutes[k] = entierBorne(
      source.capsBienfaitsMaxMinutes && source.capsBienfaitsMaxMinutes[k],
      0, 100 * 365 * 1440, 0);
  });
  ["tabac","vape","alcool"].forEach(function(k){
    if (source.cheminsActifs && typeof source.cheminsActifs === "object"){
      c.cheminsActifs[k] = !!source.cheminsActifs[k];
    } else {
      /* Ancienne sauvegarde : seul le chemin affiché et ceux déjà
         utilisés comptent, les exemples des autres ne comptent plus. */
      c.cheminsActifs[k] = k === c.actuel || c.enviesPar[k].total > 0 ||
        c.ecarts[k] > 0 || c.deductionsPassees[k] > 0 ||
        c.joursEcartPasses[k] > 0 || c.capsBienfaitsVus[k].length > 0;
    }
  });
  var sauvegardeExemple = ["tabac","vape","alcool"].every(function(k){
    return c.departs[k].date === "2026-12-14" && c.departs[k].heure === "11:05" &&
      c.enviesPar[k].total === 23 && c.enviesPar[k].aujourdhui === 1;
  });
  if (sauvegardeExemple){
    ["tabac","vape","alcool"].forEach(function(k){
      c.departs[k] = departMaintenant();
      c.enviesPar[k] = {total: 0, aujourdhui: 0};
      c.ecarts[k] = 0;
      c.deductionsPassees[k] = 0;
      c.joursEcartPasses[k] = 0;
      c.capsBienfaitsVus[k] = [];
      c.capsBienfaitsMaxMinutes[k] = 0;
      c.cheminsActifs[k] = k === c.actuel;
    });
    if (c.valeurs.vape.prixVapoteuse === 40) c.valeurs.vape.prixVapoteuse = 0;
    if (c.valeurs.vape.prixChargeur === 15) c.valeurs.vape.prixChargeur = 0;
    c.jourCompteurs = isoLocal(maintenant());
  } else if (c.jourCompteurs !== isoLocal(maintenant())){
    c.deductionsPassees.tabac += c.ecarts.tabac *
      c.valeurs.tabac.prixPaquet / c.valeurs.tabac.parPaquet;
    c.deductionsPassees.vape += c.ecarts.vape *
      donnees.vape.parJourEco(c.valeurs.vape);
    c.deductionsPassees.alcool += c.ecarts.alcool *
      c.valeurs.alcool.prixBouteille / c.valeurs.alcool.verresBouteille;
    if (c.ecarts.tabac > 0) c.joursEcartPasses.tabac++;
    if (c.ecarts.vape > 0) c.joursEcartPasses.vape++;
    if (c.ecarts.alcool > 0) c.joursEcartPasses.alcool++;
    c.ecarts = {tabac: 0, vape: 0, alcool: 0};
    ["tabac","vape","alcool"].forEach(function(k){ c.enviesPar[k].aujourdhui = 0; });
    c.jourCompteurs = isoLocal(maintenant());
  }
  if (pieces[source.pieceActuelle]) c.pieceActuelle = source.pieceActuelle;
  var meublesBruts = source.etatsParPiece || source.meublesParPiece ||
    source.meubles || source.pieces || {};
  Object.keys(meublesParPiece).forEach(function(piece){
    c.etatsParPiece[piece] = {};
    var parPiece = meublesBruts[piece];
    var parCle = {};
    if (Array.isArray(parPiece)){
      parPiece.forEach(function(item){
        if (item && (item.cle || item.id)) parCle[item.cle || item.id] = item;
      });
    } else if (parPiece && typeof parPiece === "object"){
      parCle = parPiece;
    }
    meublesParPiece[piece].forEach(function(m){
      var e = parCle[m.cle];
      if (!e || typeof e !== "object"){
        c.etatsParPiece[piece][m.cle] =
          {possede: false, pose: false, x: m.x, y: m.y, w: m.w, ordre: 0};
        return;
      }
      var pose = !!(e.pose || e.place || e.visible);
      c.etatsParPiece[piece][m.cle] = {
        possede: !!(e.possede || pose),
        pose: pose,
        x: nombreBorne(e.x, 0, 100, m.x),
        y: nombreBorne(e.y, 0, 100, m.y),
        w: nombreBorne(e.w !== undefined ? e.w : e.largeur,
          m.minW || 4, m.maxW || 85, m.w),
        ordre: entierBorne(e.ordre, 0, 100000, 0)
      };
      if (pose) c.depense += m.prix;
    });
  });
  if (source.objetsChoisis && typeof source.objetsChoisis === "object"){
    objets.forEach(function(o){
      if (source.objetsChoisis[o.cle]){
        c.objetsChoisis[o.cle] = true;
        c.depense += o.prix;
      }
    });
  }
  
  c.depense = Math.round(c.depense * 100) / 100;

  
  c.kitHiverDebloque = !!(
    (source.kits && typeof source.kits === "object" && source.kits.hiver) ||
    source.kitHiverDebloque === true ||
    source.kitHiver === true);
  if (typeof source.chat === "boolean"){
    c.chat.present = source.chat;
  } else if (source.chat && typeof source.chat === "object"){
    c.chat.present = !!(source.chat.present || source.chat.visible);
    c.chat.x = nombreBorne(source.chat.x, 8, 92, 30);
  } else if (source.chatPresent !== undefined || source.chatVisible !== undefined){
    c.chat.present = !!(source.chatPresent || source.chatVisible);
  }
  return c;
}
function appliquerSauvegarde(c){
  actuel = c.actuel;
  valeurs = c.valeurs;
  departs = c.departs;
  enviesPar = c.enviesPar;
  fumeesAujourdhui = c.ecarts.tabac;
  vapotagesAujourdhui = c.ecarts.vape;
  verresBusAujourdhui = c.ecarts.alcool;
  jourCompteurs = c.jourCompteurs || isoLocal(maintenant());
  deductionsPassees = c.deductionsPassees || {tabac: 0, vape: 0, alcool: 0};
  joursEcartPasses = c.joursEcartPasses || {tabac: 0, vape: 0, alcool: 0};
  cheminsActifs = c.cheminsActifs || {tabac: true, vape: false, alcool: false};
  capsBienfaitsVus = c.capsBienfaitsVus || {tabac: [], vape: [], alcool: []};
  capsBienfaitsMaxMinutes = c.capsBienfaitsMaxMinutes ||
    {tabac: 0, vape: 0, alcool: 0};
  bulleCapAffichee = null;
  pieceActuelle = c.pieceActuelle;
  etatsParPiece = c.etatsParPiece;
  objetsChoisis = c.objetsChoisis;
  depense = c.depense;
  kitHiverDebloque = !!c.kitHiverDebloque || kitHiverDebloque;
  kitHiverOuvert = false;
  cadeauOuvert = false;
  kitHiverMessage = null;
  meubleSelectionne = null;
  dernierRemboursement = null;
  compteurOrdrePetits = 0;
  Object.keys(etatsParPiece).forEach(function(piece){
    Object.keys(etatsParPiece[piece]).forEach(function(cle){
      compteurOrdrePetits = Math.max(compteurOrdrePetits,
        etatsParPiece[piece][cle].ordre || 0);
    });
  });
  chat.present = c.chat.present;
  chat.x = c.chat.x;
  chat.pose = "assis";
  chat.enPause = false;
  chat.generation++;
  clearTimeout(chat.timer);
  choisir(actuel);
  sauvegarderAuto(true);
}
function proposerImport(brut){
  var candidate;
  try {
    candidate = normaliserSauvegarde(brut);
  } catch (e) {
    sauvegardeEnAttente = null;
    document.getElementById("sauvegarde-confirmation").hidden = true;
    messageSauvegarde("tendre", "Ce fichier n’a pas été importé, sans jugement ❤",
      "Rien n’a changé, ta maison est toujours là ❤");
    return;
  }
  sauvegardeEnAttente = candidate;
  document.getElementById("sauvegarde-resume-import").textContent =
    resumeCandidate(candidate);
  document.getElementById("sauvegarde-confirmation").hidden = false;
  document.getElementById("sauvegarde-message").className = "sauvegarde-message";
  document.getElementById("sauvegarde-confirmation")
    .scrollIntoView({behavior: "smooth", block: "center"});
}
function proposerImportTexte(texte){
  var brut;
  try {
    brut = JSON.parse(texte);
  } catch (e) {
    sauvegardeEnAttente = null;
    document.getElementById("sauvegarde-confirmation").hidden = true;
    messageSauvegarde("tendre", "Ce texte n’a pas été importé, sans jugement ❤",
      "Rien n’a changé, ta maison est toujours là ❤");
    return;
  }
  proposerImport(brut);
}

document.getElementById("btn-exporter-sauvegarde").addEventListener("click", function(){
  sauvegarderAuto(true);
  var sauvegarde = construireSauvegarde();
  var texte = JSON.stringify(sauvegarde, null, 2);
  document.getElementById("texte-sauvegarde").value = texte;
  var jour = new Date().toISOString().slice(0, 10);
  var nomFichier = "ma-petite-maison-sauvegarde-" + jour + ".json";
  var poses = meublesPosesParPiece(etatsParPiece);
  try {
    var blob = new Blob([texte], {type: "application/json"});
    var url = URL.createObjectURL(blob);
    var lien = document.createElement("a");
    lien.href = url;
    lien.download = nomFichier;
    document.body.appendChild(lien);
    lien.click();
    lien.remove();
    setTimeout(function(){ URL.revokeObjectURL(url); }, 4000);
    messageSauvegarde("bravo", "Sauvegarde exportée ❤",
      "Garde-le chez toi ❤");
  } catch (e) {
    document.getElementById("sauvegarde-copie").open = true;
    messageSauvegarde("tendre", "Le fichier n’a pas pu démarrer ici ❤",
      "Rien n’est perdu ❤ Copie ta sauvegarde ci-dessous et garde-la dans tes notes.");
  }
});
document.getElementById("btn-importer-sauvegarde").addEventListener("click", function(){
  document.getElementById("fichier-sauvegarde").click();
});
document.getElementById("fichier-sauvegarde").addEventListener("change", function(ev){
  var fichier = ev.target.files && ev.target.files[0];
  ev.target.value = "";
  if (!fichier) return;
  var lecteur = new FileReader();
  lecteur.onload = function(){ proposerImportTexte(String(lecteur.result || "")); };
  lecteur.onerror = function(){
    messageSauvegarde("tendre", "Ce fichier n’a pas pu être lu ❤",
      "Rien n’a changé, ta maison est toujours là ❤ Réessaie doucement.");
  };
  lecteur.readAsText(fichier);
});
document.getElementById("btn-importer-oui").addEventListener("click", function(){
  if (!sauvegardeEnAttente) return;
  var candidate = sauvegardeEnAttente;
  sauvegardeEnAttente = null;
  document.getElementById("sauvegarde-confirmation").hidden = true;
  appliquerSauvegarde(candidate);
  var poses = meublesPosesParPiece(etatsParPiece);
  messageSauvegarde("bravo", "Sauvegarde importée, ta maison est retrouvée ❤",
    "Départs, envies, écarts, " + poses.total + " meuble" +
    (poses.total > 1 ? "s" : "") + " posé" + (poses.total > 1 ? "s" : "") +
    " pièce par pièce" + (chat.present ? " et ton petit chat" : "") +
    " : ta maison est retrouvée ❤");
});
document.getElementById("btn-importer-non").addEventListener("click", function(){
  sauvegardeEnAttente = null;
  document.getElementById("sauvegarde-confirmation").hidden = true;
  messageSauvegarde("bravo", "Très bien, on ne touche à rien ❤",
    "Ta maison actuelle est gardée telle quelle ❤");
});
document.getElementById("btn-copier-sauvegarde").addEventListener("click", function(){
  sauvegarderAuto(true);
  var zone = document.getElementById("texte-sauvegarde");
  zone.value = JSON.stringify(construireSauvegarde(), null, 2);
  function copieReussie(){
    messageSauvegarde("bravo", "Sauvegarde copiée ❤",
      "Garde-la dans tes notes ❤");
  }
  if (navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(zone.value).then(copieReussie, function(){
      zone.focus(); zone.select();
      messageSauvegarde("tendre", "Le texte est sélectionné ❤",
        "Touche « Copier » sur ton téléphone pour le garder dans tes notes.");
    });
  } else {
    zone.focus(); zone.select();
    messageSauvegarde("tendre", "Le texte est sélectionné ❤",
      "Touche « Copier » sur ton téléphone pour le garder dans tes notes.");
  }
});
document.getElementById("btn-importer-texte").addEventListener("click", function(){
  var texte = document.getElementById("texte-sauvegarde").value.trim();
  if (!texte){
    messageSauvegarde("tendre", "Il n’y a encore rien à importer ❤",
      "Colle d’abord le texte d’une sauvegarde ❤");
    return;
  }
  proposerImportTexte(texte);
});
var boutonSauvegardeAccueil = document.getElementById("btn-sauvegarde-accueil");
if (boutonSauvegardeAccueil) boutonSauvegardeAccueil.addEventListener("click", function(){
  setTimeout(function(){
    var panneau = document.getElementById("sauvegarde-panneau");
    if (panneau) panneau.scrollIntoView({behavior: "smooth", block: "start"});
  }, 60);
});

(function(){
  try {
    var brut = localStorage.getItem(CLE_SAUVEGARDE);
    if (brut) {
      appliquerSauvegarde(normaliserSauvegarde(JSON.parse(brut)));
      try { localStorage.removeItem(CLE_SAUVEGARDE_ANCIENNE); } catch (e2) {}
      return;
    }
    var ancien = localStorage.getItem(CLE_SAUVEGARDE_ANCIENNE);
    if (ancien) {
      appliquerSauvegarde(normaliserSauvegarde(JSON.parse(ancien)));
      try { localStorage.removeItem(CLE_SAUVEGARDE_ANCIENNE); } catch (e3) {}
      return;
    }
  } catch (e) {}
  choisir("tabac");
  sauvegarderAuto(true);
})();
traiterRetourKitHiver();
