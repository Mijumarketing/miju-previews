// Ontvangt feedback van een previewpagina en maakt een taak aan in de Design lijst van die klant in ClickUp.
// Vereist de omgevingsvariabele CLICKUP_TOKEN in Vercel.
const KLANTEN = require("./_klanten.js");

const STANDAARD_TOEWIJZEN = [99777829]; // Juliette, zodat er een melding komt

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ ok: false });

  const token = process.env.CLICKUP_TOKEN;
  if (!token) return res.status(500).json({ ok: false, fout: "niet_ingesteld" });

  let body = req.body;
  if (typeof body === "string") {
    try { body = JSON.parse(body); } catch (e) { body = {}; }
  }
  body = body || {};
  if (body.website) return res.status(200).json({ ok: true }); // spamval

  const delen = String(body.pad || "").split("/").filter(Boolean);
  const klant = KLANTEN[delen[0]];
  if (!klant) return res.status(400).json({ ok: false, fout: "onbekende_pagina" });

  const tekst = String(body.tekst || "").slice(0, 20000).trim();
  if (!tekst) return res.status(400).json({ ok: false, fout: "leeg" });

  const titel = String(body.titel || "").slice(0, 200);
  const pagina = delen.slice(1).join("/") || "overzicht";
  const datum = new Date().toLocaleDateString("nl-NL", {
    timeZone: "Europe/Amsterdam", day: "2-digit", month: "2-digit", year: "numeric",
  });
  const link = "https://" + req.headers.host + "/" + delen.join("/") + "/";
  const beschrijving =
    "Feedback ingestuurd via de previewpagina.\n\n" +
    "**Pagina:** " + (titel || pagina) + "\n" +
    "**Link:** " + link + "\n\n---\n\n" + tekst;

  const r = await fetch("https://api.clickup.com/api/v2/list/" + klant.lijst + "/task", {
    method: "POST",
    headers: { Authorization: token, "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Feedback | " + klant.naam + " | " + pagina + " | " + datum,
      description: beschrijving,
      markdown_content: beschrijving,
      assignees: klant.toewijzen || STANDAARD_TOEWIJZEN,
      tags: ["feedback"],
      due_date: Date.now(), // deadline = dag van indienen
      due_date_time: false,
    }),
  });
  if (!r.ok) {
    console.error("ClickUp fout", r.status, await r.text());
    return res.status(502).json({ ok: false, fout: "clickup" });
  }
  return res.status(200).json({ ok: true });
};
