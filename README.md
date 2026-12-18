# Website Fennis Bouw- en Aannemersbedrijf B.V. — Onderhoudshandleiding

[![Security Issues](https://sonarcloud.io/api/project_badges/measure?project=wouterfennis_Aannemersbedrijf-Fennis-Website&metric=software_quality_security_issues)](https://sonarcloud.io/project/issues?id=wouterfennis_Aannemersbedrijf-Fennis-Website&impactSoftwareQualities=SECURITY&issueStatuses=OPEN%2CCONFIRMED)
[![Reliability Issues](https://sonarcloud.io/api/project_badges/measure?project=wouterfennis_Aannemersbedrijf-Fennis-Website&metric=software_quality_reliability_issues)](https://sonarcloud.io/project/issues?id=wouterfennis_Aannemersbedrijf-Fennis-Website&impactSoftwareQualities=RELIABILITY&issueStatuses=OPEN%2CCONFIRMED)
[![Maintainability Issues](https://sonarcloud.io/api/project_badges/measure?project=wouterfennis_Aannemersbedrijf-Fennis-Website&metric=software_quality_maintainability_issues)](https://sonarcloud.io/project/issues?id=wouterfennis_Aannemersbedrijf-Fennis-Website&impactSoftwareQualities=MAINTAINABILITY&issueStatuses=OPEN%2CCONFIRMED)

Deze repository bevat de statische website van Fennis Bouw- en Aannemersbedrijf B.V. (Hilversum). Dit document is bedoeld voor toekomstig onderhoud: welke technologie is gebruikt, hoe de site is opgebouwd en hoe je wijzigingen veilig doorvoert.

## 1. Technologieën

- **Geen framework, geen build tools.** De site bestaat uit platte HTML, CSS en JavaScript. Er is geen npm/node, bundler, CMS of server-side code nodig.
- **HTML**: losse `.html`-bestanden per pagina (zie hieronder). Taal: Nederlands (`lang="nl"`).
- **CSS**: één stylesheet [css/style.css](css/style.css) met CSS-variabelen (kleuren, radius, schaduwen, containerbreedte) bovenaan in `:root`. Geen externe CSS-frameworks of CDN's — bewust voor performance (systeem-fontstack i.p.v. Google Fonts).
- **JavaScript**: één klein bestand [js/main.js](js/main.js), zonder dependencies. Regelt alleen:
  - het openen/sluiten van het mobiele navigatiemenu (hamburgerknop);
  - het automatisch invullen van het jaartal in de footer (`#current-year`).
- **Analytics**: Google Analytics 4 (tag `G-4FBDWJ1TWJ`) laadt **pas na opt-in toestemming** via de cookiebanner. De banner staat onderaan elke pagina (`<section id="consent-banner">`), de logica in [js/consent.js](js/consent.js) (Global Privacy Control telt als weigering; Do Not Track geeft alleen een opmerking in de banner). "Cookie-instellingen" in de footer opent de banner opnieuw; details staan op [privacy.html](privacy.html). GA laadt alleen op het domein `aannemersbedrijf-fennis.nl`, dus lokaal testen stuurt niets naar Google. **Verandert de tracking, werk dan [privacy.html](privacy.html) bij en verhoog `VERSION` in `js/consent.js`**, zodat bezoekers opnieuw toestemming geven. Zet nooit meer het gtag-snippet direct in de `<head>`.
- **Iconen/afbeeldingen**: [assets/images/logo.svg](assets/images/logo.svg) en [assets/images/favicon.svg](assets/images/favicon.svg) zijn eigen, simpele SVG's (monogram). Er zijn bewust géén foto's van de oude site overgenomen (auteursrecht/hotlinking vermijden). Echte projectfoto's worden ook als CSS `background-image`-banner ingezet (`.hero`, `.services-section` in [css/style.css](css/style.css)) — zie punt 5 voor de aandachtspunten.
- **SEO / vindbaarheid**:
  - [robots.txt](robots.txt) en [sitemap.xml](sitemap.xml) voor zoekmachines.
  - [llms.txt](llms.txt) volgens de llmstxt.org-conventie, een korte samenvatting voor AI-assistenten/LLM's.
  - Op elke pagina: JSON-LD structured data (`GeneralContractor`/`LocalBusiness`), Open Graph-meta, canonical URL. Op [index.html](index.html) en [contact.html](contact.html) bevat de structured data ook een `aggregateRating` (Google-beoordeling, zie punt 3). Bewust géén Twitter Card-tags of Facebook/LinkedIn-specifieke markup.
  - Naast de WhatsApp-link (`wa.me`) staat er nu ook een link naar het Google Bedrijfsprofiel (reviews) in de footer van elke pagina en op [contact.html](contact.html);
- **Overig**: [site.webmanifest](site.webmanifest) (PWA-manifest voor iconen/themakleur), [404.html](404.html) als foutpagina (met dezelfde header/footer als de overige pagina's).

## 2. Paginastructuur

| Pagina | Inhoud |
|---|---|
| [index.html](index.html) | Homepage: introductie, diensten in het kort, werkwijze, FAQ |
| [diensten.html](diensten.html) | Volledig overzicht van alle bouw- en verbouwdiensten, met per dienst een CTA-link naar [contact.html](contact.html) |
| [projecten.html](projecten.html) | Projectcategorieën / voorbeelden van uitgevoerd werk |
| [over-ons.html](over-ons.html) | Bedrijfsgeschiedenis (sinds 1963, inclusief de omzetting naar B.V. in 2026) |
| [privacy.html](privacy.html) | Privacyverklaring en cookie-uitleg (Google Analytics, hosting, Google Maps, contact via mail/WhatsApp) |
| [contact.html](contact.html) | Adres, telefoon, e-mail, openingstijden, Google-reviewlink en kaart (geen contactformulier, alleen directe contactgegevens) |
| [404.html](404.html) | Foutpagina bij niet-bestaande URL's |

⚠️ **Belangrijk**: er is **geen templating-systeem**. De `<header>` (navigatie) en `<footer>` staan letterlijk gedupliceerd in élk HTML-bestand. Wijzig je het menu, de contactgegevens of de footer, dan moet dat **handmatig in elk bestand** worden aangepast. Zoek bijvoorbeeld met een globale zoekopdracht naar het te wijzigen stukje tekst om geen pagina te missen.

## 3. Bedrijfsgegevens die op de site staan

- Naam: Fennis Bouw- en Aannemersbedrijf B.V. (rechtsvorm: besloten vennootschap)
- Adres: Rozenstraat 82, 1214 BW Hilversum
- Telefoon: 06-53671191
- E-mail: fennisaannemersbedrijf@gmail.com
- Openingstijden: ma&ndash;vr 07:30&ndash;17:00 (zie footer op elke pagina en [contact.html](contact.html))
- Opgericht: 28-01-1963 door F.M. Fennis (destijds eenmanszaak); vanaf 1995 VOF; eigenaar/directeur sinds 2005: Rolf Fennis; in 2026 omgezet naar besloten vennootschap (B.V.) — zie de tijdlijn op [over-ons.html](over-ons.html)
- Lidmaatschap: Bouwend Nederland
- Werkgebied: Hilversum en omgeving (Gooi)
- Google Bedrijfsprofiel: `https://share.google/nWJnzld6kABxqizoN` (5,0 sterren, 4 reviews op moment van schrijven). Link staat in de footer van elke pagina en op [contact.html](contact.html); rating is verwerkt als `aggregateRating` in de JSON-LD op [index.html](index.html) en [contact.html](contact.html). **Bij een nieuwe/gewijzigde rating**: werk de `aggregateRating`-waarden en de zichtbare sterren-badge op de homepage bij.

De volledige bedrijfsnaam "Fennis Bouw- en Aannemersbedrijf B.V." komt bewust op meerdere plekken voor: de footer op elke pagina, de JSON-LD blokken (`name`/`legalName`) in de `<head>`, `site.webmanifest` en [llms.txt](llms.txt). Paginatitels en `og:title` gebruiken de kortere merknaam "Fennis Aannemersbedrijf" i.v.m. SEO-titellengte. **Bij wijziging van adres, telefoon of e-mail: pas alle plekken aan** (zichtbare tekst, JSON-LD op elke pagina, llms.txt).

ℹ️ De testimonials-sectie op [index.html](index.html) is momenteel verborgen (`hidden`-attribuut). Om hem te activeren met echte klantreviews: verwijder `hidden` van de `<section>`, vervang de drie placeholder-citaten door echte tekst en verwijder de `<span class="testimonial-placeholder">`-labels.

## 4. Lokaal bekijken / testen

Er is geen build-stap nodig. Open `index.html` direct in een browser, of start voor correcte relatieve paden een simpele lokale server vanuit de projectmap, bijvoorbeeld:

```powershell
# Python (indien geïnstalleerd)
python -m http.server 8000

# of met Node.js (npx, geen installatie nodig)
npx serve .
```

Bezoek daarna `http://localhost:8000`.

## 5. Veelvoorkomende onderhoudstaken

### Tekst/inhoud aanpassen
Zoek de betreffende sectie in het HTML-bestand van de pagina en pas de tekst aan. Er is geen CMS — alle content staat direct in de HTML.

### Navigatie of footer wijzigen
Pas de wijziging toe in **elk** HTML-bestand (header en footer komen in alle 7 pagina's identiek voor). Gebruik zoeken-en-vervangen over alle bestanden om niets te missen.

### Nieuwe pagina toevoegen
1. Kopieer een bestaande pagina (bijv. `contact.html`) als basis voor consistente `<head>`, header en footer.
2. Pas `<title>`, meta-description, canonical URL, OG-tags en JSON-LD aan.
3. Voeg een link naar de nieuwe pagina toe in de navigatie van **alle** pagina's (header) en indien relevant de footer.
4. Voeg de pagina toe aan [sitemap.xml](sitemap.xml) en eventueel [llms.txt](llms.txt).

### Stijl/opmaak aanpassen
Alle styling staat in [css/style.css](css/style.css). Kleuren, afstanden en dergelijke via de CSS-variabelen in `:root` aanpassen werkt site-breed door; sectie-specifieke classes staan verderop in het bestand.

### Afbeeldingen toevoegen/vervangen
Plaats bestanden in `assets/images/`. Gebruik gecomprimeerde formaten (WebP of JPG voor foto's, SVG voor iconen; JPG voor `og:image`), en voeg `width`/`height` en een beschrijvende `alt`-tekst toe.

Bij echte projectfoto's (`assets/images/kozijn/`, `assets/images/verbouwing/`, e.d.): voer na `npm install` eerst `npm run images:strip` (verwijdert EXIF/XMP/IPTC: locatie, toestel, datum) en `npm run images:optimize` (WebP, max. 1920px breed) uit. `npm run check:images` draait ook in CI en laat een pull request falen zolang een foto nog zulke metadata bevat. Bekijk de foto daarnaast zelf op huisnummers, straatnamen, kentekens, leesbare documenten en gezichten van klanten of buren. Zie [scripts/README.md](scripts/README.md).

**Foto als sectie-achtergrond** (zoals `.hero` of `.services-section` in [css/style.css](css/style.css)): dit is een CSS `background-image` met donkere overlay, geen `<img>`. Staat de sectie boven de vouw, voeg dan een `<link rel="preload" as="image" href="...">` toe in de `<head>` — de preload-scanner ziet CSS-achtergronden anders niet.

### SEO-bestanden actueel houden
Bij toevoegen/verwijderen van pagina's: werk [sitemap.xml](sitemap.xml) bij. Bij grote inhoudelijke wijzigingen (diensten, bedrijfsgegevens): werk ook [llms.txt](llms.txt) en de JSON-LD-blokken bij.

### Lighthouse-controle (CI)

Bij elke pull request draait [.github/workflows/site-checks.yml](.github/workflows/site-checks.yml) Lighthouse CI op alle pagina's (3 runs per pagina, mobiel). De drempels staan in [lighthouserc.json](lighthouserc.json): performance minimaal 0,8, toegankelijkheid en SEO minimaal 0,95, best practices minimaal 0,9. Haalt een pagina dat niet, dan faalt de check; de volledige rapporten staan als artifact `lighthouse-reports` bij de workflow-run. Voeg een nieuwe pagina ook toe aan de `url`-lijst in `lighthouserc.json`.

Lokaal draaien (Node.js nodig; op Windows met Edge in plaats van Chrome):

```powershell
$env:CHROME_PATH = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
npx --yes @lhci/cli@0.17.x autorun --config=lighthouserc.json
```

### SonarQube Cloud (CI)

Bij elke pull request en elke push naar `main` analyseert [.github/workflows/sonarqube.yml](.github/workflows/sonarqube.yml) de HTML, CSS en JavaScript met SonarQube Cloud, in dezelfde organisatie (`wouterfennis`) als TimeForCode en de blog. De instellingen staan in [sonar-project.properties](sonar-project.properties). De workflow heeft het repository-secret `SONAR_TOKEN` nodig, en Automatic Analysis moet voor het project in SonarQube Cloud uit staan.

## 6. Publiceren / deployen

Dit is een volledig statische site: alle bestanden kunnen direct naar elke statische hosting (bijv. gewone webhosting, Netlify, GitHub Pages, Vercel static) gekopieerd worden. Er is geen build- of deploy-script aanwezig (alleen de Lighthouse-controle hierboven, die niets publiceert) — controleer bij het opzetten van hosting wel of het definitieve domein overeenkomt met de canonical/OG-URL's (zie punt 3).

## 7. Wat je NIET moet doen

- Geen foto's van de oude/originele website (aannemersbedrijf-fennis.nl) hergebruiken zonder toestemming (copyright/hotlinking-risico).
- Geen build-tools, frameworks of CDN-afhankelijkheden introduceren zonder overleg — de site is bewust lichtgewicht en dependency-vrij gehouden.
