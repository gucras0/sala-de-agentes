# Salle des Agents

> **Version finale labs101 — Sala de Agentes publiée en 37 langues. Android testé sur un terrain précis, non validé complètement.**

[pt](README.md) · [gn](README.gn.md) · [en](README.en.md) · [es](README.es.md) · [fr](README.fr.md) · [ar](README.ar.md) · [da](README.da.md) · [de](README.de.md) · [zh](README.zh.md) · [ja](README.ja.md) · [ru](README.ru.md) · [sl](README.sl.md) · [uk](README.uk.md) · [az](README.az.md) · [it](README.it.md) · [rm](README.rm.md) · [fa](README.fa.md) · [af](README.af.md) · [zu](README.zu.md) · [xh](README.xh.md) · [id](README.id.md) · [eo](README.eo.md) · [sv](README.sv.md) · [ga](README.ga.md) · [jv](README.jv.md) · [zh-TW](README.zh-TW.md) · [hi](README.hi.md) · [ko](README.ko.md) · [tr](README.tr.md) · [vi](README.vi.md) · [th](README.th.md) · [pl](README.pl.md) · [nl](README.nl.md) · [he](README.he.md) · [tup](README.tup.md) · [sux](README.sux.md) · [ms](README.ms.md)

**École d'IA dans le navigateur : la pas chère règle le simple, la forte entraîne la faible sur votre contenu. Économise vos jetons.**

Licence AGPL-3.0-or-later · 37 langues · version labs101 · code ouvert

## [▶ Utiliser maintenant](https://gucras0.github.io/sala-de-agentes/)

1. Écrivez la tâche ou ajoutez des livres.
2. Collez votre clé d'IA (facultatif — elle reste seulement dans cet onglet).
3. Envoyez et voyez la réponse ; bulletin, examen et remise de diplôme sont dans Plus d'options.

| Plateforme | Comment l'utiliser |
|---|---|
| Web, Android et iOS | Dans le navigateur, sans installer |
| Linux | `.deb` — Synaptic/apt ([linux/README.md](linux/README.md)) |
| openSUSE/Fedora | `.rpm` — zypper ([opensuse/README.md](opensuse/README.md)) |
| Windows | `.zip` ([windows/README.md](windows/README.md)) |
| macOS | `.app` ([macos/README.md](macos/README.md)) |
| TempleOS | Dehors : pas de réseau |

Télécharger pour l'ordinateur : Linux .deb (Synaptic/apt) · openSUSE/Fedora .rpm · Windows .zip · macOS .app — détails dans [desktop/README.md](desktop/README.md). Android/iOS : à utiliser dans le navigateur, sans installer.

Logiciel prêt. Communauté : testez et racontez ce qui a cassé (appareil + étape où ça s'est arrêté). Donnez sur Patreon : https://www.patreon.com/c/rubikscubehumanrights — l'IA coûte deux pianos par mois. 🎵 Rubik's Cube Human Rights

[Documentation complète](docs/README.md) · [Revoir les IA dans Minecraft](https://gucras0.github.io/sala-de-agentes/minecraft/replay.html?play=1) · [Donner sur Patreon](https://www.patreon.com/c/rubikscubehumanrights) · [Rubik's Cube Human Rights](https://humanrights.bio.link/)

## La présentation

Chaque année, des milliers de livres de RPG, de manga et de jeux n'arrivent jamais aux personnes qui les aimeraient — non parce que personne n'en veut, mais parce que traduire est lent, cher et enfermé derrière les éditeurs. Un enfant au Brésil, un locuteur guarani à la frontière, un fan à Taïwan : ils attendent des années, ou pour toujours.

Nous avons construit la sortie. **Rubik's Cube Human Rights Translator** fonctionne entièrement dans votre navigateur — sans installation, sans inscription, sans serveur lisant votre livre. Déposez le PDF, collez votre propre clé d'IA, choisissez n'importe quelle langue de la Terre, appuyez sur un bouton. Le livre ressort dans l'autre langue, mis en page page par page, taille d'origine, illustrations en place, prêt à imprimer. Le manga garde ses bulles et ses onomatopées. Les sous-titres gardent leurs temps. Une bibliothèque entière se traduit dans une file pendant que vous dormez.

Et il n'invente rien : votre glossaire et vos livres de référence commandent chaque terme, audités de la couverture à l'index, avec des corrections locales avant de dépenser un seul appel d'IA supplémentaire. 37 langues d'interface — le guarani en deuxième, l'hébreu et l'arabe de droite à gauche, le tupi et le sumérien inclus. Android, iOS, Linux, Windows, macOS. Code ouvert AGPL-3.0-or-later.

À côté, la **Salle des Agents** : plusieurs IA dans une même pièce, la bon marché faisant le travail simple, la forte entraînant la faible sur votre contenu — bulletin, examen, remise de diplôme — même en jouant à Minecraft en arrière-plan, en construisant des mondes qui citent votre livre.

Ce n'est pas une démo de startup. C'est terminé, testé, publié et déjà entre les mains de la communauté, avec le jazz du groupe Rubik's Cube Human Rights en dessous. La langue est une vieille domination. PDF dedans, livre dehors — à imprimer, et faire face au colonialisme.

L'IA coûte deux pianos par mois. Aidez-nous à la faire jouer : https://www.patreon.com/c/rubikscubehumanrights

J'ai fait ce traducteur pour que personne n'ait à être étranglé pour une traduction de livre. Ça m'est arrivé en 2009. Ça peut vous arriver.

<details>
<summary>Détails : comment ça marche, partie en arrière-plan, roadmap et crédits</summary>

📚 Ajouter des livres · Prochaines options guidées: 🎓 S'entraîner avec ces livres · ❓ Poser une question sur les livres · 📝 Examen sur les livres (PDF · CBZ/ZIP · TXT · MD · JSON · CSV · SRT/VTT/ASS)

Playground des IA dans Plus d’options : expériences de pédagogie mariste (présence, simplicité, esprit de famille, amour du travail) et de constructivisme (apprendre en faisant, prédire-expliquer-vérifier, l’erreur devient une leçon), sans lien avec une institution mariste.

## Comment ça marche

Collez une ou plusieurs clés d'IA, d'entreprises différentes si vous voulez. La salle reconnaît l'entreprise au format de la clé, et la clé reste seulement dans cet onglet — fermé, elle disparaît. Sans clé ça marche aussi : vous obtenez un prompt prêt à copier-coller dans l'IA de votre choix.

Écrivez la tâche, ou déposez vos livres et demandez à partir d'eux. La salle mesure la difficulté ici même sur votre appareil, sans dépenser d'IA : le simple va à la pas chère, le difficile à la forte. Si l'une échoue ou répond trop court, la suivante prend le relais — vous ne payez que pour ce qu'il fallait.

Dans l'école, une IA en entraîne une autre sur votre contenu : la forte corrige la faible, dit exactement ce qu'elle a réussi (renforcement positif spécifique, pas de compliment vide) et où elle a trébuché. La faible apprend votre sujet et finit par résoudre seule. Le bulletin montre qui réussit le plus, l'examen met à l'épreuve, le cahier garde ce qui a été appris, et une bonne note devient une remise de diplôme.

## Vos clés API

Un seul champ, une clé à la fois : l'entreprise est détectée au format de la clé. Coller une autre clé ajoute une autre entreprise. Watson ouvre le champ Project ID ; Cloudflare ouvre l'Account ID. La clé reste seulement dans cet onglet, jamais gardée ni envoyée chez nous ; la tâche va directement de votre navigateur à l'IA choisie et les statistiques restent sur l'appareil.

- Musique : Rubik's Cube Human Rights
- Patreon: https://www.patreon.com/c/rubikscubehumanrights
- https://humanrights.bio.link/

Un projet de Rubik's Cube Human Rights. Code ouvert.

## La partie en arrière-plan, expliquée

- **IA Labs démarre OFF :** à chaque ouverture, l'expérimental est éteint, même en collant l'API. En allumant le ON/OFF, la partie tourne derrière l'interface et la progression de la tâche élève l'œuvre, couche par couche.
- **Livre dans la partie :** avec un livre ajouté (ou gardé sur l'appareil), chaque couche cite un passage du livre, pour que les spectateurs voient ce que les agentes ont compris. Sans livre, le monde s'ouvre libre et lentement.
- **Elles construisent et discutent :** un bâtiment, un monde ou un monument s'élève avec un renforcement positif à chaque couche ; entre deux parties, elles discutent avec un humour léger. C'est une mise en scène locale : aucun appel d'IA supplémentaire et aucune consommation de votre clé. Chaque IA dit son code unique de session chaque fois qu'elle parle.
- **Caméra et retours :** plans de cinéma, orbite, grue, gros plan, vue du dessus, vue d'ensemble isométrique et mouche ; les spectateurs donnent 💚/👎 et le plan renforcé apparaît davantage lors des prochaines rediffusions, uniquement sur cet appareil.
- **Rediffusions enregistrées :** jusqu'à 20 sessions précédentes restent sur l'appareil, sans doublon, pour télécharger à nouveau le JSON ; effacer les données du site efface les rediffusions.
- **MP4 et YouTube :** à la fin, la session en JSON et le timelapse en MP4 se téléchargent automatiquement (si le navigateur ne connaît que WebM, le nom du fichier indique WebM), avec titre, description et tags prêts ; la mise en ligne sur YouTube se fait uniquement sur votre compte, la clé ne figure jamais dans le fichier, et vérifiez les passages du livre dans la session avant de partager.

## Limites honnêtes et comment tester

Site ?v=labs101, 37 langues. Logiciel prêt à tester par la communauté : installer les paquets sur une vraie machine et tester avec une vraie clé sur Android reste un test de la communauté — si ça casse, ouvrez un ticket avec appareil + étape où ça s'est arrêté. Paquets libres, sans dépôt APT/OBS et sans signature Windows/Apple. Android/iOS : par le navigateur, sans installer. TempleOS est resté dehors : pas de réseau.

## Roadmap

- [x] Phase 1/4 ✓ KISS · PDF/manga/sous-titres · glossaire
- [x] Phase 2/4 ✓ mise en page/impression · bulk · bibliothèque
- [x] Phase 3/4 ✓ école d'agents · Apprendre · SRD
- [x] Phase 4/4 ✓ IA Labs voxel/Golly/Minetester · 37 langues
- [x] Phase 5 ✓ guérilla : rotation · patch · hygiène · calibrage
- [x] Phase 6 ✓ hors ligne · tableaux · intérieur · couverture · réviseur · cognats

- [x] EleutherAI Minetester (RL · Minetest): https://blog.eleuther.ai/minetester-intro/ — reward relay · lockstep · headless replay (IA Labs, OFF)

- [x] École guidée KISS : tâche, clé facultative, réponse ; le reste dans Plus d'options
- [x] APIs avec la clé de la personne, uniquement dans l'onglet ; simple pour l'économique, difficile pour la puissante, escalade automatique
- [x] Une IA en entraîne une autre sur le contenu de la personne : bulletin, examen, cahier, remise des diplômes, renforcement positif
- [x] Playground pédagogie mariste + constructivisme, modèles de cours, sources citées (y compris des articles coréens)
- [x] Livres guidés : ajouter, entraîner, poser des questions, examen ; bibliothèque et statistiques uniquement sur l'appareil
- [x] **IA Labs démarre OFF :** à chaque ouverture, l'expérimental est éteint, même en collant l'API. En allumant le ON/OFF, la partie tourne derrière l'interface et la progression de la tâche élève l'œuvre, couche par couche. · MP4
- [x] Minecraft/Minetest : salles, caméra, œuvre collective du livre, replay avec menu Twitch et chat
- [x] 37 langues, guarani en deuxième ; musique du groupe ; PWA hors ligne
- [x] Voxel léger type Forma ON/OFF : IA Labs OFF à chaque ouverture ; allumé, chaque API est une joueuse avec code-utilisateur et personnalité unique, panneau latéral délirant depuis le livre
- [x] Journalières de la partie : temps joué par API et sa personnalité, additionné par jour et gardé seulement sur l'appareil
- [x] Bulle flottante 💬 en streaming des IA qui subjectivent ; références scientifiques et FOSS expliqués dans la roadmap
- [x] API streameuses dans Minecraft, bouton éteindre le stream, exemple Adamastor (Camões, domaine public)
- [x] Le hash de l'API crée le monde (fournisseur+code, jamais la clé) · envoi des paramètres du professeur (JSON/clé=valeur)
- [x] 🧪 IA Labs — donate for more · Phase Hôpital de Santé Mentale des APIs (coin supérieur droit), expérimental OFF à chaque ouverture ; En savoir plus dans la bulle avec des exemples d'APIs gratuites (Gemini, Groq, OpenRouter, NVIDIA, Mistral — vérifiez la limite, clé seulement dans l'onglet)
- [ ] Tester avec une vraie clé sur l'Android de la communauté et corriger les tickets
- [ ] Nouvelle fonction uniquement si la communauté la demande lors du test

</details>

## 🙏 Remerciements aux IA consultées

- Muse (Meta)
- Gemini · Google AI (Google)
- Claude (Anthropic)
- ChatGPT (OpenAI)
- NVIDIA AI (NVIDIA)
- Grok (xAI)
- Qwen (Alibaba)
<!-- labs101-i18n -->
## 💬 Salle des madames — labs101

[chat.html](https://gucras0.github.io/sala-de-agentes/chat.html) · [📖 Tutoriel Google — clé gratuite et toute la Salle, pas à pas sur le téléphone](docs/i18n/fr.md) · [CHANGELOG.fr.md](CHANGELOG.fr.md)

1. 🔑 1. Mettre mes API
2. ✍️ 2. Écrire le sujet
3. ▶ Ouvrir la salle : elles discutent toutes seules
4. 📋 Copier le journal à coller à Muse
