# Gårdens administration

Webbapp för lantbruksföretag: dagbok, underlag, tillsyn och valbara moduler. Varje företag lägger in sina egna uppgifter. Inget i koden ska utgå från en viss gård.

## Uppbyggnad
* `hg.js` datalager: inloggning, företag, kö för sparning utan nät, filer och mailkopplingar
* `js/regler.js` kontrollpunkter, hjälptexter och listor
* `js/karna.js` gemensamma hjälpfunktioner
* `js/vaxt.js`, `djur.js`, `temperatur.js`, `tid.js` en fil per modul
* `js/registrera.js` formulären, `js/start.js` tryck och uppstart
* `ref/` referensdata med källa och datum
* `tests/` provkörning med påhittade gårdar: `python3 tests/test_app.py`

## Kvar att flytta
`geo.json`, `geo2026.json` och `samhist.json` hör till ett enskilt företag och ska flyttas till databasen.
