/* Gaus Dienstleistungen – freiwillige Werbemessung (nur Startseite)
   Lädt den OpenAI Pixel ausschließlich nach Einwilligung. Gemessen werden
   Seitenaufruf, Formularschritte, Klicks auf Telefon/E-Mail/WhatsApp und das Öffnen einer
   vorbereiteten Nachricht aus dem Anfrage-Assistenten (Ereignis
   „gaus:handoff“ aus site.js). Kein Nachrichtentext wird übermittelt.
   Auswahl wird 180 Tage im Browser gespeichert; Widerruf über
   „Werbemessung“ im Seitenfuß. Beschrieben in datenschutz.html#werbung. */
(function () {
  "use strict";
  const key = "gaus-ads-v2";
  let active = false;

  function read() {
    try {
      const choice = JSON.parse(localStorage.getItem(key));
      return choice && choice.until > Date.now() ? choice.allow : null;
    } catch (e) { return null; }
  }

  const panel = document.createElement("dialog");
  panel.className = "einwilligung";
  panel.setAttribute("aria-label", "Werbemessung");
  panel.innerHTML =
    '<strong>Werbemessung erlauben?</strong>' +
    '<p>Mit Ihrer Zustimmung nutzt diese Seite den OpenAI Pixel und Cookies, um Seitenaufrufe, Formularschritte und Kontaktklicks ' +
    'ChatGPT-Anzeigen zuzuordnen. OpenAI kann dabei erkannte Kontaktdaten wie E-Mail und Telefon als Hashwerte ' +
    'abgleichen. Ohne Zustimmung bleibt die Website vollständig nutzbar. Widerruf jederzeit unter „Werbemessung“ ' +
    'im Seitenfuß. <a href="datenschutz.html#werbung">Details</a></p>' +
    '<div class="einwilligung-knoepfe"></div>';
  document.body.append(panel);

  function enable() {
    if (active) return;
    active = true;
    const q = function () { q.q.push(arguments); };
    q.q = [];
    window.oaiq = q;
    q("consent", true);
    q("init", { pixelId: "7XqzMVNzWTfXRDa75vn6qV" });
    q("measure", "page_viewed", { type: "contents", contents: [{ id: "home", name: "Startseite", content_type: "page" }] });
    const sdk = document.createElement("script");
    sdk.async = true;
    sdk.src = "https://bzrcdn.openai.com/sdk/oaiq.min.js";
    document.head.append(sdk);
  }

  function stop() {
    if (!active) return;
    active = false;
    try { window.oaiq("consent", false); } finally { location.reload(); }
  }

  function choose(allow) {
    try { localStorage.setItem(key, JSON.stringify({ allow: allow, until: Date.now() + 15552000000 })); } catch (e) {}
    panel.close();
    if (allow) enable(); else stop();
  }

  const knoepfe = panel.querySelector(".einwilligung-knoepfe");
  [false, true].forEach(function (allow) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "btn btn-gruen";
    b.textContent = allow ? "Erlauben" : "Ablehnen";
    b.onclick = function () { choose(allow); };
    knoepfe.append(b);
  });

  const settings = document.createElement("button");
  settings.type = "button";
  settings.className = "einwilligung-link";
  settings.textContent = "Werbemessung";
  settings.onclick = function () { if (!panel.open) panel.showModal(); };
  (document.querySelector("footer a[href='datenschutz.html']") || document.querySelector("footer") || document.body.lastElementChild).after(settings);

  function measure(name) {
    if (active) window.oaiq("measure", "custom", { type: "custom" }, { custom_event_name: name });
  }
  document.addEventListener("click", function (e) {
    const a = e.target.closest("a[href]");
    if (!a) return;
    if (a.protocol === "tel:") measure("phone_click");
    else if (a.protocol === "mailto:") measure("email_click");
    else if (a.hostname === "wa.me") measure("whatsapp_click");
  });
  const seenSteps = new Set();
  document.addEventListener("gaus:step", function(e) {
    if (!active || ![2,3,4,5,6].includes(e.detail) || seenSteps.has(e.detail)) return;
    seenSteps.add(e.detail);
    measure("form_step_" + e.detail);
  });
  document.addEventListener("gaus:handoff", function (e) { measure(e.detail === "email" ? "form_email_open" : "form_whatsapp_open"); });
  window.addEventListener("storage", function (e) { if (e.key === key && read() !== true) stop(); });

  const choice = read();
  if (choice === true) enable();
  else if (choice !== false) panel.showModal();
})();
