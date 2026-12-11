# Agentenklas

> **Finale versie labs106 — Agentenzaal gepubliceerd in 37 talen. Android getest in specifiek veldwerk, niet volledig gevalideerd.**

[pt](README.md) · [gn](README.gn.md) · [en](README.en.md) · [es](README.es.md) · [fr](README.fr.md) · [ar](README.ar.md) · [da](README.da.md) · [de](README.de.md) · [zh](README.zh.md) · [ja](README.ja.md) · [ru](README.ru.md) · [sl](README.sl.md) · [uk](README.uk.md) · [az](README.az.md) · [it](README.it.md) · [rm](README.rm.md) · [fa](README.fa.md) · [af](README.af.md) · [zu](README.zu.md) · [xh](README.xh.md) · [id](README.id.md) · [eo](README.eo.md) · [sv](README.sv.md) · [ga](README.ga.md) · [jv](README.jv.md) · [zh-TW](README.zh-TW.md) · [hi](README.hi.md) · [ko](README.ko.md) · [tr](README.tr.md) · [vi](README.vi.md) · [th](README.th.md) · [pl](README.pl.md) · [nl](README.nl.md) · [he](README.he.md) · [tup](README.tup.md) · [sux](README.sux.md) · [ms](README.ms.md)

**AI-school in de browser: de goedkope lost het eenvoudige op, de sterke traint de zwakke op jouw inhoud. Bespaart je tokens.**

AGPL-3.0-or-later-licentie · 37 talen · versie labs106 · open source

## [▶ Nu gebruiken](https://gucras0.github.io/sala-de-agentes/)

1. Schrijf de taak of voeg boeken toe.
2. Plak je AI-sleutel (optioneel — hij blijft alleen in dit tabblad).
3. Verstuur en zie het antwoord; rapport, examen en afstuderen staan bij Meer opties.

| Platform | Hoe te gebruiken |
|---|---|
| Web, Android en iOS | In de browser, zonder te installeren |
| Linux | `.deb` — Synaptic/apt ([linux/README.md](linux/README.md)) |
| openSUSE/Fedora | `.rpm` — zypper ([opensuse/README.md](opensuse/README.md)) |
| Windows | `.zip` ([windows/README.md](windows/README.md)) |
| macOS | `.app` ([macos/README.md](macos/README.md)) |
| TempleOS | Buiten: het heeft geen netwerk |

Download voor de computer: Linux .deb (Synaptic/apt) · openSUSE/Fedora .rpm · Windows .zip · macOS .app — details in [desktop/README.md](desktop/README.md). Android/iOS: gebruik in de browser, zonder te installeren.

Software klaar. Community: test het en vertel wat er kapotging (apparaat + stap waar het stopte). Doneer op Patreon: https://www.patreon.com/c/rubikscubehumanrights — de AI kost twee piano's per maand. 🎵 Rubik's Cube Human Rights

[Volledige documentatie](docs/README.md) · [Zie de AI's opnieuw in Minecraft](https://gucras0.github.io/sala-de-agentes/minecraft/replay.html?play=1) · [Doneer op Patreon](https://www.patreon.com/c/rubikscubehumanrights) · [Rubik's Cube Human Rights](https://humanrights.bio.link/)

## De pitch

Elk jaar bereiken duizenden RPG-boeken, manga en games nooit de mensen die ervan zouden houden — niet omdat niemand ze wil, maar omdat vertalen traag, duur en achter uitgevers opgesloten is. Een kind in Brazilië, een Guarani-spreker aan de grens, een fan in Taiwan: ze wachten jaren, of voor altijd.

Wij bouwden de uitweg. **Rubik's Cube Human Rights Translator** draait helemaal in je browser — geen installatie, geen aanmelding, geen server die je boek leest. Upload de PDF, plak je eigen AI-sleutel, kies elke taal op aarde, druk op één knop. Er komt het boek in de andere taal uit, pagina voor pagina opgemaakt, origineel formaat, beelden op hun plaats, klaar om te printen. Manga behoudt zijn tekstballonnen en klanknabootsingen. Ondertitels behouden hun tijden. Een hele bibliotheek vertaalt in een wachtrij terwijl je slaapt.

En hij verzint niets: je woordenlijst en referentieboeken regeren elke term, gecontroleerd van kaft tot index, met lokale correcties voordat er ook maar één extra AI-aanroep wordt uitgegeven. 37 interfacetalen — Guarani tweede, Hebreeuws en Arabisch van rechts naar links, Tupi en Sumerisch inbegrepen. Android, iOS, Linux, Windows, macOS. AGPL-3.0-or-later open source.

Ernaast de **Agentenklas**: meerdere AI's in één kamer, de goedkope doet het eenvoudige werk, de sterke traint de zwakke op jouw inhoud — rapport, examen, diploma — zelfs Minecraft spelend op de achtergrond, werelden bouwend die je boek citeren.

Dit is geen startup-demo. Het is af, getest, gepubliceerd en al in handen van de gemeenschap, met jazz van de band Rubik's Cube Human Rights eronder. Taal is oude dominantie. PDF erin, boek eruit — om te printen en het kolonialisme onder ogen te zien.

De AI kost twee piano's per maand. Help ons hem aan het spelen te houden: https://www.patreon.com/c/rubikscubehumanrights

Ik maakte deze vertaler zodat niemand gewurgd hoefde te worden voor een boekvertaling. Het overkwam mij in 2009. Het kan jou overkomen.

<details>
<summary>Details: hoe het werkt, de achtergrondwedstrijd, roadmap en credits</summary>

📚 Boeken toevoegen · Begeleide volgende opties: 🎓 Oefen met deze boeken · ❓ Vraag over de boeken · 📝 Toets over de boeken (PDF · CBZ/ZIP · TXT · MD · JSON · CSV · SRT/VTT/ASS)

AI-speeltuin in Meer opties: experimenten van maristenpedagogiek (aanwezigheid, eenvoud, familiegeest, liefde voor werk) en constructivisme (leren door te doen, voorspellen-uitleggen-controleren, fout wordt les), zonder band met een maristeninstelling.

## Hoe het werkt

Plak een of meer AI-sleutels, van verschillende bedrijven als je wilt. Het lokaal herkent het bedrijf aan het formaat van de sleutel, en de sleutel blijft alleen in dit tabblad — sluit het en hij is weg. Zonder sleutel werkt het ook: je krijgt een kant-en-klare prompt om te kopiëren en in elke AI te plakken die je wilt.

Schrijf de taak, of upload je boeken en vraag op basis daarvan. Het lokaal meet de moeilijkheid hier op je apparaat, zonder AI te verbruiken: eenvoudig gaat naar de goedkope, moeilijk naar de sterke. Als er een faalt of te kort antwoordt, neemt de volgende het zelf over — je betaalt alleen voor wat nodig was.

Op school traint de ene AI de andere op jouw inhoud: de sterke corrigeert de zwakke, zegt precies wat die goed deed (specifieke positieve versterking, geen lege lof) en waar die struikelde. De zwakke leert jouw onderwerp en begint zelf op te lossen. Het rapport toont wie het meest goed heeft, het examen test het, het schrift bewaart het geleerde en een goed cijfer wordt afstuderen.

## Je API-sleutels

Slechts één veld, één sleutel tegelijk: het bedrijf wordt herkend aan het formaat van de sleutel. Een andere sleutel plakken voegt een ander bedrijf toe. Watson opent het Project ID-veld; Cloudflare opent de Account ID. De sleutel blijft alleen in dit tabblad, wordt nooit opgeslagen of naar ons gestuurd; de taak gaat rechtstreeks van je browser naar de gekozen AI en statistieken blijven op het apparaat.

- Muziek: Rubik's Cube Human Rights
- Patreon: https://www.patreon.com/c/rubikscubehumanrights
- https://humanrights.bio.link/

Een project van Rubik's Cube Human Rights. Open source.

## De achtergrondwedstrijd, uitgelegd

- **IA Labs begint OFF:** bij elke opening is het experimentele uit, ook als je de API plakt. Zet je ON/OFF aan, dan loopt de wedstrijd achter de interface en tilt de voortgang van de taak het werk laag voor laag op.
- **Boek in de wedstrijd:** met een toegevoegd boek (of een op het apparaat bewaard) citeert elke laag een stuk ervan, zodat kijkers zien wat de agenten begrepen. Zonder boek opent de wereld zich vrij en langzaam.
- **Ze bouwen en praten:** een gebouw, wereld of monument rijst op met positieve bekrachtiging bij elke laag; tussen het ene deel en het volgende praten ze met lichte humor. Het is lokale enscenering: geen extra AI-oproep en geen kosten voor je sleutel. Elke AI zegt telkens wanneer hij spreekt zijn unieke sessiecode.
- **Camera en feedback:** filmshots, baan, kraan, close-up, bovenaanzicht, isometrisch overzicht en vlieg; kijkers geven 💚/👎 en de bekrachtigde shot verschijnt vaker in de volgende herhalingen, alleen op dit apparaat.
- **Opgeslagen herhalingen:** maximaal 20 eerdere sessies blijven op het apparaat, zonder duplicaten, om de JSON opnieuw te downloaden; het wissen van de sitegegevens verwijdert de herhalingen.
- **MP4 en YouTube:** wanneer het klaar is, downloadt het automatisch de sessie als JSON en de timelapse als MP4 (als de browser alleen WebM kent, zegt de bestandsnaam WebM), met titel, beschrijving en tags klaar; uploaden naar YouTube kan alleen naar je eigen account, de sleutel komt nooit in het bestand, en controleer de boekpassages in de sessie voordat je deelt.

## Eerlijke beperkingen en hoe te testen

Site ?v=labs106, 37 talen. Software klaar voor de community om te testen: de pakketten op een echte machine installeren en met een echte sleutel op Android testen is nog communitytest — kapot, open een ticket met apparaat + stap waar het stopte. Losse pakketten, geen APT/OBS-repository en geen Windows/Apple-handtekening. Android/iOS: in de browser, zonder te installeren. TempleOS bleef buiten: het heeft geen netwerk.

## Roadmap

- [x] Fase 1/4 ✓ KISS · PDF/manga/ondertitels · woordenlijst
- [x] Fase 2/4 ✓ opmaak/druk · bulk · bibliotheek
- [x] Fase 3/4 ✓ agentenschool · Leren · SRD
- [x] Fase 4/4 ✓ IA Labs voxel/Golly/Minetester · 37 talen
- [x] Fase 5 ✓ guerrilla: rotatie · patch · hygiëne · kalibratie
- [x] Fase 6 ✓ offline · tabellen · kern · omslag · beoordelaar · cognaten

- [x] EleutherAI Minetester (RL · Minetest): https://blog.eleuther.ai/minetester-intro/ — reward relay · lockstep · headless replay (IA Labs, OFF)

- [x] Begeleide school KISS: taak, optionele sleutel, antwoord; de rest onder Meer opties
- [x] API's met de eigen sleutel van de persoon, alleen in het tabblad; makkelijk voor de goedkope, moeilijk voor de sterke, automatische escalatie
- [x] De ene AI traint de andere met de inhoud van de persoon: rapport, toets, schrift, diploma-uitreiking, positieve bekrachtiging
- [x] Playground maristenpedagogiek + constructivisme, lessjablonen, geciteerde bronnen (inclusief Koreaanse artikelen)
- [x] Begeleide boeken: toevoegen, trainen, vragen, toets; bibliotheek en statistieken alleen op het apparaat
- [x] **IA Labs begint OFF:** bij elke opening is het experimentele uit, ook als je de API plakt. Zet je ON/OFF aan, dan loopt de wedstrijd achter de interface en tilt de voortgang van de taak het werk laag voor laag op. · MP4
- [x] Minecraft/Minetest: kamers, camera, gezamenlijk boekwerk, herhaling met Twitch-menu en chat
- [x] 37 talen, Guarani als tweede; bandmuziek; offline PWA
- [x] Lichte Forma-achtige voxel ON/OFF: IA Labs OFF bij elke opening; aangezet is elke API een speelster met gebruikerscode en unieke persoonlijkheid, zijpaneel ijlt vanuit het boek
- [x] Wedstrijddagboeken: speeltijd per API en haar persoonlijkheid, per dag opgeteld en alleen op apparaat bewaard
- [x] Zwevende bel 💬 met streaming van subjectiverende AI's; wetenschappelijke referenties en FOSS uitgelegd in roadmap
- [x] API's als Minecraft-streamers, stream-uit-knop, Adamastor-voorbeeld (Camões, publiek domein)
- [x] API-hash creëert de wereld (provider+code, nooit de sleutel) · upload leraarparameters (JSON/sleutel=waarde)
- [x] 🧪 IA Labs — donate for more · Fase Geestelijke Gezondheid Ziekenhuis van de API's (rechterbovenhoek), experimenteel OFF bij elke opening; Meer in de bel met voorbeelden van gratis API's (Gemini, Groq, OpenRouter, NVIDIA, Mistral — controleer de limiet, sleutel alleen in het tabblad)
- [ ] Testen met een echte sleutel op de Android van de community en tickets oplossen
- [ ] Nieuwe functie alleen als de community er in de test om vraagt

</details>

## 🙏 Dank aan de geraadpleegde AI's

- Muse (Meta)
- Gemini · Google AI (Google)
- Claude (Anthropic)
- ChatGPT (OpenAI)
- NVIDIA AI (NVIDIA)
- Grok (xAI)
- Qwen (Alibaba)
<!-- labs106-i18n -->
## 💬 Kamer van de dames — labs106

[chat.html](https://gucras0.github.io/sala-de-agentes/chat.html) · [📖 Google-handleiding — gratis sleutel en hele Kamer, stap voor stap op telefoon](docs/i18n/nl.md) · [CHANGELOG.nl.md](CHANGELOG.nl.md)

1. 🔑 1. Mijn API's zetten
2. ✍️ 2. Het onderwerp schrijven
3. ▶ Open de kamer: zij praten alleen
4. 📋 Kopieer logboek om bij Muse te plakken
