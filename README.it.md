# Aula degli Agenti

> **Versione finale labs117 — Sala de Agentes pubblicata in 37 lingue. Android testato in un campo specifico, non convalidato del tutto.**

[pt](README.md) · [gn](README.gn.md) · [en](README.en.md) · [es](README.es.md) · [fr](README.fr.md) · [ar](README.ar.md) · [da](README.da.md) · [de](README.de.md) · [zh](README.zh.md) · [ja](README.ja.md) · [ru](README.ru.md) · [sl](README.sl.md) · [uk](README.uk.md) · [az](README.az.md) · [it](README.it.md) · [rm](README.rm.md) · [fa](README.fa.md) · [af](README.af.md) · [zu](README.zu.md) · [xh](README.xh.md) · [id](README.id.md) · [eo](README.eo.md) · [sv](README.sv.md) · [ga](README.ga.md) · [jv](README.jv.md) · [zh-TW](README.zh-TW.md) · [hi](README.hi.md) · [ko](README.ko.md) · [tr](README.tr.md) · [vi](README.vi.md) · [th](README.th.md) · [pl](README.pl.md) · [nl](README.nl.md) · [he](README.he.md) · [tup](README.tup.md) · [sux](README.sux.md) · [ms](README.ms.md)

**Scuola di IA nel browser: quella economica risolve il semplice, la forte allena la debole sui tuoi contenuti. Risparmia i tuoi token.**

Licenza AGPL-3.0-or-later · 37 lingue · versione labs114 · codice aperto

## [▶ Usala ora](https://gucras0.github.io/sala-de-agentes/)

1. Scrivi il compito o aggiungi libri.
2. Incolla la tua chiave IA (facoltativa — resta solo in questa scheda).
3. Invia e guarda la risposta; pagella, esame e diploma stanno in Altre opzioni.

| Piattaforma | Come usarla |
|---|---|
| Web, Android e iOS | Nel browser, senza installare |
| Linux | `.deb` — Synaptic/apt ([linux/README.md](linux/README.md)) |
| openSUSE/Fedora | `.rpm` — zypper ([opensuse/README.md](opensuse/README.md)) |
| Windows | `.zip` ([windows/README.md](windows/README.md)) |
| macOS | `.app` ([macos/README.md](macos/README.md)) |
| TempleOS | Fuori: non ha rete |

Scarica per il computer: Linux .deb (Synaptic/apt) · openSUSE/Fedora .rpm · Windows .zip · macOS .app — dettagli in [desktop/README.md](desktop/README.md). Android/iOS: si usa nel browser, senza installare.

Software pronto. Comunità: provatelo e raccontate cosa si è rotto (dispositivo + passo in cui si è fermato). Donate su Patreon: https://www.patreon.com/c/rubikscubehumanrights — l'IA costa due pianoforti al mese. 🎵 Rubik's Cube Human Rights

[Documentazione completa](docs/README.md) · [Rivedi le IA in Minecraft](https://gucras0.github.io/sala-de-agentes/minecraft/replay.html?play=1) · [Dona su Patreon](https://www.patreon.com/c/rubikscubehumanrights) · [Rubik's Cube Human Rights](https://humanrights.bio.link/)

## La presentazione

Ogni anno, migliaia di libri di RPG, manga e giochi non arrivano mai alle persone che li amerebbero — non perché nessuno li voglia, ma perché tradurre è lento, costoso e chiuso dietro gli editori. Un bambino in Brasile, un parlante guaraní al confine, un fan a Taiwan: aspettano anni, o per sempre.

Abbiamo costruito l'uscita. **Rubik's Cube Human Rights Translator** funziona interamente nel tuo browser — nessuna installazione, nessuna registrazione, nessun server che legge il tuo libro. Carica il PDF, incolla la tua chiave di IA, scegli qualsiasi lingua della Terra, premi un pulsante. Esce il libro nell'altra lingua, impaginato pagina per pagina, formato originale, disegni al loro posto, pronto da stampare. Il manga mantiene i suoi balloon e le onomatopee. I sottotitoli mantengono i loro tempi. Un'intera biblioteca si traduce in una coda mentre dormi.

E non inventa: il tuo glossario e i tuoi libri di riferimento comandano ogni termine, verificati dalla copertina all'indice, con correzioni locali prima di spendere una sola chiamata extra di IA. 37 lingue di interfaccia — guaraní secondo, ebraico e arabo da destra a sinistra, tupi e sumero inclusi. Android, iOS, Linux, Windows, macOS. Codice aperto AGPL-3.0-or-later.

Accanto a lui, l'**Aula degli Agenti**: più IA in una sola stanza, quella economica fa il lavoro semplice, quella forte allena quella debole sui tuoi contenuti — pagella, esame, diploma — persino giocando a Minecraft in sottofondo, costruendo mondi che citano il tuo libro.

Questa non è una demo da startup. È finito, testato, pubblicato e già nelle mani della comunità, con il jazz della band Rubik's Cube Human Rights che suona sotto. La lingua è dominio antico. PDF dentro, libro fuori — da stampare, e affrontare il colonialismo.

L'IA costa due pianoforti al mese. Aiutaci a farla continuare a suonare: https://www.patreon.com/c/rubikscubehumanrights

Ho fatto questo traduttore perché nessuno dovesse essere strangolato per una traduzione di un libro. È successo a me nel 2009. Può succedere a te.

<details>
<summary>Dettagli: come funziona, partita di fondo, roadmap e crediti</summary>

📚 Aggiungi libri · Prossime opzioni guidate: 🎓 Allenati con questi libri · ❓ Chiedi sui libri · 📝 Esame sui libri (PDF · CBZ/ZIP · TXT · MD · JSON · CSV · SRT/VTT/ASS)

Playground delle IA in Altre opzioni: esperimenti di pedagogia marista (presenza, semplicità, spirito di famiglia, amore per il lavoro) e costruttivismo (imparare facendo, prevedere-spiegare-verificare, l'errore diventa lezione), senza legami con un'istituzione marista.

## Come funziona

Incolla una o più chiavi IA, di aziende diverse se vuoi. L'aula riconosce l'azienda dal formato della chiave, e la chiave resta solo in questa scheda — la chiudi e sparisce. Senza chiave funziona lo stesso: ottieni un prompt pronto da copiare e incollare nell'IA che preferisci.

Scrivi il compito, oppure carica i tuoi libri e chiedi su di essi. L'aula misura la difficoltà qui sul tuo dispositivo, senza spendere IA: il semplice va all'economica, il difficile alla forte. Se una fallisce o risponde troppo corto, la prossima subentra da sola — paghi solo per ciò che serviva.

A scuola, un'IA ne allena un'altra sui tuoi contenuti: la forte corregge la debole, dice esattamente cosa ha fatto bene (rinforzo positivo specifico, non lode vuota) e dove ha inciampato. La debole impara il tuo argomento e comincia a risolvere da sola. La pagella mostra chi azzecca di più, l'esame mette alla prova, il quaderno conserva ciò che è stato imparato e un bel voto diventa diploma.

## Le tue chiavi API

Un solo campo, una chiave alla volta: l'azienda si riconosce dal formato della chiave. Incollare un'altra chiave aggiunge un'altra azienda. Watson apre il campo Project ID; Cloudflare apre l'Account ID. La chiave resta solo in questa scheda, mai salvata né inviata a noi; il compito va dritto dal tuo browser all'IA scelta e le statistiche restano sul dispositivo.

- Musica: Rubik's Cube Human Rights
- Patreon: https://www.patreon.com/c/rubikscubehumanrights
- https://humanrights.bio.link/

Un progetto di Rubik's Cube Human Rights. Codice aperto.

## La partita di fondo, spiegata

- **IA Labs parte OFF:** a ogni apertura lo sperimentale è spento, anche incollando l'API. Accendendo l'ON/OFF, la partita corre dietro l'interfaccia e il progresso del compito solleva l'opera, strato dopo strato.
- **Libro nella partita:** con un libro aggiunto (o conservato sul dispositivo), ogni strato cita un passaggio del libro, così chi guarda vede cosa hanno capito le agenti. Senza libro, il mondo si apre libero e lento.
- **Costruiscono e chiacchierano:** edificio, mondo o monumento sale con un rinforzo positivo a ogni strato; tra una parte e l'altra chiacchierano con umorismo leggero. È una messa in scena locale: nessuna chiamata extra all'IA e nessuna spesa della tua chiave. Ogni IA dice il suo codice unico di sessione ogni volta che parla.
- **Telecamera e feedback:** inquadrature da cinema, orbita, gru, primo piano, vista dall'alto, panoramica isometrica e mosca; chi guarda dà 💚/👎 e l'inquadratura rinforzata compare di più nelle prossime repliche, solo su questo dispositivo.
- **Repliche salvate:** fino a 20 sessioni precedenti restano sul dispositivo, senza duplicati, per scaricare di nuovo il JSON; cancellare i dati del sito elimina le repliche.
- **MP4 e YouTube:** al termine, scarica da sola la sessione in JSON e il timelapse in MP4 (se il browser conosce solo WebM, il nome del file dice WebM), con titolo, descrizione e tag pronti; caricare su YouTube avviene solo sul tuo account, la chiave non va mai nel file, e controlla i brani del libro nella sessione prima di condividere.

## Limiti onesti e come provare

Sito ?v=labs114, 37 lingue. Software pronto perché la comunità lo provi: installare i pacchetti su una macchina vera e provare con chiave vera su Android è ancora prova della comunità — se si rompe, apri un ticket con dispositivo + passo in cui si è fermato. Pacchetti sciolti, senza repository APT/OBS e senza firma Windows/Apple. Android/iOS: nel browser, senza installare. TempleOS è rimasto fuori: non ha rete.

## Roadmap

- [x] Fase 1/4 ✓ KISS · PDF/manga/sottotitoli · glossario
- [x] Fase 2/4 ✓ impaginazione/stampa · bulk · biblioteca
- [x] Fase 3/4 ✓ scuola di agenti · Imparare · SRD
- [x] Fase 4/4 ✓ IA Labs voxel/Golly/Minetester · 37 lingue
- [x] Fase 5 ✓ guerriglia: rotazione · patch · igiene · calibrazione
- [x] Fase 6 ✓ offline · tabelle · interno · copertina · revisore · cognati

- [x] EleutherAI Minetester (RL · Minetest): https://blog.eleuther.ai/minetester-intro/ — reward relay · lockstep · headless replay (IA Labs, OFF)

- [x] Scuola guidata KISS: compito, chiave facoltativa, risposta; il resto in Altre opzioni
- [x] API con la chiave della persona, solo nella scheda; semplice a quella economica, difficile a quella forte, escalation automatica
- [x] Una IA ne allena un’altra sui contenuti della persona: pagella, esame, quaderno, diploma, rinforzo positivo
- [x] Playground con pedagogia marista + costruttivismo, modelli di lezione, fonti citate (inclusi articoli coreani)
- [x] Libri guidati: aggiungere, allenare, chiedere, esame; biblioteca e statistiche solo sul dispositivo
- [x] **IA Labs parte OFF:** a ogni apertura lo sperimentale è spento, anche incollando l'API. Accendendo l'ON/OFF, la partita corre dietro l'interfaccia e il progresso del compito solleva l'opera, strato dopo strato. · MP4
- [x] Minecraft/Minetest: stanze, telecamera, opera collettiva del libro, replay con menu Twitch e chat
- [x] 37 lingue, guaraní al secondo posto; musica della band; PWA offline
- [x] Voxel leggero tipo Forma ON/OFF: IA Labs OFF a ogni apertura; acceso, ogni API è una giocatrice con codice utente e personalità unica, pannello laterale che delira dal libro
- [x] Diari della partita: tempo giocato per API e sua personalità, sommato per giorno e salvato solo sul dispositivo
- [x] Bolla fluttuante 💬 con streaming delle IA che soggettivano; riferimenti scientifici e FOSS spiegati nella roadmap
- [x] API streamer in Minecraft, pulsante spegni stream, esempio Adamastor (Camões, pubblico dominio)
- [x] L'hash dell'API crea il mondo (fornitore+codice, mai la chiave) · caricamento parametri del professore (JSON/chiave=valore)
- [x] 🧪 IA Labs — donate for more · Fase Ospedale di Salute Mentale delle API (angolo in alto a destra), sperimentale OFF a ogni apertura; Scopri di più nella bolla con esempi di API gratuite (Gemini, Groq, OpenRouter, NVIDIA, Mistral — controlla il limite, chiave solo nella scheda)
- [ ] Testare con una chiave vera sull’Android della comunità e correggere i ticket
- [ ] Nuove funzioni solo se la comunità le chiede durante i test

</details>

## 🙏 Ringraziamenti alle IA consultate

- Muse (Meta)
- Gemini · Google AI (Google)
- Claude (Anthropic)
- ChatGPT (OpenAI)
- NVIDIA AI (NVIDIA)
- Grok (xAI)
- Qwen (Alibaba)
<!-- labs114-i18n -->
## 💬 Sala delle signore — labs114

[chat.html](https://gucras0.github.io/sala-de-agentes/chat.html) · [📖 Tutorial di Google — chiave gratuita e l'intera Sala, passo dopo passo sul telefono](docs/i18n/it.md) · [CHANGELOG.it.md](CHANGELOG.it.md)

1. 🔑 1. Mettere le mie API
2. ✍️ 2. Scrivere l'argomento
3. ▶ Apri la sala: conversano da sole
4. 📋 Copia il log da incollare a Muse
