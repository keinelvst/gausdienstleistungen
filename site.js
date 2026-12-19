/* Gaus Dienstleistungen – Kopfzeile, Menü und Anfrage-Assistent
   Der Assistent baut aus den Antworten eine fertige Nachricht und öffnet
   WhatsApp (wa.me) oder das E-Mail-Programm (mailto). Es werden keine Daten
   an diese Website oder Dritte übertragen – gesendet wird erst, wenn der
   Besucher selbst in WhatsApp bzw. im Mailprogramm auf Senden tippt.

   WERBEANZEIGEN: Auf der Startseite passen sich Überschrift, Text und
   Assistent an, wenn der Link einen Parameter trägt:
     …/?leistung=umzug | entruempelung | transport
     …/?strecke=berlin
   Weitere Parameter (gclid, utm_… von Google/Meta) stören nicht. */

(function () {
  "use strict";

  var WHATSAPP_NUMMER = "491626806273";
  var EMAIL = "gaus@gausdienstleistungen.de";
  var SCHRITTE = 6;

  // ── Leistungen: Texte, Felder und Auswahl je Leistung ───────────
  var LEISTUNGEN = {
    "Umzug": {
      param: "umzug",
      titel: "Ihr Umzug in Stuttgart – zum Festpreis",
      text: "Wir tragen, laden und fahren – in der Region Stuttgart und deutschlandweit. Schicken Sie uns " +
            "kurz, was umzieht, und Sie erhalten meist noch am selben Tag einen festen Preis.",
      wo: "Von wo nach wo geht der Umzug?",
      nach: true,
      umfang: ["1 Zimmer / WG-Zimmer", "2 Zimmer", "3 Zimmer", "4 Zimmer oder mehr", "Büro / Gewerbe", "Nur einzelne Möbel"],
      details: "z. B. 3. OG ohne Aufzug, Sofa, Waschmaschine, ca. 20 Kartons, Möbel abbauen"
    },
    "Entrümpelung": {
      param: "entruempelung",
      titel: "Entrümpelung in Stuttgart – schnell und zum Festpreis",
      text: "Keller, Dachboden, Garage, Wohnung oder Haus: Wir räumen leer und nehmen alles mit. " +
            "Schicken Sie uns ein paar Fotos – Sie erhalten schnell einen festen Preis.",
      wo: "Wo soll entrümpelt werden?",
      nach: false,
      umfang: ["Keller oder Dachboden", "Garage", "Wohnung", "Haus", "Haushaltsauflösung", "Einzelne Sachen"],
      details: "z. B. Keller ca. 15 m², viel Holz und Kartons, Zugang über Treppe"
    },
    "Transport": {
      param: "transport",
      titel: "Transporte in Stuttgart – auch kurzfristig",
      text: "Ein Sofa, eine Waschmaschine, der Kleinanzeigen-Kauf oder eine volle Ladung – mit Tragehilfe, " +
            "in der Region und deutschlandweit, auch am Wochenende.",
      wo: "Von wo nach wo soll es gehen?",
      nach: true,
      umfang: ["Ein einzelnes Stück", "Mehrere Möbel", "Transporter voll", "Kleinanzeigen-Kauf abholen"],
      details: "z. B. Sofa 3-Sitzer, Abholung 2. OG mit Aufzug"
    },
    "Stuttgart ⇄ Berlin": {
      param: "berlin",
      titel: "Stuttgart ⇄ Berlin – regelmäßig und günstiger",
      text: "Zwischen Stuttgart und Berlin sind wir regelmäßig unterwegs. Deshalb sind auf dieser Strecke " +
            "günstigere Preise möglich – vor allem, wenn Ihre Sachen auf einer geplanten Fahrt mitfahren.",
      wo: "Von wo nach wo geht es?",
      nach: true,
      von: "Stuttgart",
      bis: "Berlin",
      umfang: ["Einzelne Möbel", "Mehrere Möbel und Kartons", "Ganze Wohnung", "Weiß ich noch nicht"],
      details: "z. B. Sofa, Bett und 10 Kartons, Termin flexibel"
    },
    "Etwas anderes": {
      wo: "Wo findet der Auftrag statt?",
      nach: false,
      umfang: ["Klein (unter 1 Stunde)", "Mittel (halber Tag)", "Groß (ganzer Tag)", "Weiß ich noch nicht"],
      details: "Beschreiben Sie kurz, worum es geht"
    }
  };
  var WANN = ["So schnell wie möglich", "In den nächsten 2 Wochen", "In 1–2 Monaten", "Fester Termin"];

  // ── Englische Fassung (Seiten mit <html lang="en">) ─────────────
  var EN = /^en/i.test(document.documentElement.getAttribute("lang") || "");
  function t(de, en) { return EN ? en : de; }
  var EN_LEISTUNG = {
    "Umzug": { label: "Move", wo: "Where are you moving from and to?",
      umfang: ["1 room / shared flat room", "2 rooms", "3 rooms", "4 rooms or more", "Office / business", "Just a few pieces of furniture"],
      details: "e.g. 3rd floor without lift, sofa, washing machine, about 20 boxes, dismantle furniture" },
    "Entrümpelung": { label: "Clearance / junk removal", wo: "Where should we clear out?",
      umfang: ["Basement or attic", "Garage", "Apartment", "House", "Complete household clearance", "Single items"],
      details: "e.g. basement about 15 m², lots of wood and boxes, access via stairs" },
    "Transport": { label: "Transport", wo: "Where should it go from and to?",
      umfang: ["A single item", "Several pieces of furniture", "A full van", "Pick up a marketplace purchase"],
      details: "e.g. 3-seater sofa, pick-up 2nd floor with lift" },
    "Stuttgart ⇄ Berlin": { label: "Stuttgart ⇄ Berlin", wo: "Where are you moving from and to?",
      umfang: ["Single pieces of furniture", "Furniture and boxes", "Whole apartment", "Not sure yet"],
      details: "e.g. sofa, bed and 10 boxes, flexible date" },
    "Etwas anderes": { label: "Something else", wo: "Where is the job?",
      umfang: ["Small (under 1 hour)", "Medium (half a day)", "Large (full day)", "Not sure yet"],
      details: "Briefly describe what you need" }
  };
  if (EN) {
    Object.keys(EN_LEISTUNG).forEach(function (k) {
      var e = EN_LEISTUNG[k], c = LEISTUNGEN[k];
      c.wo = e.wo; c.umfang = e.umfang; c.details = e.details;
    });
    WANN = ["As soon as possible", "Within the next 2 weeks", "In 1–2 months", "Specific date"];
  }
  function anzeige(name) { return EN && EN_LEISTUNG[name] ? EN_LEISTUNG[name].label : name; }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function fmtDatum(iso) {
    var t = String(iso).split("-");
    return t.length === 3 ? t[2] + "." + t[1] + "." + t[0] : iso;
  }
  function heuteIso() {
    var d = new Date();
    return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
  }

  // ── Anfrage-Assistent ───────────────────────────────────────────
  function Wizard(el) {
    this.el = el;
    this.d = { leistung: "", von: "", nach: "", umfang: "", wann: "", datum: "", details: "", name: "" };
    this.schritt = 1;
    // Optional vorbelegte Strecke (z. B. Seite „Berlin → Stuttgart“)
    if (el.getAttribute("data-von")) this.d.von = el.getAttribute("data-von");
    if (el.getAttribute("data-nach")) this.d.nach = el.getAttribute("data-nach");
    var preset = el.getAttribute("data-leistung");
    if (preset && LEISTUNGEN[preset]) this.setzeLeistung(preset, true);
    else this.zeige();
  }

  Wizard.prototype.setzeLeistung = function (name, springen) {
    var cfg = LEISTUNGEN[name];
    this.d.leistung = name;
    this.d.umfang = "";
    if (cfg.von && !this.d.von) this.d.von = cfg.von;
    if (cfg.bis && !this.d.nach) this.d.nach = cfg.bis;
    if (springen) this.schritt = 2;
    this.zeige();
  };

  Wizard.prototype.rahmen = function (inhalt, mitZurueck, weiter) {
    var p = Math.round((this.schritt / SCHRITTE) * 100);
    return '<div class="wz-kopf"><span>' + t("Schritt", "Step") + ' <b>' + this.schritt + "</b> " + t("von", "of") + " " + SCHRITTE + "</span>" +
           "<span>" + t("Dauert ca. 1 Minute", "Takes about 1 minute") + "</span></div>" +
           '<div class="wz-balken"><span style="width:' + p + '%"></span></div>' + inhalt +
           (mitZurueck || weiter
             ? '<div class="wz-fuss">' +
               (mitZurueck ? '<button type="button" class="wz-zurueck" data-zurueck>← ' + t("Zurück", "Back") + '</button>' : "<span></span>") +
               (weiter ? '<button type="button" class="btn btn-gruen wz-weiter" data-weiter>' + weiter + "</button>" : "") +
               "</div>"
             : "");
  };

  Wizard.prototype.kacheln = function (frage, optionen, wert, attr, zeigeAls) {
    return '<p class="wz-frage">' + esc(frage) + '</p><div class="wz-kacheln" role="group" aria-label="' + esc(frage) + '">' +
      optionen.map(function (o) {
        return '<button type="button" class="wz-kachel' + (o === wert ? " gewaehlt" : "") + '" ' + attr + '="' + esc(o) + '">' + esc(zeigeAls ? zeigeAls(o) : o) + "</button>";
      }).join("") + "</div>";
  };

  Wizard.prototype.zeige = function () {
    var s = this.schritt, d = this.d, cfg = LEISTUNGEN[d.leistung] || LEISTUNGEN["Etwas anderes"], html = "";
    if (s === 1) {
      html = this.rahmen(this.kacheln(t("Was möchten Sie umsetzen?", "What do you need?"), Object.keys(LEISTUNGEN), d.leistung, "data-leistung-wahl", anzeige), false, "");
    } else if (s === 2) {
      var felder = '<div class="wz-feld"><label for="' + this.id("von") + '">' + (cfg.nach ? t("Von (PLZ / Ort)", "From (postcode / town)") : t("PLZ / Ort", "Postcode / town")) + "</label>" +
        '<input type="text" id="' + this.id("von") + '" data-feld="von" value="' + esc(d.von) + '" placeholder="' + t("z. B. 70569 Stuttgart", "e.g. 70569 Stuttgart") + '" autocomplete="postal-code"></div>';
      if (cfg.nach) {
        felder += '<div class="wz-feld"><label for="' + this.id("nach") + '">' + t("Nach (PLZ / Ort)", "To (postcode / town)") + '</label>' +
          '<input type="text" id="' + this.id("nach") + '" data-feld="nach" value="' + esc(d.nach) + '" placeholder="' + t("z. B. 10115 Berlin", "e.g. 10115 Berlin") + '"></div>';
      }
      html = this.rahmen('<p class="wz-frage">' + esc(cfg.wo) + "</p>" + felder + '<p class="wz-fehler" data-fehler hidden></p>', true, t("Weiter", "Next"));
    } else if (s === 3) {
      html = this.rahmen(this.kacheln(t("Wie viel ist es ungefähr?", "Roughly how much is it?"), cfg.umfang, d.umfang, "data-umfang"), true, "");
    } else if (s === 4) {
      var datum = d.wann === WANN[3]
        ? '<div class="wz-feld" style="margin-top:14px"><label for="' + this.id("datum") + '">' + t("Datum", "Date") + '</label>' +
          '<input type="date" id="' + this.id("datum") + '" data-feld="datum" min="' + heuteIso() + '" value="' + esc(d.datum) + '"></div>'
        : "";
      html = this.rahmen(this.kacheln(t("Wann soll es losgehen?", "When should it happen?"), WANN, d.wann, "data-wann") + datum +
        '<p class="wz-fehler" data-fehler hidden></p>', true, d.wann === WANN[3] ? t("Weiter", "Next") : "");
    } else if (s === 5) {
      html = this.rahmen('<p class="wz-frage">' + t("Gibt es noch etwas, das wir wissen sollten?", "Anything else we should know?") + '</p>' +
        '<div class="wz-feld"><label for="' + this.id("details") + '">Details <span style="font-weight:400;color:var(--muted)">(optional)</span></label>' +
        '<textarea id="' + this.id("details") + '" data-feld="details" rows="3" placeholder="' + esc(cfg.details) + '">' + esc(d.details) + "</textarea></div>" +
        '<div class="wz-feld"><label for="' + this.id("name") + '">' + t("Ihr Name", "Your name") + ' <span style="font-weight:400;color:var(--muted)">(optional)</span></label>' +
        '<input type="text" id="' + this.id("name") + '" data-feld="name" autocomplete="name" value="' + esc(d.name) + '"></div>', true, t("Weiter", "Next"));
    } else {
      var zeilen = [[t("Leistung", "Service"), anzeige(d.leistung)], [cfg.nach ? t("Von", "From") : t("Ort", "Location"), d.von]];
      if (cfg.nach) zeilen.push([t("Nach", "To"), d.nach]);
      zeilen.push([t("Umfang", "Size"), d.umfang], [t("Wann", "When"), d.wann === WANN[3] && d.datum ? fmtDatum(d.datum) : d.wann]);
      if (d.name) zeilen.push(["Name", d.name]);
      html = this.rahmen('<p class="wz-frage">' + t("Fast geschafft – so geht Ihre Anfrage raus:", "Almost done – this is your request:") + '</p><ul class="wz-liste">' +
        zeilen.map(function (z) { return "<li><span>" + esc(z[0]) + "</span><span>" + esc(z[1]) + "</span></li>"; }).join("") + "</ul>" +
        '<button type="button" class="btn btn-wa btn-block" data-senden="whatsapp">' + WA_ICON + t("WhatsApp öffnen", "Open WhatsApp") + "</button>" +
        '<button type="button" class="btn btn-outline btn-block" data-senden="email">' + t("E-Mail öffnen", "Open email") + '</button>' +
        '<p class="wz-tipp">' + t("Tipp: Hängen Sie in WhatsApp gleich ein paar Fotos an – dann wird der Preis genauer.", "Tip: attach a few photos in WhatsApp – the price will be more accurate.") + '</p>', true, "");
    }
    this.el.innerHTML = html;
    this.binde();
    if (this.schritt > 1) document.dispatchEvent(new CustomEvent("gaus:step", {detail:this.schritt}));
  };

  Wizard.prototype.id = function (n) {
    if (!this.el.id) this.el.id = "wz" + Math.random().toString(36).slice(2, 8);
    return this.el.id + "-" + n;
  };

  Wizard.prototype.leseFelder = function () {
    var d = this.d;
    this.el.querySelectorAll("[data-feld]").forEach(function (f) { d[f.getAttribute("data-feld")] = f.value.trim(); });
  };

  Wizard.prototype.fehler = function (text) {
    var f = this.el.querySelector("[data-fehler]");
    if (f) { f.textContent = text; f.hidden = false; }
  };

  Wizard.prototype.weiter = function () {
    this.leseFelder();
    var cfg = LEISTUNGEN[this.d.leistung] || LEISTUNGEN["Etwas anderes"];
    if (this.schritt === 2) {
      if (!this.d.von) return this.fehler(t("Bitte geben Sie Postleitzahl oder Ort an.", "Please enter a postcode or town."));
      if (cfg.nach && !this.d.nach) return this.fehler(t("Bitte geben Sie auch das Ziel an.", "Please enter the destination as well."));
    }
    if (this.schritt === 4 && this.d.wann === WANN[3] && !this.d.datum) return this.fehler(t("Bitte wählen Sie ein Datum.", "Please choose a date."));
    this.schritt = Math.min(SCHRITTE, this.schritt + 1);
    this.zeige();
    this.fokus();
  };

  Wizard.prototype.fokus = function () {
    var f = this.el.querySelector("input, textarea, .wz-kachel");
    if (f && window.innerWidth > 760) f.focus({ preventScroll: true });
  };

  Wizard.prototype.nachricht = function () {
    var d = this.d, cfg = LEISTUNGEN[d.leistung] || {};
    var z = [t("Hallo Julian, ich habe eine Anfrage:", "Hello Julian, I have a request:"), "", t("Leistung: ", "Service: ") + anzeige(d.leistung)];
    z.push((cfg.nach ? t("Von: ", "From: ") : t("Ort: ", "Location: ")) + d.von);
    if (cfg.nach && d.nach) z.push(t("Nach: ", "To: ") + d.nach);
    if (d.umfang) z.push(t("Umfang: ", "Size: ") + d.umfang);
    if (d.wann) z.push(t("Wann: ", "When: ") + (d.wann === WANN[3] && d.datum ? fmtDatum(d.datum) : d.wann));
    if (d.name) z.push("Name: " + d.name);
    if (d.details) { z.push(""); z.push("Details: " + d.details); }
    return z.join("\n");
  };

  Wizard.prototype.binde = function () {
    var self = this;
    this.el.querySelectorAll("[data-leistung-wahl]").forEach(function (b) {
      b.addEventListener("click", function () {
        self.d.von = ""; self.d.nach = "";
        self.setzeLeistung(b.getAttribute("data-leistung-wahl"), false);
        self.schritt = 2; self.zeige(); self.fokus();
      });
    });
    this.el.querySelectorAll("[data-umfang]").forEach(function (b) {
      b.addEventListener("click", function () { self.d.umfang = b.getAttribute("data-umfang"); self.schritt = 4; self.zeige(); self.fokus(); });
    });
    this.el.querySelectorAll("[data-wann]").forEach(function (b) {
      b.addEventListener("click", function () {
        self.d.wann = b.getAttribute("data-wann");
        if (self.d.wann === WANN[3]) { self.zeige(); var f = self.el.querySelector('[data-feld="datum"]'); if (f) f.focus(); }
        else { self.d.datum = ""; self.schritt = 5; self.zeige(); self.fokus(); }
      });
    });
    var w = this.el.querySelector("[data-weiter]");
    if (w) w.addEventListener("click", function () { self.weiter(); });
    var z = this.el.querySelector("[data-zurueck]");
    if (z) z.addEventListener("click", function () { self.leseFelder(); self.schritt = Math.max(1, self.schritt - 1); self.zeige(); });
    this.el.querySelectorAll("input[data-feld]").forEach(function (f) {
      f.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); self.weiter(); } });
    });
    this.el.querySelectorAll("[data-senden]").forEach(function (b) {
      b.addEventListener("click", function () {
        var text = self.nachricht();
        // Für die freiwillige Werbemessung (werbemessung.js) – zählt nur, wenn eingewilligt wurde.
        document.dispatchEvent(new CustomEvent("gaus:handoff", { detail: b.getAttribute("data-senden") === "email" ? "email" : "whatsapp" }));
        if (b.getAttribute("data-senden") === "email") {
          var betreff = t("Anfrage: ", "Request: ") + anzeige(self.d.leistung) + " – " + self.d.von;
          window.location.href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent(betreff) + "&body=" + encodeURIComponent(text);
        } else {
          window.open("https://wa.me/" + WHATSAPP_NUMMER + "?text=" + encodeURIComponent(text), "_blank", "noopener");
        }
      });
    });
  };

  var WA_ICON = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12.04 2c-5.5 0-9.98 4.47-9.98 9.97 0 1.76.46 3.47 1.34 4.98L2 22l5.18-1.36a9.96 9.96 0 0 0 4.86 1.24h.01c5.5 0 9.97-4.47 9.97-9.97A9.9 9.9 0 0 0 19.1 4.9 9.9 9.9 0 0 0 12.04 2Zm0 18.2h-.01a8.3 8.3 0 0 1-4.22-1.16l-.3-.18-3.07.8.82-3-.2-.3a8.26 8.26 0 0 1-1.27-4.4c0-4.56 3.72-8.27 8.28-8.27a8.2 8.2 0 0 1 5.85 2.43 8.2 8.2 0 0 1 2.42 5.86c0 4.56-3.71 8.27-8.27 8.27h-.03Zm4.54-6.2c-.25-.12-1.47-.72-1.7-.8-.22-.09-.39-.13-.55.12-.17.25-.64.8-.78.97-.15.17-.29.19-.54.06-.25-.12-1.05-.38-2-1.23a7.5 7.5 0 0 1-1.38-1.72c-.15-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.13-.15.17-.25.25-.42.08-.17.04-.31-.02-.43-.06-.13-.55-1.34-.76-1.84-.2-.48-.4-.42-.55-.42h-.47c-.17 0-.43.06-.66.3-.22.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.13.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.6.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.06-.1-.23-.16-.48-.29Z"/></svg>';

  // ── Kopfzeile: beim Scrollen weiß, Menü auf dem Handy ───────────
  function initKopf() {
    var kopf = document.querySelector(".site-header");
    if (!kopf) return;
    function pruefe() { kopf.classList.toggle("fest", window.scrollY > 60); }
    pruefe();
    window.addEventListener("scroll", pruefe, { passive: true });
    var knopf = kopf.querySelector(".menu-knopf");
    if (knopf) {
      knopf.addEventListener("click", function () {
        var offen = kopf.classList.toggle("menu-offen");
        knopf.setAttribute("aria-expanded", offen ? "true" : "false");
      });
      kopf.querySelectorAll(".nav a").forEach(function (a) {
        a.addEventListener("click", function () { kopf.classList.remove("menu-offen"); knopf.setAttribute("aria-expanded", "false"); });
      });
    }
    var drop = kopf.querySelector(".nav-drop > button");
    if (drop) drop.addEventListener("click", function () {
      var o = drop.parentNode.classList.toggle("offen");
      drop.setAttribute("aria-expanded", o ? "true" : "false");
    });
  }

  // ── Anzeigen-Parameter auf der Startseite ───────────────────────
  function initParameter(wizards) {
    var titel = document.getElementById("hero-titel"), text = document.getElementById("hero-text");
    if (!titel || !wizards.length) return;
    var p;
    try { p = new URLSearchParams(window.location.search); } catch (e) { return; }
    var wert = (p.get("strecke") || p.get("leistung") || "").toLowerCase();
    if (!wert) return;
    Object.keys(LEISTUNGEN).forEach(function (name) {
      var cfg = LEISTUNGEN[name];
      if (!cfg.param || cfg.param !== wert) return;
      titel.textContent = cfg.titel;
      if (text) text.textContent = cfg.text;
      wizards.forEach(function (w) { w.setzeLeistung(name, true); });
    });
  }

  // „Mehr erfahren“/„Jetzt anfragen“-Links mit data-waehle wählen die Leistung im Assistenten vor
  function initVorwahl(wizards) {
    document.querySelectorAll("[data-waehle]").forEach(function (a) {
      a.addEventListener("click", function () {
        var name = a.getAttribute("data-waehle");
        var ziel = document.querySelector(a.getAttribute("href"));
        wizards.forEach(function (w) { if (ziel && ziel.contains(w.el)) { w.d.von = ""; w.d.nach = ""; w.setzeLeistung(name, true); } });
      });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initKopf();
    var wizards = [];
    document.querySelectorAll("[data-wizard]").forEach(function (el) { wizards.push(new Wizard(el)); });
    initParameter(wizards);
    initVorwahl(wizards);
  });
})();
