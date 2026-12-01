# MIJU previews: werkwijze

Klantpagina's (reviews, briefings, mailontwerpen) die we vanuit een Claude-artifact op ons eigen domein zetten. Nergens mag zichtbaar zijn dat ze met Claude gemaakt zijn.

## Structuur

```
<klant>-<code>/              overzichtspagina van de klant (index.html), nieuwste batch bovenaan
<klant>-<code>/batch-1/      één pagina per levering, met img/ submap
api/feedback.js              stuurt feedback naar ClickUp (niet aanpassen zonder reden)
api/_klanten.js              koppeling previewmap -> ClickUp Design lijst (niet publiek)
_miju/feedback.js            gedeeld script voor de feedbackknop
vercel.json                  noindex, trailingSlash, / stuurt door. Ongemoeid laten.
```

- `<code>` is 6 willekeurige tekens (a-z, 0-9), één keer per klant gemaakt. Daardoor is de link niet te raden.
- Live link: https://preview.miju-marketing.com/<klant>-<code>/<pagina>/ zodra dat domein werkt, anders https://miju-previews.vercel.app/<klant>-<code>/<pagina>/
- Mapnamen: kleine letters met koppeltekens, geen datum. Per week een nieuwe batch: batch-1, batch-2, ...

## Nieuwe pagina

1. Artifact volledig lezen (read_artifact, list_files). Afbeeldingen ophalen met read_file (paths, max 4 MB per keer) en controleren via sha256.
2. Nieuwe klant? Code maken, map aanmaken, overzichtspagina maken, en in `api/_klanten.js` een regel toevoegen met het ID van de ClickUp lijst **Design** in de map van die klant (space Klanten).
3. HTML 1 op 1 overnemen. Alle afbeeldingspaden absoluut: `/<klant>-<code>/<pagina>/img/...`. In de head: nette `<title>` en `<meta name="robots" content="noindex,nofollow">`. Alles weg wat naar Claude verwijst.
4. Feedback: `<script src="/_miju/feedback.js"></script>` vlak voor `</body>`.
   - Pagina met eigen feedbackblok: knop met `data-miju-verstuur`, statusregel met `data-miju-status`, en `window.mijuFeedbackTekst()` die de feedback als tekst teruggeeft. De kopieerknop blijft als reserve.
   - Anders verschijnt onderaan automatisch een eenvoudig feedbackblok.
   - Geen feedback gewenst: `data-miju-geen-feedback` op een element in de body.
5. Batch bovenaan toevoegen op de overzichtspagina van de klant.
6. Commit met korte Nederlandse message, push naar main, controleer met `git ls-remote origin main`. "push negotiation failed" is geen fout als de push doorgaat.
7. Na circa een minuut controleren of pagina en afbeeldingen laden (via de browser, de shell kan de domeinen niet bereiken).

## Regels

- Nooit mappen van andere pagina's wijzigen of verwijderen zonder akkoord. Bij aanpassen van een bestaande pagina eerst laten zien wat er verandert.
- Geen externe afhankelijkheden behalve Google Fonts en het eigen `/_miju/feedback.js`.
- Adblockers: geen class-namen, id's of alt-teksten die op advertenties lijken, want adblockers verbergen die bij de klant. Dus niet `ad`, `ads`, `adset`, `adkop`, `advert`, `advertentie`, `sponsor`, `banner`, `promo` in class, id of alt. Gebruik bijvoorbeeld `angle`, `angle-kop`, `creakop`, en alt "Creative 1.1 1:1". Zichtbare tekst mag gewoon "ad set" of "advertentie" zeggen.
- Feedback komt als nieuwe taak "Feedback | <klant> | <pagina> | <datum>" met tag `feedback` in de Design lijst van de klant, toegewezen aan Juliette. Overzicht van alle inzendingen: ClickUp weergave "Feedback" in de space Klanten.
- Vercel heeft de omgevingsvariabele `CLICKUP_TOKEN` nodig. Nooit een token in de repo zetten.
