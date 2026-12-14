// Opt-in toestemming voor Google Analytics (AVG/ePrivacy, art. 11.7a Telecommunicatiewet).
// Er wordt niets van Google geladen totdat de bezoeker akkoord gaat. Weigeren is net zo makkelijk als accepteren,
// en de keuze is altijd te wijzigen via "Cookie-instellingen" in de footer. Global Privacy Control telt als "nee"
// (geen banner); Do Not Track heeft geen juridische status, dus die bezoekers zien de banner met een opmerking.
(function () {
  "use strict";

  var GA_ID = "G-4FBDWJ1TWJ";
  // Alleen op het echte domein laden, zodat lokaal testen nooit contact met Google maakt.
  var PRODUCTION_HOSTS = ["aannemersbedrijf-fennis.nl", "www.aannemersbedrijf-fennis.nl"];
  var STORAGE_KEY = "consent-analytics";
  var VERSION = 1;                                  // ophogen als het doel van de tracking verandert, zodat opnieuw wordt gevraagd
  var MAX_AGE_MS = 1000 * 60 * 60 * 24 * 365;      // na 12 maanden opnieuw vragen
  var COOKIE_MAX_AGE_S = 60 * 60 * 24 * 390;       // _ga-cookies leven maximaal 13 maanden

  var gaId = PRODUCTION_HOSTS.includes(location.hostname) ? GA_ID : "";
  var banner = document.getElementById("consent-banner");
  var gpcNote = banner?.querySelector(".consent__signal--gpc");
  var dntNote = banner?.querySelector(".consent__signal--dnt");
  var opener = null;
  var loaded = false;

  var gpc = navigator.globalPrivacyControl === true;
  var dnt = navigator.doNotTrack === "1" || window.doNotTrack === "1";

  function readChoice() {
    try {
      var saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved?.v !== VERSION) return null;
      if (Date.now() - new Date(saved.at).getTime() > MAX_AGE_MS) return null;
      return saved.choice === "granted" || saved.choice === "denied" ? saved.choice : null;
    } catch (e) {
      // Ongeldige JSON of opslag geblokkeerd: behandel dit als "nog geen keuze", zodat de banner opnieuw vraagt.
      return null;
    }
  }

  function saveChoice(choice) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ v: VERSION, choice: choice, at: new Date().toISOString() }));
    } catch (e) { /* opslag niet beschikbaar: de keuze geldt alleen voor deze pagina */ }
  }

  function loadAnalytics() {
    if (!gaId || loaded) return;
    loaded = true;
    window["ga-disable-" + gaId] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("consent", "default", {
      analytics_storage: "granted",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied"
    });
    window.gtag("js", new Date());
    window.gtag("config", gaId, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_expires: COOKIE_MAX_AGE_S,
      cookie_flags: "SameSite=Lax;Secure"
    });
    var tag = document.createElement("script");
    tag.async = true;
    tag.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(gaId);
    document.head.appendChild(tag);
  }

  function removeAnalytics() {
    window["ga-disable-" + GA_ID] = true;
    if (loaded && window.gtag) window.gtag("consent", "update", { analytics_storage: "denied" });
    // Verwijder de _ga-cookies op dit domein en op elk bovenliggend domein dat Google kan hebben gebruikt.
    var parts = location.hostname.split(".");
    var domains = [""];
    for (var i = 0; i < parts.length - 1; i++) domains.push("; domain=." + parts.slice(i).join("."));
    document.cookie.split(";").forEach(function (c) {
      var name = c.split("=")[0].trim();
      if (name !== "_ga" && !name.startsWith("_ga_") && name !== "_gid") return;
      domains.forEach(function (d) {
        document.cookie = name + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/" + d;
      });
    });
  }

  function setBannerSpace(visible) {
    var root = document.documentElement;
    if (visible) {
      root.style.setProperty("--consent-height", banner.offsetHeight + "px");
      root.classList.add("has-consent-banner");
    } else {
      root.classList.remove("has-consent-banner");
    }
  }

  function showBanner(fromSettings) {
    if (!banner) return;
    if (gpcNote) gpcNote.hidden = !gpc;
    if (dntNote) dntNote.hidden = !dnt || gpc;
    banner.hidden = false;
    setBannerSpace(true);
    if (fromSettings) banner.querySelector("[data-consent]").focus();
  }

  function hideBanner() {
    banner.hidden = true;
    setBannerSpace(false);
    if (opener) { opener.focus(); opener = null; }
  }

  if (banner) {
    banner.addEventListener("click", function (e) {
      var button = e.target.closest("[data-consent]");
      if (!button) return;
      var choice = button.dataset.consent === "accept" ? "granted" : "denied";
      saveChoice(choice);
      if (choice === "granted") loadAnalytics(); else removeAnalytics();
      hideBanner();
    });
    window.addEventListener("resize", function () { if (!banner.hidden) setBannerSpace(true); });
  }

  document.querySelectorAll("[data-consent-open]").forEach(function (button) {
    button.addEventListener("click", function () {
      opener = button;
      showBanner(true);
    });
  });

  var choice = readChoice();
  if (choice === "granted") loadAnalytics();
  else if (choice === null && !gpc) showBanner(false);
}());
