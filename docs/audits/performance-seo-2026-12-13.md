# Performance- en SEO-controle — 13 december 2026

## Uitgangspunt en scope

De schone werkboom stond op `cc9e0c6` (Added FAUX project). De uitgangsbuild leverde dezelfde primaire JS/CSS- en homepagebundle op als de publieke website (`index-BJWhYbxt.js`, `index-DlY4upbx.css`, `HomePage-BtXISTQS.js`). De opruiming is dus beoordeeld tegen de huidige online implementatie.

Gecontroleerd: de importketen vanaf `src/main.tsx`, de beschikbare lokale assets, publieke project- en blogdata, de 32 geconfigureerde routes, productiebuild, technische SEO en de bestaande blog-/projectcontroles. Geen teksten, vertalingen, titels, beschrijvingen of backendinhoud gewijzigd. Geen deployment uitgevoerd.

## Blogbeelden

De galerij en artikelhero gebruikten rechtstreeks de originele uploads, zonder responsive varianten. Er zijn 51 media-items over drie gepubliceerde blogartikelen. De frontend vraagt nu Cloudinary WebP-varianten met automatische kwaliteit en een maximale breedte op. De hero krijgt 640/960/1280/1920/2400px-kandidaten, de galerij 480/800/1200/1600px. De browser kiest op basis van schermbreedte en pixeldichtheid. De originele uploads blijven beschikbaar in de backend. GIF, SVG en externe beeldhosts blijven ongewijzigd.

De hero behoudt hoge laadprioriteit; galerijbeelden blijven lazy geladen. Blogvideo’s gebruiken `preload="none"`, zodat ze niet vooraf met afbeeldingen concurreren. Dit geldt ook voor de gedeelde mediagalerij in beheer; het opslaan van media blijft ongewijzigd.

Metingen: oorspronkelijke bestandsgrootte via HTTP HEAD, geoptimaliseerde bestandsgrootte via GET van de daadwerkelijk gebruikte WebP-transformatie. Hero op 1920px, galerij op 800px. Alle zes varianten gaven HTTP 200 en `image/webp` terug.

| Artikel | Beeld | Origineel | WebP-variant | Minder data |
| --- | --- | ---: | ---: | ---: |
| de-ethische-vervuiler-290ca405 | hero | 80,747 bytes | 10,650 bytes | 86.8% |
| de-ethische-vervuiler-290ca405 | gallery | 2,514,144 bytes | 33,094 bytes | 98.7% |
| passieproject-7a2079d0 | hero | 4,563,393 bytes | 218,728 bytes | 95.2% |
| passieproject-7a2079d0 | gallery | 8,047,462 bytes | 118,476 bytes | 98.5% |
| portfolio-website-7a207477 | hero | 9,565,911 bytes | 97,444 bytes | 99.0% |
| portfolio-website-7a207477 | gallery | 130,960 bytes | 20,098 bytes | 84.7% |

Voor deze zes voorbeelden samen: 24,902,617 → 498,490 bytes (98.0% minder data). Dit zijn bestandsgroottes, geen voorspelling van de totale paginalaadtijd. Hogere pixeldichtheden kunnen grotere varianten kiezen. Nieuwe Cloudinary-varianten kunnen bij de eerste aanvraag generatietijd vragen.

De lokale hero van het artikel Portfolio Website is in Chrome visueel gecontroleerd en laadt correct. De verdere visuele galerijcontrole is niet afgerond omdat de gebruiker Chrome zelf bediende. Er is geen Lighthouse/PageSpeed- of CrUX-score gemeten; de technische SEO-audit is geen vervanging voor zo’n score.

## Opruiming

- Negen aantoonbaar ongebruikte assets uit de oude Kaai-uitwerking verwijderd: 107,192 bytes. Geen referenties in broncode, stylesheets of actuele backenddata.
- Oude styling voor `.not-found-project__logo` en `.about-skills__portrait--color` verwijderd. De gedeelde menu-animatieregels blijven behouden.
- De gebruikte Kaai-teamfoto vervangen door WebP: 1.389.212 → 125.986 bytes (90,9% minder). De afmetingen 1339 × 1088 en transparantie blijven behouden. De component verwijst nu naar WebP; de oude PNG is verwijderd.
- Alle bronmodules zijn bereikbaar vanaf de applicatie-entry; `vite-env.d.ts` is noodzakelijke typeconfiguratie. Er zijn geen volledige componenten blind verwijderd.
- Alle project-detailvarianten worden gebruikt in galerijen, aanbevelingen of beweging. Dynamische assetnamen zijn meegenomen; covers en videoposters die alleen via sjablonen worden aangesproken zijn behouden.

Verwijderde ongebruikte bestanden:

- `public/assets/kaai/arrow_forward_24dp_E3E3E3_FILL0_wght400_GRAD0_opsz24.webp`
- `public/assets/kaai/code_xml_24dp_E3E3E3_FILL0_wght400_GRAD0_opsz24.webp`
- `public/assets/kaai/logoKaai.webp`
- `public/assets/kaai/deployed_code_24dp_E3E3E3_FILL0_wght400_GRAD0_opsz24.webp`
- `public/assets/kaai/motion_blur_24dp_E3E3E3_FILL0_wght400_GRAD0_opsz24.webp`
- `public/assets/kaai/visibility_24dp_E3E3E3_FILL0_wght400_GRAD0_opsz24.webp`
- `public/assets/kaai/design_services_24dp_E3E3E3_FILL0_wght400_GRAD0_opsz24.webp`
- `public/assets/kaai/background.webp`
- `public/assets/kaai/camera_24dp_E3E3E3_FILL0_wght400_GRAD0_opsz24.webp`

## Technische SEO en regressiecontroles

- Alle 32 geconfigureerde online routes: HTTP 200, verwachte canonical, title en JSON-LD aanwezig. Dit omvat 31 indexeerbare routes en de beheerroute.
- Productie-SEO-audit geslaagd: 31 indexeerbare routes, vier aliases en 31 sitemap-URL’s. Controleert onder meer unieke titels/beschrijvingen, canonical, Open Graph, robots/googlebot, geldige JSON-LD, statische projectroutes, sitemap, crawl-links en lokale HTML-assetreferenties.
- `npm run build`: geslaagd, inclusief TypeScript en SEO-audit.
- TypeScript met `--noUnusedLocals --noUnusedParameters`: geslaagd.
- `npm run check:blog`: geslaagd, inclusief nieuwe responsive-beeldencontrole en bestaande opslag-/mediavolgordecontroles.
- Projectchecks: 60 renders in drie talen, tien unieke hall-of-fame-projecten, fallback/aliases en 35 reveal-layoutscenario’s geslaagd.
- Alle zes lokale URL-referenties in de gegenereerde CSS bestaan; geen ontbrekende stylesheet-assets.
- Primaire JS-bundle blijft ongeveer 128,05 kB gzip; primaire CSS daalt van 27,04 naar 26,97 kB gzip. De grootste winst zit in de beeldtransfers, niet in de bundelgrootte.

De wijzigingen staan lokaal en zijn nog niet online gepubliceerd. Een nieuwe meting na deployment is nodig voor echte gebruikersprestaties en eventuele Lighthouse-scores.
