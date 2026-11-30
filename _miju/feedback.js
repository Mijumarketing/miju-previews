/* MIJU previews: feedback versturen naar ClickUp.
   Gebruik op een pagina: <script src="/_miju/feedback.js"></script> vlak voor </body>.
   - Heeft de pagina een eigen knop met data-miju-verstuur en een functie window.mijuFeedbackTekst(),
     dan wordt die knop gekoppeld (status in een element met data-miju-status).
   - Anders komt er onderaan automatisch een eenvoudig feedbackblok.
   - Een pagina met data-miju-geen-feedback ergens in de body krijgt niets. */
(function () {
  var API = "/api/feedback/";

  function stuur(tekst) {
    return fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pad: location.pathname, titel: document.title, tekst: tekst, website: "" })
    }).then(function (r) {
      return r.json().catch(function () { return { ok: false }; }).then(function (j) {
        if (!r.ok || !j.ok) throw new Error(j.fout || r.status);
        return j;
      });
    });
  }
  window.mijuStuurFeedback = stuur;

  function koppel(knop, haalTekst, toon, mislukt) {
    knop.addEventListener("click", function () {
      var t = (haalTekst() || "").trim();
      if (!t) { toon("Er is nog geen feedback ingevuld."); return; }
      var oud = knop.textContent;
      knop.disabled = true; knop.textContent = "Versturen…";
      stuur(t).then(function () {
        knop.textContent = "Verstuurd, dank je!";
        toon("Je feedback is bij ons binnen. Wil je later nog iets aanvullen, dan kun je gewoon opnieuw versturen.");
        setTimeout(function () { knop.textContent = oud; knop.disabled = false; }, 4000);
      }, function () {
        knop.textContent = oud; knop.disabled = false;
        toon(mislukt);
      });
    });
  }

  function start() {
    var knop = document.querySelector("[data-miju-verstuur]");
    if (knop && typeof window.mijuFeedbackTekst === "function") {
      var st = document.querySelector("[data-miju-status]");
      koppel(knop, window.mijuFeedbackTekst, function (m) { if (st) st.textContent = m; },
        "Versturen lukte niet. Gebruik de kopieerknop en stuur het ons via mail of WhatsApp.");
      return;
    }
    if (document.querySelector("[data-miju-geen-feedback]")) return;

    var s = document.createElement("section");
    s.setAttribute("style", "max-width:880px;margin:48px auto;padding:24px 22px;border:1px solid rgba(127,127,127,.35);border-radius:14px;font:inherit;color:inherit");
    s.innerHTML =
      '<h2 style="margin:0 0 10px;font-size:22px">Feedback op deze pagina</h2>' +
      '<p style="margin:0 0 14px;opacity:.8">Laat hier weten wat je ervan vindt. Je reactie komt direct bij ons binnen.</p>' +
      '<textarea rows="5" style="width:100%;box-sizing:border-box;font:inherit;font-size:16px;padding:12px;border-radius:10px;border:1px solid rgba(127,127,127,.45);background:transparent;color:inherit"></textarea>' +
      '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:12px;margin-top:12px">' +
      '<button type="button" style="font:inherit;cursor:pointer;padding:10px 20px;border-radius:100px;border:0;background:#222;color:#fff">Verstuur feedback</button>' +
      '<span style="font-size:14px;opacity:.8"></span></div>';
    document.body.appendChild(s);
    var ta = s.querySelector("textarea"), sp = s.querySelector("span");
    koppel(s.querySelector("button"), function () { return ta.value; }, function (m) { sp.textContent = m; },
      "Versturen lukte niet. Probeer het later nog eens of stuur je feedback per mail.");
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
