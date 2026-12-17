/* OneBridge — channel wiring + enquiry form.
   No data leaves the browser except through the visitor's own mail app. */
(function () {
  "use strict";

  var cfg = window.ONEBRIDGE || {};
  var form = document.getElementById("enquiry");

  /* ---------- translation cookie ----------
     The language gate sets googtrans=/en/<lang> for visitors whose language has
     no written page. Any page that must stay in its original language clears it. */
  function clearTranslateCookie() {
    var host = location.hostname;
    var paths = ["/", location.pathname.replace(/[^/]*$/, "")];
    var domains = ["", ";domain=" + host, ";domain=." + host.replace(/^www\./, "")];
    var dead = "; expires=Thu, 01 Jan 1970 00:00:00 GMT";
    for (var p = 0; p < paths.length; p++) {
      for (var d = 0; d < domains.length; d++) {
        document.cookie = "googtrans=" + dead + ";path=" + paths[p] + domains[d];
      }
    }
  }

  if (document.body && document.body.getAttribute("data-lang-keep") === "1") {
    clearTranslateCookie();
  }

  /* ---------- apply the translation asked for on the language gate ----------
     The gate writes googtrans=/en/<lang>. The widget reads it on most browsers;
     where it does not, we set the language selector ourselves. */
  (function () {
    var m = document.cookie.match(/(?:^|;\s*)googtrans=([^;]+)/);
    if (!m) return;
    var parts = decodeURIComponent(m[1]).split("/");
    var target = parts[2] || "";
    if (!target || target.slice(0, 2).toLowerCase() === "en") return;
    var tries = 0;
    var iv = setInterval(function () {
      if (/translated/.test(document.documentElement.className)) { clearInterval(iv); return; }
      var sel = document.querySelector(".goog-te-combo");
      if (sel && sel.options.length > 1) {
        sel.value = target;
        sel.dispatchEvent(new Event("change"));
        clearInterval(iv);
        return;
      }
      if (++tries > 60) clearInterval(iv);
    }, 250);
  })();

  /* ---------- remember a manual language choice ---------- */
  var MANUAL_KEY = "ob-lang-manual";
  var langLinks = document.querySelectorAll(".langs a, .doors a");
  Array.prototype.forEach.call(langLinks, function (a) {
    a.addEventListener("click", function () {
      try { localStorage.setItem(MANUAL_KEY, "1"); } catch (e) {}
      clearTranslateCookie();
    });
  });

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
    // Official accounts use "@id" -> https://line.me/R/ti/p/%40id ; personal IDs use /ti/p/~id
    var lineHref = lineId.charAt(0) === "@"
      ? "https://line.me/R/ti/p/" + encodeURIComponent(lineId)
      : "https://line.me/ti/p/~" + encodeURIComponent(lineId.replace(/^~/, ""));
    fillChannel("line", lineHref, lineId);
  }
  if (cfg.telegramId) {
    var tg = String(cfg.telegramId).trim().replace(/^@/, "");
    fillChannel("telegram", "https://t.me/" + encodeURIComponent(tg), "@" + tg);
  }
  if (cfg.email) {
    fillChannel("email", "mailto:" + cfg.email, cfg.email);
  }

  /* ---------- "other languages" selector (English pages only) ---------- */
  var trSel = document.querySelector(".tr-sel");
  if (trSel) {
    trSel.addEventListener("change", function () {
      var code = trSel.value;
      if (!code) return;
      var host = location.hostname.replace(/^www\./, "");
      if (code === "orig") {
        clearTranslateCookie();
        location.reload();
        return;
      }
      var v = "/en/" + code;
      document.cookie = "googtrans=" + v + ";path=/";
      document.cookie = "googtrans=" + v + ";path=/;domain=." + host;
      location.reload();
    });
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
