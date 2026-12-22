// Kontaktformular: prüft die Pflichtfelder und öffnet das E-Mail-Programm.
// Es werden keine Daten an einen Server gesendet und nichts im Browser gespeichert.
(function () {
  "use strict";

  // Empfängeradresse hier eintragen oder im Formular als data-recipient setzen.
  var RECIPIENT = "";

  var form = document.getElementById("kontaktformular");
  if (!form) return;

  var field = function (id) { return document.getElementById("f-" + id); };
  var status = field("status");
  var checks = [
    { el: field("thema"), error: "f-thema-fehler" },
    { el: field("nachricht"), error: "f-nachricht-fehler" },
    { el: field("einwilligung"), error: "f-einwilligung-fehler" }
  ];

  function filled(el) {
    return el.type === "checkbox" ? el.checked : el.value.trim() !== "";
  }

  function setError(check, show) {
    document.getElementById(check.error).hidden = !show;
    if (show) check.el.setAttribute("aria-invalid", "true");
    else check.el.removeAttribute("aria-invalid");
  }

  checks.forEach(function (check) {
    var evt = check.el.type === "checkbox" || check.el.tagName === "SELECT" ? "change" : "input";
    check.el.addEventListener(evt, function () {
      if (filled(check.el)) setError(check, false);
    });
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var firstInvalid = null;
    checks.forEach(function (check) {
      var ok = filled(check.el);
      setError(check, !ok);
      if (!ok && !firstInvalid) firstInvalid = check.el;
    });

    if (firstInvalid) {
      status.textContent = "Bitte die markierten Pflichtfelder ausfüllen.";
      firstInvalid.focus();
      return;
    }

    var recipient = form.getAttribute("data-recipient") || RECIPIENT;
    if (!recipient) {
      status.textContent = "Die E-Mail-Adresse für den Support ist noch nicht hinterlegt. Bitte nutze die Kontaktangaben oben.";
      return;
    }

    var name = field("name").value.trim();
    var device = field("geraet").value.trim();
    var lines = [field("nachricht").value.trim(), ""];
    if (device) lines.push("Gerät: " + device);
    if (name) lines.push("Name: " + name);

    var href = "mailto:" + recipient +
      "?subject=" + encodeURIComponent("ordavo. · " + field("thema").value) +
      "&body=" + encodeURIComponent(lines.join("\n"));

    status.textContent = "Dein E-Mail-Programm wird geöffnet. Bitte sende die Nachricht dort ab.";
    window.location.href = href;
  });

  // Erst jetzt ist sichergestellt, dass der Browser das Formular nicht selbst absendet.
  field("felder").disabled = false;
  field("ohne-skript").hidden = true;
})();
