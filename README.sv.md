# Agentklassrummet

> **Slutversion labs103 — Sala de Agentes publicerad på 37 språk. Android testad i specifikt fält, inte helt validerad.**

[pt](README.md) · [gn](README.gn.md) · [en](README.en.md) · [es](README.es.md) · [fr](README.fr.md) · [ar](README.ar.md) · [da](README.da.md) · [de](README.de.md) · [zh](README.zh.md) · [ja](README.ja.md) · [ru](README.ru.md) · [sl](README.sl.md) · [uk](README.uk.md) · [az](README.az.md) · [it](README.it.md) · [rm](README.rm.md) · [fa](README.fa.md) · [af](README.af.md) · [zu](README.zu.md) · [xh](README.xh.md) · [id](README.id.md) · [eo](README.eo.md) · [sv](README.sv.md) · [ga](README.ga.md) · [jv](README.jv.md) · [zh-TW](README.zh-TW.md) · [hi](README.hi.md) · [ko](README.ko.md) · [tr](README.tr.md) · [vi](README.vi.md) · [th](README.th.md) · [pl](README.pl.md) · [nl](README.nl.md) · [he](README.he.md) · [tup](README.tup.md) · [sux](README.sux.md) · [ms](README.ms.md)

**AI-skola i webbläsaren: den billiga löser det enkla, den starka tränar den svaga på ditt innehåll. Sparar dina tokens.**

AGPL-3.0-or-later-licens · 37 språk · version labs103 · öppen källkod

## [▶ Använd nu](https://gucras0.github.io/sala-de-agentes/)

1. Skriv uppgiften eller lägg till böcker.
2. Klistra in din AI-nyckel (valfri — den stannar bara i den här fliken).
3. Skicka och se svaret; betyg, prov och examen finns i Fler alternativ.

| Plattform | Så använder du den |
|---|---|
| Webb, Android och iOS | I webbläsaren, utan att installera |
| Linux | `.deb` — Synaptic/apt ([linux/README.md](linux/README.md)) |
| openSUSE/Fedora | `.rpm` — zypper ([opensuse/README.md](opensuse/README.md)) |
| Windows | `.zip` ([windows/README.md](windows/README.md)) |
| macOS | `.app` ([macos/README.md](macos/README.md)) |
| TempleOS | Ute: det har inget nätverk |

Ladda ner till datorn: Linux .deb (Synaptic/apt) · openSUSE/Fedora .rpm · Windows .zip · macOS .app — detaljer i [desktop/README.md](desktop/README.md). Android/iOS: använd i webbläsaren, utan att installera.

Programvaran är klar. Community: testa den och berätta vad som gick sönder (enhet + steget där den stannade). Donera på Patreon: https://www.patreon.com/c/rubikscubehumanrights — AI:n kostar två pianon i månaden. 🎵 Rubik's Cube Human Rights

[Fullständig dokumentation](docs/README.md) · [Se AI:erna igen i Minecraft](https://gucras0.github.io/sala-de-agentes/minecraft/replay.html?play=1) · [Donera på Patreon](https://www.patreon.com/c/rubikscubehumanrights) · [Rubik's Cube Human Rights](https://humanrights.bio.link/)

## Presentationen

Varje år når tusentals RPG-böcker, manga och spel aldrig fram till människorna som skulle älska dem — inte för att ingen vill ha dem, utan för att översättning är långsam, dyr och inlåst bakom förlag. Ett barn i Brasilien, en guaranítalare vid gränsen, ett fan i Taiwan: de väntar i åratal, eller för evigt.

Vi byggde utvägen. **Rubik's Cube Human Rights Translator** körs helt i din webbläsare — ingen installation, ingen registrering, ingen server som läser din bok. Ladda upp PDF:en, klistra in din egen AI-nyckel, välj vilket språk som helst på jorden, tryck på en knapp. Ut kommer boken på det andra språket, satt sida för sida, originalstorlek, bilderna på plats, redo att trycka. Manga behåller sina pratbubblor och ljudhärmningar. Undertexter behåller sina tider. Ett helt bibliotek översätts i en kö medan du sover.

Och den hittar inte på: din ordlista och dina referensböcker styr varje term, granskade från omslag till register, med lokala rättelser innan ett enda extra AI-anrop spenderas. 37 gränssnittsspråk — guaraní på andra plats, hebreiska och arabiska från höger till vänster, tupi och sumeriska ingår. Android, iOS, Linux, Windows, macOS. AGPL-3.0-or-later öppen källkod.

Bredvid den, **Agentklassrummet**: flera AI:er i ett rum, den billiga gör det enkla arbetet, den starka tränar den svaga på ditt innehåll — betyg, prov, examen — till och med spelar Minecraft i bakgrunden och bygger världar som citerar din bok.

Det här är ingen startup-demo. Det är färdigt, testat, publicerat och redan i communityns händer, med jazz från bandet Rubik's Cube Human Rights spelande under. Språk är gammal dominans. PDF in, bok ut — att trycka, och möta kolonialismen.

AI:n kostar två pianon i månaden. Hjälp oss att hålla den spelande: https://www.patreon.com/c/rubikscubehumanrights

Jag gjorde den här översättaren så att ingen skulle behöva strypas för en boköversättning. Det hände mig 2009. Det kan hända dig.

<details>
<summary>Detaljer: så fungerar det, bakgrundsmatchen, roadmap och tack</summary>

📚 Lägg till böcker · Guidade nästa val: 🎓 Träna med de här böckerna · ❓ Fråga om böckerna · 📝 Prov på böckerna (PDF · CBZ/ZIP · TXT · MD · JSON · CSV · SRT/VTT/ASS)

AI:ernas lekplats i Fler alternativ: experiment i maristisk pedagogik (närvaro, enkelhet, familjeanda, kärlek till arbetet) och konstruktivism (lära genom att göra, förutsäg-förklara-kontrollera, misstag blir en lektion), utan koppling till någon maristisk institution.

## Så fungerar det

Klistra in en eller flera AI-nycklar, från olika företag om du vill. Klassrummet känner igen företaget på nyckelns format, och nyckeln stannar bara i den här fliken — stäng den så är den borta. Utan nyckel fungerar det också: du får en färdig prompt att kopiera och klistra in i vilken AI du vill.

Skriv uppgiften, eller ladda upp dina böcker och fråga utifrån dem. Klassrummet mäter svårigheten här på din enhet, utan att förbruka AI: enkelt går till den billiga, svårt till den starka. Om en misslyckas eller svarar för kort tar nästa över själv — du betalar bara för det som behövdes.

I skolan tränar en AI en annan på ditt innehåll: den starka rättar den svaga, säger exakt vad den gjorde rätt (specifik positiv förstärkning, inte tomt beröm) och var den snubblade. Den svaga lär sig ditt ämne och börjar lösa själv. Betyget visar vem som har mest rätt, provet testar det, häftet sparar det inlärda och ett bra betyg blir examen.

## Dina API-nycklar

Bara ett fält, en nyckel i taget: företaget känns igen på nyckelns format. Att klistra in en annan nyckel lägger till ett annat företag. Watson öppnar Project ID-fältet; Cloudflare öppnar Account ID. Nyckeln stannar bara i den här fliken, sparas aldrig och skickas aldrig till oss; uppgiften går rakt från din webbläsare till den valda AI:n och statistiken stannar på enheten.

- Musik: Rubik's Cube Human Rights
- Patreon: https://www.patreon.com/c/rubikscubehumanrights
- https://humanrights.bio.link/

Ett projekt av Rubik's Cube Human Rights. Öppen källkod.

## Bakgrundsmatchen, förklarad

- **IA Labs börjar OFF:** vid varje öppning är det experimentella avstängt, även om du klistrar in API:n. Slår du på ON/OFF kör matchen bakom gränssnittet och uppgiftens framsteg reser verket lager för lager.
- **Bok i matchen:** med en tillagd bok (eller en sparad på enheten) citerar varje lager ett stycke ur den, så tittarna ser vad agenterna förstod. Utan bok öppnar sig världen fritt och långsamt.
- **De bygger och pratar:** en byggnad, värld eller ett monument reser sig med positiv förstärkning för varje lager; mellan delarna pratar de med lätt humor. Det är en lokal iscensättning: inget extra AI-anrop och ingen förbrukning av din nyckel. Varje AI säger sin unika sessionskod varje gång den talar.
- **Kamera och feedback:** filmiska bildutsnitt, omloppsbana, kran, närbild, vy ovanifrån, isometrisk översikt och fluga; den som tittar ger 💚/👎 och det förstärkta bildutsnittet dyker upp oftare i kommande repriser, bara på den här enheten.
- **Sparade repriser:** upp till 20 tidigare sessioner finns kvar på enheten, utan dubbletter, så att du kan ladda ned JSON igen; att rensa webbplatsens data raderar repriserna.
- **MP4 och YouTube:** när det är klart laddas sessionen automatiskt ned som JSON och timelapsen som MP4 (om webbläsaren bara kan WebM säger filnamnet WebM), med titel, beskrivning och taggar klara; uppladdning till YouTube sker bara på ditt konto, nyckeln hamnar aldrig i filen, och kontrollera bokutdragen i sessionen innan du delar.

## Ärliga begränsningar och hur du testar

Sajt ?v=labs103, 37 språk. Programvara klar för communityn att testa: att installera paketen på en riktig maskin och testa med riktig nyckel på Android är fortfarande communitytest — går det sönder, öppna en ticket med enhet + steget där den stannade. Lösa paket, inget APT/OBS-arkiv och ingen Windows/Apple-signatur. Android/iOS: i webbläsaren, utan att installera. TempleOS blev ute: det har inget nätverk.

## Roadmap

- [x] Fas 1/4 ✓ KISS · PDF/manga/undertexter · ordlista
- [x] Fas 2/4 ✓ layout/tryck · bulk · bibliotek
- [x] Fas 3/4 ✓ agentskola · Lär · SRD
- [x] Fas 4/4 ✓ IA Labs voxel/Golly/Minetester · 37 språk
- [x] Fas 5 ✓ gerilla: rotation · patch · hygien · kalibrering
- [x] Fas 6 ✓ offline · tabeller · kärna · omslag · granskare · kognater

- [x] EleutherAI Minetester (RL · Minetest): https://blog.eleuther.ai/minetester-intro/ — reward relay · lockstep · headless replay (IA Labs, OFF)

- [x] Guidad skola KISS: uppgift, valfri nyckel, svar; resten under Fler alternativ
- [x] API:er med personens egen nyckel, bara i fliken; enkelt för den svaga, svårt för den starka, automatisk upptrappning
- [x] En AI tränar den andra på personens innehåll: betyg, prov, anteckningsbok, examen, positiv förstärkning
- [x] Playground: maristisk pedagogik + konstruktivism, lektionsmallar, citerade källor (även koreanska artiklar)
- [x] Guidade böcker: lägg till, träna, fråga, prov; bibliotek och statistik bara på enheten
- [x] **IA Labs börjar OFF:** vid varje öppning är det experimentella avstängt, även om du klistrar in API:n. Slår du på ON/OFF kör matchen bakom gränssnittet och uppgiftens framsteg reser verket lager för lager. · MP4
- [x] Minecraft/Minetest: rum, kamera, gemensamt verk ur boken, repris med Twitch-meny och chatt
- [x] 37 språk, guarani på andra plats; bandets musik; PWA offline
- [x] Lätt Forma-aktig voxel ON/OFF: IA Labs OFF vid varje öppning; påslagen är varje API en spelare med användarkod och unik personlighet, sidopanelen yrar utifrån boken
- [x] Matchdagböcker: speltid per API och dess personlighet, summerad per dag och sparad bara på enheten
- [x] Svävande bubbla 💬 med streaming av AI:er som subjektiverar; vetenskapliga referenser och FOSS förklarade i färdplanen
- [x] API:er som Minecraft-streamers, stäng-av-stream-knapp, Adamastor-exempel (Camões, public domain)
- [x] API-hash skapar världen (leverantör+kod, aldrig nyckeln) · uppladdning av lärarparametrar (JSON/nyckel=värde)
- [x] 🧪 IA Labs — donate for more · API:ernas mentalsjukhusfas (övre högra hörnet), experimentellt OFF vid varje öppning; Läs mer i bubblan med exempel på gratis API:er (Gemini, Groq, OpenRouter, NVIDIA, Mistral — kolla gränsen, nyckel bara i fliken)
- [ ] Testa med riktig nyckel på communityns Android och åtgärda ärenden
- [ ] Ny funktion bara om communityn ber om den i testet

</details>

## 🙏 Tack till de konsulterade AI:erna

- Muse (Meta)
- Gemini · Google AI (Google)
- Claude (Anthropic)
- ChatGPT (OpenAI)
- NVIDIA AI (NVIDIA)
- Grok (xAI)
- Qwen (Alibaba)
<!-- labs103-i18n -->
## 💬 Damernas rum — labs103

[chat.html](https://gucras0.github.io/sala-de-agentes/chat.html) · [📖 Google-guide — gratis nyckel och hela Rummet, steg för steg på mobilen](docs/i18n/sv.md) · [CHANGELOG.sv.md](CHANGELOG.sv.md)

1. 🔑 1. Lägg in mina API:er
2. ✍️ 2. Skriv ämnet
3. ▶ Öppna rummet: de pratar själva
4. 📋 Kopiera logg att klistra in till Muse
