(function () {
  if (typeof firebase === "undefined") return;

  try {
    var saved = localStorage.getItem("magicshop_firebase_config");
    if (saved) {
      var parsed = JSON.parse(saved);
      if (parsed && parsed.apiKey && typeof parsed.apiKey === "string") {
        window.__FIREBASE_CONFIG__ = parsed;
      }
    }
  } catch (e) {
    console.warn("magicshop_firebase_config in localStorage is invalid:", e);
  }

  var cfg = window.__FIREBASE_CONFIG__;
  if (!cfg || !cfg.apiKey || cfg.apiKey === "REPLACE_ME") {
    window.__FIREBASE_READY__ = false;
    return;
  }
  if (firebase.apps && firebase.apps.length) {
    window.__FIREBASE_READY__ = true;
    return;
  }
  firebase.initializeApp(cfg);
  window.__FIREBASE_READY__ = true;
})();
