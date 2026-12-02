/* Gaus Dienstleistungen – Anfrageformular der Startseite
   Baut aus den Feldern eine fertige Nachricht und öffnet WhatsApp (wa.me)
   oder das E-Mail-Programm (mailto). Es werden keine Daten an diese Website
   oder Dritte übertragen – gesendet wird erst, wenn der Besucher selbst
   in WhatsApp bzw. im Mailprogramm auf Senden tippt.

   WERBEANZEIGEN: Die Startseite passt sich an, wenn der Link einen
   Parameter trägt – so passt die Seite zur Anzeige:
     …/?leistung=umzug
     …/?leistung=entruempelung
     …/?leistung=transport
     …/?strecke=berlin        (regelmäßige Strecke Stuttgart – Berlin)
   Überschrift, Untertitel und Formular werden dann passend vorbelegt.
   Weitere Parameter (z. B. gclid oder utm_… von Google/Meta) stören nicht. */

(function () {
  "use strict";

  var WHATSAPP_NUMMER = "491626806273";
  var EMAIL = "gaus@gausdienstleistungen.de";

  // Texte je Leistung: Überschrift für Anzeigen-Links, Feldbeschriftung,
  // Auswahl für „Umfang“.
  var LEISTUNGEN = {
    "Umzug": {
      param: "umzug",
      titel: "Umzug in Stuttgart.",
      sub: "Ihr Ansprechpartner ist Julian Gaus. Wir tragen, laden und fahren, in der Region und deutschlandweit. Schreiben Sie uns kurz, " +
           "was umzieht, und Sie bekommen meistens noch am selben Tag einen festen Preis.",
      vonLabel: "Von (PLZ / Ort)",
      nach: true,
      umfang: ["1 Zimmer / WG-Zimmer", "2 Zimmer", "3 Zimmer", "4 Zimmer oder mehr", "Nur einzelne Möbel"]
    },
    "Entrümpelung": {
      param: "entruempelung",
      titel: "Entrümpelung in Stuttgart.",
      sub: "Ihr Ansprechpartner ist Julian Gaus. Keller, Dachboden, Wohnung oder Haus: Wir räumen leer und nehmen alles mit. " +
           "Schicken Sie uns ein paar Fotos, dann bekommen Sie einen festen Preis.",
      vonLabel: "Wo? (PLZ / Ort)",
      nach: false,
      umfang: ["Keller oder Dachboden", "Garage", "Wohnung", "Haus", "Haushaltsauflösung", "Einzelne Sachen"]
    },
    "Transport": {
      param: "transport",
      titel: "Transport in Stuttgart.",
      sub: "Ihr Ansprechpartner ist Julian Gaus. Ein Sofa, eine Waschmaschine oder eine volle Ladung, auch kurzfristig " +
           "und am Wochenende. Schreiben Sie uns kurz, was wohin soll.",
      vonLabel: "Von (PLZ / Ort)",
      nach: true,
      umfang: ["Ein einzelnes Stück", "Mehrere Möbel", "Transporter voll"]
    },
    "Etwas anderes": {
      vonLabel: "Wo? (PLZ / Ort)",
      nach: false,
      umfang: []
    }
  };

  function $(id) { return document.getElementById(id); }

  function setzeLabel(el, text, pflicht) {
    el.textContent = text + " ";
    if (pflicht) {
      var stern = document.createElement("span");
      stern.className = "req";
      stern.textContent = "*";
      el.appendChild(stern);
    }
  }

  function passeFormularAn() {
    var cfg = LEISTUNGEN[$("a-leistung").value];
    var nachFeld = $("feld-nach");
    var umfangFeld = $("feld-umfang");
    var umfang = $("a-umfang");

    setzeLabel($("a-von-label"), cfg ? cfg.vonLabel : "Von (PLZ / Ort)", true);

    var mitNach = !cfg || cfg.nach;
    nachFeld.hidden = !mitNach;
    $("a-nach").required = !!(cfg && cfg.nach);

    umfang.innerHTML = "";
    var optionen = cfg ? cfg.umfang : [];
    umfangFeld.hidden = optionen.length === 0;
    if (optionen.length) {
      umfang.appendChild(new Option("Bitte wählen", ""));
      optionen.forEach(function (o) { umfang.appendChild(new Option(o, o)); });
    }
  }

  function waehleLeistung(name) {
    if (!LEISTUNGEN[name]) return;
    $("a-leistung").value = name;
    passeFormularAn();
  }

  // Regelmäßige Strecken: Button „… anfragen“ und Anzeigen-Link ?strecke=…
  var STRECKEN = {
    "berlin": {
      von: "Stuttgart",
      nach: "Berlin",
      titel: "Stuttgart ⇄ Berlin.",
      sub: "Zwischen Stuttgart und Berlin sind wir regelmäßig unterwegs, deshalb sind hier günstigere " +
           "Preise möglich. Ob Umzug oder einzelne Möbel: Schreiben Sie uns kurz, was mitfahren soll."
    }
  };

  function setzeStrecke(von, nach) {
    $("a-von").value = von;
    $("a-nach").value = nach;
    if (!$("a-leistung").value) waehleLeistung("Transport");
    $("feld-nach").hidden = false;
  }

  // ── Anzeigen-Parameter (?leistung=… / ?strecke=…) ────────────────
  function wendeUrlParameterAn() {
    var wert, strecke;
    try {
      var params = new URLSearchParams(window.location.search);
      wert = params.get("leistung");
      strecke = STRECKEN[(params.get("strecke") || "").toLowerCase()];
    } catch (e) { return; }
    if (strecke) {
      $("hero-titel").textContent = strecke.titel;
      $("hero-sub").textContent = strecke.sub;
      setzeStrecke(strecke.von, strecke.nach);
    }
    if (!wert) return;
    wert = wert.toLowerCase();
    Object.keys(LEISTUNGEN).forEach(function (name) {
      var cfg = LEISTUNGEN[name];
      if (cfg.param !== wert) return;
      $("hero-titel").textContent = cfg.titel;
      $("hero-sub").textContent = cfg.sub;
      waehleLeistung(name);
    });
  }

  // ── Nachricht bauen ──────────────────────────────────────────────
  function fmtDatumDe(iso) {
    var t = String(iso).split("-");
    return t.length === 3 ? t[2] + "." + t[1] + "." + t[0] : iso;
  }

  function baueNachricht() {
    var leistung = $("a-leistung").value;
    var cfg = LEISTUNGEN[leistung] || {};
    var z = ["Hallo Julian, ich habe eine Anfrage:", ""];
    z.push("Leistung: " + leistung);
    var vonText = cfg.nach ? "Von: " : "Ort: ";
    z.push(vonText + $("a-von").value.trim());
    if (!$("feld-nach").hidden && $("a-nach").value.trim()) z.push("Nach: " + $("a-nach").value.trim());
    if (!$("feld-umfang").hidden && $("a-umfang").value) z.push("Umfang: " + $("a-umfang").value);
    if ($("a-termin").value) z.push("Wunschtermin: " + fmtDatumDe($("a-termin").value));
    if ($("a-name").value.trim()) z.push("Name: " + $("a-name").value.trim());
    if ($("a-details").value.trim()) {
      z.push("");
      z.push("Details: " + $("a-details").value.trim());
    }
    return z.join("\n");
  }

  function pruefe() {
    var fehler = $("a-fehler");
    var felder = [$("a-leistung"), $("a-von"), $("a-nach")];
    for (var i = 0; i < felder.length; i++) {
      var f = felder[i];
      if (f.required && !f.value.trim()) {
        var label = document.querySelector('label[for="' + f.id + '"]');
        fehler.textContent = "Bitte noch ausfüllen: " + label.textContent.replace("*", "").trim();
        fehler.hidden = false;
        f.focus();
        return false;
      }
    }
    fehler.hidden = true;
    return true;
  }

  function initFormular() {
    var form = $("anfrage-form");
    var kanal = "whatsapp";

    form.querySelectorAll('button[type="submit"]').forEach(function (b) {
      b.addEventListener("click", function () { kanal = b.getAttribute("data-kanal"); });
    });

    $("a-leistung").addEventListener("change", passeFormularAn);

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      if (!pruefe()) return;
      var text = baueNachricht();
      if (kanal === "email") {
        var betreff = "Anfrage: " + $("a-leistung").value + " – " + $("a-von").value.trim();
        window.location.href = "mailto:" + EMAIL +
          "?subject=" + encodeURIComponent(betreff) +
          "&body=" + encodeURIComponent(text);
      } else {
        window.open("https://wa.me/" + WHATSAPP_NUMMER + "?text=" + encodeURIComponent(text), "_blank", "noopener");
      }
    });

    // „… anfragen →“-Links in den Leistungskarten wählen die Leistung vor.
    document.querySelectorAll("[data-leistung]").forEach(function (a) {
      a.addEventListener("click", function () { waehleLeistung(a.getAttribute("data-leistung")); });
    });

    // „Stuttgart – Berlin anfragen“ füllt die Strecke vor.
    document.querySelectorAll("[data-strecke-von]").forEach(function (a) {
      a.addEventListener("click", function () {
        setzeStrecke(a.getAttribute("data-strecke-von"), a.getAttribute("data-strecke-nach"));
      });
    });
  }

  function initDatum() {
    var d = new Date();
    var heute = d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
    $("a-termin").setAttribute("min", heute);
  }

  document.addEventListener("DOMContentLoaded", function () {
    initFormular();
    initDatum();
    passeFormularAn();
    wendeUrlParameterAn();
  });
})();
