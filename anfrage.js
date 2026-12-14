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
      document.dispatchEvent(new CustomEvent("gaus:handoff", {detail: kanal === "email" ? "email" : "whatsapp"}));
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

/* Freiwillige Werbemessung auf der Startseite */
(function () {
  const key = "gaus-ads-v1";
  let active = false;
  function read() {
    try {
      const choice = JSON.parse(localStorage.getItem(key));
      return choice && choice.until > Date.now() ? choice.allow : null;
    } catch { return null; }
  }
  const panel = document.createElement("dialog");
  panel.style.cssText = "position:fixed;inset:auto 0 1rem;margin:auto;z-index:2147483647;width:min(94vw,540px);max-height:85dvh;overflow:auto;box-sizing:border-box;border:1px solid #aa905e;border-radius:14px;background:#141518;color:#fff;padding:22px;font:16px/1.45 system-ui;box-shadow:0 6px 40px #0006";
  panel.setAttribute("aria-label","Werbemessung");
  panel.innerHTML = '<strong>Werbemessung erlauben?</strong><p style="color:white;margin:12px 0">Mit Ihrer Zustimmung nutzt diese Seite den OpenAI Pixel und Cookies, um Seitenaufrufe und Kontaktklicks ChatGPT-Anzeigen zuzuordnen. OpenAI kann dabei erkannte Kontaktdaten wie E-Mail und Telefon als Hashwerte abgleichen. Ohne Zustimmung bleibt die Website vollständig nutzbar. Widerruf jederzeit unter „Werbemessung“ im Seitenfuß. <a style="color:#ebc987;text-decoration:underline" href="datenschutz.html#werbung">Details</a></p>';
  document.body.append(panel);
  function enable() {
    if (active) return;
    active = true;
    const q = function () { q.q.push(arguments); };
    q.q = [];
    window.oaiq = q;
    q("consent", true);
    q("init", {pixelId:"7XqzMVNzWTfXRDa75vn6qV"});
    q("measure","page_viewed",{type:"contents",contents:[{id:"home",name:"Startseite",content_type:"page"}]});
    const sdk = document.createElement("script");
    sdk.async = true;
    sdk.src = "https://bzrcdn.openai.com/sdk/oaiq.min.js";
    document.head.append(sdk);
  }
  function stop() {
    if (!active) return;
    active = false;
    try { window.oaiq("consent",false); } finally { location.reload(); }
  }
  function choose(allow) {
    try { localStorage.setItem(key,JSON.stringify({allow,until:Date.now()+15552000000})); } catch {}
    panel.close();
    if (allow) enable(); else stop();
  }
  for (const allow of [false,true]) {
    const b = document.createElement("button");
    b.type = "button";
    b.style.cssText = "cursor:pointer;padding:12px 16px;margin:4px;border:0;border-radius:7px;background:#e6c788;color:#171717;font:600 15px system-ui";
    b.textContent = allow ? "Erlauben" : "Ablehnen";
    b.onclick = () => choose(allow);
    panel.append(b);
  }
  const settings = document.createElement("button");
  settings.type = "button";
  settings.textContent = "Werbemessung";
  settings.style.cssText = "cursor:pointer;background:transparent;color:inherit;font:inherit;border:none;text-decoration:underline;padding:8px";
  settings.onclick = () => { if (!panel.open) panel.showModal(); };
  (document.querySelector("footer a[href='datenschutz.html']") || document.querySelector("footer") || document.body.lastElementChild).after(settings);
  function measure(name) {
    if (active) window.oaiq("measure","custom",{type:"custom"},{custom_event_name:name});
  }
  document.addEventListener("click", e => {
    const a = e.target.closest("a[href]");
    if (!a) return;
    if (a.protocol === "tel:") measure("phone_click");
    else if (a.protocol === "mailto:") measure("email_click");
    else if (a.hostname === "wa.me") measure("whatsapp_click");
  });
  document.addEventListener("gaus:handoff",e => measure(e.detail === "email" ? "form_email_open" : "form_whatsapp_open"));
  window.addEventListener("storage",e => { if (e.key === key && read() !== true) stop(); });
  const choice = read();
  if (choice === true) enable();
  else if (choice !== false) panel.showModal();
})();
