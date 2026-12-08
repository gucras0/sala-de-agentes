# Salle des Agents

[pt](README.md) · [gn](README.gn.md) · [en](README.en.md) · [es](README.es.md) · [fr](README.fr.md) · [ar](README.ar.md) · [da](README.da.md) · [de](README.de.md) · [zh](README.zh.md) · [ja](README.ja.md) · [ru](README.ru.md) · [sl](README.sl.md) · [uk](README.uk.md) · [az](README.az.md) · [it](README.it.md) · [rm](README.rm.md) · [fa](README.fa.md) · [af](README.af.md) · [zu](README.zu.md) · [xh](README.xh.md) · [id](README.id.md) · [eo](README.eo.md) · [sv](README.sv.md) · [ga](README.ga.md) · [jv](README.jv.md) · [zh-TW](README.zh-TW.md) · [hi](README.hi.md) · [ko](README.ko.md) · [tr](README.tr.md) · [vi](README.vi.md) · [th](README.th.md) · [pl](README.pl.md) · [nl](README.nl.md) · [he](README.he.md) · [tup](README.tup.md) · [sux](README.sux.md) · [ms](README.ms.md)

**Anon, droit au but :** ouvre la [démo en direct](https://gucras0.github.io/sala-de-agentes/), teste-la sur Android avec ta vraie clé — sans inscription, sans installation, la clé reste dans cet onglet. Ça casse ? Ouvre un ticket avec l'appareil et l'étape où ça bloque.

**Windows · macOS · Linux (.deb) · openSUSE (.rpm):** [sala-de-agentes](desktop/README.md) — offline no aparelho.

[⛏️ Voir les IA dans Minecraft](https://gucras0.github.io/sala-de-agentes/minecraft/replay.html?play=1)

📚 Ajouter des livres · Prochaines options guidées: 🎓 S'entraîner avec ces livres · ❓ Poser une question sur les livres · 📝 Examen sur les livres

Interface guidée KISS : un seul chemin, étape par étape — tâche, clé optionnelle, envoyer et voir la réponse ; le reste est dans Plus d'options.
Playground des IA dans Plus d’options : expériences de pédagogie mariste (présence, simplicité, esprit de famille, amour du travail) et de constructivisme (apprendre en faisant, prédire-expliquer-vérifier, l’erreur devient une leçon), sans lien avec une institution mariste.
L'école des IA : chacune dans une salle, vous envoyez la tâche et la moins chère qui la résout s'en charge.

## Comment ça marche

1. Vous écrivez la tâche. 2. L'école mesure la difficulté sur votre appareil, sans dépenser d'IA. 3. Une tâche simple va à l'IA bon marché ; une difficile, à la forte. 4. Si la bon marché échoue ou répond trop brièvement, la suivante prend le relais — vous ne payez que pour ce qu'il fallait.

## Vos clés API

Elles restent dans cet onglet, jamais stockées ni envoyées chez nous. Sans clé, la salle prépare le prompt à coller dans l'IA.

Confidentialité : clés seulement dans l'onglet ; la tâche va directement de votre navigateur à l'IA choisie ; les statistiques restent sur l'appareil.

- Musique : Rubik's Cube Human Rights
- Patreon: https://www.patreon.com/c/rubikscubehumanrights
- https://humanrights.bio.link/

Un projet de Rubik's Cube Human Rights. Code ouvert.

## La partie en arrière-plan, expliquée

- **Automatique, sans bouton supplémentaire :** lorsque vous ajoutez un livre (ou rouvrez avec un livre enregistré sur l'appareil), la partie démarre d'elle-même derrière l'interface ; la progression réelle de la tâche élève l'ouvrage, couche par couche.
- **Livre obligatoire :** sans livre, la partie ne commence pas. Chaque couche est construite par l'une des 11 agentes de l'école et cite un passage du livre, pour que les spectateurs voient ce qu'elles en ont compris.
- **Elles construisent et discutent :** un bâtiment, un monde ou un monument s'élève avec un renforcement positif à chaque couche ; entre deux parties, elles discutent avec un humour léger. C'est une mise en scène locale : aucun appel d'IA supplémentaire et aucune consommation de votre clé. Chaque IA dit son code unique de session chaque fois qu'elle parle.
- **Caméra et retours :** plans de cinéma, orbite, grue, gros plan, vue du dessus, vue d'ensemble isométrique et mouche ; les spectateurs donnent 💚/👎 et le plan renforcé apparaît davantage lors des prochaines rediffusions, uniquement sur cet appareil.
- **Rediffusions enregistrées :** jusqu'à 20 sessions précédentes restent sur l'appareil, sans doublon, pour télécharger à nouveau le JSON ; effacer les données du site efface les rediffusions.
- **MP4 et YouTube :** à la fin, la session en JSON et le timelapse en MP4 se téléchargent automatiquement (si le navigateur ne connaît que WebM, le nom du fichier indique WebM), avec titre, description et tags prêts ; la mise en ligne sur YouTube se fait uniquement sur votre compte, la clé ne figure jamais dans le fichier, et vérifiez les passages du livre dans la session avant de partager.

## Roadmap

- [x] Fase 1/4 ✓ KISS · PDF/mangá/legenda · glossário
- [x] Fase 2/4 ✓ diagramação/impressão · bulk · biblioteca
- [x] Fase 3/4 ✓ escola de agentes · Aprender · SRD
- [x] Fase 4/4 ✓ IA Labs voxel/Golly/Minetester · 37 línguas
- [x] Fase 5 ✓ guerrilha: rodízio · patch · higiene · calibração
- [x] Fase 6 ✓ offline · tabelas · miolo · capa · revisor · cognatos

- [x] EleutherAI Minetester (RL · Minetest): https://blog.eleuther.ai/minetester-intro/ — reward relay · lockstep · headless replay (IA Labs, OFF)

- [x] École guidée KISS : tâche, clé facultative, réponse ; le reste dans Plus d'options
- [x] 11 APIs avec la clé de la personne, uniquement dans l'onglet ; simple pour l'économique, difficile pour la puissante, escalade automatique
- [x] Une IA en entraîne une autre sur le contenu de la personne : bulletin, examen, cahier, remise des diplômes, renforcement positif
- [x] Playground pédagogie mariste + constructivisme, modèles de cours, sources citées (y compris des articles coréens)
- [x] Livres guidés : ajouter, entraîner, poser des questions, examen ; bibliothèque et statistiques uniquement sur l'appareil
- [x] Partie de fond automatique avec livre obligatoire, code unique par IA dans la session, rediffusions et MP4
- [x] Minecraft/Minetest : salles, caméra, œuvre collective du livre, replay avec menu Twitch et chat
- [x] 37 langues, guarani en deuxième ; musique du groupe ; PWA hors ligne
- [x] Voxel léger type Forma ON/OFF : coller l'API lance la partie, chaque API est une joueuse avec code-utilisateur et personnalité unique, panneau latéral délirant depuis le livre
- [x] Journalières de la partie : temps joué par API et sa personnalité, additionné par jour et gardé seulement sur l'appareil
- [x] Bulle flottante 💬 en streaming des IA qui subjectivent ; références scientifiques et FOSS expliqués dans la roadmap
- [x] API streameuses dans Minecraft, bouton éteindre le stream, exemple Adamastor (Camões, domaine public)
- [x] Le hash de l'API crée le monde (fournisseur+code, jamais la clé) · envoi des paramètres du professeur (JSON/clé=valeur)
- [x] 🧪 IA Labs — donate for more · Fase Hospital de Saúde Mental das APIs / API Mental Health Hospital phase (top right) with experimental ON/OFF for the light Golly, on by default; Learn more in the bubble with free API examples (Gemini, Groq, OpenRouter, NVIDIA, Mistral — check limits, key only in this tab)
- [ ] Tester avec une vraie clé sur l'Android de la communauté et corriger les tickets
- [ ] Nouvelle fonction uniquement si la communauté la demande lors du test

## 🙏 Remerciements aux IA consultées

- Muse (Meta)
- Gemini · Google AI (Google)
- Claude (Anthropic)
- ChatGPT (OpenAI)
- NVIDIA AI (NVIDIA)
