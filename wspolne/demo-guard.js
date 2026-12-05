/*
 * Demo-guard: na przykładowych stronach przyciski „Zadzwoń”, „SMS”, „E-mail”,
 * WhatsApp, Facebook i Instagram nigdzie nie dzwonią i nie piszą.
 * Zamiast tego pokazują podpowiedź. Podłączany tylko w demo (przyklad-*),
 * na stronie klienta ten plik NIE jest potrzebny.
 */
(function () {
  "use strict";
  var RX = /^(tel:|sms:|mailto:|https?:\/\/((www\.|m\.)?facebook\.com|(www\.)?instagram\.com|ig\.me|m\.me|wa\.me|api\.whatsapp\.com|t\.me|booksy\.com))/i;
  var box = null, timer = 0;

  function toast(text) {
    if (!box) {
      box = document.createElement("div");
      box.setAttribute("role", "status");
      box.style.cssText = [
        "position:fixed", "left:50%", "bottom:96px", "transform:translateX(-50%)", "z-index:2147483000",
        "width:max-content", "max-width:min(92vw,420px)", "padding:12px 16px", "border-radius:12px",
        "background:#1d1d1f", "color:#fff", "font:500 14px/1.45 system-ui,-apple-system,Segoe UI,Roboto,sans-serif",
        "text-align:center", "box-shadow:0 10px 30px rgba(0,0,0,.28)", "opacity:0", "transition:opacity .2s",
        "pointer-events:none",
      ].join(";");
      document.body.appendChild(box);
    }
    box.textContent = text;
    box.style.opacity = "1";
    clearTimeout(timer);
    timer = setTimeout(function () { box.style.opacity = "0"; }, 3500);
  }

  function what(href) {
    if (/^tel:/i.test(href)) return "zadzwoni do Twojej firmy";
    if (/^sms:/i.test(href)) return "wyśle zamówienie SMS-em do Twojej firmy";
    if (/^mailto:/i.test(href)) return "otworzy e-mail do Twojej firmy";
    return "otworzy Twój profil";
  }

  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
    if (!a) return;
    var href = a.getAttribute("href") || "";
    if (!RX.test(href)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    toast("To przykładowa strona. Na Twojej stronie ten przycisk " + what(href) + ".");
  }, true);
})();
