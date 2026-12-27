/* adambacch.us/card/share: sends a visitor's name and phone or email to Adam (job-search/browsea-card-share.cjs). */
(function () {
  "use strict";
  var API = /(^|\.)adambacch\.us$/.test(location.hostname) ? "https://browsea.surf" : "http://127.0.0.1:3460";
  var $ = function (id) { return document.getElementById(id); };
  var form = $("form"), err = $("err"), button = $("send"), fields = ["name", "phone", "email"];
  var SAY = {
    name: ["Please add your name.", "name"],
    reach: ["Please add a phone number or an email.", "phone"],
    phone: ["That phone number doesn’t look right. Please check it.", "phone"],
    email: ["That email doesn’t look right. Please check it.", "email"],
  };
  var val = function (id) { return $(id).value.trim(); };

  function clear() { err.textContent = ""; fields.forEach(function (f) { $(f).removeAttribute("aria-invalid"); }); }
  function bad(code) { err.textContent = SAY[code][0]; var f = $(SAY[code][1]); f.setAttribute("aria-invalid", "true"); f.focus(); }
  // The form's server can be offline: offer a text message with the same details already written.
  function failed(rate) {
    err.textContent = rate ? "Too many have been sent from here just now. " : "That didn’t go through. Try again, or ";
    var a = document.createElement("a"), body = ["Hi Adam, here’s my contact:", val("name"), val("phone"), val("email")].filter(Boolean).join("\n");
    a.href = "sms:+18328447118?&body=" + encodeURIComponent(body);
    a.textContent = rate ? "Text it to Adam instead" : "text it to Adam";
    err.appendChild(a); err.appendChild(document.createTextNode("."));
  }
  function check() {
    var digits = val("phone").replace(/\D/g, "").length;
    if (!val("name")) return "name";
    if (!val("phone") && !val("email")) return "reach";
    if (val("phone") && (digits < 7 || digits > 20)) return "phone";
    if (val("email") && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val("email"))) return "email";
    return "";
  }
  form.addEventListener("input", clear);
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (button.disabled) return;
    clear();
    var code = check();
    if (code) return bad(code);
    button.disabled = true; button.textContent = "Sending…";
    var ctl = new AbortController(), timer = setTimeout(function () { ctl.abort(); }, 15000);
    fetch(API + "/api/card-share", {
      method: "POST", headers: { "Content-Type": "application/json" }, signal: ctl.signal,
      body: JSON.stringify({ name: val("name"), phone: val("phone"), email: val("email"), website: $("website").value }),
    }).then(function (r) { return r.json().then(function (j) { return { status: r.status, j: j }; }); }).then(function (r) {
      if (r.j.ok) {
        form.hidden = true; $("done").hidden = false; $("done").focus();
        try { if (window.bm) window.bm("card-share", "sent"); } catch (x) {}
      } else if (SAY[r.j.error]) bad(r.j.error);
      else failed(r.status === 429);
    }).catch(function () { failed(false); }).then(function () {
      clearTimeout(timer); button.disabled = false; button.textContent = "Send to Adam";
    });
  });
})();
