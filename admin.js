(function () {
  var STORAGE_KEY = "magicshop_firebase_config";

  function $(id) {
    return document.getElementById(id);
  }

  function parseFirebasePaste(raw) {
    raw = String(raw || "").trim();
    if (!raw) throw new Error("Paste your config first.");
    if (raw.indexOf("```") === 0) {
      raw = raw.replace(/^```(?:json|javascript|js)?\s*/i, "").replace(/\s*```\s*$/i, "").trim();
    }
    var tryParse = function (s) {
      return JSON.parse(s);
    };
    try {
      var obj = tryParse(raw);
      if (obj && obj.apiKey) return obj;
    } catch (e1) {}
    var brace = raw.match(/\{[\s\S]*\}/);
    if (brace) {
      var obj2 = tryParse(brace[0]);
      if (obj2 && obj2.apiKey) return obj2;
    }
    throw new Error('Need a JSON object with apiKey, authDomain, projectId, etc. Copy it from Firebase → Project settings → Your apps → firebaseConfig.');
  }

  function formatWhen(ts) {
    if (!ts) return "—";
    try {
      if (typeof ts.toDate === "function") return ts.toDate().toLocaleString();
      if (ts.seconds) return new Date(ts.seconds * 1000).toLocaleString();
    } catch (e) {}
    return String(ts);
  }

  function esc(s) {
    if (s == null) return "";
    var d = document.createElement("div");
    d.textContent = s;
    return d.innerHTML;
  }

  async function loadBookings(tbody, statusEl) {
    tbody.innerHTML = "";
    if (statusEl) {
      statusEl.textContent = "Loading…";
      statusEl.hidden = false;
    }
    try {
      var snap = await firebase
        .firestore()
        .collection("bookings")
        .orderBy("createdAt", "desc")
        .get();

      if (snap.empty) {
        tbody.innerHTML =
          '<tr><td colspan="9" class="admin-empty">No bookings yet.</td></tr>';
        if (statusEl) statusEl.hidden = true;
        return;
      }

      snap.forEach(function (doc) {
        var d = doc.data();
        var tr = document.createElement("tr");
        tr.innerHTML =
          "<td>" +
          esc(doc.id.slice(0, 8)) +
          "…</td>" +
          "<td>" +
          esc(d.name) +
          "</td>" +
          "<td>" +
          esc(d.email) +
          "</td>" +
          "<td>" +
          esc(d.phone) +
          "</td>" +
          "<td>" +
          esc(d.date) +
          "</td>" +
          "<td>" +
          esc(d.time) +
          "</td>" +
          "<td>" +
          esc(d.guests) +
          "</td>" +
          "<td>" +
          esc(d.table_size) +
          "</td>" +
          "<td>" +
          esc(formatWhen(d.createdAt)) +
          "</td>";
        tbody.appendChild(tr);
      });
      if (statusEl) statusEl.hidden = true;
    } catch (err) {
      console.error(err);
      if (statusEl) {
        statusEl.textContent =
          "Could not load bookings. Sign in with an admin account and ensure Firestore rules allow your email. " +
          (err.message || "");
        statusEl.hidden = false;
      }
    }
  }

  function wireFirebaseSetup() {
    var setupSection = $("firebase-setup");
    var loginSection = $("login-section");
    var saveBtn = $("btn-save-firebase-config");
    var clearBtn = $("btn-clear-firebase-config");
    var pasteArea = $("firebase-config-paste");
    var setupError = $("setup-error");
    var setupOk = $("setup-success");

    function showSetupErr(msg) {
      if (setupOk) {
        setupOk.hidden = true;
        setupOk.textContent = "";
      }
      if (setupError) {
        setupError.textContent = msg;
        setupError.hidden = false;
      }
    }

    if (setupSection) setupSection.hidden = false;
    if (loginSection) loginSection.hidden = true;

    if (saveBtn && pasteArea) {
      saveBtn.addEventListener("click", function () {
        if (setupError) setupError.hidden = true;
        if (setupOk) setupOk.hidden = true;
        try {
          var cfg = parseFirebasePaste(pasteArea.value);
          var need = ["apiKey", "authDomain", "projectId", "appId"];
          for (var i = 0; i < need.length; i++) {
            if (!cfg[need[i]]) throw new Error("Missing field: " + need[i]);
          }
          localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
          window.location.reload();
        } catch (err) {
          showSetupErr(err.message || String(err));
        }
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        localStorage.removeItem(STORAGE_KEY);
        if (pasteArea) pasteArea.value = "";
        if (setupError) setupError.hidden = true;
        if (setupOk) {
          setupOk.textContent = "Saved config removed. Reload the page.";
          setupOk.hidden = false;
        }
      });
    }
  }

  function wireAdminApp() {
    var loginSection = $("login-section");
    var adminSection = $("admin-section");
    var loginForm = $("admin-login-form");
    var btnSignOut = $("btn-sign-out");
    var btnRefresh = $("btn-refresh");
    var tbody = $("bookings-body");
    var loginError = $("login-error");
    var loadStatus = $("load-status");
    var setupSection = $("firebase-setup");

    if (setupSection) setupSection.hidden = true;
    if (loginSection) loginSection.hidden = false;

    firebase.auth().onAuthStateChanged(function (user) {
      if (user) {
        if (loginSection) loginSection.hidden = true;
        if (adminSection) adminSection.hidden = false;
        if (tbody) loadBookings(tbody, loadStatus);
      } else {
        if (loginSection) loginSection.hidden = false;
        if (adminSection) adminSection.hidden = true;
        if (tbody) tbody.innerHTML = "";
      }
    });

    if (loginForm) {
      loginForm.addEventListener("submit", async function (e) {
        e.preventDefault();
        if (loginError) {
          loginError.hidden = true;
          loginError.textContent = "";
        }
        var email = String($("admin-email").value || "").trim();
        var password = $("admin-password").value || "";
        try {
          await firebase.auth().signInWithEmailAndPassword(email, password);
        } catch (err) {
          console.error(err);
          if (loginError) {
            loginError.textContent =
              err.code === "auth/invalid-credential" || err.code === "auth/user-not-found"
                ? "Invalid email or password. Create the admin user in Firebase Console → Authentication."
                : err.message || "Sign-in failed.";
            loginError.hidden = false;
          }
        }
      });
    }

    if (btnSignOut) {
      btnSignOut.addEventListener("click", function () {
        firebase.auth().signOut();
      });
    }

    if (btnRefresh) {
      btnRefresh.addEventListener("click", function () {
        if (tbody && firebase.auth().currentUser) loadBookings(tbody, loadStatus);
      });
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    if (!window.__FIREBASE_READY__) {
      wireFirebaseSetup();
      return;
    }
    wireAdminApp();
  });
})();
