(function () {
  function showError(el, msg) {
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
  }

  document.addEventListener("DOMContentLoaded", function () {
    var form = document.getElementById("booking-form");
    if (!form) return;

    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      var errEl = document.getElementById("form-error");
      if (errEl) {
        errEl.hidden = true;
        errEl.textContent = "";
      }

      if (!window.__FIREBASE_READY__) {
        showError(
          errEl,
          "Firebase is not configured yet. Edit js/firebase-config.js with your project keys from the Firebase console."
        );
        return;
      }

      var btn = form.querySelector('button[type="submit"]');
      if (btn) btn.disabled = true;

      try {
        var fd = new FormData(form);
        var name = String(fd.get("name") || "").trim();
        var phone = String(fd.get("phone") || "").trim();
        var email = String(fd.get("email") || "").trim();
        var guests = parseInt(String(fd.get("guests") || "0"), 10);
        var tableSize = fd.get("table_size");

        await firebase.firestore().collection("bookings").add({
          name: name,
          phone: phone,
          email: email,
          date: fd.get("date"),
          time: fd.get("time"),
          guests: guests,
          table_size: tableSize,
          notes: String(fd.get("notes") || "").trim(),
          status: "pending",
          createdAt: firebase.firestore.FieldValue.serverTimestamp(),
        });

        window.location.href = "payment.html";
      } catch (err) {
        console.error(err);
        showError(
          errEl,
          "Could not save your booking. Check the browser console and Firestore rules. " +
            (err && err.message ? err.message : "")
        );
        if (btn) btn.disabled = false;
      }
    });
  });
})();
