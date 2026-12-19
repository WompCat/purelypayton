/* Purely Payton Cleaning Co. — site script */
(function () {
  "use strict";

  /* ---------- Reviews ----------
     TODO: Replace with real reviews from Facebook.
     Each entry: { text: "…", name: "" }  (leave name empty to hide it). */
  var REVIEWS = [
    { text: "Customer review goes here.", name: "" },
    { text: "Customer review goes here.", name: "" },
    { text: "Customer review goes here.", name: "" }
  ];

  var STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z"/></svg>';

  var grid = document.getElementById("reviews-grid");
  if (grid) {
    REVIEWS.forEach(function (r) {
      var fig = document.createElement("figure");
      fig.className = "card review";
      var stars = document.createElement("div");
      stars.className = "stars";
      stars.setAttribute("role", "img");
      stars.setAttribute("aria-label", "5 out of 5 stars");
      stars.innerHTML = STAR + STAR + STAR + STAR + STAR;
      var quote = document.createElement("blockquote");
      quote.textContent = r.text;
      fig.appendChild(stars);
      fig.appendChild(quote);
      if (r.name) {
        var cap = document.createElement("figcaption");
        cap.textContent = "— " + r.name;
        fig.appendChild(cap);
      }
      grid.appendChild(fig);
    });
  }

  /* ---------- Mobile menu ---------- */
  var toggle = document.querySelector(".menu-toggle");
  var menu = document.getElementById("mobile-menu");
  if (toggle && menu) {
    var setOpen = function (open) {
      menu.hidden = !open;
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    };
    toggle.addEventListener("click", function () { setOpen(menu.hidden); });
    menu.addEventListener("click", function (e) { if (e.target.closest("a")) setOpen(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !menu.hidden) { setOpen(false); toggle.focus(); } });
    window.addEventListener("resize", function () { if (window.innerWidth > 860) setOpen(false); });
  }

  /* ---------- Footer year ---------- */
  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Quote form ---------- */
  var form = document.getElementById("quote-form");
  if (!form) return;
  var status = form.querySelector(".form-status");
  var SMS_TO = form.getAttribute("data-sms-to");
  var SMS_DISPLAY = "(405) 428-3469";
  var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var isPhone = isIOS || /Android|Mobi/i.test(navigator.userAgent);

  function fieldError(input) {
    var v = input.value.trim();
    if (!input.required) return "";
    if (!v) return "Please fill this in.";
    if (input.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return "Please enter a valid email.";
    if (input.type === "tel" && v.replace(/\D/g, "").length < 10) return "Please enter a 10-digit phone number.";
    return "";
  }

  function showError(input, msg) {
    var field = input.closest(".field");
    var el = field.querySelector(".error");
    field.classList.toggle("has-error", !!msg);
    input.setAttribute("aria-invalid", msg ? "true" : "false");
    if (el) {
      el.textContent = msg;
      if (!el.id) el.id = input.id + "-error";
      if (msg) input.setAttribute("aria-describedby", el.id); else input.removeAttribute("aria-describedby");
    }
  }

  var required = Array.prototype.slice.call(form.querySelectorAll("[required]"));
  required.forEach(function (input) {
    input.addEventListener("blur", function () { if (input.value) showError(input, fieldError(input)); });
    input.addEventListener("input", function () {
      if (input.getAttribute("aria-invalid") === "true") showError(input, fieldError(input));
    });
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    status.innerHTML = "";
    var firstBad = null;
    required.forEach(function (input) {
      var msg = fieldError(input);
      showError(input, msg);
      if (msg && !firstBad) firstBad = input;
    });
    if (firstBad) { firstBad.focus(); return; }

    var text = buildText();
    // iOS wants "&body=", Android and others want "?body=".
    var href = "sms:" + SMS_TO + (isIOS ? "&" : "?") + "body=" + encodeURIComponent(text);

    var thanks = document.createElement("div");
    thanks.className = "thanks";
    thanks.setAttribute("role", "status");
    thanks.setAttribute("tabindex", "-1");

    if (isPhone) {
      thanks.innerHTML =
        '<p class="thanks-title">Almost done! Just hit Send. 💕</p>' +
        '<p class="thanks-note">Your request is ready in your texting app, addressed to Payton. ' +
        'Didn\'t open? <a class="thanks-link" href="' + href + '">Tap here to text it</a> ' +
        'or call <a class="thanks-link" href="tel:4054283469">' + SMS_DISPLAY + '</a>.</p>';
      form.replaceWith(thanks);
      thanks.focus();
      window.location.href = href;
    } else {
      // Computers usually can't send texts, so show the request ready to copy.
      thanks.innerHTML =
        '<p class="thanks-title">Text this to Payton at ' +
        '<a class="thanks-link" style="white-space:nowrap" href="tel:4054283469">' + SMS_DISPLAY + '</a></p>' +
        '<div class="thanks-qr" hidden>' +
          '<div class="thanks-qr-code"></div>' +
          '<p class="thanks-note">Scan with your phone\'s camera to send it as a text.</p>' +
        '</div>' +
        '<p class="thanks-note thanks-or">Or copy it and text it yourself:</p>' +
        '<textarea class="thanks-text" rows="8" readonly></textarea>' +
        '<p class="thanks-note"><button type="button" class="btn thanks-copy">Copy request</button></p>';
      thanks.querySelector(".thanks-text").value = text;
      var copyBtn = thanks.querySelector(".thanks-copy");
      copyBtn.addEventListener("click", function () {
        var ta = thanks.querySelector(".thanks-text");
        var done = function () { copyBtn.textContent = "Copied! ✓"; };
        if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, function () { ta.select(); });
        else { ta.select(); document.execCommand("copy"); done(); }
      });
      form.replaceWith(thanks);
      thanks.focus();
      showQr(thanks.querySelector(".thanks-qr"), text);
    }
  });

  // QR code that opens the phone's texting app with the request, for desktop visitors.
  // SMSTO: is the standard QR text-message format read by iPhone and Android cameras.
  function showQr(box, text) {
    var draw = function () {
      try {
        var qr = qrcode(0, "L");
        qr.addData("SMSTO:" + SMS_TO + ":" + text, "Byte");
        qr.make();
        box.querySelector(".thanks-qr-code").innerHTML =
          qr.createSvgTag({ cellSize: 4, margin: 2, scalable: true, alt: "QR code to text your request to Payton" });
        box.hidden = false;
      } catch (e) { /* message too long or library missing: copy box still works */ }
    };
    if (window.qrcode) return draw();
    var s = document.createElement("script");
    s.src = "assets/qrcode.min.js?v=20261219b";
    s.onload = function () {
      qrcode.stringToBytes = qrcode.stringToBytesFuncs["UTF-8"];
      draw();
    };
    document.head.appendChild(s);
  }

  function buildText() {
    var v = function (name) { var el = form.elements[name]; return el ? el.value.trim() : ""; };
    var lines = ["Hi Payton! New quote request from the website:", ""];
    lines.push("Name: " + v("name"));
    lines.push("Phone: " + v("phone"));
    lines.push("Email: " + v("email"));
    lines.push("Address/Zip: " + v("address"));
    if (v("cleaning_type")) lines.push("Cleaning: " + v("cleaning_type"));
    if (v("home_size")) lines.push("Home size: " + v("home_size"));
    if (v("preferred_days")) lines.push("Preferred days: " + v("preferred_days"));
    if (v("message")) lines.push("", v("message"));
    return lines.join("\n");
  }
})();
