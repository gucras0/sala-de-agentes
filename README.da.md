# Agenternes klasseværelse

> **Endelig version labs112 — Sala de Agentes udgivet på 37 sprog. Android testet på et specifikt område, ikke fuldt valideret.**

[pt](README.md) · [gn](README.gn.md) · [en](README.en.md) · [es](README.es.md) · [fr](README.fr.md) · [ar](README.ar.md) · [da](README.da.md) · [de](README.de.md) · [zh](README.zh.md) · [ja](README.ja.md) · [ru](README.ru.md) · [sl](README.sl.md) · [uk](README.uk.md) · [az](README.az.md) · [it](README.it.md) · [rm](README.rm.md) · [fa](README.fa.md) · [af](README.af.md) · [zu](README.zu.md) · [xh](README.xh.md) · [id](README.id.md) · [eo](README.eo.md) · [sv](README.sv.md) · [ga](README.ga.md) · [jv](README.jv.md) · [zh-TW](README.zh-TW.md) · [hi](README.hi.md) · [ko](README.ko.md) · [tr](README.tr.md) · [vi](README.vi.md) · [th](README.th.md) · [pl](README.pl.md) · [nl](README.nl.md) · [he](README.he.md) · [tup](README.tup.md) · [sux](README.sux.md) · [ms](README.ms.md)

**AI-skole i browseren: den billige klarer det enkle, den stærke træner den svage i dit indhold. Sparer dine tokens.**

AGPL-3.0-or-later-licens · 37 sprog · version labs112 · åben kildekode

## [▶ Brug den nu](https://gucras0.github.io/sala-de-agentes/)

1. Skriv opgaven, eller tilføj bøger.
2. Indsæt din AI-nøgle (valgfri — den bliver kun i denne fane).
3. Send og se svaret; karakterbog, prøve og dimission ligger i Flere indstillinger.

| Platform | Sådan bruges den |
|---|---|
| Web, Android og iOS | I browseren, ingen installation |
| Linux | `.deb` — Synaptic/apt ([linux/README.md](linux/README.md)) |
| openSUSE/Fedora | `.rpm` — zypper ([opensuse/README.md](opensuse/README.md)) |
| Windows | `.zip` ([windows/README.md](windows/README.md)) |
| macOS | `.app` ([macos/README.md](macos/README.md)) |
| TempleOS | Ude: det har intet netværk |

Download til computeren: Linux .deb (Synaptic/apt) · openSUSE/Fedora .rpm · Windows .zip · macOS .app — detaljer i [desktop/README.md](desktop/README.md). Android/iOS: brug i browseren, ingen installation.

Færdig software. Fællesskab: test den og fortæl, hvad der gik i stykker (enhed + trinnet, hvor den stoppede). Donér på Patreon: https://www.patreon.com/c/rubikscubehumanrights — AI'en koster to klaverer om måneden. 🎵 Rubik's Cube Human Rights

[Fuld dokumentation](docs/README.md) · [Se AI'erne igen i Minecraft](https://gucras0.github.io/sala-de-agentes/minecraft/replay.html?play=1) · [Donér på Patreon](https://www.patreon.com/c/rubikscubehumanrights) · [Rubik's Cube Human Rights](https://humanrights.bio.link/)

## Præsentationen

Hvert år når tusindvis af RPG-bøger, manga og spil aldrig frem til de mennesker, der ville elske dem — ikke fordi ingen vil have dem, men fordi oversættelse er langsom, dyr og låst inde bag forlag. Et barn i Brasilien, en guarani-talende ved grænsen, en fan i Taiwan: de venter i årevis, eller for evigt.

Vi byggede udvejen. **Rubik's Cube Human Rights Translator** kører helt i din browser — ingen installation, ingen tilmelding, ingen server, der læser din bog. Upload PDF'en, indsæt din egen AI-nøgle, vælg et hvilket som helst sprog på Jorden, tryk på én knap. Ud kommer bogen på det andet sprog, sat op side for side, original størrelse, billeder på plads, klar til at trykke. Manga beholder sine talebobler og lydeffekter. Undertekster beholder deres tider. Et helt bibliotek oversættes i en kø, mens du sover.

Og den finder ikke på: din ordliste og dine opslagsbøger styrer hvert eneste begreb, revideret fra omslag til register, med lokale rettelser, før et eneste ekstra AI-kald bruges. 37 grænsefladesprog — guarani som nummer to, hebraisk og arabisk fra højre mod venstre, tupi og sumerisk med. Android, iOS, Linux, Windows, macOS. AGPL-3.0-or-later open source.

Ved siden af den, **Agenternes klasseværelse**: flere AI'er i ét rum, den billige laver det simple arbejde, den stærke træner den svage på dit indhold — karakterbog, eksamen, afslutning — endda mens den spiller Minecraft i baggrunden og bygger verdener, der citerer din bog.

Dette er ikke en startup-demo. Det er færdigt, testet, udgivet og allerede i fællesskabets hænder, med jazz fra bandet Rubik's Cube Human Rights nedenunder. Sprog er gammel dominans. PDF ind, bog ud — til at trykke og møde kolonialismen.

AI'en koster to klaverer om måneden. Hjælp os med at holde den spillende: https://www.patreon.com/c/rubikscubehumanrights

Jeg lavede denne oversætter, så ingen skulle kvæles for en bogoversættelse. Det skete for mig i 2009. Det kan ske for dig.

<details>
<summary>Detaljer: sådan virker det, baggrundskampen, roadmap og kreditter</summary>

📚 Tilføj bøger · Guidede næste valg: 🎓 Træn med disse bøger · ❓ Spørg om bøgerne · 📝 Prøve i bøgerne (PDF · CBZ/ZIP · TXT · MD · JSON · CSV · SRT/VTT/ASS)

AI-legeplads i Flere muligheder: eksperimenter med maristisk pædagogik (nærvær, enkelhed, familieånd, kærlighed til arbejdet) og konstruktivisme (læring gennem handling, forudsig-forklar-tjek, fejl bliver til en lektion), uden tilknytning til en maristisk institution.

## Sådan virker det

Indsæt én eller flere AI-nøgler, fra forskellige firmaer, hvis du vil. Klassen genkender firmaet på nøglens format, og nøglen bliver kun i denne fane — luk den, så er den væk. Uden nøgle virker det også: du får en færdig prompt at kopiere og sætte ind i den AI, du vil.

Skriv opgaven, eller upload dine bøger og spørg oven på dem. Klassen måler sværhedsgraden her på din enhed, uden at bruge AI: det enkle går til den billige, det svære til den stærke. Hvis én fejler eller svarer for kort, tager den næste over — du betaler kun for det, du havde brug for.

I skolen træner én AI en anden i dit indhold: den stærke retter den svage, siger præcis, hvad den gjorde rigtigt (specifik positiv forstærkning, ikke tom ros), og hvor den snublede. Den svage lærer dit emne og begynder at løse ting selv. Karakterbogen viser, hvem der rammer mest rigtigt, prøven tester det, hæftet gemmer det lærte, og en god karakter bliver til dimission.

## Dine API-nøgler

Kun ét felt, én nøgle ad gangen: firmaet opdages på nøglens format. Indsætter du en anden nøgle, tilføjes et andet firma. Watson åbner Project ID-feltet; Cloudflare åbner Account ID. Nøglen bliver kun i denne fane, gemmes aldrig og sendes aldrig til os; opgaven går direkte fra din browser til den valgte AI, og statistikken bliver på enheden.

- Musik: Rubik's Cube Human Rights
- Patreon: https://www.patreon.com/c/rubikscubehumanrights
- https://humanrights.bio.link/

Et projekt af Rubik's Cube Human Rights. Åben kildekode.

## Baggrundskampen, forklaret

- **IA Labs starter OFF:** ved hver åbning er det eksperimentelle slukket, også når du indsætter API'en. Tænder du ON/OFF, kører kampen bag grænsefladen, og opgavens fremskridt rejser værket lag for lag.
- **Bog i kampen:** med en tilføjet bog (eller en gemt på enheden) citerer hvert lag et stykke af den, så tilskuerne kan se, hvad agenterne forstod. Uden bog åbner verden sig frit og langsomt.
- **De bygger og taler sammen:** bygningen, verdenen eller monumentet rejser sig med positiv forstærkning ved hvert lag; mellem delene taler de sammen med let humor. Det er en lokal iscenesættelse: intet ekstra AI-kald og intet forbrug af din nøgle. Hver AI siger sin unikke sessionskode, hver gang den taler.
- **Kamera og feedback:** filmindstillinger, kredsløb, kran, nærbillede, udsigt oppefra, isometrisk overblik og flue; seerne giver 💚/👎, og den forstærkede indstilling dukker mere op i de næste genafspilninger, kun på denne enhed.
- **Gemte genafspilninger:** op til 20 tidligere sessioner bliver på enheden, uden dubletter, så du kan downloade JSON igen; sletter du webstedets data, slettes genafspilningerne.
- **MP4 og YouTube:** når det er færdigt, downloades sessionen automatisk som JSON og timelapsen som MP4 (hvis browseren kun kan WebM, siger filnavnet WebM), med titel, beskrivelse og tags klar; upload til YouTube sker kun på din konto, nøglen kommer aldrig med i filen, og tjek boguddragene i sessionen, før du deler.

## Ærlige begrænsninger og sådan tester du

Site ?v=labs112, 37 sprog. Færdig software, som fællesskabet kan teste: at installere pakkerne på en rigtig maskine og teste med en rigtig nøgle på Android er stadig fællesskabets test — går det i stykker, så åbn en ticket med enhed + trinnet, hvor den stoppede. Løse pakker, intet APT/OBS-arkiv og ingen Windows/Apple-signatur. Android/iOS: i browseren, ingen installation. TempleOS blev ude: det har intet netværk.

## Roadmap

- [x] Fase 1/4 ✓ KISS · PDF/manga/undertekster · ordliste
- [x] Fase 2/4 ✓ layout/tryk · bulk · bibliotek
- [x] Fase 3/4 ✓ agentskole · Lær · SRD
- [x] Fase 4/4 ✓ IA Labs voxel/Golly/Minetester · 37 sprog
- [x] Fase 5 ✓ guerrilla: rotation · patch · hygiejne · kalibrering
- [x] Fase 6 ✓ offline · tabeller · kerne · forside · korrekturlæser · kognater

- [x] EleutherAI Minetester (RL · Minetest): https://blog.eleuther.ai/minetester-intro/ — reward relay · lockstep · headless replay (IA Labs, OFF)

- [x] Guidet skole KISS: opgave, valgfri nøgle, svar; resten under Flere indstillinger
- [x] APIs med personens nøgle, kun i fanen; enkel til den billige, svær til den stærke, automatisk eskalering
- [x] Den ene AI træner den anden i personens indhold: karakterbog, prøve, hæfte, dimission, positiv forstærkning
- [x] Playground med maristisk pædagogik + konstruktivisme, lektionsskabeloner, citerede kilder (også koreanske artikler)
- [x] Guidede bøger: tilføj, træn, spørg, prøve; bibliotek og statistik kun på enheden
- [x] **IA Labs starter OFF:** ved hver åbning er det eksperimentelle slukket, også når du indsætter API'en. Tænder du ON/OFF, kører kampen bag grænsefladen, og opgavens fremskridt rejser værket lag for lag. · MP4
- [x] Minecraft/Minetest: rum, kamera, bogens fælles værk, replay med Twitch-menu og chat
- [x] 37 sprog, guarani som nummer to; bandets musik; PWA offline
- [x] Let Forma-agtig voxel ON/OFF: IA Labs OFF ved hver åbning; tændt er hver API en spiller med brugerkode og unik personlighed, sidepanel der fabler ud fra bogen
- [x] Kampens daglige: spilletid pr. API og dens personlighed, summeret pr. dag og kun gemt på enheden
- [x] Svævende boble 💬 med streaming af AI'erne der subjektiverer; videnskabelige referencer og FOSS forklaret i roadmap
- [x] API'er som Minecraft-streamere, sluk-stream-knap, Adamastor-eksempel (Camões, public domain)
- [x] API-hash skaber verden (udbyder+kode, aldrig nøglen) · upload af lærerparametre (JSON/nøgle=værdi)
- [x] 🧪 IA Labs — donate for more · API'ernes psykiatriske hospital-fase (øverste højre hjørne), eksperimentelt OFF ved hver åbning; Læs mere i boblen med eksempler på gratis API'er (Gemini, Groq, OpenRouter, NVIDIA, Mistral — tjek grænsen, nøgle kun i fanen)
- [ ] Test med en rigtig nøgle på fællesskabets Android og ret tickets
- [ ] Ny funktion kun hvis fællesskabet beder om den i testen

</details>

## 🙏 Tak til de konsulterede AI'er

- Muse (Meta)
- Gemini · Google AI (Google)
- Claude (Anthropic)
- ChatGPT (OpenAI)
- NVIDIA AI (NVIDIA)
- Grok (xAI)
- Qwen (Alibaba)
<!-- labs112-i18n -->
## 💬 Madame'ernes rum — labs112

[chat.html](https://gucras0.github.io/sala-de-agentes/chat.html) · [📖 Google-vejledning — gratis nøgle og hele Rummet, trin for trin på telefonen](docs/i18n/da.md) · [CHANGELOG.da.md](CHANGELOG.da.md)

1. 🔑 1. Sæt mine API'er
2. ✍️ 2. Skriv emnet
3. ▶ Åbn rummet: de taler selv
4. 📋 Kopiér log til at indsætte til Muse
