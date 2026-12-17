/* OneBridge — channel wiring + enquiry form.
   No data leaves the browser except through the visitor's own mail app. */
(function () {
  "use strict";

  var cfg = window.ONEBRIDGE || {};
  var form = document.getElementById("enquiry");

  /* ---------- contact channels ---------- */
  function channel(name) {
    return document.querySelector('[data-ch="' + name + '"]');
  }

  function fillChannel(name, href, text) {
    var el = channel(name);
    if (!el || !href) return;
    var a = document.createElement("a");
    a.className = "ch-val";
    a.href = href;
    a.target = "_blank";
    a.rel = "noopener";
    a.textContent = text;
    el.parentNode.replaceChild(a, el);
  }

  if (cfg.lineId) {
    var lineId = String(cfg.lineId).trim();
    var lineHref = lineId.charAt(0) === "@"
      ? "https://page.line.me/" + encodeURIComponent(lineId.replace(/^@/, ""))
      : "https://line.me/R/ti/p/~" + encodeURIComponent(lineId.replace(/^~/, ""));
    fillChannel("line", lineHref, lineId);
  }
  if (cfg.telegramId) {
    var tg = String(cfg.telegramId).trim().replace(/^@/, "");
    fillChannel("telegram", "https://t.me/" + encodeURIComponent(tg), "@" + tg);
  }
  if (cfg.email) {
    fillChannel("email", "mailto:" + cfg.email, cfg.email);
  }

  /* ---------- enquiry form ---------- */
  if (!form) return;

  var msgEl = form.querySelector(".form-msg");
  var lang = form.getAttribute("data-lang") || "en";

  function say(text, tone) {
    if (!msgEl) return;
    msgEl.textContent = text;
    if (tone) msgEl.setAttribute("data-tone", tone);
    else msgEl.removeAttribute("data-tone");
  }

  function compose(values) {
    return [
      "OneBridge — enquiry",
      "Language: " + lang,
      "",
      "Name: " + values.name,
      "Contact: " + (values.contact || "—"),
      "Travel dates: " + (values.dates || "—"),
      "Short-term visitor confirmed: yes",
      "",
      "---",
      values.message
    ].join("\n");
  }

  function copy(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      try {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
        resolve();
      } catch (err) {
        reject(err);
      }
    });
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    if (!form.checkValidity()) {
      form.reportValidity();
      say(form.getAttribute("data-err"), "warn");
      return;
    }

    var values = {
      name: (form.elements.name.value || "").trim(),
      contact: (form.elements.contact.value || "").trim(),
      dates: (form.elements.dates.value || "").trim(),
      message: (form.elements.message.value || "").trim()
    };
    var body = compose(values);

    if (cfg.email) {
      var href = "mailto:" + cfg.email +
        "?subject=" + encodeURIComponent("OneBridge enquiry — " + values.name) +
        "&body=" + encodeURIComponent(body);
      window.location.href = href;
      say(form.getAttribute("data-ok"), "ok");
      return;
    }

    copy(body).then(function () {
      say(form.getAttribute("data-pending"), "ok");
    }).catch(function () {
      say(form.getAttribute("data-pending"), "warn");
    });
  });
})();
