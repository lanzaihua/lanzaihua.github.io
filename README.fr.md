# Carnet d’erreurs de quatre matières

<!-- locale-links:start -->
[简体中文](README.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Português](README.pt.md) · [Русский](README.ru.md)
<!-- locale-links:end -->

> **Guide du site actuel** — Cet outil couvre quatre matières. L’inscription, la connexion et la synchronisation cloud des comptes ne sont pas encore ouvertes. L’étude ne nécessite pas de compte. La banque contient 15 010 exercices et 118 modèles de solution ; la couverture complète en dix langues est en développement.

## Prise en main

1. **[https://lanzaihua.github.io](https://lanzaihua.github.io)** — Ouvrez le site en ligne. GitHub Pages est publié depuis la branche principale par Actions. En local, exécutez `npm run build` puis ouvrez `dist/index.html`.
2. Choisissez une matière et ajoutez une erreur manuellement ou utilisez la saisie assistée par IA.
3. Résolvez d’abord l’exercice, puis comparez le corrigé type, l’explication détaillée et le modèle. Entraînez-vous sur des exercices analogues de la banque.

Historique des versions: [Release](https://github.com/lanzaihua/lanzaihua.github.io/releases/tag/v2027.01.02) · [source.zip](https://github.com/lanzaihua/lanzaihua.github.io/releases/download/v2027.01.02/source.zip).

Cette édition conserve l’unique version quotidienne v2027.01.02 et comprend les modifications ci-dessous du 2027-01-02. L’heure de publication, les téléchargements et les sommes de contrôle figurent dans l’enregistrement GitHub Release effectif. Le build du site figure dans le badge ci-dessus. Le guide détaillé est généré à partir de ce README et s’ouvre dans le site principal.

| Pour | Contenu | Stockage |
|---|---|---|
| Algèbre, analyse, géométrie analytique et économie à l’université : correction des erreurs et préparation aux examens | **118** modèles de résolution · **8350** exercices de type examen (dont 100 exercices complémentaires d’économie) + **1876** exercices de manuel + **4784** exercices de recueil · carnet unifié | IndexedDB par défaut ; export/import des sauvegardes JSON |

## Quatre matières

| Matière | Thèmes principaux | Modèles | Banque d’exercices |
|---|---|---:|---:|
| Algèbre supérieure | Déterminants, matrices, systèmes linéaires, espaces vectoriels, applications linéaires, valeurs propres, formes quadratiques, espaces euclidiens | 52 | 2429 |
| Analyse mathématique | Limites, continuité, dérivées, intégrales, séries, calcul à plusieurs variables, intégrales curvilignes et de surface | 29 | 8352 |
| Géométrie analytique | Vecteurs et coordonnées, plans et droites de l’espace, cylindres, cônes, surfaces de révolution, coniques et quadriques | 13 | 1241 |
| Économie occidentale | Offre et demande, élasticité, consommateurs, producteurs, coûts, structures de marché, défaillances du marché, PIB, IS–LM, AD–AS, chômage, inflation, croissance | 24 | 2988 |
| **Total** | | **118** | **15010** |

Chaque matière dispose de son propre carnet, de sa numérotation, de ses chapitres, modèles et exercices.

## Fonctionnalités

### Consigner les erreurs

- Chaque carnet a ses identifiants uniques, par exemple <code>A-001</code> en algèbre, <code>M-001</code> en analyse, <code>G-001</code> en géométrie et <code>E-001</code> en économie.
- Consignez l’énoncé original, la solution rédigée pour l’examen, l’analyse détaillée, la réponse, le modèle, le chapitre, les notions clés, la difficulté et la cause de l’erreur.
- L’état de maîtrise actualise les statistiques de l’accueil et de la matière.
- Filtrez par mot-clé, chapitre, cause, modèle, difficulté ou état. Modifiez, supprimez ou dépliez les fiches pour les lire.

### Modèles et banque d’exercices

- Consultez 118 modèles par matière et chapitre. Accédez directement au chapitre depuis le sommaire.
- Chaque modèle présente les indices de reconnaissance, la méthode privilégiée, les étapes et les pièges courants.
- Parcourez 8350 exercices de type concours (dont 100 compléments d’économie), 1876 exercices de manuels et 4784 exercices de recueils. Dépliez chaque fiche pour voir corrigé type, analyse, réponse, étapes clés et pièges.
- Copiez le code Markdown ou créez des liens en lecture seule pour les modèles, exercices et erreurs.
- L’outil de dessin commun prend en charge points, segments, droites, cercles, polygones, vecteurs, fonctions, courbes paramétrées, coniques, régions et texte. Ajoutez des figures aux énoncés, solutions, analyses, erreurs, sujets, examens et partages. DOCX intègre des PNG. Les 8350 questions de base suivent un quota par chapitre et niveau de 1 à 5★ de 10 questions fermées, 10 à compléter et 10 rédactionnelles. La base comprend les 100 compléments d’économie. Les 1876 exercices de manuels et 4784 de recueils sont hors quota.
- Les exercices d’analyse des chapitres 1 à 23 proviennent des images des pages. Le recueil de Demidovitch comprend 3861 exercices avec numéros d’origine, dont 273/820 du tome 1 et tous les exercices récupérables des tomes 2 à 6. Les exercices du manuel d’algèbre correspondent à leurs numéros. Les guides et sélections incluent les éléments récupérables. Consultez la [matrice de couverture](docs/audit/BANK-INGEST-COVERAGE.md) par source.

### Carnet unifié

- **Cahiers manuscrits** avec stylos, surligneurs, gommes, lignes droites, lasso, 10 papiers, plusieurs pages, texte et images.
- **Notes de connaissances** avec Markdown, <code>[[liens]]</code>, liens retour, étiquettes, recherche intégrale et graphe des relations.
- **Recherche commune** dans Tout, Cahiers et Notes de connaissances.
- **Numérisation intelligente** avec recadrage automatique, filtres, rotation, numérisation continue multipage, OCR et export PDF après enregistrement.
- **Transferts** pour convertir images et PDF en pages, exporter en PNG/PDF et inclure les données dans les sauvegardes JSON.

### Saisie assistée par IA

Configurez un modèle puis saisissez un énoncé ou envoyez son image pour obtenir ensemble une solution d’examen, une explication détaillée, la réponse, quatre rubriques de modèle et 1 à 2 variantes.

- Les paramètres proposent des interfaces compatibles OpenAI, DeepSeek (y compris l’ancienne configuration Harness), Claude, Gemini, Grok, Qwen et Moonshot Kimi. La disponibilité dépend des droits, de la région et du réseau.
- Si vous demandez un diagnostic, le modèle indique d’abord l’étape fautive, l’obstacle, la correction et la prévention, puis donne le corrigé type.
- Les avis DeepSeek suivent les périodes de pointe officielles des jours ouvrés, de 09:00 à 12:00 et de 14:00 à 18:00. Les week-ends et jours fériés sont entièrement en heures creuses.
- En période de pointe, gardez localement questions et images en attente pour les envoyer en heures creuses.
- Les nouveaux exercices peuvent rejoindre la file locale de complétion automatique ; elle est conservée à la fermeture et reprise à la réouverture.



### Révisions finales

- Dans les statistiques, ouvrez une matière par cause d’erreur ou chapitre et choisissez « Reprendre ces exercices » pour travailler sur les résultats filtrés. La progression reste propre à cette série. Les validations quotidiennes relèvent du programme de révision.
- La révision question par question présente l’énoncé et les figures d’origine. Écrivez votre réponse ou votre raisonnement avant de déplier l’explication. Comparez cette tentative, l’erreur initiale et le corrigé type. Évaluez-vous en tenant compte de la prochaine date proposée à chaque niveau. Les brouillons restent disponibles pendant la série.
- Programme, création de sujet et examen blanc ont des accès distincts. Chapitres et dates d’examen déterminent notions quotidiennes, sections du manuel, tous les modèles de réponse, exemples avec corrigés types, modèles, analyses et pièges ainsi qu’aides-mémoire et conseils.
- Si l’IA est configurée, « Personnaliser avec l’IA » réorganise les unités selon chapitres, date et durée. La banque locale valide chapitres, modèles et identifiants. Le programme local est conservé en cas d’échec ou de délai dépassé. Un clic suffit pour le rétablir.
- Ajoutez erreurs et exercices de la banque aux ressources. Choisissez les sujets par durée et chapitres. Le barème intelligent limite les questions fermées à 7 points, pondère la rédaction selon la difficulté et totalise 100 points. Les notes sont ajustables manuellement.
- Modifiez questions, réponses et points en ligne. Réordonnez, ajoutez ou retirez des questions.
- Markdown + LaTeX affiche les erreurs relevées par l’IA, les étapes clés, les pièges et vos réponses. Les fiches d’erreurs conservent options, mauvais choix, réponses et obstacles sans exposer les $$...$$ bruts. Le manuscrit accompagne la question en PNG sur fond blanc pour transcription avant notation. Les passages non reconnus sont évalués avec prudence.
- Exportez en DOCX ou passez par Imprimer pour enregistrer un PDF.

### Règles de rédaction

- **Contenu universitaire** — Adoptez un registre formel, précis et sobre pour questions, démonstrations, solutions, analyses, modèles et notions. Suivez les manuels et revues de la langue cible. Évitez argot, tournures ludiques, exclamations et émojis.
- **Accueil, rappels et questions** — Adressez-vous au lecteur avec chaleur et précision dans les conseils, confirmations et vues vides. Évitez injonctions, reproches et promesses excessives.
- La traduction de l’interface et la génération IA suivent les mêmes règles de ton ; le cache de traduction est en version 11.

### Données, sauvegardes et langues

- Sans synchronisation auto-hébergée, les données restent dans ce navigateur ; exportez une sauvegarde avant de changer d’appareil ou d’effacer les données du site. Les liens longs et courts sont indépendants des comptes ; les détenteurs d’un lien public peuvent lire le contenu partagé. Configurez votre service et vos clés IA, qui peuvent entraîner des frais ; vérifiez les réponses. Les clés cloud, la corbeille des comptes et leurs textes juridiques ne sont pas encore ouverts.
- Les sauvegardes JSON comprennent par défaut erreurs personnelles, modèles et exercices personnalisés, notes et réglages. La page fournit 15010 exercices et 118 modèles intégrés. Exclus des sauvegardes, ils ne reviennent pas à une ancienne version à l’import. Fusionnez ou remplacez les données personnelles.
- Les sauvegardes dans la langue actuelle prétraduisent le contenu selon la configuration existante et exportent des fichiers .json.gz compressés.
- Le chinois simplifié est intégré, le chinois traditionnel partiellement. Les huit autres langues nécessitent une IA configurée pour générer et mettre en cache les traductions ; sans IA, le chinois simplifié reste utilisable. La langue est mémorisée ; interface, banque, guide, notes et dialogues partagent le cache v11.
- Le guide détaillé intégré au site, le README et les notes de version proposent dix langues intégrées, sélectionnables indépendamment sans IA. Les éléments de notification correspondant exactement aux notes utilisent les mêmes traductions. Les autres écrans, questions, notions et contenus utilisateur ne sont pas encore entièrement couverts dans les dix langues.

- GitHub Pages nécessite une connexion à la première visite. IndexedDB met les exercices en cache par matière, les actualise à chaque nouvelle compilation et peut réutiliser le cache précédent hors ligne. Les skills des manuels se téléchargent dès que la recherche de notions ou l’IA a besoin du contenu des manuels. Le fichier unique les intègre.

## Interface

<p align="center"><sub>Aperçu · Cahier · Modèles · Consignes</sub></p>

<table>
<tr>
<td width="50%"><img src="assets/v2/20261127-overview.png" alt="Aperçu" width="100%"><br><sub><b>Aperçu</b> · Chapitres, maîtrise et causes d’erreur</sub></td>
<td width="50%"><img src="assets/v2/20261127-notes.png" alt="Cahier" width="100%"><br><sub><b>Cahier</b> · Écriture manuscrite et notes de connaissances Markdown</sub></td>
</tr>
<tr>
<td width="50%"><img src="assets/v2/20261127-templates.png" alt="Modèles" width="100%"><br><sub><b>Modèles</b> · Sommaire des chapitres et cartes sur deux colonnes</sub></td>
<td width="50%"><img src="assets/v2/20261127-guide.png" alt="Consignes" width="100%"><br><sub><b>Consignes</b> · Cinq points essentiels, numérotation et intervalles de révision</sub></td>
</tr>
</table>

<p align="center"><img src="assets/v2/20261127-final.png" alt="Révisions finales" width="860"><br><sub><b>Révisions finales</b> · Programmes, sujets et examens chronométrés</sub></p>

<p align="center"><img src="assets/v2/20261127-welcome.png" alt="Avis de première visite" width="820"><br><sub><b>Première visite</b> · Rappel unique quand l’IA n’est pas configurée</sub></p>

## Écrans

| Appareil | Fenêtre | Disposition |
|---|---|---|
| Téléphone | 390 × 844 | Une colonne, barre compacte, actions sur plusieurs lignes, filtres de banque repliés et défilement interne des dialogues |
| Tablette en portrait | 834 × 1112 | Volet masqué, paramètres de largeur 780 et historique sur deux colonnes |
| Tablette en paysage | 1112 × 834 | Paramètres de largeur 860 et historique sur deux colonnes |
| Ordinateur | 1440 × 1000 | Corps de largeur limitée, paramètres de largeur 860 et historique sur deux colonnes à la largeur 860 |

Les longues formules défilent dans leur cadre sans élargir la page. Sur téléphone, les lignes des consignes et statistiques deviennent des cartes lisibles sans glissement latéral.

<details>
<summary><b>Commandes de vérification de la mise en page adaptative</b></summary>

    npm ci
    npx playwright-core install --with-deps chromium
    npm run qa:responsive

Sur huit tailles d’écran, vérifiez accueil, aperçus, erreurs, modèles, banque, consignes, notes, révisions finales, paramètres et historique. Essayez les liens des matières, sources, chapitres et sections, le dialogue des chapitres d’examen, la création de notes et l’import et l’export des sauvegardes.

</details>

## Données et confidentialité

Sans synchronisation auto-hébergée, les données restent dans ce navigateur ; exportez une sauvegarde avant de changer d’appareil ou d’effacer les données du site. Les liens longs et courts sont indépendants des comptes ; les détenteurs d’un lien public peuvent lire le contenu partagé. Configurez votre service et vos clés IA, qui peuvent entraîner des frais ; vérifiez les réponses. Les clés cloud, la corbeille des comptes et leurs textes juridiques ne sont pas encore ouverts.

## Administration et heures

Les annonces et la gestion sont distinctes des données d’étude privées ; seuls les administrateurs autorisés peuvent intervenir. Les annonces sont traduites en dix langues dans la limite quotidienne du serveur ; l’administrateur vérifie et publie. Les heures du site suivent l’appareil, les contrôles et expirations l’horloge serveur, et les dates du dépôt l’heure de Pékin.

## Historique des versions

### 2027-01-02 · Notes et guide du site

**11 éléments · 11 groupes**

Améliore la confirmation d’enregistrement des notes, le guide détaillé et la traduction des annonces. La synchronisation des comptes reste fermée.

| Groupe | Modifications |
|---|---|
| **Apparence** | Le centre de gestion et l’ancien accès aux annonces proposent les thèmes système, clair et sombre. La session administrateur et les brouillons traduits sont conservés ; la préférence d’apparence est enregistrée localement. |
| **Quota de traduction** | Affiche les tentatives restantes et le prochain renouvellement confirmés par le serveur, dans le fuseau de l’appareil. Lorsque le quota est épuisé, la traduction automatique est désactivée mais la saisie manuelle reste possible. Actualiser le quota conserve les brouillons. Quota quotidien et services de compte publics inchangés. |
| **Centre de gestion** | Après vérification de la signature administrateur, huit modules : gestion des annonces, état du service d’annonces, journal des opérations, versions et banque, contrôle des services publics, commande de maintenance, audit de maintenance et contrôle de structure de la banque. La maintenance suspend seulement les nouvelles publications et la traduction automatique, sans bloquer la lecture des annonces publiées ni le retrait d’urgence. Aucun accès aux comptes, erreurs ou clés API privés. |
| **Traduction des annonces** | Le serveur d’annonces utilise un nouveau modèle de traduction et contrôle strictement les résultats dans dix langues. Le quota quotidien serveur demeure ; l’administrateur vérifie puis publie lui-même. |
| **Enregistrement des notes** | Les notes de connaissances distinguent enregistrement en cours, enregistré et non enregistré. Un enregistrement immédiat est tenté au changement de note, au retour à la bibliothèque ou au masquage de la page. Garder la page ouverte si l’écriture n’est pas confirmée. Cette confirmation concerne le stockage local, pas la synchronisation cloud. |
| **Guide interne** | La présentation détaillée dans Conventions utilise une page interne générée à partir du même README du dépôt. Seule cette page renvoie au README original sur GitHub, sans lien direct depuis l’accueil. |
| **Correction de l’accès au guide** | La présentation détaillée à son emplacement et dans son style d’origine sur l’accueil, ainsi que l’accès sous Conventions, ouvrent une boîte de dialogue intégrée au site sans navigation vers une page distincte. Le guide provient directement du README du dépôt ; son seul lien vers le README GitHub se trouve dans le guide. |
| **Documentation en dix langues** | Le README et les notes de version incluent le chinois simplifié et traditionnel, l’anglais, l’allemand, le français, le japonais, le coréen, l’espagnol, le portugais et le russe, avec un choix de langue indépendant sur le site. Tous les groupes de modifications historiques ont été vérifiés par rapport à la source. La synchronisation des comptes reste fermée. |
| **Corrections de navigation** | Corrige les écarts entre l’URL et la page affichée lors du chargement lent de la banque de questions ou de la mise à jour des données locales depuis un autre onglet. Le guide interne ne modifie plus l’URL ; gestion des partages, navigation par matière, retour/avance et actualisation conservent la page correspondante. |
| **Banque de questions et figures** | Corrige les démonstrations et la convergence aux extrémités de neuf exercices de séries entières MA-6582–MA-6590 et ajoute des courbes exactes des fonctions et sommes partielles. Les énoncés et réponses restent inchangés ; seuls les corrigés et figures sont améliorés. |
| **Traductions intégrées de la banque** | Ajoute des contenus vérifiés en dix langues pour 843 exercices dont les empreintes de source correspondent exactement aux originaux. Consultation, recherche, solutions, copie Markdown, partage par lien long et lecture hors ligne sont pris en charge. Les traductions non vérifiées conservent le texte original avec une mention explicite. Les énoncés, réponses, comptes de production et le serveur de synchronisation restent inchangés. |

<details>
<summary>Versions antérieures · 37</summary>

### 2027-01-01 · Dates et synchronisation

**3 éléments · 3 groupes**

Corrige les dates et les indications de synchronisation, et ajoute un accès indépendant à la gestion des annonces réservé aux administrateurs autorisés.

| Groupe | Modifications |
|---|---|
| **Dates** | Une date seule ne reçoit aucune heure inventée. Les nouvelles heures explicites sont converties du fuseau de l’appareil en dates ISO représentant le même instant sur tous les appareils. Les dates historiques connues restent inchangées. |
| **Synchronisation** | Le site principal signale explicitement que la synchronisation cloud des comptes n’est pas ouverte. Le pied de page ne signale plus systématiquement un enregistrement local ; la synchronisation auto-hébergée affiche son état réel. Cette version n’ouvre ni inscription ni synchronisation des comptes et ne modifie pas le serveur. |
| **Annonces** | L’accès indépendant /admin est réservé aux administrateurs autorisés, reprend le design du site et sépare la gestion des annonces, l’état du service et les journaux. Saisie manuelle en dix langues, vérification, publication et retrait sans accéder aux données privées des utilisateurs. L’ancien accès reste compatible ; seuls les administrateurs préenregistrés détiennent des identifiants, les pages publiques n’en génèrent plus. Annonces immédiates ou programmées ; après rejet explicite, corriger et réessayer. Un modèle gratuit traduit en dix langues, conserve l’original, divise les textes longs, explique les échecs et protège les brouillons. L’administrateur relit chaque traduction avant publication. Le centre de notifications réserve une catégorie aux annonces. |

### 2026-12-09 · Entraînement par cause d’erreur et autoévaluation sur la même notion

**5 entrées · 5 groupes**

Les statistiques permettent de reprendre les exercices un par un par cause ou chapitre, de traiter 3 problèmes prioritaires et de vérifier la même notion en analyse mathématique.

| Groupe | Modifications |
|---|---|
| **Classement des erreurs** | Dépliez une fiche pour préciser la cause. Chaque matière propose des étiquettes courantes. Les statistiques et les filtres incluent les étiquettes propres à la matière, celles importées et les problèmes sans étiquette. |
| **Entraînement depuis les statistiques** | Depuis la répartition par cause ou chapitre, ouvrez les erreurs de la matière et reprenez les résultats filtrés un par un. Les chapitres homonymes sont comptés séparément par matière. Le filtre initial revient en fin de série. |
| **Comparaison des solutions** | Rédigez votre réponse ou votre raisonnement avant de révéler l’erreur initiale, la figure et le corrigé type. Les quatre niveaux d’autoévaluation quotidienne indiquent les dates prévues de prochaine révision. |
| **Les 3 priorités** | Le programme quotidien privilégie jusqu’à 3 erreurs dont l’échéance est la plus ancienne. Les exercices sautés et ceux hors série restent en attente. |
| **Autoévaluation sur la même notion** | Sous une explication d’analyse mathématique, choisissez un autre exercice sur la même notion. En l’absence de correspondance, les autres notions du chapitre sont exclues. Les réponses sont masquées au départ. L’autoévaluation ne change ni le niveau de maîtrise ni le calendrier de l’exercice initial. |

<img src="assets/v2/20261209-changelog.png" alt="Nouveautés et historique replié" width="820">

### 2026-12-07 · Démarrage allégé et corrections d’exercices

**3 entrées · 3 groupes**

La version en ligne charge les ressources des manuels à la demande, corrige 6 exercices d’algèbre supérieure et actualise les indications de couverture.

| Groupe | Modifications |
|---|---|
| **Chargement initial** | GitHub Pages charge les ressources des manuels lors de la première recherche de notions ou utilisation d’une fonction d’IA qui en a besoin. La version en fichier unique les intègre toujours. |
| **Corrections** | Les hypothèses ont été complétées, les ambiguïtés des questions à choix unique levées et les solutions et explications actualisées pour 6 exercices d’algèbre supérieure. |
| **Couverture** | Le tome 1 de Demidovitch comprend 273 exercices avec leur numérotation d’origine. Les exercices récupérables des tomes 2 à 6 ont été saisis. |

### 2026-11-30 · Révisions par date et corrections du partage

**7 entrées · 7 groupes**

Consultez les programmes et les erreurs à revoir par date. Les avis de mise à jour en double ont disparu. Les liens, les messages de partage et la navigation entre erreurs ont été améliorés.

| Groupe | Modifications |
|---|---|
| **Révisions regroupées** | Le programme du jour et les erreurs à revoir suivent la date de l’appareil. Seule la journée en cours est dépliée au départ. Changez de date pour voir les autres programmes et le travail à venir. Chaque page affiche au plus 8 erreurs, avec références aux chapitres et paramètres du programme repliés. |
| **Notifications** | Les nouveautés du même jour actualisent l’avis existant. Les quatre filtres de catégorie sont accessibles au clavier. Les avis supprimés ne reviennent pas après actualisation tant qu’il n’y a pas de véritable nouveauté. |
| **Partage** | La lecture des liens courts évite les caches périmés du navigateur. En cas de changement rapide de partage, une réponse tardive ne peut écraser le partage actif ni le résultat de vérification. Les pages distinguent aperçu en lecture seule et importation. En cas d’échec de la copie, la copie manuelle est proposée. Le message de réussite indique l’état réel de l’enregistrement. La lecture du corps de réponse d’un lien court est relancée après dépassement du délai. |
| **Démarrage** | L’accueil et les quatre matières apparaissent en premier. Les nombres réels suivent le chargement de la banque. |
| **Doublons d’examen** | Les examens blancs standard comparent les énoncés de formats différents pour éviter les doublons entre questions fermées et rédactionnelles. |
| **Service local** | L’accès local reste possible si les interfaces réseau ne peuvent pas être énumérées. Les noms d’hôte d’origine inconnue restent refusés. |
| **Navigation dans les erreurs** | Même si l’identifiant du lien est mal formé, la liste reste accessible et consultable. |

### 2026-11-29 · Rétablissement des liens courts et ajout de la file de révision

**8 entrées · 8 groupes**

GitHub Pages et les liens courts sont rétablis. Améliorations de la gestion des liens longs et courts, de la file de révision, de la navigation dans les examens blancs et des graphes de notes de connaissances.

| Groupe | Modifications |
|---|---|
| **Liens courts** | GitHub Pages passe à la publication par Actions et l’entrée principale rouvre. Les liens courts utilisent une API HTTPS. La création accepte une preuve de travail à durée limitée avec vérification de la signature et de l’origine côté serveur et limitation du débit. |
| **Durée de validité** | Choisissez une durée prédéfinie ou personnalisée de 10 secondes à 3 ans, ou un lien permanent. La date d’expiration apparaît à la création. Révoquez les liens dans Mes partages. |
| **Vérification** | Avant l’envoi, consultez l’état du défi, l’identifiant de compilation et la procédure de révocation. Les anciens horodatages en millisecondes sont normalisés avant vérification. En cas de panne réseau, un nouvel essai est possible. Les partages expirés ou révoqués masquent la commande d’importation. |
| **Mes partages** | Filtrez par longueur de lien et revenez à la liste initiale après consultation. Les liens longs ne nécessitent aucun envoi. Ouvrez l’URL complète sur un autre appareil. |
| **Graphe des relations** | Les longues explications passent à la ligne et chaque matière a sa couleur de légende. Les graphes denses affichent moins de liens déduits tout en conservant les liens wiki explicites. |
| **Navigation dans l’examen** | Le saut vers une question tient compte de la hauteur réelle de l’en-tête fixe pour laisser l’énoncé visible. |
| **Révision** | La file réunit les erreurs à revoir aujourd’hui ou en retard, avec autoévaluation individuelle et objectifs quotidiens. Quatre appréciations règlent le prochain intervalle. |
| **Sécurité** | Validation des couleurs des graphes et des cahiers et des adresses d’images des documents. Renforcement de l’échappement à la compilation, des écritures en cache et des dépendances d’intégration continue. |

### 2026-11-28 · Liens courts de partage et illustrations

**5 entrées · 5 groupes**

Sept types de contenus peuvent être partagés avec des liens facultatifs de 9 caractères. Ajout de tracés et de graphes de relations. Amélioration de la détection des doublons pour la saisie par IA et les sujets, des commandes de bas de page de l’examen et des filtres de notifications. 262 tests réussis. La publication Pages du site était en attente.

| Groupe | Modifications |
|---|---|
| **Liens de partage** | Copiez le lien vers un exercice de la banque, une erreur, un modèle, un sujet d’entraînement, une copie d’examen, un cahier manuscrit ou une note de connaissances. Le contenu compressé dans l’URL ouvre une question, un corrigé, un sujet ou un cahier en lecture seule, indépendamment de l’IndexedDB de l’expéditeur, sans écrire dans les données du lecteur ni inclure de clé d’IA. |
| **Liens courts** | Les sept types acceptent des liens de 9 caractères. Avec autorisation explicite, le contenu compressé est envoyé à Cloudflare Worker et D1 pour lecture sur tout appareil. Le jeton de révocation reste local. La révocation efface immédiatement le contenu distant. Sans configuration, les liens courts sont désactivés et les liens longs restent disponibles. |
| **Tracés** | Les quatre matières prennent en charge points, segments, droites, cercles, polygones, vecteurs, fonctions, courbes paramétrées, coniques, régions et texte. Les énoncés, corrigés types, explications, erreurs, sujets, examens et partages acceptent des figures. DOCX intègre des PNG. Les paramètres permettent de rétablir la présentation en trois étapes. Les 11 premiers exercices représentatifs sur les coniques, les fonctions en analyse et le modèle IS–LM ont reçu des tracés vérifiés par les résidus des équations. Ajout de 6 maillages de quadriques en 3D, dont un paraboloïde de révolution, un cône, un hyperboloïde à deux nappes et des paraboloïdes elliptique et hyperbolique. Le nombre d’exercices sur les surfaces en 3D atteint 8. |
| **Graphe des relations** | Les notes de connaissances déduisent des liens à partir des matières, chapitres, 574 notions et étiquettes textuelles. Les [[liens wiki]] explicites gardent leur direction. Un lien déduit exige une notion, un chapitre ou une étiquette en commun ou une forte ressemblance textuelle. Une simple étiquette générale de matière ne suffit pas. Les nœuds s’organisent autour des libellés. Faites glisser ou zoomez à la molette, cliquez pour voir la justification et double-cliquez pour ouvrir. Sur téléphone, la zone de dessin s’ouvre directement avec un seul chemin de retour à l’édition. |
| **Interaction** | Les sept types de partages en lecture seule s’importent d’un clic dans la collection appropriée. Les doublons de contenus intégrés sont refusés. Transférez les questions entre erreurs et banque. La saisie par IA et la génération de sujets écartent d’abord les énoncés similaires à plus de 50 %. Les boutons au bas de l’examen ont des marges. À 360px, les quatre filtres forment une grille de 2×2. Les nouveautés du jour actualisent les groupes dans un même avis sans nouvel envoi. Les paramètres ajoutent Tracés et Notes. Les indications retrouvent leur position. Les deux types de notes acceptent directement les tracés. La banque 3D contient 8 exercices sur les surfaces (GE-TX201/GE-TX188 et 6 quadriques). |

<img src="assets/v2/20261128-changelog.png" alt="Partage, dessin et graphes" width="820">

### 2026-11-27 · Compléments du premier tome et achèvement de la banque

**1 entrées · 1 groupes**

La banque atteint 15010 exercices. Avec 102 ajouts du tome 1 de Demidovitch, le tome 1 atteint 273/820. La relecture individuelle et le contrôle des difficultés relèvent 0 anomalie. 232 tests réussis.

| Groupe | Modifications |
|---|---|
| **Tome 1** | Le nombre d’exercices de Demidovitch passe de 171 à 273 sur 820. Les 273 comprennent 102 ajouts. Seuls les doublons exacts et les passages illisibles après OCR sont écartés. Les explications signalent les coquilles d’origine. |

<img src="assets/v2/20261127-changelog.png" alt="Compléments du premier tome et de la banque" width="820">

### 2026-11-22 · Notifications, difficulté et enrichissement de la banque

**9 entrées · 9 groupes**

La banque atteint 14908 exercices avec 168 exercices choisis d’algèbre, 3 compléments du guide et 1314 exercices des tomes 5 et 6 de Demidovitch (3759 sur six tomes). Corrections des filtres, étoiles, protocoles d’IA et du DOCX. Relecture individuelle terminée et 231 tests réussis.

| Groupe | Modifications |
|---|---|
| **Six tomes** | Comparaison des tomes 5 et 6 aux images des pages. Ajout de 1314 exercices (753 du tome 5 et 561 du tome 6), soit 3759 au total. Doublons écartés et coquilles signalées dans les explications. |
| **Exercices choisis** | La troisième sélection d’algèbre supérieure ajoute 168 exemples après examen des dix chapitres, sans reconstituer au hasard les passages mal reconnus ni retenir de doublons. L’algèbre passe de 2258 à 2429 et la banque à 14908. |
| **Guide d’étude** | Contrôle par numéro des compléments de la quatrième édition. L’exercice 5 du chapitre 2 et les exercices 3 et 8 du chapitre 4 apportent 3 problèmes sur les différences finies d’un déterminant binomial, une identité de rang pour $A^2=E$ et la décomposition en cisaillements d’une matrice unimodulaire d’ordre deux. Le circuit du chapitre 2, exercice 6, illisible, est consigné parmi les omissions. |
| **Notifications** | Les quatre catégories occupent une ligne fixe que les longues listes ne compriment ni ne rognent. Filtrer, développer ou supprimer ne déplace pas les commandes. Les anciennes notifications de mise à jour supprimées ou manquantes réapparaissent à la consultation suivante. |
| **Difficulté** | Réévaluation des 14908 exercices de 1 à 5 étoiles selon énoncé, sous-questions, mots-clés et longueur du corrigé dans chaque chapitre et type, avec au moins 10 par niveau. Cartes, filtres et création de sujets utilisent la même note. |
| **Relecture intégrale** | La relecture indépendante par lots de 14908 exercices a corrigé des réponses, options et explications obscures. Un registre séparé recense 148 énoncés ou choix ambigus. Aucune garantie d’absence d’erreur. |
| **Protocoles personnalisés** | Les configurations compatibles OpenAI et Anthropic acceptent une URL de base et un nom de modèle saisis à la main. Des listes vides évitent d’attribuer le modèle d’un autre fournisseur. Les nouvelles API compatibles ne nécessitent aucune modification du code. |
| **Export** | DOCX gère lettres calligraphiques, flèches bidirectionnelles, coefficients binomiaux, accents et grands opérateurs. Les exposants de plusieurs caractères ne sont plus tronqués. Un échantillon stratifié de 71 exercices donne 68 pages dans Word comme dans WPS, avec 0 commande LaTeX résiduelle et 0 débordement au contrôle page par page. |
| **Non-régression** | Les contrôles en navigateur réel exigent la visibilité complète des quatre filtres dans le panneau de notifications et les rappels de mise à jour. Audit de difficulté et 231 tests de non-régression ajoutés. Rendu, contrôle strict, LaTeX et terminologie des 14908 exercices donnent 0 anomalie. |

<img src="assets/v2/20261122-changelog.png" alt="Notifications, difficulté et banque" width="820">

### 2026-11-21 · Enrichissement de la banque et corrections d’export

**14 entrées · 14 groupes**

La banque atteint 11921 exercices avec 943 des tomes 1 et 2 de Demidovitch, 239 des chapitres 18 à 23 d’analyse, 157 exercices choisis et 26 du manuel d’algèbre. Correction de ξ et ≥ dans DOCX. 154 tests réussis.

| Groupe | Modifications |
|---|---|
| **Géométrie analytique** | Sélection de 26 exercices manquants parmi les 325 de fin de chapitre du skill de géométrie, plus 8 questions à choix et 8 à compléter de la révision et du test du premier chapitre. La géométrie passe de 1199 à 1241. Options harmonisées et énoncés et solutions comparés aux sous-sections du manuel. |
| **Originaux d’économie** | Remplacement de 160 fiches provisoires par les énoncés, corrigés types, explications détaillées, points clés et pièges de la deuxième édition d’Économie occidentale. Ajout de 105 problèmes de concours d’entrée en master issus de la banque associée, portant l’économie de 2883 à 2988. |
| **Concours** | Traitement de 8 documents à 200 dpi couvrant les éditions 1 à 12 du concours national universitaire de mathématiques, les épreuves préliminaire et complémentaire de la 13e édition et les catégories A/B des éditions 15 à 17. Après dédoublonnage, 77 exercices (29 en algèbre et 48 en analyse) conservent la session et le sujet A/B. |
| **Manuels** | Les chapitres 1 à 23 d’analyse atteignent 920 exercices dont 239 des chapitres 18 à 23 cette fois. Les tomes 1 et 2 de Demidovitch atteignent 943, dont 772 du tome 2 cette fois. Ajout de 26 exercices du manuel d’algèbre. Les doublons, illustrations manquantes et formules irrécupérables sont consignés sans reconstitution conjecturale. |
| **File d’accueil** | Échéances du jour, révisions terminées, retards et taux d’achèvement utilisent la prochaine étape non validée de chaque erreur. Accès direct à l’échéance la plus ancienne. Sur téléphone, l’espace de travail précède les matières. Le nombre total d’erreurs ne remplace plus la charge du jour. |
| **Inventaire** | L’inventaire commun comprend 11921 exercices intégrés et 118 modèles. Les ressources personnelles et importées sont comptées par identifiant unique. Accueil, statistiques et paramètres signalent les doublons sans les supprimer. Les cartes statistiques indiquent exercices et modèles disponibles, révisions dues et examens blancs remis. |
| **Intégrité** | L’export note l’heure de la dernière sauvegarde. Les paramètres indiquent état de sauvegarde, taille et intégrité structurelle. Contrôle des identifiants, champs obligatoires, heures de révision et doublons d’identifiants d’exercices ou de modèles. Les clés API restent chiffrées par AES-GCM dans IndexedDB. Aucune clé en clair dans les sauvegardes ou notifications. |
| **Catégories de notifications** | Tout, Rappels d’étude, Journal des opérations et Notifications système ont chacun leur compteur. Listes, badges de non-lus et Tout sélectionner utilisent les données réelles. Le filtrage change seulement l’affichage, sans fusionner ni supprimer d’opération importante. |
| **État de l’IA** | L’indication de connexion à l’IA dans les paramètres affiche les requêtes actives, le dernier succès, le dépassement de délai ou le dernier échec. Seule la requête courante échoue. Erreurs, programmes locaux et édition manuelle restent accessibles. Les messages excluent clés et corps des réponses distantes. |
| **Présentation** | Les cartes d’accueil distinguent ressources intégrées et ressources personnelles ou importées. Les quatre liens des matières indiquent modèles et exercices disponibles. Quatre cartes mobiles sur deux colonnes laissent assez de place aux totaux. Les filtres tiennent entre 360 et 1440 sans débordement horizontal. |
| **Taille des formules** | Fractions en ligne agrandies de 0,7× par défaut en MathML à 0,92×, en préservant dfrac sans le réduire à frac. Matrices hautes, fonctions par morceaux et ponctuation adjacente sont centrées verticalement pour garder le texte de niveau. qa:formulas contrôle la taille des fractions et la ponctuation après les formules hautes. |
| **Non-régression** | qa:polish contrôle les indicateurs de la file d’accueil, la position mobile de l’espace de travail, les ressources des statistiques et les quatre catégories de notifications. Tests unitaires ajoutés pour reviewQueueStats, libraryInventory, les catégories de notifications et l’état de l’IA. Les 154 tests ont réussi. |
| **Exercices choisis** | Ajout de 157 nouveaux problèmes récupérables des chapitres 1 à 10 du recueil d’algèbre supérieure avec solutions détaillées, des bases aux synthèses avancées. Quatre options et réponses conservées pour les questions à choix. Corrigés types et explications détaillées pour les questions rédactionnelles. Doublons et passages mal reconnus consignés comme omissions. |
| **Export** | Correction des lettres grecques et inégalités dans DOCX. xi, zeta, eta, kappa et chi ne restent plus sous forme de noms anglais. Les commandes courtes ne tronquent plus geqslant/leqslant en qslant. Réexportation de 7 pages dans Word et WPS et contrôle individuel des commandes résiduelles. |

<img src="assets/v2/20261121-changelog.png" alt="Ajouts et corrections des exports" width="820">

### 2026-11-19 · État de la planification

**2 entrées · 2 groupes**

Après réussite, le bouton indique « Planifié par l’IA ». La restauration disparaît pendant le calcul. En cas de réussite ou d’échec, l’état occupé est levé avant actualisation. 148 tests réussis.

| Groupe | Modifications |
|---|---|
| **Transitions** | Lever l’état occupé avant de réafficher le programme avec « Planifié par l’IA ». En cas d’échec, quitter « Planification par l’IA en cours… » avant d’afficher l’erreur. Masquer le retour au programme local pendant le traitement pour éviter des états contradictoires. |
| **Non-régression** | Les tests simulent les deux états. Après réussite, afficher « Planifié par l’IA » et « Restaurer » sans indicateur de calcul. Pendant le calcul, seul l’indicateur apparaît. Vérifier la fin de l’état occupé avant les deux rendus. Exécution des 148 tests et des contrôles existants. |

<img src="assets/v2/20261119-changelog.png" alt="État de la planification" width="820">

### 2026-11-18 · Aides-mémoire et retour à la page précédente

**11 entrées · 11 groupes**

Planification des révisions par chapitre et section. L’IA peut lire erreurs locales, sujets d’entraînement et examens terminés. Les 574 notions ont chacune un aide-mémoire et des conseils d’examen. La recherche normalise le LaTeX informel de l’IA et des manuels et revient au contenu local en cas de HTML ou formule non fermée. L’actualisation restaure la page précédente. 147 tests réussis.

| Groupe | Modifications |
|---|---|
| **Disposition** | Sur ordinateur, description du bureau sur une ligne avec dernier groupe de mots intact. Séparateurs superflus retirés et écart entre barre des fonctions et pied réduit de 62px à 36px. Les consignes présentent dans l’ordre 01 rédaction, 02 numérotation, 05 champs obligatoires et 20–32 étapes. Les descriptions du cahier évitent de scinder notes de connaissances, numérisation et unités. Banque, modèles, erreurs et aperçu gardent ensemble corrigé type, pièges fréquents, rédiger d’abord soi-même et fiches d’erreurs. Sur ordinateur, filtres de modèles sur une ligne de 560px. Sur mobile, nombre à gauche et Effacer à droite. Totaux des cahiers, pages et notes sur une ligne en tête sur ordinateur ou deux sur téléphone. Statistiques et carte de révision utilisent les 30 derniers jours pour l’indicateur sur 30 jours. L’aide au programme renvoie aux chapitres et notions de la matière active plutôt qu’à la création de sujets. |
| **Ordre** | Les groupes de sections suivent le manuel du premier au sixième chapitre même si le quatrième est choisi avant le premier. Même ordre pour les titres des sujets. À ≤560px, libellé de chapitre et nombre choisi sur une ligne, puis Tous et les boutons des chapitres. |
| **Planification personnalisée** | Le programme de l’IA lit erreurs locales, banque, modèles, sujets et examens remis. Il filtre erreurs réelles, causes, identifiants des questions et mauvaises réponses selon chapitre et section et privilégie les points faibles. Les exemples personnels portent « Issu de votre cahier d’erreurs ». Chaque journée justifie sa place. Validation locale des chapitres, modèles et identifiants. Exemples locaux ou chapitres entiers remplacent les références absentes. HTML, formules incomplètes et résultats illisibles sont exclus. Les 147 tests incluent lecture des fiches, exemples personnels et repli si l’identifiant est invalide. |
| **Détails des formules** | Dans la variante d’autoévaluation des consignes, les espaces après séparateurs de lignes matricielles ne deviennent plus des espaces fines ajoutant un point-virgule initial. Les lignes des matrices restent intactes. Les mots sum, det et dim dans details/summary restent du texte. Les fermetures `</summary>` et `</details>` fonctionnent de nouveau. qa:formulas refuse formules ou texte entre chevrons dans summary et point-virgule initial dans le premier mtd d’un mtr. Les 14 zones ont passé le contrôle. |
| **Espacement** | Titre du programme, matière, chapitres, planification intelligente, phases et calendrier quotidien ont le même retrait gauche. Les cartes encadrées restent en retrait. Sur téléphone, matières en grille de 2×2 boutons de même largeur et hauteur de 42px. Chapitres sur 2 colonnes égales avec boutons de 44px qui grandissent pour les titres longs. Les filtres de chapitre des sujets retrouvent environ 20px de marge interne horizontale. À 360px, la recherche du cahier occupe une ligne au-dessus des compteurs. qa:polish ajoute à 360px le contrôle du retrait du programme, des largeurs égales, de l’alignement des compteurs et de la marge des sujets. À 360px, l’équilibrage évite les fins de ligne de deux ou trois caractères. |
| **Typographie** | La fin de la phrase du bureau n’hérite plus du style orange à chasse fixe de 10px. La phrase utilise le corps gris de 12,5px. Les signes de section (§) des sources sont gris neutre. Graisse de salutation portée de 600 à 700. qa:polish contrôle couleurs, taille, graisse et couleurs des notions. |
| **Durée** | Une journée de 60 minutes comprend explicitement 10 minutes de rappel, 40 d’exemples et 10 de comparaison. L’ancien calcul 10 + 60 dépassait le programme. Le titre indique le total. |
| **Mémoire et examen** | Chacune des 574 notions résume définition, critère ou formule et indique première étape et contrôle final à l’examen. Pour une discontinuité éliminable, compléter ou changer la valeur de la fonction avant classement, contrairement aux sauts et discontinuités de seconde espèce. Cartes sur deux lignes. qa:memory vérifie les 574 entrées pour couverture, conseils distincts, délimiteurs appariés, HTML et caractères de remplacement. |
| **Restauration** | L’actualisation rétablit la page principale et la sous-page de révision (programme, création de sujet ou examen blanc). Dernières nouveautés en un paragraphe. Seul le dernier bloc du README reste ouvert. CHANGELOG et Releases gardent une entrée par date. qa:resume vérifie les deux niveaux dans un navigateur réel. |
| **Recherche et formules** | La recherche normalise les notations de l’IA et des manuels. f(^{n}) devient f^{(n)}, C(n,k) devient \binom{n}{k}, sinx devient \sin x, et 1/[x(1-x)] et n!/[...] deviennent des fractions. Retrait des span/br littéraux et attributs class isolés. Les compléments de l’IA sont normalisés et soumis à knowledgeContentIssues. HTML, $ non appariés, LaTeX hors $ et caractères de remplacement déclenchent une explication locale du manuel avec justification dans le panneau au lieu d’une alerte d’échec. Le lexique d’analyse comprend discontinuités, continuité uniforme et dérivées supérieures pour éviter les renvois à l’algèbre lors de la recherche de discontinuités. Extraits avec résultat et deux éléments de la même section. qa:search contrôle les résultats locaux et ceux de l’IA valides ou invalides à 390/768/1440. La CI exécute ces contrôles. |
| **Non-régression** | qa:final choisit le deuxième chapitre avant le premier et vérifie l’ordre et la séparation des lignes de libellés et boutons à 390px. À 360/390/768/1440, qa:polish vérifie lignes du bureau, retraits du programme, largeurs des chapitres et matières, espacement de barre, ordre des consignes, définitions statistiques, retours à la ligne du cahier, totaux de modèles et largeurs de filtres. qa:formulas vérifie les premières cellules des matrices et summary. qa:memory vérifie 574 notions pour leurs aides-mémoire et conseils d’examen. Les 147 tests et les contrôles CI ont réussi. |

<img src="assets/v2/20261118-changelog.png" alt="Aides-mémoire et rechargement" width="820">

### 2026-11-17 · Programmes de révision et historique des publications

**6 entrées · 6 groupes**

« Personnaliser avec l’IA » relie les révisions finales au modèle choisi. Chapitres, date d’examen et durée déterminent les unités quotidiennes présentant notions locales (574 au total), sections du manuel, tous les modèles de réponse, exemples résolus avec solutions d’examen, canevas de réponse, explications et pièges, aides-mémoire et conseils. Les contrôles locaux remplacent les renvois inventés aux chapitres, notions, modèles et exercices. Délais dépassés, réglages manquants, JSON invalide ou formules inachevées préservent le programme local. Planifier, créer un sujet et passer un examen restent distincts. Un clic rétablit la planification locale. Les filtres mobiles de la banque ne laissent aucune carte vide. Les totaux des modèles tiennent dans la barre et Effacer a une marge interne. Recherche des cahiers alignée sur les onglets, aperçus mobiles en 2×2 et noms d’utilisateur sur toute la ligne. Les indications reprennent les nombres réels de chapitres (10 / 23 / 6 / 16). L’accueil présente la planification par IA. Chaque chapitre permet de choisir séparément les sections pour limiter modules, tâches quotidiennes et planification par IA. Les 574 notions ont des conseils propres. Réussite des 143 tests et des contrôles qa:final sur quatre matières et trois largeurs, des formules, de la terminologie, de la banque et de la publication. Rétablissement de l’entrée complète du 2026-11-15. Les doublons sur l’édition des sujets, l’espacement des filtres, le stockage et le fractionnement de la banque reviennent du 11-16 au 11-15. Seul le 11-17 est ouvert dans le README, avec 25 versions antérieures repliées. Une publication par date. Version publiée sous v2026.11.17.

| Groupe | Modifications |
|---|---|
| **Planification par IA** | « Personnaliser avec l’IA » reste désactivé avec renvoi aux paramètres avant configuration. Le modèle choisi reçoit chapitres, date d’examen, durée et résumés des 574 notions, modèles et exemples. Les unités quotidiennes indiquent notions locales, chapitres et sections du manuel, modèles, exemples complets avec solutions d’examen, modèles de réponse, explications détaillées et pièges, tâches, aides-mémoire et conseils. |
| **Validation locale** | Contrôler les chapitres choisis, les noms de notions connus localement et les identifiants existants de modèles et d’exercices. Remplacer les identifiants absents par des exemples locaux et les chapitres omis par des modules locaux. Nettoyer ou refuser HTML, $ non fermés et JSON incorrect. Modèle absent, délai dépassé ou réponse illisible conservent le programme local avec explication. Enregistrer les programmes de l’IA dans finalExam.aiPlan. Le retour à la planification locale les annule. |
| **Vérifications** | Planifier, créer un sujet et passer l’examen restent séparés. tools/qa-final-review.js vérifie commandes d’IA visibles, libellés non coupés, hauteur suffisante et débordement des cartes et notions quotidiennes dans quatre matières à 390/768/1440, ainsi que formules et terminologie. Le rendu à la demande des modules et détails ramène les changements entre 23 chapitres d’analyse d’environ 12 secondes à moins de 1 seconde. Les détails mobiles utilisent minmax(0,1fr) et un défilement interne des longues formules. La CI comprend 143 tests, validation de l’IA, trois largeurs et contrôles de banque, formules et publication. |
| **Mise en page** | Les filtres mobiles repliés ne laissent plus de carte vide de 344×62. Champs ouverts et exercices restent en pleine largeur. Totaux des modèles dans la barre, marge interne pour Effacer et sélecteurs de chapitre de 340px sur ordinateur. Recherche des cahiers alignée sur les onglets sans retrait de 60px. Quatre actions mobiles en 2×2. Suppression des séparateurs susceptibles de commencer une ligne de métadonnées. Noms d’utilisateur sur toute la ligne avec Enregistrer à l’intérieur. Nombres réels de chapitres 10/23/6/16. Planification par IA à l’accueil. qa:polish contrôle libellés, marges internes, filtres repliés, recherche et débordement des dialogues à 390/768/1440. Total de 143 tests. |
| **Historique rétabli** | Bloc complet du 2026-11-15 rétabli (32 entrées / 32 groupes). Doublons sur l’édition des sujets, l’espacement des filtres, le stockage et le fractionnement de la banque replacés du 11-16 au 11-15. Le README replie 25 versions du 2026-11-16 et antérieures. Une publication par jour. Seuls les nouveaux éléments complètent les avis du jour. |
| **Choix des sections** | Choisir séparément les sections de plusieurs chapitres. Chacun déploie ses propres boutons comme §1.1 ou §2.1. Changer de chapitre conserve les choix. Retirer un chapitre efface ses seules sections. Toutes les sections lève la restriction de ce chapitre. Modules, notions quotidiennes, signatures et instructions de l’IA excluent les sections non sélectionnées. Les notions renvoyées doivent correspondre aux sections choisies. qa:final contrôle deux groupes à 390/768/1440 avec seulement §1.1 au premier chapitre et tout le deuxième. Les 574 notions ont leurs propres aides-mémoire et conseils. |

<img src="assets/v2/20261117-changelog.png" alt="Programme de révision et historique" width="820">

### 2026-11-16 · Cohérence des écrans et vérifications de publication

**14 entrées · 14 groupes**

Harmonisation des étapes de révision, du stockage et des conseils sur les clés API. Relecture des 9651 exercices. Les révisions finales séparent planification, création de sujets et examens avec chapitres et exemples pour 574 notions. Le README replie les anciennes entrées et les publications sont regroupées par jour. Les 138 tests et les huit formats d’écran ont réussi.

| Groupe | Modifications |
|---|---|
| **Cohérence** | Les consignes prévoient 20 à 32 étapes de D1 à D1800 et lèvent la contradiction entre D1–D365 et D1800. Consignes et statistiques indiquent IndexedDB. Les paramètres expliquent le chiffrement AES-GCM avant stockage des clés. Les indications de la banque correspondent aux 9651 exercices. |
| **Totaux des notes** | En-tête, onglets et sections comptent de façon cohérente cahiers, pages manuscrites et notes de connaissances. Les onglets précisent les unités avec « Tout le contenu, 3 éléments / 0 cahiers / 3 notes de connaissances ». |
| **Aperçu vide** | En l’absence d’erreurs, remplacer la grande carte à 0 % par « Aucune erreur pour le moment » et un bouton de sélection dans la banque. Le taux réel apparaît dès la première fiche. |
| **En-têtes et téléphones** | Titres, descriptions, actions et cartes alignés avec espacements et hauteurs de commandes homogènes. Sous 430px, salutation, titre et quatre matières se rapprochent. Les descriptions longues passent à la ligne sans réduction du texte. |
| **Sources** | La banque et l’aperçu indiquent seulement les sources réelles de la matière, sans mention des recueils absents. Les 9651 exercices se répartissent en 2046 / 3523 / 1199 / 2883, en accord avec sources et filtres. |
| **Formules** | Traitement préservé pour lignes matricielles, $$ multilignes, signes inférieur à, barres verticales et accolades d’ensembles. Fractions, racines et matrices reçoivent has-tall. Les extraits préservent les formules. Rendu de 9651 exercices, terminologie de 104223 champs et 14 zones de formules contrôlés avec 0 anomalie. |
| **Titres longs** | Coupure possible partout dans les titres d’erreurs, même dans les longues chaînes anglaises. Sur mobile et tablette, .main atteint 100 % pour garder visibles commandes du cahier, zone de dessin et pagination. |
| **Révisions finales** | Séparation du programme, de la création de sujets et de la simulation d’examen. Activités quotidiennes selon chapitres et date d’examen. Les quatre skills couvrent 574 notions avec références au manuel, tous les modèles du chapitre, aides-mémoire, conseils et exemples complets avec solutions, modèles, explications et pièges. Tirage des questions par chapitre. |
| **Sécurité de l’IA** | Résoudre une seule fois l’adresse du fournisseur et la fixer, bloquer les redirections et limiter les réponses. AES-GCM protège les clés dans IndexedDB sans texte en clair dans localStorage. Tests du JSON en bloc délimité, de Host, du Content-Type JSON et des erreurs expurgées. |
| **Données** | Résultat de 0 doublon, identifiants uniques et réponses cohérentes pour les questions à quatre options. Remplacement de 21 textes provisoires en géométrie par des conclusions, distinction de 22 énoncés répétés entre formats et alignement de 525 mentions finales sur les réponses de référence. Ajout de qa:latex, qa:bank-consistency et des contrôles de référence. |
| **Export** | Conversion locale d’un sujet DOCX en PDF sous Word et WPS et contrôle individuel de 5 pages. Word compte 2691 mots et WPS 2484. Corrigés types, explications, étapes et pièges présents, sans \frac, $$, U+FFFD, mid isolé ni double libellé B. |
| **Publication** | source.zip utilise git archive HEAD pour les sources suivies. Le paquet statique contient skills.js, _headers et les segments. release-check vérifie SHA256SUMS par ressource et échoue si Pages est introuvable. La CI abandonne la récupération depuis une ancienne Release et ajoute git diff sur les artefacts et qa:pages. |
| **Historique** | Seul le dernier bloc est ouvert dans le README. Les entrées du 2026-11-15 et antérieures utilisent details. GitHub Releases garde une entrée par date sans suffixe. Site, CHANGELOG et README concordent sur dates, titres, nombres et groupes. |
| **Non-régression** | Passage à 138 tests couvrant l’intégralité des notions, les accès distincts et les exemples quotidiens. La CI contrôle qualité stricte, référence de banque, formules, terminologie, paquets fractionnés, 8 tailles d’écran, cartes d’édition, barres de filtres et révisions finales. Les échecs critiques bloquent la publication. |

### 2026-11-15 · Extension de la banque et fiabilité

**32 entrées · 32 groupes**

Vérification des écritures locales avec repli si le quota est atteint. Pages sépare interface et banque et versionne les caches par compilation. Amélioration des liens directs via 404, du repli de l’IA, du focus et des contrôles de publication, puis de l’édition des sujets, des filtres et des clés de sauvegarde. Réussite de 112 tests et huit formats.

| Groupe | Modifications |
|---|---|
| **Capacité locale** | Erreurs et notes transférées dans IndexedDB (sanke-cuotiben-store). localStorage conserve un miroir de 3MB et les métadonnées de version. Le quota du navigateur diminué de 20 % remplace le budget de caractères de 4MB, avec maintien des alertes et de l’export. Chromium indique 10,77GB de quota dont 8,6GB utilisables. Les paramètres affichent la capacité réelle et demandent le stockage persistant. Un état de 6MB a survécu au rechargement. |
| **Segments** | Pages utilise bank-index.json et quatre segments par matière. Le chargeur lit l’index, récupère en parallèle les matières absentes, les met séparément en cache dans IndexedDB et se replie sur bank.json. Première visite avec 2046/3523/1199/2883 exercices, deuxième sans requête de banque et banque complète même avec un segment en échec. |
| **Exercices** | Ajout par les skills de 192 exercices choisis d’algèbre supérieure avec solutions détaillées (ch01–ch10, hors doublons et OCR endommagé), 69 devoirs d’analyse mathématique I et 1 problème de mathématiques de ChatGPT. Les identifiants GA-B/MA-TX ont corrigés types, pièges et traces de vérification SymPy. |
| **Relecture** | Les 9651 exercices passent le contrôle strict avec 0 doublon après normalisation, identifiants uniques, catégories et types cohérents et exactement quatre choix avec lettres de réponse concordantes pour les questions fermées. Correction de 9 champs correct absents, 3 échappements cassés et de délimiteurs mathématiques séparés. |
| **Export** | Conversion locale du DOCX d’entraînement final en PDF avec Word et WPS et examen de 5 pages (Word 2691 caractères, WPS 2484). Tests de \mid affiché mid, des libellés B répétés et des lignes blanches après le titre de solution. |
| **Publication** | verify:release et release-check quotidien comparent propreté de l’arbre, HEAD, origin/main, étiquette du jour, ressources de Release, commit Pages et BUILD_ID en ligne. Les dix étapes de docs/RELEASE.md évitent les changements ou étiquettes non poussés. |
| **Éditeur** | Mes sujets emploie CSS Grid pour titre, durée, nombre et actions. Sur téléphone, titre sur une ligne, durée et nombre sur une autre et six boutons auto-fit qui suivent le texte. La CI qa:paper vérifie en navigateur coupures de titres et boutons, écarts entre libellés jusqu’à 40px et hauteur d’en-tête à 18 largeurs (320–1440). Retrait des implémentations en double dans 58/60. |
| **Filtres** | Les filtres en ligne séparés seulement par des espaces se serraient à 1097px. Grille de quatre colonnes dès 1301px et de 2 à 3 en dessous. Deux colonnes repliables sur mobile avec Effacer et décompte en retrait. La CI exécute qa:filters avec qa:paper à 22 largeurs (320–1920) pour contrôler les intervalles ≥8px, chevauchements, débordements et coupures. |
| **Marges des cartes** | Dans les paramètres, marge interne gauche de 1px portée à 18px (16/14px sur mobile), intervalle de 10px entre sections et alignement des titres et lignes. |
| **Marges des révisions** | Retrait horizontal de 20px pour les lignes du programme et des ressources, les instructions de Mes sujets, l’accès à l’examen et les cartes du dernier examen afin de préserver titres longs et boutons. |
| **Intitulés** | Le programme quotidien remplace les identifiants comme FX-AI-mvz8... et GA-B0001 par des titres limités à 14 caractères. À défaut, utiliser « Exercice de la banque » ou « Erreur ». Les programmes longs admettent deux lignes. |
| **Numérotation** | Numéros 01/02 à gauche au lieu des identifiants bruts sur plusieurs lignes. Titres sur deux lignes avec infobulles. Type et Retirer restent à droite. |
| **Libellés d’IA** | « Générer et commencer » utilise aiConfigReady() pour indiquer génération par chapitre si l’IA est configurée ou configuration API requise, comme dans les paramètres. |
| **Exemples** | Les consignes remplacent GA-001 inexistant par les formats réels GA-B0001 en algèbre et MA-0001 en analyse. |
| **Non-régression** | Les 112 tests couvrent finalPlanLabel, numérotation des ressources, libellés dynamiques d’IA, exemples, écritures silencieuses, taille du paquet, en-têtes de cache, liens directs, clés des sauvegardes, recherche par identifiant, confirmation des révisions, capacité, reprise de synchronisation, lecture des choix DOCX et disposition de l’éditeur. Les captures à 1440/390/820 confirment marges et absence de coupure des boutons et titres dans paramètres, révisions et édition. |
| **Écritures** | Relire immédiatement après localStorage.setItem. En cas d’échec silencieux ou quota atteint, passer en mémoire avec avertissement et export de sauvegarde sur la carte d’erreur pour éviter les fausses confirmations. |
| **Fractionnement** | L’accueil Pages passe de 15,2MB à 3,0MB. Les 9651 exercices se chargent séparément depuis data/bank.json (12,8MB). Le fichier hors ligne de dist partage l’identifiant de compilation. |
| **Cache de l’index** | La première visite de la banque met les quatre matières dans IndexedDB, renouvelées à chaque changement de compilation. En cas de panne réseau, essayer le cache précédent avant de signaler l’échec. Erreurs et notes restent utilisables. |
| **Liens directs** | 404 utilise /?spa_redirect=… et rétablit le fragment même si sessionStorage a été vidé. Seules les routes inconnues ramènent à l’accueil. |
| **Cache** | Suppression de la balise meta Cache-Control forcée. Noms des Service Workers selon l’identifiant de compilation et enregistrement avec ?v=. Seules les réponses 200 sans Range sont admises, hors /api et le worker. |
| **IA et focus** | Un état d’IA non JSON signifie absence de configuration avec explication. Le nouvel affichage des filtres rétablit le focus sur la commande. Fermer un dialogue quand le focus est sur body le replace sur le titre de page. |
| **Contrôle de publication** | La CI exécute build:pages avant publication et qa:pages vérifie en navigateur le chargement fractionné, les relectures dans IndexedDB et les liens directs. Accueil au-delà de 4MB ou réduction inférieure à 25 % bloquent la publication. Total de 98 tests. |
| **Cache Cloudflare** | Ajout de _headers Pages et de notes de migration pour revalidation immédiate du HTML, cache de banque de 1 heure avec stale-while-revalidate et en-têtes de sécurité. Le site restait servi par GitHub Pages. |
| **Historique** | Seul le dernier bloc du README est déplié. Les 23 versions jusqu’au 2026-11-14 sont dans details. GitHub Releases utilise une étiquette quotidienne comme v2026.11.15 / v2026.11.14 sans suffixe. Site, CHANGELOG, README et Release partagent les résumés. |
| **Notifications** | Les modifications du jour ajoutent seulement entrées et résumés nouveaux. Le démarrage fusionne les anciens doublons par date. Titres d’historique et notifications indiquent date et intitulé. |
| **Clés de sauvegarde** | backupSafeState / backupSafeLibraries retirent uniquement state.sync.token et les identifiants d’IA de premier niveau. Garder blocks[].key, les clés des pièces jointes et prefs.apiNoticeDismissed rétablit solutions, présentation des choix et blocs de révision à l’import. |
| **Recherche par identifiant** | Les recherches #entry- / #bank- / #tpl- utilisent document.getElementById pour éviter DOMException avec espaces, parenthèses et points lors de la navigation, du défilement et de la mise en évidence après sauvegarde. |
| **Confirmation** | Avant d’annuler une validation, toggleReview compte les étapes ultérieures déjà effectuées. La suppression en cascade exige confirmation avec décompte. Sans étape ultérieure, annulation immédiate. |
| **Limites** | Seul le mode de secours sans IndexedDB garde le budget de caractères de 4MB. Sinon le quota du navigateur s’applique. En cas de dépassement, proposer export ou nouvel essai et enregistrer beforeunload. noteImageFits contrôle les images de notes, pages PDF, numérisations, couvertures et images de réponses et signale les fichiers refusés. |
| **Synchronisation** | pushSync autorise trois essais (attente de 800ms/1600ms) seulement en cas de panne réseau ou d’erreur 5xx. Les codes 409/401/413 et autres 4xx expliquent immédiatement l’échec. Le code 413 conseille de retirer des images de notes. PUT /api/state passe de 6MB à 8MB. |
| **Export des sujets** | Extraction de finalPaperDocxDocumentXml. Quatre options au format key．text et rubrique des réponses et explications avec solutions types, analyse, étapes et pièges. Word et WPS ouvrent debug/test-paper.docx sur 2 pages. |
| **Corrections** | Pour 21 réponses de géométrie répétant l’énoncé, un renvoi provisoire à la preuve a précédé les conclusions précises du bloc suivant. Remplacement de 10 textes provisoires. Les options absentes ou null deviennent [] dans toutes les matières. Remplacement de 30 exposants vides ^{} par ^{\prime} et réécriture de 27 séries de distracteurs redondants. Contrôle des tableaux de choix et exposants vides. |

### 2026-11-14 · Résilience et publication

**25 entrées · 25 groupes**

Stockage de secours en mémoire et sauvegarde des données corrompues pour protéger les écritures en échec. Liens directs rétablis via 404, cache du Service Worker limité aux réponses complètes et améliorations des erreurs, du focus, des cibles tactiles, du blanc chaud, des vues vides et des commentaires statistiques. Réussite de 86 tests et huit formats d’écran.

| Groupe | Modifications |
|---|---|
| **Stockage de secours** | Si l’écriture locale échoue ou si le quota est épuisé, les changements restent en mémoire avec avertissement d’export. Le succès d’une écriture rétablit automatiquement localStorage. |
| **Données corrompues** | Au démarrage, le JSON invalide est copié tel quel dans key-corrupted-backup sans toucher à l’original. Export conseillé avant restauration ou remise à zéro. |
| **Liens directs** | Pour les chemins sans extension comme /gaodai et /shufen/bank, la page 404 restitue la route #/ correspondante. |
| **Portée du cache** | Le Service Worker v2 ne garde que les réponses 200 sans Range et ignore /api et son propre fichier. La dernière page chargée avec succès reste accessible hors ligne. |
| **Erreurs et focus** | Une carte globale intercepte les erreurs et promesses non traitées, précise la conservation des données et propose d’actualiser. La navigation par fragment place le focus sur le titre pour les lecteurs d’écran. Échap ferme la recherche de notions et redonne le focus au champ. aria-hidden suit la visibilité. Cibles mobiles principales de 44px de haut. |
| **Interface** | Warm Academic affiné avec fond blanc chaud, panneaux blancs, séparateurs fins et accents brique. Typographie et hauteurs normalisées pour titres, texte, métadonnées, boutons et champs. Accueil, erreurs vides, introduction des consignes, périmètre de banque, révisions et conclusions statistiques actualisés. Même système de variables en mode sombre. |
| **En-tête mobile** | En-têtes de téléphone et tablette ramenés à environ 146px contre 247px. Marque, recherche, paramètres et notifications sur une ligne au-dessus des onglets distincts des matières et rubriques principales. Indicateurs d’accueil en 2×2 et liens des matières remontés. |
| **Actions principales** | Retour à la ligne des actions mobiles rétabli. Boutons, onglets et fermetures avec cibles de 40 à 44px. Titres et libellés longs sur plusieurs lignes. |
| **Banque** | Sur mobile, Filtres présente d’abord source et décompte puis déploie chapitres, types, formats, modèles et difficulté. La banque et l’aperçu indiquent les sources réelles sans recueils absents. Filtres complets sur ordinateur. La première question remonte de 787px à environ 544px. |
| **Résultats** | Questions dépliées par défaut avec repli individuel. Les filtres Toutes, Erreurs et Sans réponse permettent une relecture ciblée sans parcourir 27 questions. |
| **Tableaux mobiles** | Consignes et statistiques en cartes empilées conservant noms de champs, contenu et emplacement. Tableaux de données avec noms de colonnes. Tableaux préservés sur ordinateur. |
| **Bureau d’accueil** | Fiches récentes avec minmax(0,1fr) et points de suspension dans la colonne. Sur téléphone, progrès, fiches récentes et activité sur une colonne. Trois sur ordinateur et deux sur tablette avec activité pleine largeur pour éviter les chevauchements. |
| **Organisation** | STUDY DESK sous la salutation regroupe statistiques, progression, fiches récentes et activité. Les liens des matières gardent nombres et couleurs. Aucun progrès simulé sans données. |
| **Consignes** | Quatre points forts précèdent les blocs 01/02/03 sur les règles des champs, les exemples et l’entretien avec navigation à droite. Les tableaux à trois colonnes deviennent des cartes verticales étiquetées sur téléphone. |
| **Accès aux révisions** | FINAL WORKFLOW distingue création de sujets et passage de l’examen sur des cartes d’étapes. Priorité aux examens de la banque sur la génération par IA. Une colonne sur écran étroit. |
| **Périmètre de la banque** | Les filtres indiquent périmètre actif, conditions et résultats. Sur mobile, pas de décompte répété en mode replié et retour de toutes les commandes au dépliage. |
| **Lecture des statistiques** | Cinq panneaux expliquent jour le plus actif, totaux et matière dominante, première cause d’erreur, chapitre le plus fréquent et moyenne et meilleure note récentes. Les états vides sont explicites. |
| **Accès à l’IA** | Une rangée de validation fixe et un dialogue de saisie assistée défilant gardent « Générer et enregistrer » visible sur ordinateur et accessible sur écran étroit. |
| **Synchronisation** | Un fichier serveur corrompu déclenche GET /api/state 500 STATE_CORRUPTED et 409 en écriture. Le contrôle d’état indique stateCorrupted et le chemin de sauvegarde. Le client cesse de remplacer les données locales et signale l’original préservé. Les journaux de démarrage omettent les mots de passe vides ou répétés. |
| **Accueil visible** | Espaces de la salutation et du bureau réduits (34→22 / 34→24). La carte de matière 4 finit vers 978px à 1440×1000 avec de la place dessous. Une colonne et corps normal sur mobile. |
| **Vue vide** | Trois choix de départ, exercice de la banque, ajout manuel ou saisie assistée. Sans résultat, proposer de modifier ou d’effacer les filtres sans données fictives. |
| **Documentation** | README, CHANGELOG, site et GitHub Release concordent sur 25 entrées / 25 groupes, 86 tests et 8 formats. Le badge de version renvoie à la compilation finale. Neuf badges de couleurs distinctes. Historique dans details. |
| **Publication** | Sources, historique du site, README, CHANGELOG et GitHub Release publiés ensemble avec identifiants de compilation identiques en ligne et dans le dépôt. Retrait des mentions de candidature et d’attente pour cette version. |
| **Contrôles** | Blocage de node --test sous Windows corrigé en marquant les répertoires temporaires commonjs, en vérifiant le code de sortie avant l’attente de stopChild et en encapsulant les rappels d’arrêt SSRF dans des promesses. Les 86 tests se terminent avec le code 0 en environ 3 secondes. |
| **Dimensions tactiles** | Jusqu’à 1112px, marque et matières à 42px et 42px, recherche, paramètres et pagination à 40px, 40px et 40px. Cibles de 40px minimum sur téléphone et tablette même en paysage. Ordinateur inchangé. |

<img src="assets/v2/20261114-changelog.png" alt="Historique des versions" width="820">

### 2026-11-13 · Warm Academic sur tout le site

**22 entrées · 22 groupes**

Warm Academic harmonise papier chaud, panneaux blancs, bordures fines et ombres douces avec des variables communes et une hiérarchie des titres, textes, boutons, champs, cartes et dialogues. Ajout du bureau d’étude, de la série de jours consécutifs et de l’activité sur 7 jours, d’une grille de réponses et de barres gris-vert d’heures creuses conformes à la référence. Ajustement des formules, des lignes de base sur trois tailles, de l’en-tête mobile, des sources, identifiants et de l’historique replié. Totaux par matière de 1559 / 3522 / 1199 / 2883 = 9163. Les statistiques présentent activité sur 14 jours, comparaisons, causes et chapitres d’après les erreurs, révisions et examens locaux, avec états vides explicites. Réussite des 76 tests, du contrôle strict, de la cohérence, des formules, de six formats en navigateur et des performances. LaTeX rétabli dans les recueils et manuels d’économie avec contrôles des données. Le README replie l’ancien historique et reprend les 22 entrées / 22 groupes de ce bloc.

| Groupe | Modifications |
|---|---|
| **Système graphique** | Warm Academic partage les variables de papier, panneaux, bordures et ombres. Les couleurs des matières servent seulement à les identifier et aux graphiques. Niveaux fixes pour titres, textes, indications, boutons, champs, cartes et dialogues. Le mode sombre évite le noir pur. |
| **Bureau d’étude** | Sous la salutation, consulter sans changer de page le total des erreurs, les échéances, les acquis, le taux d’achèvement, les suggestions, les progrès par matière, les fiches récentes, la série en cours, les révisions sur 7 jours et la saisie par IA. |
| **Grille de réponses** | Toucher un des 27 numéros sur des cibles de 34px pour défiler doucement jusqu’à la question. Les numéros traités ressortent. Temps, nombre de réponses et remise restent au-dessus. |
| **Heures creuses** | La file d’IA et les barres tarifaires utilisent le gris-vert de référence (#B7C1AF) pour la légende, la piste et les journées entièrement creuses. Les pointes restent rouge brique. |
| **Fractions en ligne** | Convertir les fractions forcées en grand format en fractions ordinaires avant rendu en ligne, sans réduire les blocs. Dans la recherche de notions, dy/dx occupait 21,7px dans un paragraphe de 49,1px et suit désormais la ligne de base du texte. |
| **Ponctuation** | Un élément insécable math-tail rattache les virgules, points et deux-points chinois à la formule précédente. Les longues formules passent à la ligne avec leur ponctuation. |
| **Retrait des choix** | Le conteneur flexible md-option fixe la largeur du libellé A/B et laisse le reste au texte. Dans les examens, exam-opt-text utilise flex:1 et min-width:0 pour renvoyer les formules et énoncés à la ligne à côté du libellé. |
| **Boîtes en ligne** | Les dernières règles de styles.css conservent .math-inline-scroll en ligne, sauf .is-wide en bloc intégré défilant. Les éléments MathML mrow/mstyle restent en mathématiques en ligne à 1em sans ancienne règle de bloc. |
| **Alignement** | Inspection de la banque, des erreurs, examens et recherches de notions à 390 / 820 / 1440. Choix, aperçus, solutions et formules alignés. text-wrap:pretty réduit ponctuation isolée et lignes courtes. |
| **Langage mathématique** | Examen des champs question / answer / standardSolution / detailedAnalysis / options des quatre matières. Aucun LaTeX brut hors des formules. Noms de chapitres et sections en Unicode simple sans $...$ visible. |
| **Formules d’économie** | Rétablissement des notations aplaties x0.5, x1 et x2 des recueils et manuels, notamment utilité, quatre fractions et solution de WE-9116, utilité min et taux de substitution de WE-9117 et 13 autres ensembles d’énoncés, options ou solutions. Retrait des renvois aux figures absentes et libellés A isolés. |
| **Statistiques** | Six indicateurs couvrent total des erreurs, acquis et échéances, taille de la banque, modèles, révisions sur 30 jours et examens remis. Les graphiques comparent activité sur 14 jours, matières, causes, chapitres et derniers résultats à partir des erreurs, validations et examens locaux. |
| **Statistiques vides** | Activité, chapitres et examens proposent conseils et actions suivantes sans barres vides. Les valeurs réelles de 0 restent visibles sans progrès fictif. |
| **Non-régression** | Ajout d’assertions sur les statistiques réelles, les états vides et l’intégration des vues parmi 76 tests. Après modification des formules, choix ou statistiques, cohérence et compilation exigent de répéter contrôle strict, formules, six formats en navigateur et performances. |
| **Hiérarchie** | Titres, corps, indications, commandes et espacements des cartes harmonisés. Accès aux révisions de même largeur. Les paramètres regroupent thème, langue, IA et synchronisation. Index des chapitres empilés sur téléphone et tablette. Variables sombres pour fond, panneaux, texte et bordures afin de préserver le contraste. |
| **En-tête mobile** | Sous-titres redondants et icônes de thème et langue masqués sur téléphone et tablette. Recherche sur sa propre ligne. Séparation des outils et du texte en pied. Suppression de la recherche en double dans le cahier. Contenu d’accueil centré verticalement sur tablette sans écran vide avant le pied. |
| **Filtre de source** | Seules les sources alimentées apparaissent. Algèbre, analyse et géométrie omettent les recueils à 0 question. Passer à une matière avec 0 résultat rétablit Toutes. Accueil et aperçu distinguent concours, manuels et recueils. |
| **Identifiants** | A / M / G / E pour les erreurs et GA / MA / GE / WE pour la banque et les modèles. Exemples actualisés et règle de croissance des identifiants précisée. |
| **Historique replié** | Ouverture automatique des 8 groupes récents. Les paramètres décrivent les nouveautés dépliées au-dessus de l’historique replié et abandonnent la règle des 6 groupes. |
| **Synchronisation** | LOCAL FIRST et les paramètres du serveur expliquent le stockage local par défaut, l’export et l’import de sauvegardes ou la synchronisation en lançant server.js localement puis en se connectant. |
| **Dépôt** | Le README reprend le dernier bloc du site et replie 19 versions jusqu’au 2026-11-10. Correction des décomptes de 109/115 exercices, 30/57 entrées, de trois résumés indéfinis et des nombres de groupes de sept dates. |
| **Publications** | GitHub Releases conserve une publication par date de contenu sans étiquettes en double ni publication fractionnée. README, CHANGELOG, site et Release ont le même résumé. |

<img src="assets/v2/20261113-changelog.png" alt="Historique des versions" width="820">

### 2026-11-12 · Audit du site et contrôles qualité

**13 entrées · 13 groupes**

Correction du dialogue d’import persistant, des réponses statiques 404/MIME, de l’authentification API, du risque SSRF et des limites de requête. Contrôles CI de cohérence des compilations, octets des skills, six formats d’écran, sauvegarde et réimportation, performances. 71 tests réussis.

| Groupe | Modifications |
|---|---|
| **Service statique** | Une ressource JS/CSS/image absente renvoie 404.html avec statut 404 au lieu de l’accueil. Types MIME webmanifest, txt, xml et json et en-têtes nosniff, no-referrer, DENY et politique de permissions ajoutés aux réponses statiques et JSON. |
| **Sécurité API** | Authentification pour toutes les routes /api, y compris le contrôle d’état. Une écoute hors boucle locale crée un mot de passe si NOTEBOOK_TOKEN manque. Les contrôles DNS et d’adresses privées refusent localhost, réseaux internes et métadonnées cloud pour les fournisseurs d’IA. Au-delà de 6MB / 26MB, réponse 413 et déconnexion. |
| **Isolation du cache** | Le Service Worker ignore /api pour exclure états privés et réponses d’IA de Cache Storage. Le cache hors ligne garde seulement pages statiques et ressources publiques. |
| **Protection des données** | Après fusion par « Confirmer l’importation », les dialogues de conflit et d’importation se ferment pour révéler les paramètres. Les compteurs ne baissent pas et les données existantes sont conservées. |
| **Aller-retour de sauvegarde** | Le scénario automatisé en navigateur ajoute une erreur depuis la banque, enregistre dans l’éditeur, exporte en gzip dans les paramètres, décompresse, vérifie app / version / entries, réimporte puis confirme les totaux et la fermeture des dialogues. |
| **Cohérence des compilations** | Exiger les mêmes identifiants à la racine, dans dist et dist-pages, des octets identiques à la racine et dans dist-pages, des ressources conformes à src/static et un HTML exporté conforme à la compilation. Toute différence bloque la validation. |
| **Cohérence des skills** | Régénérer skills.json et gzip depuis skills/, comparer les octets aux fichiers distribués et vérifier l’existence et le contenu des quatre SKILL.md et des fichiers de chapitres. |
| **Interactions** | Les tests activent matières de l’accueil, sources, chapitres, sections, sélection et désélection de tous les chapitres d’examen, nouvelles notes, paramètres et mises à jour à 390×844, 360×800, 430×932, 834×1112, 1112×834 et 1440×1000. |
| **Performances** | Mesures de FCP à 528ms, DOMContentLoaded à 605ms, chargement à 610ms, changement de banque à 583ms et tas JS à 27MB. La CI impose les limites des scripts. |
| **Contrôles CI** | GitHub Actions enchaîne tests de non-régression, installation de Chromium, compilation puis contrôles de cohérence de publication, skills, six tailles en navigateur, formules et performances. L’échec d’une étape obligatoire empêche la publication. |
| **Données** | L’audit confirme 1559 / 3522 / 1199 / 2883 = 9163. L’écart avec 8940 correspond aux 223 exercices d’économie ajoutés le 11-12, sans perte de 115 exercices. GA-B0868 contient U\subset V. GA-B0157 donne la matrice A et le vecteur b et demande x1. |
| **Non-régression de sécurité** | Tests serveur sur fichier absent 404, type MIME du manifeste, accès hors boucle locale sans mot de passe 401, adresse privée d’IA 400 sans requête distante et bon état du service après rejet d’un corps de 7MB avec 413. |
| **Prévention** | Total de 71 tests. La cohérence couvre la sécurité du serveur et le cache du SW. npm run check vérifie aussi compilation et skills. Rejouer tous les contrôles après changement de code, banque, skill ou configuration de compilation. |

<img src="assets/v2/20261112-changelog.png" alt="Historique des versions" width="820">

### 2026-11-11 · Enrichissement de la banque et filtres par section

**24 entrées · 24 groupes**

Ajout de 343 sections dans 55 chapitres des quatre matières. Banque, modèles, examens et révisions proposent le chapitre avant la section. Ajout de 115 exercices vérifiables (économie 100, algèbre 12, analyse 3), soit 8940 au total. 66 tests réussis.

| Groupe | Modifications |
|---|---|
| **Flux** | L’IA utilise par défaut le flux OpenAI choices[0].delta.content et les deltas de blocs Anthropic. Le premier octet déclenche un rappel puis les fragments s’accumulent. Le JSON ordinaire reste accepté. Un flux vide signale une réponse vide. |
| **Champs** | La saisie assistée suit 21 champs JSON dans leur ordre d’arrivée et estime le dernier selon les caractères reçus entre 8 et 88 %. Exemple « 5 / 21 champs reçus · 27 % ». Analyse, écriture et fin affichent 90 %, 96 %, 100 %. |
| **Questions** | Les tableaux questions en flux comptent les questions terminées et estiment la question active d’après les caractères entre 5 et 87 %, avec X / N reçues. Fin du lot, fusion avec dédoublonnage et validation du sujet atteignent 92 %, 96 %, 100 %. |
| **Correction** | La correction par IA suit les objets de chaque question de 70 % à 97 % avant les résultats. L’attente du premier lot reste calée sur les étapes réelles à 5–70 %, sans fin prématurée ni pourcentage figé après réponse. |
| **Caractères OCR** | Les pixels de la zone de dessin estiment les caractères attendus par page. Le nombre réel reçu en flux pilote l’avancement de 8 % à 94 % avec X caractères reconnus. Le parcours serveur documenté sans flux reste à 8 % jusqu’à la réponse. |
| **Organisation** | Classement automatique, recherche de notions par IA et complétion partagent le flux. Premier octet à 8 %, titre, contenu, chapitre et étiquettes jusqu’à 85 %, retour à 90 % et écriture achevée à 100 %. |
| **Pourcentage commun** | Remplissage, libellé et aria-valuenow emploient le même entier arrondi pour éviter 11,8 % face à 12 %. Empêcher tout recul et terminer explicitement à 100 %. |
| **Non-régression** | Champs et tableaux en flux, pourcentage commun, monotonie, annulation et réponses vides portent la couverture à 66 tests. À 390 / 820 / 1440, la suite 6 % → 12 % → 27 % → 39 % concorde avec largeur, texte et aria sans débordement ni erreur de script. |
| **Ligne de base** | MathML utilise les mathématiques en ligne avec interligne et ligne de base du texte. Matrices, fractions, indices et exposants ne laissent plus la ponctuation isolée. Seules les formules larges défilent. |
| **Dollars échappés** | Rétablir les délimiteurs dollars échappés par paires, retirer les dollars accidentels dans cases et pmatrix et préserver les symboles monétaires littéraux, sans $ isolé ni LaTeX brut. |
| **Barres inverses** | Commandes rétablies au chapitre six d’algèbre GA-B0868 / GA-B0869 / GA-B0870 (U\subset V, v\in V, V=\mathbb{R}^2). Banque, examens et erreurs n’affichent plus Usubset ou mathbb bruts. |
| **Termes anglais** | L’analyseur de formules sans délimiteurs ignore les expressions comme one-sided derivative dans les explications de notions et conserve traits d’union et lettres droites. |
| **Contrôle des données** | Les contrôles qualité et la compilation détectent les barres inverses absentes. Les 66 tests continuent de vérifier expressions anglaises, délimiteurs, largeurs et lignes de base. |
| **Matrices** | Désignation des matrices dans 599 énoncés. « Soit $...$ » devient « Soit $A=...$ » et les coefficients désignent la matrice A. Les demandes de rang, valeurs propres, déterminant ou reste suivent une virgule avec verbe explicite. Les contrôles et la compilation refusent matrices sans nom et phrases mal raccordées. |
| **Index des recueils** | advanced-algebra indexe par chapitre, section et méthode les exercices choisis d’algèbre supérieure avec solutions détaillées. mathematical-analysis indexe les 6 tomes et 1401 pages de Demidovitch par emplacement et type. L’OCR sert seulement au repérage dans les deux sources numérisées, sans prétendre à une transcription intégrale. |
| **Exercices** | Ajout de 115 exercices vérifiables dont les déterminants d’algèbre GA-TX048/049/050 et GA-9001–GA-9009, l’analyse MA-TX070/071/072 et les choix uniques d’économie WE-9001–WE-9100 du recueil associé. Total de 8940 (1559 / 3522 / 1199 / 2660) dont 590 exercices de manuels. Champs, débuts de solutions, quatre choix distincts et catégories ont passé le contrôle strict. |
| **Répertoire** | Sommaires des manuels, algèbre 10 chapitres et 72 sections, analyse 23 et 81, géométrie 6 et 44, économie 16 et 146, soit 55 chapitres et 343 sections. Chaque chapitre conserve « Synthèse et autres ». Retrait des étoiles et accents graves des noms. |
| **Filtres liés** | Banque, modèles, dialogue d’examen et révisions ne proposent après choix du chapitre que les sections non vides. Changer de chapitre réinitialise section, décomptes et vues vides sur téléphone, tablette et ordinateur sans débordement. |
| **Ajouts** | Nettoyage de 100 questions économiques à choix unique (WE-9001–WE-9100 dans 16 chapitres avec réponses et analyses d’origine). Vérification de 9 exercices rédactionnels d’algèbre du chapitre deux sur les déterminants (GA-9001–GA-9009 dont règle de Cramer, interpolation et déterminants de Vandermonde) avec énoncés types, solutions, notions et pièges. |
| **Seuils** | Contrôle strict, compilation, cohérence et audit Python remplacent les totaux fixes, exactement 10 par groupe et 15 par catégorie de chapitre par des minima. Totaux, matières, seuil de 10 par groupe et dix types restent protégés à mesure que la banque grandit. |
| **Dépôt** | Le README place « Sources, compilation et code ouvert » entre notes techniques et retours. Totaux actualisés à 590 exercices de manuels et 8940 en tout. Source et SHA256SUMS renvoient à v2026.11.11. Captures de l’accueil et de l’interface du 20261111. Total de 66 tests. |
| **Cibles tactiles** | Les liens de révisions et du cahier atteignent 34px sur ordinateur, 38px sur tablette et 40px sur téléphone. Consignes et exemples des matières à 34 / 40px, comme les fermetures de dialogues et notifications à 34 / 40px. |
| **Textes secondaires** | Étiquettes LOCAL FIRST, numéros et décomptes des chapitres de modèles et libellés D1/3/7/15/30 des consignes à 10px. MathML gère ses propres indices et exposants. |
| **Audit historique** | Comparaison de 20 dates aux jours de compilation. Un seul bloc 11-11, chiffres conservés tels qu’enregistrés jusqu’au 11-10. GitHub Releases conserve une entrée par date. |

<img src="assets/v2/20261111-changelog.png" alt="Historique des versions" width="820">

### 2026-11-10 · Retour à l’interface antérieure et ajustements par appareil

**22 entrées · 22 groupes**

Rétablissement des couleurs et de la mise en page de 2ea474da avec papier crème, accents brique, salutation à empattements et ombres des cartes. Progression réelle conservée pour saisie assistée, génération et correction par IA, transferts de notes et OCR. Commandes tactiles et texte adaptés à trois tailles d’écran. 57 tests réussis.

| Groupe | Modifications |
|---|---|
| **Tableaux des consignes** | L’analyseur prenait les barres verticales et 2–4 pour des formules, décalant les informations de saisie dans Exigences et laissant Emplacement vide. Markdown traite désormais les lignes entières avec trois colonnes alignées et formules en ligne dans les cellules. |
| **Barre mobile** | Sur téléphone et tablette, marque, recherche, matières, onglets, révisions et cahier défilent avec la page pour dégager les questions sous l’en-tête de 150 à 234px. Navigation fixe sur ordinateur. |
| **Points forts** | « 3 entrées » devient « 3 points forts » pour les distinguer des 28 entrées / 28 groupes. Les signatures incluent notifyItems. Seuls les groupes modifiés le même jour déclenchent un avis. Enregistrer les instantanés après distribution pour éviter les répétitions au rechargement. |
| **Révisions finales** | Date, durée et nombre de ressources apparaissent seulement dans les réglages et les ressources. Sans ressources, masquer les sélecteurs redondants d’erreurs et d’exercices. Aucun tiret isolé si la date manque. |
| **Paramètres** | Le volume de la matière active se distingue du total du site. Retrait de la mention trompeuse v1. Le premier accueil présente le cahier des quatre matières. |
| **Lisibilité tactile** | Icônes d’en-tête et de pied de 40×40px sur téléphone, de 36px sur tablette et ordinateur. Effacer, choix des matières de révision, liens et copie de modèle atteignent 34 à 40px. Actions secondaires à 34px au lieu de 25 à 32px. Sous-titre, libellés du bas et état à 10,5–11px. |
| **Cartes de la banque** | Masquer les badges redondants si le titre précise déjà question fermée, à compléter ou rédactionnelle. Sinon les garder sans changer les types ni les filtres. |
| **Historique corrigé** | Suppression d’un caractère de retour arrière corrompu le 11-02, géométrie corrigée à 900 et 2751 remplacé par 2750. Décomposition historique indiquée comme 8352 = 1500 + 3450 + 900 + 2400. Suppression de l’affirmation contradictoire du README du 11-08 sur l’affichage de 30 entrées parmi 57 et le retrait de l’accessibilité. Regroupement des rubriques sur la structure des sources, les langages et outils, la compilation et le code ouvert pour éviter les répétitions sur licence, compilation et utilisation locale. |
| **Publications regroupées** | Une GitHub Release par date avec étiquettes datées 11-09 v2026.11.09, 11-08 v2026.11.08 et 10-25 v2026.10.25. Retrait des versions et étiquettes à suffixes tels que -2 à -10. |
| **Non-régression** | Ajout de tests des séparateurs de tableaux, signatures de notifications, palette, salutation, doublon du résumé de révision, barre mobile et adaptation, avec contrôle strict, cohérence et vérifications à 390 / 820 / 1440. |
| **Palette rétablie** | Retour au papier crème, aux accents brique, ombres et ornements de 2026.11.10-2ea474da. Retrait du papier froid, des accents vert forêt, des titres sans empattement et de la suppression des ombres. |
| **Salutation** | L’accueil utilise le nom configuré selon huit plages horaires, de l’avant-aube à la nuit avancée en passant par matin, midi, après-midi, crépuscule et soirée. |
| **Accueil** | Rétablissement du dialogue chaleureux, du sceau rond, des cartes de services, du texte explicatif et des commandes Parcourir / Paramètres. Retrait du style froid et des libellés anglais. |
| **Icônes** | Marque, pied, cloche, fermeture, accents et couleurs d’état retrouvent les tons chauds de 2ea sans contours froids ni sélection verte. |
| **Contrôle des appareils** | À 390 / 820 / 1440, vérification de la salutation, de l’accueil, des erreurs, de la banque, des modèles, consignes, notes, révisions et nouveautés. Style chaud, progression et disposition sans débordement ni erreur de script. |
| **Nuit** | De 23:00 à 05:00, l’invite demande où reprendre demain. En journée, elle demande où commencer pour préserver le conseil de repos nocturne. |
| **Échelle typographique** | Sur tous les appareils, sous-titre de la marque à 10,5px, conseils et nombres d’accueil, nombres des filtres et noms des matières à 11px, badges à 10px et sections du cahier à 10px. Suppression des très petits textes de 8,5 à 9,5px. |
| **Aide aux révisions** | Sans ressources, l’indication renvoie au haut de la page plutôt qu’au coin supérieur droit pour convenir au mobile. |
| **Progression réelle** | Saisie assistée, génération et correction par IA, transferts de notes et OCR indiquent le nombre terminé sur le total si connu et l’activité sinon. Suppression des étapes simulées à 33 % et 67 %. |
| **Attente en direct** | Dès la requête, actualisation toutes les 250 millisecondes au dixième près (par exemple 5,2 secondes). Point pulsant et étapes pilotées par rappels maintiennent le retour à jour. Les titres des compléments du jour utilisent l’heure locale plutôt que UTC. |
| **Par question** | La génération cumule les lots reçus et affiche par exemple 6 / 27 avant la demande suivante. Après réponse du modèle, la correction vérifie chaque élément en laissant au navigateur le temps de redessiner, actualise étapes et progression puis ouvre les résultats. |
| **Contrôles de progression** | Les tests refusent les pourcentages fixes, exigent une précision de 0,1 seconde, une fin explicite et la disparition des panneaux après annulation. À 390 / 820 / 1440, ni débordement ni blocage de l’annulation. Total de 57 tests. |

<img src="assets/v2/20261110-changelog.png" alt="Historique des versions" width="820">

### 2026-11-09 · Tâches longues, formules et langages du dépôt

**28 entrées · 28 groupes**

Extension des notifications, examens, tâches et filtres et correction de la présentation des formules et nombres. Fichier généré de 15MB marqué linguist-generated pour que les statistiques reflètent les sources. Ajout d’audit et d’empaquetage Python exécutables, de contrôles Shell, d’un Makefile et de vérifications des langages. Bloc de 28 entrées en 28 groupes. Réussite des 51 tests, du contrôle strict, de la cohérence et des trois tailles d’écran.

| Groupe | Modifications |
|---|---|
| **Tout marquer comme lu** | Remplacement de Tout effacer par Tout marquer comme lu. Les notifications restent enregistrées. Si tout est lu, la commande désactivée le précise. |
| **Badge** | Sur téléphone, tablette et ordinateur, le compteur rouge se fixe en haut à droite de la cloche plutôt qu’au coin de la page. |
| **Mises à jour** | Les avis dépliés montrent date et titre, résumé et cartes de groupes numérotées avec nom et texte. Les listes prévisualisent le résumé ou les premières entrées. Les titres évitent le rendu mathématique et gardent les espaces autour de ·. |
| **Règles d’examen** | Le choix des chapitres de la banque standard ouvre « Questions prêtes ». Les règles apparaissent une seule fois au démarrage et demandent l’accord. |
| **Libellé des règles** | Les examens standard utilisent les réponses locales. L’écriture manuscrite n’est pas prise en charge et peut recevoir par prudence la note 0. Les résultats conservent solutions et points clés. |
| **Progression** | Carte commune en bas à droite avec titre, secondes écoulées, étapes, avancement réel et décomptes. Réussite, échec et annulation adaptent commandes et état. Si le total est inconnu, seule l’activité apparaît. |
| **Saisie assistée** | Les erreurs suivent 4 étapes de la préparation à la fin en passant par la requête à l’IA et l’écriture. Étape N / 4 et temps écoulé remplacent le chargement générique. |
| **Génération et correction** | La génération indique le nombre produit sur le total. La correction suit 4 étapes de lecture, notation par IA, contrôle individuel et résultats, avec étape N / 4 et détail courant. |
| **Transfert des cahiers** | Import PDF, export groupé et enregistrement des numérisations comptent les pages. L’import de fichiers compte les fichiers. Afficher le nombre terminé sur le total si connu, sinon l’activité. |
| **OCR** | Reconnaissance de la page active en préparation d’image, reconnaissance et écriture avec secondes écoulées et nombre de caractères. Annulation possible et erreurs conservées. Avancement au-dessus du dialogue de numérisation. |
| **Traduction et complétion** | Traduction par IA, recherche de notions et complétion automatique partagent étapes, décompte terminé sur total, temps écoulé et gestion de fin, échec et annulation. |
| **Annulation et tests** | Annuler interrompt la requête. Les erreurs gardent les détails et Fermer. Les tests de connexion de la progression, totaux connus ou inconnus, annulation, dialogues et trois dispositions portent le total à 51. |
| **Formules en ligne** | Les courtes expressions $$...$$ sur une ligne reviennent dans le texte. Seuls matrices, systèmes par cas, calculs multilignes et expressions très longues occupent un bloc. |
| **Listes et étapes** | L’analyseur conserve les marqueurs Markdown comme -, * et 1. dans les étapes et pièges. Les listes gardent des lignes distinctes avec formules courtes sur la ligne de base. |
| **Instructions** | Saisie assistée et génération par IA exigent des phrases complètes pour étapes et pièges et des formules en ligne par défaut, sans symboles isolés ni équations partielles. Contenu existant intact. |
| **Appareils** | Erreurs, banque et examens à 390 / 820 / 1440 affichent les formules en ligne sans débordement ni erreur. Tests de listes, formules courtes, matrices et longues formules pour un total de 51. |
| **Espaces** | Préservation des espaces autour du texte courant, entre langues, entre nombres et chinois et autour des barres obliques des résumés, nouveautés et solutions, y compris listes Markdown et 19 entrées / 19 groupes. |
| **Effacer les filtres** | Les barres des erreurs, de la banque et des modèles réinitialisent chapitre, type, format, modèle, difficulté, date, étoiles, tri et source. Commande désactivée sans filtre actif. Afficher et annoncer les nombres. |
| **Sources** | Toutes, concours et manuels se combinent aux chapitres et types avec décomptes concordants. Les anciens filtres utilisent Toutes par défaut. Les liens de modèles et notions effacent les anciennes sources. |
| **Tests des filtres** | Tests de réinitialisation, source, chapitre de modèle et migration pour un total de 51. À 390 / 820 / 1440, les trois barres tiennent avec états désactivés corrects et sans erreur de script. |
| **Titres** | Insérer les espaces manquantes après ## et ### avant rendu pour séparer les sections de connaissances et faire concorder titres, sommaire et texte. |
| **Gras chinois** | Reconnaître les marques de fin du gras avant le texte et la ponctuation chinois, notamment dans l’exemple Utilisation 1, sans modifier ** dans les formules. |
| **Formules longues** | Préserver les formules en ligne des longues preuves auparavant prises pour des délimiteurs incomplets. Conserver parenthèses ouvrantes, λ, points accolés et défilement horizontal. |
| **Choix de la banque** | Remplacement des sauts invalides affichés comme barre inversée suivie de y dans l’option A de GA-B0328 et GA-B0388 par deux cas sur deux lignes comme les autres options. Réponse D inchangée. |
| **Répétitions** | Suppression de 60 phrases finales répétées et contrôles qualité et compilation des triples barres inverses illégales, répétitions, titres sans espace et gras chinois. Réussite de 42 tests Markdown et des 51 tests au total. |
| **Langages du dépôt** | index.html généré de 15MB marqué linguist-generated. GitHub Languages compte le modèle de 32KB, JS, CSS, Python, Shell et Makefile au lieu de limiter la liste à HTML / JavaScript / CSS. |
| **Outils** | Audit de banque et empaquetage Python, contrôles Shell et Makefile indépendants des dossiers de l’auteur via python tools/audit_bank.py --strict-difficulty, python tools/package-source.py --all, bash tools/check.sh et make check. |
| **Contrôle des langages** | npm run check et la CI vérifient les sources HTML, CSS, JavaScript, Python, Shell et Makefile, au moins 12KB de Python et le marquage du fichier généré pour empêcher des statistiques limitées à HTML. |

<img src="assets/v2/20261109e-changelog.png" alt="Historique des versions" width="820">

### 2026-11-08 · Formules, page d’examen et progression

**57 entrées · 57 groupes**

La version du 11-8 ajoute 3 améliorations de la progression de l’IA aux 54 changements initiaux. Saisie assistée, génération et correction indiquent étapes réelles et durée. La génération compte les questions et son annulation interrompt la demande sans ouvrir les règles. La correction annulée utilise les réponses de référence. Réussite de 40 tests, du contrôle strict et de la cohérence pour 57 entrées / 57 groupes.

| Groupe | Modifications |
|---|---|
| **Progression réelle** | Saisie d’erreurs, génération et correction par IA partagent le suivi. La génération compare le nombre reçu au total. Saisie et correction affichent étapes réelles et temps écoulé. Pour un total inconnu, afficher étape N / M sans pourcentage. |
| **Annulation et erreurs** | Annuler la génération interrompt la requête réseau. Les résultats tardifs ne peuvent ouvrir les règles. La correction par IA annulée utilise les réponses de référence. Les objets vides et champs manquants ne provoquent plus d’erreur sur valeur nulle. |
| **Contrôles** | Composant, raccordement de trois parcours, annulation et correction vide portent la couverture à 40 tests avec contrôle strict et cohérence. Les sources distribuées excluent les points d’accès de débogage. |
| **Barre d’accueil** | Sur téléphone et tablette, historique, langue, paramètres et notifications redeviennent des boutons en ligne avec retour en pied de page. La carte de révisions et le sous-titre restent dégagés. Cibles de 36px et focus clavier préservés. |
| **Fusion** | Regroupement de trois blocs du 2026-11-08 en 57 entrées sur lecture, interface et corrections d’audit. Groupes valides conservés, dont accessibilité. Retrait des doublons et chiffres intermédiaires (28/30 tests, 203/287 fichiers). Les dates de compilation ne remplacent plus les dates historiques. |
| **Dates** | Fin du remplacement forcé de la date du premier bloc par celle de compilation. Le contrôle vérifie un seul bloc par date, aucune date future et les nombres README/CHANGELOG par bloc. Les entrées scindées ou futures bloquent la compilation. |
| **Badges** | Neuf couleurs distinctes dans le README, orange, rouge, vert, bleu, ambre, violet, magenta, cyan et bleu ardoise. RELEASE renvoie à l’étiquette et VERSION à la compilation. |
| **Parcours** | À 390 / 820 / 1440, contrôle de l’accueil, de l’aperçu, des erreurs, modèles, banque, consignes, notes, révisions et historique. Barre dégagée du contenu. Aucun débordement ni erreur. Les longues formules défilent localement. |
| **Fichiers publiés** | Reconstruction de dist, dist-pages, 四科错题本.html, du ZIP du site statique, de source.zip et de SHA256SUMS. Capture de l’historique en 20261108e avec README et Release pointant sur la même compilation. |
| **Documentation** | README, CHANGELOG et GitHub Releases présentent un historique unique avec les 57 entrées / 57 groupes dépliés et les anciens blocs conservés. Nombres, liens et captures du dépôt vérifiés par rapport à la compilation en ligne. |
| **Référence des tests** | Ajout de tests de progression et d’annulation pour totaux connus ou inconnus, trois parcours, arrêt de génération et correction vide. Les 40 tests complètent le contrôle strict et la cohérence. |
| **Rendu autorisé** | Correction des pertes de texte Markdown et des balises échappées prises pour des formules. Conserver gras, italique en ligne et chevrons littéraux. Retirer les balises inconnues en gardant le texte. Supprimer les arbres script et iframe entiers. Tests ajoutés. |
| **Tableaux** | Banque, erreurs et notes rendent les lignes Markdown sous forme de tableaux plutôt que de $...$ en préservant les formules dans les cellules. |
| **Accessibilité** | Onglets de matière avec role="tablist" et aria-label. Libellés de la marque et de l’accueil conformes au texte visible. Contraste de --faint suffisant avec #5f665c en mode clair et #9aa091 en mode sombre. |
| **Nouvel essai PDF** | Les promesses de chargement en échec quittent le cache pour permettre un nouvel essai après panne réseau sans rechargement. |
| **Mot de passe LAN** | Sans NOTEBOOK_TOKEN, node server.js --lan génère et affiche un mot de passe aléatoire et bloque l’accès en cas d’échec. Sans mot de passe, réponse 401. |
| **Isolation des accès** | Le service local ignore les identifiants de ~/.dsh sauf activation explicite de ALLOW_DSH_CREDENTIAL_REUSE=1. |
| **Impression** | Retrait de LOCAL FIRST à l’impression et correction des journaux de démarrage de trois à quatre matières. |
| **Sauvegardes réduites** | Les sauvegardes v4 par défaut contiennent erreurs personnelles, modèles et exercices personnalisés, notes et paramètres. Exclure les 8825 exercices et 118 modèles intégrés empêche l’import de rétablir une ancienne version du contenu fourni. |
| **Skills intégrés** | Les quatre skills se chargent en priorité depuis skills/ du dépôt. Un clone propre compile sans SKILLS_ROOT ni répertoire personnel de l’auteur. |
| **Hors ligne** | Un Service Worker conserve en cache la première page chargée avec succès pour rechargement hors ligne, en privilégiant le réseau sur hébergement statique. |
| **Ressources statiques** | Ajout de robots.txt, sitemap.xml, manifest.webmanifest, favicon.svg, 404.html et métadonnées canonical/og/twitter. Compilation et publication recopient ces fichiers. |
| **Routes inconnues** | Un lien #/ invalide signale la page absente et corrige l’adresse vers l’accueil ou l’aperçu de la matière active. |
| **Modèles** | Accueil et aperçu comptent les modèles personnels comme la bibliothèque. Suppression du total fixe de 16 en économie. |
| **Avis sur les clés** | Les paramètres précisent que les clés API restent dans localStorage, sont exclues des exports et doivent être ressaisies sur les autres appareils. |
| **Langues** | Le README remplace la mention de 10 langues intégrées par chinois simplifié intégré, chinois traditionnel partiel et 8 langues produites par l’IA configurée. Badge « Chinese + AI ». |
| **Scripts qualité** | Trois scripts utilisent ports dynamiques, serveurs temporaires, fermeture automatique de l’accueil et données initiales isolées. Lecture des clés i18n depuis les sources. Le contrôle des formules ne nécessite plus Python. |
| **En-têtes** | Accueil, aperçu, erreurs, banque, modèles, consignes, notes et révisions alignent titres, sous-titres et actions en bas sur ordinateur et les empilent sur petit écran. Sous-titres limités, boutons sur plusieurs lignes et séparateurs alignés protègent les titres. |
| **Largeur des notes** | Sur ordinateur, rayonnages et cartes de connaissances suivent les autres contenus. Révision des tailles du corps, des libellés et du pied. Retour à une colonne sur téléphone. |
| **Étapes finales** | L’étape active de création de sujet ou d’examen reçoit une bande gauche, un fond teinté et un anneau de focus clavier. Contraste atténué des étapes inactives. Une colonne sur téléphone. |
| **Détail historique** | Découpage de 12 longues entrées du 11-02 en 26 groupes couvrant révisions, sujets, examens, blancs, formules documentaires, total, sauts à l’export, conservation après suppression, extension, formats, nettoyage des types, reconstruction, présentation du barème, notation sans réponse, difficulté des résultats, énoncés, réponses à choix, sujets aléatoires, correction par IA, recherche de notions, formules et écriture, matières et skills, sources, code ouvert, adaptation et cohérence du dépôt. Fusion sans doublons de trois blocs du 11-08. |
| **Nettoyage** | Retrait des remarques répétées après le tableau du 11-01. Titres du 10-30 au format date · sujet. Regroupement du 11-08 avec dates historiques finales indépendantes des compilations. |
| **Présentation du dépôt** | Déplacement de la capture 20261108c de la fin du 10-31 vers sa version. Base annoncée de 8352 avec 10 questions de chacun des formats fermé, à compléter et rédactionnel par chapitre et niveau de 1 à 5★, plus 575 exercices de manuels hors quotas. Largeur des paramètres sur tablette et ordinateur de 780 / 860. |
| **Contrôle historique** | qa-site-consistency compare dates, titres, entrées, groupes et lignes de tableaux du README à chaque bloc et vérifie la place des captures. Écart ou fichier manquant bloque la compilation. |
| **Affichage adaptatif** | À 390 / 820 / 1440, examen de l’accueil, des aperçus, erreurs, modèles, banque et consignes par matière, ainsi que notes, révisions et historique. Aucun débordement ni erreur de script. Défilement des longues formules dans leur bloc. |
| **Lecture** | Seule l’ouverture individuelle d’une notification la marque comme lue. Ouvrir ou fermer le panneau ne change ni compteur ni badge des messages non lus. |
| **Texte visible** | Remplacement des aria-label contradictoires de la marque et des liens mobiles par des indications title. Texte clair du dépôt porté à 10,5px et textes de 9–9,5px à 10px. |
| **Reclassement** | Transfert au calcul de 150 applications d’algèbre avec simple préfixe de contexte générique et de 100 analyses d’erreurs sans indice diagnostique. Titres harmonisés et totaux conservés de 8825 / 55 / 825 avec 10 par groupe. |
| **Contrôles qualité** | Contrôle qualité, compilation et tests refusent préfixes d’application artificiels, analyses d’erreurs algébriques sans preuve diagnostique et catégories de titres hors manuels différentes de category. |
| **Archive source** | Reconstruction de source.zip depuis l’arbre de travail sans node_modules, dist, sauvegardes, debug ni sorties générées. SHA256SUMS inclus. Extraction, npm ci, 40 tests, compilation et contrôle strict réussis. |
| **Limites** | Le README signale les contraintes restantes, analyse initiale d’un fichier de 14,9MB, verification/relatedEntries intégrés vides et certains templateId manquants. |
| **Avis en double** | Un seul message identique reste visible en cas de stockage corrompu ou récupération bloquée, même après écritures répétées. |
| **Transfert des choix** | L’ajout d’une erreur depuis la banque préserve les choix A–D séparés par des lignes blanches avec formules rendues dans les détails. |
| **Délimiteurs** | Reconnaître les expressions isolées comme 1/n < b-a en chinois. Normaliser dollars, indices et exposants Unicode, lim et fractions chinoises. Sur 92837 champs de banque, erreurs et examens, texte brut=0 et jetons de formule=0. |
| **MathML** | Remplacement de display:inline par display:inline math avec enfants réglés sur revert. Fractions, matrices, indices et exposants dépassent la contrainte de ligne de 15px tout en s’alignant sur les nombres. |
| **Sous-questions** | Dans les preuves et solutions, commencer les parties (1), (2) et suivantes dans de nouveaux paragraphes. Sur téléphone, les longues formules espacées défilent localement sans déplacer les lignes suivantes. |
| **Matrices et étapes** | Rétablissement des sauts de vmatrix dans 3 problèmes d’analyse. Retrait des accents graves non appariés de 62 étapes et des opérateurs isolés de 7, avec restauration des expressions complètes. |
| **Titres** | Suppression des suffixes · N★ répétés dans 2400 titres d’économie. Seuls les badges affichent les étoiles et les titres restent intacts. |
| **Terminologie** | Uniformisation de 6 mentions multilingues de la propriété d’Archimède en analyse et correction de 4 coupures avant ce terme. |
| **Actions mobiles** | Actions de la banque et des erreurs en deux colonnes, dont Copier le Markdown. Contrôle des matrices, fractions et sous-questions de la banque, des erreurs et examens à 390 / 820 / 1440. |
| **Contrôles mathématiques** | Arithmétique chinoise, protection des dates et identifiants, préservation des choix, boîtes MathML et deux colonnes mobiles portent les tests à 40 avec contrôle strict et cohérence. |
| **Barre fixe** | Un conteneur fixe de hauteur constante garde temps, nombre de réponses et remise visibles sur tout le sujet. Le changement de taille de la barre ne déplace pas le texte. |
| **Repli automatique** | Après un écran de défilement, la barre se contracte et reste étroite lors de remontées partielles. Le retour en haut rétablit toutes les informations. |
| **Ordinateur** | Le survol déploie, la sortie replie et un clic alterne les états. Remettre et Quitter temporairement évitent les basculements accidentels et préservent le défilement. |
| **Tactile** | Sur téléphone et tablette, toucher pour alterner les états. Tirer la barre vers le bas la déplie sans remonter le sujet ni déplacer le point de contact. |
| **Scintillement** | Retrait des transitions de hauteur, marges internes et espacement. Le conteneur fixe est remesuré après changement de langue ou de libellé long. Les retours à la ligne évitent débordements et basculements répétés. |
| **Contrôles d’examen** | Ajout de tests de position fixe, conteneur stable, protection en haut, déploiement automatique seulement en haut, survol et clic sur ordinateur et toucher et traction sur écran tactile. À 390 / 820 / 1440 dans les dix langues, aucun débordement ni erreur de script. |

<img src="assets/v2/20261108e-changelog.png" alt="Historique des versions" width="820">

### 2026-11-07 · Typographie et cohérence du dépôt

**9 entrées · 9 groupes**

Numéros de chapitre et étoiles hors des formules, hiérarchie des titres rétablie pour les exercices, modèles et erreurs. Vérification de 16 dates et retrait du renvoi anticipé au 11-06 dans le bloc du 11-05. Harmonisation du README, du CHANGELOG et des captures. Contrôle de la mise en page et du défilement des formules sur téléphone, tablette et ordinateur.

| Groupe | Modifications |
|---|---|
| **Titres de la banque** | Le texte simple évite de couper « Économie · 2★ » sur trois lignes. Le titre « Banque d’exercices » porte un sous-titre sur les concours et les manuels. |
| **Hiérarchie** | Titres de deuxième niveau masqués pour la banque, les modèles et les erreurs. Les rubriques des modèles passent de h5 à h4 sans changement visuel, pour une lecture vocale mieux ordonnée. |
| **Dates** | Contrôle de 16 dates d’historique par rapport au jour de compilation. Suppression de la mention du 11-06 dans le 11-05 pour limiter chaque bloc à sa journée. |
| **Documentation** | README, CHANGELOG et README GitHub concordent pour le 11-07 avec 9 entrées en 9 groupes. Neuf couleurs de badges distinctes et captures du 20261107 vérifiées. |
| **Appareils** | À 390 / 820 / 1440, contrôle de l’accueil, des quatre aperçus, erreurs, modèles, banques et consignes, des notes, révisions finales et de l’historique. Aucun débordement ni erreur de script. Les longues formules défilent localement. |
| **Délimiteurs** | Les dollars isolés dans les erreurs ne dévoilent plus le LaTeX suivant. Les formules en ligne ou en bloc et le x des blocs de code s’affichent correctement. |
| **Matrices et transposées** | Correction des exposants de transposition, indices et expressions longues des démonstrations matricielles. Défilement horizontal des blocs sans commandes brutes mêlées au texte. |
| **Étapes de résolution** | Rétablissement des étapes tronquées de 23 exercices (15 en algèbre et 8 en géométrie) en réunissant les fragments de formules. |
| **Contrôles** | Les tests Markdown comptent les formules et repèrent dollars isolés et LaTeX visible. Les contrôles qualité et la compilation échouent en cas de formule tronquée ou de dollars non appariés. |

### 2026-11-06 · Dates, compilations et jours fériés

**3 entrées · 3 groupes**

Les identifiants de compilation utilisent la date locale réelle. La date fixe 2026-11-05 disparaît de l’historique et des documents. Contrôler la compilation, trois formats d’écran et la documentation avant publication. Adoption du calendrier 2027 du Bureau général du Conseil des affaires d’État pour les tarifs des jours fériés et des jours travaillés de substitution.

| Groupe | Modifications |
|---|---|
| **Dates** | La date locale remplace la constante 2026.11.05. Cette compilation, son historique et les documents indiquent 2026-11-06. |
| **Avant publication** | Comparer l’identifiant de compilation, l’historique, le README et les pages en ligne sur trois formats d’appareils pour harmoniser les dates de version et de documentation. |
| **Jours fériés 2027** | L’avis officiel de 2027 prévoit, en mois/jour, le Nouvel An du 1/1 au 1/3, la fête du Printemps du 2/5 au 2/13, Qingming du 4/3 au 4/5, la fête du Travail du 5/1 au 5/5, les Bateaux-Dragons le 6/9, la Mi-Automne le 9/15 et la fête nationale du 10/1 au 10/7. Les jours travaillés de substitution 1/31, 2/14, 5/8, 9/26 et 10/9 suivent les heures de pointe des jours ouvrés. |

### 2026-11-05 · Protection des données, formules et code ouvert

**47 entrées · 47 groupes**

Actualisation des quatre skills, de la recherche de notions et du rendu mathématique. Réécriture de 150 preuves et 46 contre-exemples, correction des options répétées de 187 questions et ajout de 575 exercices de manuels. Audit de 8825 exercices avec plus de 200 corrections. Renforcement de la sauvegarde, de l’enregistrement et de la fusion entre onglets.

| Groupe | Modifications |
|---|---|
| **Synchronisation des skills** | Régénération du paquet avec nouveaux ch01–ch10 de advanced-algebra, révision des ch01–ch23 de mathematical-analysis, six chapitres actualisés de analytic-geometry et nouveau chapitre introductif 0 portant western-economics à 17 chapitres. |
| **Recherche** | La correspondance des titres ignore 的 et 性 pour que la continuité des fonctions renvoie au chapitre quatre et non au premier. L’IA ne peut remplacer les explications locales directes par un message d’absence. Régénération de skills.json. |
| **Rendu** | Banque, erreurs et explications d’examen utilisent Markdown + Temml sans LaTeX visible. La recherche de chapitres inclut le corps pour trouver les équations normales au chapitre trois. |
| **Alignement** | Formules en ligne alignées sur le texte et défilement des expressions longues. Banque, erreurs, examens et notions partagent polices, interlignes et lignes de base des chiffres sans flottement, coupure ni décalage sur les différents appareils. |
| **Interface** | Pas de caractère isolé dans les titres nocturnes. Avec 0 erreur, afficher 0 erreur et une vue vide sans faux horodatage récent. Les consignes utilisent GA / MA / GE / WE et doubles dollars pour les blocs. Pied de page indiquant priorité au local avec export et import de sauvegarde. Sur mobile, colonnes 24/50/26 pour les consignes et une colonne de chapitres pour les modèles. |
| **Dépôt** | Neuf couleurs de badges conservées. Total de géométrie de 1199. Ajout de 3554833568@qq.com et de quatre liens de skills. Historique et captures au 2026-11-05. |
| **Skills ouverts** | Répertoires advanced-algebra, mathematical-analysis, analytic-geometry et western-economics sous skills/ avec sources, droits et limites d’usage personnel. |
| **Corrigés** | Remplacement de 150 solutions de théorèmes génériques ou d’une ligne par des preuves adaptées à l’examen avec hypothèses, définitions ou théorèmes, raisonnement détaillé et conclusions. |
| **Formats** | Retrait des demandes de preuve ou de calcul détaillé dans 37 questions fermées (18 blancs + 19 choix). Les définitions de limites demandent N ou δ, les suites de fonctions une limite et les comparaisons économiques une conclusion. |
| **Formules multiécrans** | Alignement des formules de la banque, des erreurs et examens sur le texte. Nombres isolés en ligne et lignes et colonnes des matrices rétablies. Blocs longs défilants avec indications. Nettoyage des expressions cassées et du LaTeX brut. |
| **Raisonnement** | Réécriture de 46 contre-exemples altérés par ·2 et correction de 3 discussions par cas limitées à des formules. Les réponses de 150 preuves énoncent directement la conclusion. |
| **Manuels** | Ajout de 575 exercices, dont 47 en algèbre, 69 en analyse, 299 en géométrie et 160 en économie, avec énoncés originaux, corrigés types, notions et pièges. Les 8352 questions initiales et les fonctions de la page restent inchangées. |
| **Retours à la ligne** | Suppression de la limite de 20ch du titre d’accueil pour éviter les derniers caractères isolés. Les formules en ligne des options et corrigés gardent ensemble « A. Dès que AB est défini, AB=BA ». |
| **Cohérence visuelle** | Hiérarchie des titres, largeur du corps, écarts des en-têtes et cartes alignés entre accueil, aperçu, erreurs, banque, modèles, consignes, notes, révisions et historique. Titres à empattements et corps sans empattement avec tailles pour téléphone, tablette et ordinateur. |
| **Dédoublonnage** | Relecture de 8825 exercices et correction de 187 questions fermées avec variantes de formules répétées. Préservation du seul choix correct et des lettres, remplacement des distracteurs par des modifications distinctes de conditions ou de signes. |
| **Quotas** | Contrôle de 55 chapitres × 5 étoiles × 3 formats = 825 groupes d’au moins 10 chacun. Aucun remplissage nécessaire. minQuota bloque la compilation sous 10 par groupe. |
| **Facteur 2** | Recherche de multiplications parasites par 2 dans énoncés, réponses, corrigés, analyses et choix des 8825 questions. La compilation refuse ·2 en fin d’énoncé, réponse, solution ou option. |
| **Début des solutions** | Uniformisation de 1866 corrigés rédactionnels avec Preuve ou Solution selon la demande sans changer réponses ou analyses. La compilation exige Solution, Preuve ou Réponse. |
| **Contrôle des pages** | Ajout de tools/qa-site-consistency.js pour vérifier totaux, nombres par matière et dates jusqu’au jour de compilation. Refus du mélange de préfixes des erreurs et de la banque, des décomptes périmés et des mentions contradictoires sur le fonctionnement exclusivement local et l’auto-hébergement. |
| **Protection des données** | Sans clearEpoch, la migration conserve fiches, pièces jointes, maîtrise et révisions. En cas de corruption, préserver les octets d’origine de localStorage pour téléchargement de secours sans écrire un état vide. |
| **Synchronisation** | Compteurs de modifications locales séparés de la révision CAS du serveur. Une réponse 409, un état distant plus récent au démarrage ou une lecture en arrière-plan ne peut écraser silencieusement les modifications en attente. Une ancienne réponse d’envoi ne peut redater ni marquer synchronisées les modifications récentes. |
| **Nettoyage** | Retrait des annexes de chapitre dans les analyses et pièges d’algèbre GA-TX005/014/024/030/043. Conclusions GA-TX005/014/043 complétées. Déterminant et solution des moindres carrés GA-TX043 revérifiés sans arrondi prématuré. Réaffectation de 547 anciens exercices par chapitre et notion avec maintien de legacyTemplateId. Conclusions de preuves remplacées par des résultats dans 30 calculs. |
| **Sujets** | L’aperçu de l’éditeur affiche tous les choix. L’insertion de ressources de révision conserve options/correct, solution type, analyse et étapes/pièges. Les deux parcours IA de création de sujets et d’examens vérifient les options A–D distinctes, non vides et une réponse correcte. |
| **Qualité** | Ajout de 18 tests de comportement et de GitHub Actions couvrant migration, corruption, localStorage désactivé, routes mal formées, liens Markdown dangereux, marqueurs de blancs, conflits de synchronisation, skills portables, limites des chemins statiques et pages générées. |
| **Matrices Word** | Matrices et fonctions par morceaux en OMML natif avec xmlns:m dans document.xml au lieu de texte tel que (2 3 -3 …). Passage au double séparateur pour 25 séparateurs simples de cases en analyse et géométrie. Conversion de \ne en ≠ dans les options. Repagination dans Word et relecture des pages PDF. |
| **Notation** | Dans MA-0451–MA-0504 sur la continuité, remplacement de l’égalité erronée par \Rightarrow ou \iff dans 54 cas et désignation comme propositions. Rétablissement de 6 réponses à compléter remplacées par erreur. Les conditions des valeurs intermédiaires situent μ entre f(a) et f(b). |
| **Conclusions** | Pour 150 réponses de théorèmes, remplacement des fins génériques par des énoncés précis tels que la continuité de f en x0. Preuves complètes dans standardSolution. Le contrôle strict refuse les réponses et solutions provisoires identiques. |
| **Réponses de preuves** | Conclusions réelles substituées aux fins génériques de 405 autres questions (algèbre 163, analyse 195, géométrie 47). Preuves complètes conservées dans standardSolution et rejet des réponses vagues. |
| **Propositions** | Remplacement de 46 réponses systématiquement vraies par des jugements motivés. MA-0810 est fausse, avec contre-exemple en l’absence des hypothèses de la règle de l’Hôpital. MA-1557 manque de conditions de changement de variable. Correction des égalités abusives pour implication ou équivalence dans 18 énoncés. |
| **Relecture individuelle** | Audit par matière de 8825 exercices (1547 algèbre, 3519 analyse, 1199 géométrie, 2560 économie). Plus de 200 corrections dont réponses contradictoires MA-0075/0079/0093, plans tangents GE-B758/788/818/848/878, 13 réponses de géométrie absentes, 9 développements ou remarques éditoriales d’économie et 31 réponses d’algèbre incomplètes. Reclassement de 75 exercices d’analyse mal étiquetés. |
| **Catégories** | Réaffectation de 75 exercices de contre-exemple ou d’existence des chapitres neuf à treize d’analyse. Déplacement de 25 choix et 25 jugements vers les distinctions conceptuelles et de 25 blancs de correction vers les formules à compléter. Titres, étiquettes, notions et méthodes actualisés sans changement mathématique. Totaux de contrôle et compilation de 875 distinctions, 850 formules à compléter et 750 contre-exemples. Les notions autorisent choix et jugements. |
| **Réécriture des choix** | Remplacement des distracteurs génériques de 40 questions. Élimination de Gauss indépendante pour 30 rangs de matrices d’algèbre 3×3 / 4×4 donnant des possibilités distinctes de 0/1/2/3 ou 1/2/3/4. Pour 10 questions de géométrie, proposer deux familles de génératrices, une seule, surface non réglée ou indétermination. Lettres et énoncés conservés. |
| **Symboles** | Réparation de 107 champs dans 27 exercices, avec restitution de \Rightarrow / \iff à partir de = et de \not à partir de -. Correction de 6 carrés négatifs comme \sqrt{-4^2+...}, des séparateurs de lignes de GE-TX202 et de ≠ enregistré comme saut de ligne. |
| **Blancs** | Conversion de 20 comparaisons de géométrie à compléter en résultats uniques (5 équations générales de sphères, 10 types de surfaces et 5 types de coniques). Réduction de 43 comparaisons économiques à accord, désaccord ou accord partiel. Les analyses conservent les deux méthodes. |
| **Concordance** | Résolution de 11 réponses incohérentes ou incomplètes dont réductibilité sur R de GA-B0116/0117, unicité t≠7 de GA-B0386/0387, orthogonalité a=0 de GA-B1286/1287, signes du produit mixte de GE-B145/146/147 et signes égal finaux manquants de MA-3338/3343. |
| **Génération par IA** | Refuser les parenthèses de choix hors de ce format, moins de 4 options, les choix vides ou répétés, les blancs sans ____ et les réponses absentes. Revenir à la banque standard. |
| **Calibrage de l’interface** | Titres d’accueil limités à 58px et titres internes à 34px. Actions en bas sur ordinateur et en haut sur mobile. Le stockage statique évoque sauvegarde locale et transfert de sauvegardes sans server.js. Remplacement du surtitre anglais répété par FINAL REVIEW / Révisions et sujets. Annexe des consignes sans · pour éviter l’analyse mathématique. Historique sur 6 groupes par défaut avec Tout développer. |
| **Signes** | Simplification des coefficients rationnels dans 57 mises sous forme canonique en algèbre avec 154 occurrences de +-, dénominateurs négatifs et fractions imbriquées. Retour aux signes simples et fractions ordinaires. La recherche de +-, -+ et dénominateurs négatifs dans les quatre matières donne 0 résultat. |
| **Contrôles** | Qualité stricte et compilation refusent ≥2 options de remplissage génériques, lettres incohérentes, choix vides ou répétés, nombre de blancs différent de 1, opérateurs endommagés, chiffres après barre inverse simple, carrés négatifs erronés sous racine et sauts dans $...$. |
| **Confirmations** | Éditeur et notes confirment seulement les écritures locales réussies. Quota plein, stockage désactivé ou corruption conservent dialogues et brouillons avec conseils de réparation ou d’export. |
| **Onglets multiples** | Avant écriture, lire et fusionner les modifications des autres onglets. Conserver les deux séries d’ajouts. En cas de conflit, garder l’entrée récente et enregistrer l’autre comme copie identifiée. |
| **Import** | Valider structure et version avant import. Refuser les fichiers de plus de 30MB, versions ultérieures non prises en charge, types invalides et gzip tronqués sans toucher aux données existantes. Nettoyer les collections mal formées comme cahiers ou pages null avant fusion ou remplacement. |
| **Formules de secours** | Rétablissement de Σ isolé, lim/sup/max, moins Unicode, a_n=____ et intervalles [a,b]. Parmi 44698 champs d’énoncés, solutions, choix et modèles, 0 cas math-raw détecté. |
| **Protection du code** | Les blocs et fragments de code gardent `$x$` et `\frac{1}{2}` littéralement, tandis que les formules extérieures sont rendues normalement. |
| **Calendrier** | Conservation des dates officielles de 2026. En attendant le calendrier 2027, les dates fixes du Nouvel An, de Qingming, du Travail et de la fête nationale garantissent le statut férié du 2027-01-01. Avertir des incertitudes pour les années absentes. |
| **Contre-exemples** | Dans le modèle d’algèbre T-01-03, remplacer x²+1 par x²−2 pour montrer que l’irréductibilité sur Q n’implique pas celle sur R. T-01-04 utilise la notation des dérivées f^(k−1)/f^(k) pour les facteurs multiples afin de distinguer les puissances. |
| **Tests** | Ajout de 6 tests des collections mal formées, de la corruption, des fusions et copies entre onglets, du repli 2027, des contre-exemples et dérivées, du LaTeX en code et des traits de soulignement. Total de 24. |

### 2026-11-04 · Banque et interface

**9 entrées · 9 groupes**

Reconstruction des quatre matières par chapitre, étoiles, type et catégorie avec 8350 questions en 55 chapitres. Chaque niveau par chapitre compte 10 questions fermées + 10 à compléter + 10 rédactionnelles. Chacune des 10 catégories représente 10 %. Énoncés uniques avec réponses et corrigés complets.

| Groupe | Modifications |
|---|---|
| **Reconstruction** | Banque vidée et reconstruite à partir des skills de chaque matière, avec 1500 exercices d’algèbre, 3450 d’analyse, 900 de géométrie et 2400 d’économie, pour un total annoncé de 8352 en 55 chapitres. Par chapitre et par étoile, 10 questions fermées + 10 à compléter + 10 rédactionnelles, soit 15 par chapitre et catégorie et 10 catégories à 10 % chacune. Énoncés uniques sans anciens doublons, avec solutions, analyses, réponses, étapes clés et pièges. |
| **Condition de compilation** | build.js exécute d’abord qa-bank-strict.js --strict-difficulty. Toute erreur de structure ou alerte de difficulté empêche la production de dist. |
| **Validation** | tools/qa-bank-strict.js contrôle chapitres, étoiles, catégories, types, unicité globale, contraintes entre catégories et types, champs, choix, blancs, sources, délimiteurs $ et anciens doublons. --strict-difficulty rend les alertes bloquantes. |
| **Difficulté** | Réétalonnage selon complexité, démonstration, discussion, contre-exemple ou recherche d’erreur et longueur du corrigé. Des définitions à 1★ aux démonstrations combinées, constructions et paramètres à 5★, conserver 10 exercices par chapitre, étoile et format. |
| **Espacement** | Suppression des espaces superflues dans \text{, autour des délimiteurs, entre caractères chinois et autour des signes égal et plus dans les énoncés et choix. Le contrôle strict bloque les futures erreurs d’espacement de l’IA. |
| **Révisions finales** | Colonnes distinctes pour examens et sujets. Introduction sur l’IA agrandie et en gras dans les règles. L’IA traite les questions à compléter et préserve le résultat partiel en cas d’échec. Export DOCX/PDF des sujets et des historiques d’examen. Les résultats gardent énoncés et étoiles. |
| **Cohérence** | Titres et pieds de page harmonisés entre accueil, aperçu, erreurs, modèles, banque, consignes, notes et révisions finales. Les consignes utilisent GA / MA / GE / WE avec GA-001 et des tableaux à retour automatique sur mobile. Marge haute réduite sur tablette. Suppression des mentions contradictoires sur le fonctionnement exclusivement local et l’auto-hébergement. |
| **Dépôt** | Neuf couleurs de badges distinctes conservées, historique et captures actualisés au 2026-11-04, description corrigée à 8352 questions et statut Public + MIT revérifié. |
| **Dates et notifications** | Recherche de doublons et de contradictions pour chaque date jusqu’au 2026-11-04. Les notifications se limitent aux changements de cette série. |

### 2026-11-03 · Conception de la banque d’exercices

**5 entrées · 5 groupes**

Définition des exercices de type concours pour quatre matières, 55 chapitres, de 1 à 5★ et 10 questions fermées + 10 à compléter + 10 rédactionnelles par niveau, soit un total annoncé de 8350. Répartition entre 10 catégories, questions fermées à 3 points, épreuves 6+6+15, filtres, repères masqués et affichage mathématique multiécran. Reconstruction le 11-04.

| Groupe | Modifications |
|---|---|
| **Structure** | Objectif de 55 chapitres de 1 à 5★ avec 10 questions fermées + 10 à compléter + 10 rédactionnelles par niveau, total annoncé de 8352 (algèbre 1500, analyse 3450, géométrie 900, économie 2400). Base vidée et reconstruite le 11-04. |
| **Champs** | Chaque fiche comporte énoncé, choix, réponse, solution d’examen, analyse détaillée, étapes clés, pièges, source, étoiles, chapitre et un des 10 types. L’énoncé exclut identifiants, noms de chapitres et indices de reconnaissance. |
| **Épreuve** | Prévoir 6 questions fermées + 6 à compléter + 15 rédactionnelles. Les deux premiers formats valent 3 points chacun. Distribuer le reste selon la difficulté pour un total de 100 par pas de 0,5. Masquer les repères de type. |
| **Interface et filtres** | Choix du chapitre, des 10 types, du format de réponse, du modèle et de la difficulté avec décomptes. Harmonisation des titres et espacements de l’accueil, de l’aperçu, des erreurs, modèles, exercices, consignes, notes et révisions finales. |
| **Formules adaptatives** | Temml, alignement des formules en ligne et défilement horizontal des longues expressions. Largeurs de validation de 390 sur téléphone, 834 sur tablette et 1440 sur ordinateur. |

### 2026-11-02 · Recherche de notions et cohérence du site

**26 entrées · 26 groupes**

Révisions, sujets et examens enrichis de 24 à 30 questions à choix, à compléter puis rédactionnelles. Recherche avec détails des notions, références aux manuels et sauvegarde dans les notes. Écriture sur feuilles vierges. Harmonisation des formules, matières, skills et chemins des sources. Ouverture du dépôt sous MIT et vérification de l’historique.

| Groupe | Modifications |
|---|---|
| **Révisions finales** | Répartir les jours avant l’examen entre bases, entraînement intensif et simulations finales. Ajouter erreurs et exercices de la banque. Un sujet par matière. |
| **Entraînement** | Choisir durée et chapitres, réordonner, réécrire, insérer des images et annoter à la main. L’IA peut régénérer à partir des modifications et images. Questions fermées limitées à 7 points. Rédaction pondérée selon difficulté. Export DOCX / PDF. |
| **Examens** | Choisir les chapitres pour la génération par IA ou depuis la banque. Afficher « Prêt » après génération seulement et les règles au démarrage. Cacher les questions jusque-là. Remise anticipée après 30 minutes. Bloquer recherche de notions, erreurs, banque, modèles, notes, consignes, historique, aperçu et index même par lien direct jusqu’à remise. Résultats et réponses imprimées ou exportées comprennent barème et détail des points. Couverture de tous les chapitres, y compris le vingt-troisième d’analyse et le dixième d’algèbre. Correction de la notation du corrigé de Vandermonde, des indices et exposants et de ∏ dans les consignes, et des doubles dollars qui isolaient les formules en ligne de l’examen. |
| **Questions à compléter** | Ajout de blancs à réponse unique, pondérés comme les questions fermées, avec saisie ou écriture manuscrite. Les 24 à 30 questions suivent l’ordre choix, blancs et rédaction. En cas d’échec de génération, recours à la banque. Correction locale des omissions. Enregistrer une seule fois les nouvelles questions de l’IA. Les sujets conservent solutions d’examen, analyse, étapes et pièges avec pas de 0,5 point. |
| **Formules dans les documents** | Correction de \boldsymbol transformé en boldsymbola dans DOCX. \parallel devient ∥. Les fractions numériques utilisent 1/2. Conversion des vecteurs, indices, exposants et symboles usuels en texte lisible par Word. |
| **Total** | Correction du total affiché de 100,5 en normalisant la répartition intelligente par pas de 0,5 à 100. Somme exacte de 100 et maximum affiché de 100. |
| **Sauts de ligne** | Transformer les \n littéraux en paragraphes sur le site, à l’impression, en PDF et DOCX. Rétablir Q^* sous la forme Q* et aligner formules, numéros et identifiants par ligne. |
| **Suppression** | Supprimer sujets ou copies conserve les originaux dans les erreurs, la banque et le matériel de révision. Les boutons et confirmations de retrait du sujet ou d’une question le précisent. |
| **Extension** | Total annoncé de 8352 exercices (algèbre 1500, analyse 3450, géométrie 900, économie 2400). Sur 55 chapitres et de 1 à 5★, au moins 10 par niveau avec solutions d’examen, analyses, réponses, points clés et pièges. La compilation vérifie couverture et champs. |
| **Formats** | Par chapitre et étoile, 10 questions fermées, 10 à compléter et 10 rédactionnelles. Quatre choix et une réponse pour les premières. Réponse unique pour les blancs. Toutes incluent solutions, analyses, réponses, étapes et pièges. |
| **Nettoyage** | Retrait des questions portant sur indices de reconnaissance, étapes types, formules clés, caractéristiques du type, conditions d’application, pièges, variantes ou procédure complète. Utiliser jugements de propositions, compléments mathématiques et démonstrations. La compilation refuse les énoncés sur les métadonnées dans tous les formats. |
| **Refonte** | Remplacement des blancs sur identifiants de modèle, chapitres et types par 2750 questions de fond. Les bonnes options énoncent les conclusions types et les distracteurs des méthodes erronées. La compilation empêche le retour des questions de métadonnées. |
| **Présentation du barème** | Grille de critères en trois colonnes avec formules en ligne sans vides. Notation des limites unilatérales et ponctuation uniformisées. Nettoyage partagé entre notation par IA, résultats et DOCX. |
| **Sans réponse** | Les questions sans réponse valent 0 et restent non maîtrisées. Normaliser le barème à au moins 0,5 par question et 100 au total. |
| **Difficulté** | Les résultats affichent les étoiles de la correction ou du sujet d’origine pour les anciens dossiers afin d’harmoniser anciennes et nouvelles épreuves. |
| **Énoncés** | Conserver les énoncés complets de la correction et toutes les options avec causes d’erreur, corrigés types et points détaillés. |
| **Réponses à choix** | Résultats et exports affichent ensemble lettre et texte. Sélection, IA et correction locale utilisent la même normalisation des lettres. |
| **Sujets aléatoires** | La banque tire dans les chapitres choisis avec combinaisons et ordre variables. Règles, 24 à 30 questions fermées, à compléter puis rédactionnelles et pas de 0,5 identiques aux examens de l’IA. Remplissage proportionnel de chaque format au lieu d’un seul choix et un seul blanc. |
| **Correction par IA** | Après remise, corriger chaque réponse avec total, erreurs, corrigé type, analyse, réponse, étapes et pièges. Reconnaître d’abord le manuscrit. Les réponses locales complètent les résultats partiels. |
| **Recherche de notions** | Les skills fournissent détails, chapitre, section et page. Afficher le chinois avant l’anglais et passer à la matière trouvée. Privilégier définitions, théorèmes ou notions correspondants. Signaler l’absence sans substituer de chapitre voisin. La commande en bas à droite enregistre texte, source et étiquettes dans les notes de connaissances. Après chaque recherche, indiquer matière, notion et emplacement ou matière, absence et suggestion. |
| **Formules et écriture** | Aligner les formules sur le texte chinois avec le mode en ligne de Temml pour mrow de premier niveau. Convertir les formules entre accents graves et corriger les espaces du gras. Normaliser A⁻¹, MRS_1_2, |A| ≠ 0 et AB ≠ BA en LaTeX sans code ni texte brut rouge. Correction des indices fusionnés, caractères d’historique altérés et accents graves doublement échappés du guide. Aucun affichage brut au contrôle du site. Feuilles vierges non lignées avec stylo, gomme, largeur, annulation, rétablissement, effacement et extension automatique. Annotations et examens s’agrandissent et défilent en fin de trait près du bas. |
| **Matières et skills** | Examens, erreurs, recherche de notions et pied de page affichent les matières et skills réels. Les sources suivent l’onglet ou l’examen actif sans priorité à un ancien chapitre. Les cartes de durée restent groupées. |
| **Chemins** | Afficher tous les répertoires de matière sans suffixe `/错题本.md` ni répétition du dossier du cahier de géométrie. |
| **Code ouvert** | Publication des sources sous licence MIT avec structure, commandes de compilation et instructions en ligne et hors ligne. Les badges distincts du README partagent versions et dates cohérentes. |
| **Disposition adaptative** | Refonte des titres, texte, en-têtes, cartes, boutons et espaces. Barre d’examen, énoncés et options réorganisés sur téléphone. Deux colonnes de choix sur tablette et volets séparés sur ordinateur. Éviter tout débordement inaperçu des formules et chemins. Sur mobile, longues formules en ligne à défilement propre, indications pour les blocs, actions sur plusieurs lignes et tableaux défilants sans coupure. Révisions et notes mènent aux quatre aperçus. Onglets supérieurs regroupés avec accès distincts aux révisions et notes. |
| **Cohérence du dépôt** | Suppression de l’historique en double du README, harmonisation des versions, dates, badges et historique. Captures et compilations adaptées aux fonctions. Limitation des titres de mise à jour à 10 caractères à la compilation. |

### 2026-11-01 · Révisions finales et examens blancs

**11 entrées · 11 groupes**

Calendrier selon la date d’examen. Vues séparées des sujets et examens avec chapitres, questions par IA, édition, barème intelligent et DOCX/PDF. Règles, chronomètre, correction de l’écriture manuscrite et archives. Révision de la typographie, des en-têtes, cartes, historique, navigation multilingue, compte à rebours, surfaces d’écriture transparentes, pièces jointes, aperçus agrandis, barres alignées, impression sans bordure, espaces de rédaction, critères et trois dispositions.

| Groupe | Modifications |
|---|---|
| **Révisions finales** | Fixer date et durée pour répartir les jours restants entre bases, entraînement intensif et simulations. Distribuer erreurs et exercices de la banque dans les listes quotidiennes. Toute modification actualise immédiatement le calendrier. Ajouter les deux sources au matériel. Chaque sujet se limite à la matière active. |
| **Sujets d’entraînement** | Choisir chapitres et durée, avec davantage de questions pour les épreuves longues. Réordonner, modifier énoncés et réponses, insérer erreurs, exercices ou images et annoter à la main. L’IA transcrit les formules des images et régénère après modification. Pondération selon format et difficulté, plafond de 7 pour les questions fermées, rédaction selon difficulté pour un total de 100. Modifier ou redistribuer les points. Conserver les résultats partiels de l’IA. Export DOCX ou impression en PDF avec sections distinctes, une option par ligne et espace ligné. |
| **Examens** | Choisir les chapitres pour l’IA ou la banque. « Prêt » apparaît après génération. Le démarrage présente les règles et un avertissement agrandi en gras sur la correction par IA et la lisibilité de l’écriture pour éviter omissions et erreurs de notation. Accepter déclenche le chronomètre et révèle les questions. Parmi les 15 à 20 questions, les niveaux courants et intermédiaires prédominent sur les deux extrêmes. Questions fermées avant rédaction, difficulté croissante dans chaque groupe et barème en lecture seule. Toucher les choix, saisir ou écrire à la main. Agrandissement manuel ou automatique avec stylo, gomme, épaisseur, annulation, rétablissement et effacement. Remise après 30 minutes ou automatiquement à l’échéance. Quitter ou fermer ne suspend pas le temps. Les chapitres proviennent des modèles des manuels et de la banque. En cas d’IA absente, panne réseau, délai dépassé ou génération insuffisante, utiliser la banque. La remise anticipée énumère numéros et formats sans réponse à compléter. |
| **Correction et archives** | Privilégier la correction par IA question par question avec total, erreurs, solutions types, analyse, réponses, étapes et pièges. Reconnaître d’abord l’écriture et vérifier prudemment selon les références locales si elle est illisible. Compléter les lacunes de l’IA par les réponses locales. Enregistrer ses nouveaux exercices dans la banque. Ajouter les résultats choisis aux erreurs avec options, mauvais choix, réponses saisies ou manuscrites, erreurs et obstacles. |
| **Banque et dossiers** | Conserver sujets et examens, y compris productions de l’IA, manuscrits, corrections et historique pour consultation, nouvelle tentative, reprise, DOCX/PDF ou suppression individuelle, groupée ou totale. La suppression d’un examen actif exige deux confirmations et avertit de la fin de la saisie et du chronométrage. Déduire les chapitres absents de l’énoncé, du titre, des points clés et de l’identifiant du modèle en migrant erreurs, banque, modèles et sujets. Historiques des sujets et examens séparés. Les sauvegardes JSON incluent les deux et les brouillons actifs pour fusion ou remplacement. |
| **Disposition adaptative** | Titres, corps, en-têtes, cartes, boutons et espacements uniformisés pour accueil, aperçu, erreurs, banque, modèles, consignes, notes, révisions et historique. Volets séparés pour sujets et examens avec en-têtes adaptés à l’appareil. Le mode concentration cache les barres latérale et supérieure. Sur téléphone, réorganisation de la barre d’examen, des énoncés et choix. Sur tablette, retour aux deux colonnes de choix. Filtres d’erreurs sur trois rangées avec en-têtes segmentés. Indications de défilement sur les longues formules. Zones d’écriture mobiles et tablettes plus hautes qui grandissent et suivent les traits. Révisions et notes alignent liens à gauche et recherche et outils à droite. |
| **Navigation et temps** | Les liens distincts des révisions et notes restent cliquables avec les traductions sur plusieurs lignes. Suppression du scintillement du compte à rebours hors chinois dû aux boucles de traduction. Seuls les chiffres changent chaque seconde. Le bouton de remise se met à jour au changement d’état ou de langue et échappe à la traduction automatique. |
| **Écriture et dépôt** | Zone d’écriture d’examen transparente, anciens fonds blancs et traces de gomme effacés, rééchantillonnage au redimensionnement. Huit couleurs de badges distinctes dans le dépôt. Historique, captures et descriptions harmonisés et illustrations des fonctions du site et du dépôt régénérées pour la compilation. Nombres du 10-28 et titre du 10-29 corrigés. |
| **Impression** | Sujets d’entraînement et d’examen en A4 sans bordure avec marges internes et titres de fenêtre vides. Désactiver les en-têtes et pieds du navigateur pour cacher about:blank, date et titre du document. |
| **Réponses et barème** | Impression et DOCX prévoient 18 à 30 lignes selon les points. Les sujets de l’IA comprennent solutions, analyses, étapes et pièges. Les réponses de référence indiquent critères et points détaillés. Les résultats montrent chaque critère. |
| **Langue et mathématiques** | Énoncés, preuves, solutions, analyses, modèles et notions en langue universitaire formelle. Toutes les pages mathématiques interprètent Markdown + LaTeX. Saisie, génération, assemblage et correction par IA exigent $...$. Normalisation des indices et exposants usuels, racines, équations, matrices et déterminants des anciens exercices. Nettoyage des commandes brutes, barres inverses et dollars superflus avant DOCX/PDF. |

### 2026-10-31 · Notifications, révisions et notes

**4 entrées · 4 groupes**

Cinq difficultés, calendriers, formules dans les notifications, index par date et étoiles, cahiers compacts, diagnostic de l’IA et sauvegardes sans réglages d’IA.

| Groupe | Modifications |
|---|---|
| **Notifications** | Accès en haut à droite, sauf à l’accueil où il passe en bas à droite sans ancienne icône en haut. Les badges rouges comptent les messages non lus. Aperçu, développement et suppression à l’unité, par sélection ou en totalité. Tiroir inférieur sur téléphone et panneau superposé sur grand écran. Ordre des commandes, langue puis paramètres puis notifications. Conserver pour relecture les avis d’action, de réussite et d’échec sauf pour les suppressions de notifications et le vidage. Barre horizontale de 32/36px à l’accueil mobile comme sur ordinateur. Afficher date, heure, cible et contexte précis. Les mises à jour ont une date, un résumé et des entrées. Aperçu et texte complet interprètent Markdown et LaTeX. Chaque identifiant interne de compilation déclenche au premier chargement un avis unique regroupant toutes les nouveautés. Les heures creuses distinguent week-ends et jours fériés avec priorité aux jours fériés. Les ajouts du jour apparaissent en compléments distincts. |
| **Erreurs** | Réévaluation des erreurs et de la banque de 1 à 5 étoiles. Minimum de révisions de 1★ à 20, 2★ à 21, 3★ à 22, 4★ à 24 et 5★ à 28. Causes, points clés et variantes ajustent le calendrier jusqu’à 32 échéances à D1800. L’heure de saisie et celle de la validation précédente déterminent les intervalles variables. Impossible de valider ensemble les jours manqués. Annuler les anciennes validations invalides. Ajout du tri décroissant des identifiants, de la difficulté croissante et des index par date et étoiles. D1 s’ouvre le jour de saisie, les autres révisions dès le lendemain avec une seule étape accessible par jour. Les compteurs combinés en direct évitent d’annoncer 6 résultats pour 1 affiché. Sur ordinateur, une ligne regroupe chapitre, modèle, date, étoiles et tri. Effacer près du compteur réinitialise tout. Espacer les formules en bloc des lignes suivantes et aérer matrices et fractions en ligne. |
| **Notes** | Rayonnages alignés à gauche en trois colonnes de cartes de 220px espacées de 18px. Hauteurs égales pour aligner nouvelles cartes, titres, nombres de pages et actions. Deux colonnes sur tablette et une sur téléphone. |
| **Paramètres** | Permutation des commandes de mise en attente et de raisonnement sans modifier l’IA ni la saisie assistée. Diagnostiquer les pannes en vérifiant clé API, protocole, URL de base et modèle. Les sauvegardes excluent tous les réglages d’IA. |

### 2026-10-30 · Skills, traduction et interactions

**8 entrées · 6 groupes**

Nouveau nom du skill d’algèbre, distinction de la mise en page et du registre dans les dix langues, accès aux réglages, aperçus en attente, raisonnement, suivi des révisions et typographie harmonisée.

| Groupe | Modifications |
|---|---|
| **Skills** | Renommage de /linear-algebra en /advanced-algebra dans la banque, la saisie assistée, les sources et l’interface. Normalisation des anciens identifiants et traductions au chargement. |
| **Langues** | Le cache v10 uniformise les termes mathématiques, les formats « Chapitre N » et « § N » et les espaces entre mots, symboles et balises dans neuf traductions. Japonais, coréen et les deux écritures chinoises partagent tailles, espacements et polices de titres. |
| **Langues** | Les énoncés, démonstrations, solutions, analyses, modèles et notions suivent un registre universitaire formel. Accueil, rappels, questions, vues vides et confirmations s’adressent chaleureusement au lecteur à la deuxième personne. Ces règles s’appliquent aux dix traductions et aux instructions données à l’IA. |
| **Mise en page** | Sur mobile, les actions de l’aperçu passent à la ligne et la source de l’erreur a sa propre ligne. Champ de mot de passe de synchronisation rétréci. Indications de maîtrise en 13px. Typographie, en-têtes et espacements harmonisés. Espaces de ponctuation autour des balises traduites corrigés. Index, nouveautés, titres des annotations et points clés interprètent Markdown + LaTeX. Protéger les formules pendant la traduction puis les restituer à l’identique. Retirer les horodatages répétés des sources. Le titre du navigateur se limite au nom du site. Abréviations des matières dans les en-têtes et sur la deuxième ligne du titre d’accueil. |
| **Paramètres** | Langue et traduction indique la langue active et ouvre le choix. Titre IA et saisie assistée normalisé sans espace parasite. Activation du raisonnement et niveaux faible, moyen, élevé et très élevé synchronisés avec la saisie assistée. Suppression du rappel répété de l’activation par défaut. |
| **Saisie assistée** | La file affiche miniatures, nombre d’images et navigation en taille réelle. Aperçus de texte sur trois lignes avec développement et repli. Aucun emplacement vide en l’absence de texte. |
| **Saisie assistée** | Touchez les images de l’énoncé et de la solution erronée pour les agrandir. Tous les protocoles et modèles utilisent par défaut le raisonnement élevé, réglable sur quatre niveaux ou désactivable. Le budget DeepSeek passe à 64K, puis à 128K si le résultat est vide, avant un dernier essai de secours si nécessaire. |
| **Erreurs** | La validation ajoute une révision et retire l’indication d’attente. Son annulation supprime la révision correspondante avec avis immédiat. Changer la maîtrise ajoute ou retire les enregistrements. Le chargement complète les traces de maîtrise manquantes et supprime celles devenues inutiles. |

### 2026-10-29 · Traduction, polices et mise en page

**18 entrées · 4 groupes**

Reprise des traductions, terminologie, abréviations des matières, typographie, barres supérieures, avis, cahiers vides et en-têtes mobiles.

| Groupe | Modifications |
|---|---|
| **Langues** | Les lots en échec sont relancés en arrière-plan après un délai progressif de 5 à 30 secondes jusqu’à traduction complète. |
| **Mise en page** | Icônes d’historique, thème, langue et paramètres de 18×18 avec traits de 1,6. Le thème utilise désormais un SVG assorti. |
| **Mise en page** | Sur ordinateur, les erreurs dépliées présentent solution et analyse en texte simple côte à côte. Les formules occupent toute la largeur. Suppression des limites fixes de caractères. |
| **Mise en page** | Les avis tiennent sur une ligne avec LOCAL FIRST. Un aperçu du papier remplit la partie droite du cahier vide. |
| **Mise en page** | Les cartes de matière traduites placent les statistiques à l’horizontale sous les descriptions pour éviter le vide à droite. Chinois inchangé. |
| **Mise en page** | Descriptions, conseils et vues vides suivent la largeur disponible sans limites fixes en ch ni coupures équilibrées prématurées. |
| **Polices** | Taille des textes traduits, libellés et nom du site identique au chinois. Seule la navigation supérieure se resserre au besoin. |
| **Polices** | Corps, descriptions, formulaires et commandes sans empattement. Grands titres chinois, marque et sceau gardent le style Song. Titres traduits des pages et contenus sans empattement. |
| **Polices** | Titres et corps réduits d’un cran. Sur ordinateur, accueil à 66px, titres à 37px et texte à 14,5px. Adaptation correspondante sur mobile. Accueil aligné à gauche avec espace naturel à droite. |
| **Mise en page** | Les en-têtes larges gardent les actions sur une ligne à côté des descriptions. Les formats étroits autorisent le défilement horizontal. |
| **Mise en page** | Noms de matières à largeur fixe avec points de suspension. La navigation prend la place restante. Les traductions compactes affichent les six liens à 1440 / 1484 sans chevauchement. |
| **Mise en page** | Navigation compacte seulement si nécessaire. Les langues à alphabet latin plus longues utilisent 12,5px / 8px sur ordinateur. Japonais, coréen et chinois traditionnel suivent le chinois à 13,5px / 24px pour 1440 / 1484. Toutes les langues passent en compact entre 901 et 1420. Sur mobile, même disposition qu’en chinois. |
| **Mise en page** | Nom du site et quatre abréviations sur deux lignes distinctes, avec retour à la ligne des abréviations en chinois et en anglais. |
| **Mobile** | Deux lignes préservent le nom complet puis la recherche pleine largeur avec l’indication « Rechercher des exercices / notions » de l’ordinateur. Les icônes de droite ne recouvrent pas le champ. |
| **Langues** | Les instructions de traduction universitaire suivent les manuels et revues de la langue cible et préservent formules, identifiants, citations et noms propres. Vérifier formules, omissions et chinois résiduel. Retraduire les anciennes entrées du cache après mise à niveau. |
| **Langues** | Le cache v7 invalide les traductions littérales maladroites. Neuf glossaires fixes couvrent navigation, actions et titres fréquents. Retraduire le corps dans le style des manuels et revues avec les règles d’interface de chaque langue. |
| **Langues** | Neuf sous-titres abrègent les quatre matières en Alg. · Anal. · Geom. · Econ. au lieu des noms complets. |
| **Langues** | Des noms courts fixes comme Four-Subject Notebook, 四科目ノート et Cahier des quatre matières remplacent les longues traductions littérales. |

### 2026-10-28 · Premier accueil et validation

**8 entrées · 6 groupes**

Avis initial, contrôle des dates et chapitres, ordre des chapitres d’algèbre, en-têtes et correction des traductions de la recherche et des titres du navigateur.

| Groupe | Modifications |
|---|---|
| **Accueil** | Lors du premier accueil sans IA, un message rassurant explique que les erreurs, modèles, exercices et notes fonctionnent indépendamment. Configurez l’IA au besoin pour la saisie assistée, la traduction ou la complétion automatique. |
| **Accueil** | Parcourir, fermer en haut à droite ou ouvrir les paramètres marque l’avis unique comme lu et empêche sa réapparition. |
| **Paramètres** | La réinitialisation efface la marque de lecture et autorise un rappel au retour à l’accueil. |
| **Erreurs** | Listes, aperçu, éditeur, export et sauvegardes utilisent le format YYYY-MM-DD HH:mm suivi du jour, par exemple 2026-10-21 22:20 mercredi. |
| **Erreurs** | Conversion automatique des dates au chargement, à l’importation et à la synchronisation distante. Le jour est calculé à l’ajout ou à la modification. |
| **Manuels** | Les chapitres 1 à 10 ordonnent l’aperçu d’algèbre, les filtres, les modèles, la banque et les consignes. Au chargement, trier les erreurs, modèles et exercices enregistrés par chapitre et conserver cet ordre localement. |
| **Mise en page** | Filets fins et lignes de base communes pour les titres, descriptions et actions. Les sauts de chapitre laissent un espace sous la barre supérieure. |
| **Langues** | Retraduire les indications de recherche et les titres du navigateur après changement de langue, redimensionnement ou nouvel affichage pour éviter un retour au chinois. |

### 2026-10-27 · Protocoles, plages tarifaires et langues

**14 entrées · 6 groupes**

Sélecteur de protocole, mise en attente pour les heures creuses, traductions, sauvegardes compressées, notes regroupées et disposition des paramètres et consignes.

| Groupe | Modifications |
|---|---|
| **Interface** | Sélecteurs de protocole et de modèle de mêmes largeur, hauteur, rayon, bordure, marge interne et flèche. |
| **Saisie assistée** | Les avis DeepSeek / DeepSeek Harness suivent les heures de pointe publiées en semaine, de 09:00 à 12:00 et de 14:00 à 18:00. Week-ends et jours fériés sont entièrement en heures creuses à moitié prix. |
| **Saisie assistée** | Conserver localement textes, indications, images d’énoncés et solutions erronées pour les traiter en heures creuses. Les retirer après génération réussie. |
| **Interface** | Le nom choisi dans les paramètres personnalise les salutations comme « Bon après-midi Xiaolin ». Laisser vide pour omettre le nom. |
| **Interface** | La file d’attente présente une frise tarifaire, une illustration lorsqu’elle est vide et des pages numérotées. Réduction des espaces perdus sur les différents appareils et ajout du mode sombre. |
| **Interface** | Conserver Annuler et Confirmer et enlever le bouton Fermer superflu en bas à droite. Notes de pied de page plus petites et alignées à gauche. |
| **Mise en page** | Paramètres et synchronisation regroupent apparence et nom, IA et saisie assistée, synchronisation et données, informations et mises à jour. Les vues vides reprennent le motif du papier. |
| **Mise en page** | La fiche des consignes présente les cinq points essentiels, D1–D30 et les préfixes d’identifiants à côté du texte sur ordinateur ou en pile sur téléphone. |
| **Mise en page** | Contrôler téléphones à 390, tablettes à 834 / 1112 dans les deux orientations et ordinateurs à 1440, notamment hauteur des dialogues et débordement. |
| **Cahier** | Notes de connaissances inspirées d’Obsidian avec Markdown, [[liens]], liens retour, étiquettes, recherche intégrale et graphe, incluses dans les sauvegardes JSON. |
| **Cahier** | Cahiers et notes de connaissances réunis avec filtres Tout / Cahiers / Connaissances, recherche commune et ouverture sur la même page. |
| **Langues** | Menu de 10 langues classées de A à Z selon leur nom anglais avec mémorisation du choix. L’IA configurée produit et met en cache les traductions de l’interface et du contenu. |
| **Langues** | Traduire fragments courts, textes voisins des formules, indications de champs et titres. Priorité en parallèle aux commandes visibles et chaînes courtes. Les longs textes se terminent en arrière-plan sans bloquer les dialogues en cas d’échec. Élargissement des paramètres et de l’historique, redistribution des titres traduits, du nom du site et de l’historique sur deux colonnes. |
| **Sauvegarde** | La saisie assistée génère tous les champs dans la langue choisie. La sauvegarde prétraduit le contenu et produit un fichier gzip .json.gz. |

### 2026-10-26 · Notes, numérisation et banque

**25 entrées · 7 groupes**

Révision de l’ordre des pages, du classement automatique des exercices et modèles, du tri par chapitre, de la numérisation mobile et des mises à jour.

| Groupe | Modifications |
|---|---|
| **Notes** | Insérer les pages vierges et numérisées après la page active et les copies après l’original. |
| **Notes** | La suppression groupée propose de choisir plusieurs pages, tout sélectionner, supprimer la sélection ou annuler. Supprimer la dernière page retire le cahier. |
| **Export** | Séparer portée, pages et format dans le dialogue d’export avec une grille de sélection lisible. |
| **Notes** | Stylo épaissi, valeur initiale 12 et maximum 56. Gomme réglée sur 48 avec maximum 140. |
| **Notes** | Parmi les 15 couleurs, le noir devient le choix initial. Retrait de l’encre et classement du blanc, gris, brun, rouge, rose, orange, or, jaune, vert herbe, vert, bleu sarcelle, cyan, bleu et violet. |
| **Notes** | Passage à 10 papiers dont noir, bleu marine, rose et gris bleu. Écrire en blanc sur tableau noir. |
| **Paramètres** | La réinitialisation efface erreurs, notes, configuration IA, mot de passe de synchronisation, thème et réglages. Seuls les modèles et la banque restent. |
| **Interface** | Sur mobile, annuler ou rétablir conserve la position horizontale de la barre et des boutons. |
| **Interface** | Changer de surligneur, gomme, lasso ou ligne maintient la barre mobile sur deux rangées stables. |
| **Interface** | Actions de l’en-tête mobile sur une ligne, avec libellé d’import raccourci et export visible. |
| **Interface** | La première rangée regroupe mode, outils, plume, couleurs, papier et largeur au-dessus de l’insertion, de l’annulation et de l’enregistrement. Palettes de couleurs et papiers sur deux rangées compactes. |
| **Interface** | Choisir une couleur pendant le gommage rétablit le dernier stylo, surligneur ou outil de ligne et la plume précédente. |
| **Interface** | La bibliothèque vide invite à créer un premier cahier sur deux colonnes, couverture à gauche, conseils, création, numérisation et import à droite. Export et suppression groupée masqués. |
| **Notes** | Les nouvelles pages héritent du papier actuel, y compris le noir. |
| **Interface** | Suppression du doublon « Nouvelle page » dans l’en-tête de l’éditeur. La barre latérale et les onglets inférieurs le conservent. |
| **Interface** | Sur mobile, aperçu, filtres, réglages et numérisations courantes s’empilent au-dessus du pied fixe sans cacher les indications. |
| **Banque et modèles** | Les erreurs saisies manuellement ou avec assistance rejoignent la banque correspondante avec leurs variantes. Les modèles de réponse rejoignent automatiquement leur collection. |
| **Banque et modèles** | Les exercices dépliés affichent solution d’examen, analyse, réponse, étapes et pièges. Les nouvelles erreurs génèrent aussi étapes et pièges. |
| **Erreurs** | Mémorisation locale du tri croissant ou décroissant par chapitre au rechargement et à la réouverture. |
| **Transferts** | JSON inclut les modèles et la banque. Ignorer les éléments identiques à l’import et renuméroter les collisions dans l’ordre des chapitres. |
| **Interface** | Les quatre index de matière affichent seulement identifiant, chapitre, question et état, sans défilement sur ordinateur. |
| **Interface** | Consignes de saisie et de révision communes aux quatre matières avec champs, numérotation, présentation, calendrier D1–D30 et entretien. |
| **Interface** | Le recadrage intelligent détecte quatre coins, supprime le fond et conserve le contour du papier incliné. En cas d’échec, garder l’original avec un avis. |
| **Interface** | L’IA configurée reconnaît imprimés et manuscrits avec résultats modifiables, copiables ou exportables en TXT. Sinon proposer les paramètres. |
| **Interface** | L’historique affiche résumés, étiquettes des nouveautés, cartes par catégorie et anciennes versions repliées. Le README utilise des tableaux et un historique replié. |

### 2026-10-25 · Notes, numérisation et disposition

**42 entrées · 5 groupes**

Cette version comporte 42 changements touchant notes, transferts, interface, saisie assistée et navigation.

| Groupe | Modifications |
|---|---|
| **Notes** | Après insertion d’un texte ou d’une image, passer en lecture et sélectionner pour déplacer ou redimensionner. Activer l’écriture pour annoter par-dessus. |
| **Notes** | La numérisation intelligente recadre photos ou images choisies au format A4, renforce le contraste et enregistre une page. |
| **Notes** | Renommer les pages dans le sommaire. Noms proposés, Note 1 / Note 2. |
| **Notes** | Exporter la note active sous son nom en PNG ou en PDF d’une page. |
| **Notes** | La grille de couvertures permet recherche par nom, création, numérisation et import. Toucher la couverture pour modifier et revenir par l’en-tête. |
| **Notes** | Stylo à bille, plume et pinceau conservent chacun leur largeur et leur opacité. |
| **Notes** | Déplacer ou supprimer ensemble les traits sélectionnés au lasso. Changer d’outil efface la sélection. |
| **Notes** | Chaque cahier s’ouvre séparément avec ses pages et ses commandes de création et de suppression. Retrait des onglets communs de matières. |
| **Transferts** | Un seul panneau d’export permet de choisir le cahier actif ou tous et le format PNG/PDF. Exporter plusieurs PNG ou PDF multipages ensemble ou par cahier. |
| **Transferts** | Une seule commande importe plusieurs images et PDF à la fois et crée des notes indépendantes page par page. |
| **Notes** | Passage à une organisation en cahiers et pages. Les onglets inférieurs restent dans le cahier actif. Migration des anciennes pages isolées avec données et cartes intactes. |
| **Transferts** | Sélectionner une, plusieurs ou toutes les pages du cahier actif. Images exportées par page et PDF regroupés, par cahier ou par page. |
| **Interface** | Accueil et encouragements plus chaleureux selon l’heure, sans point final et avec des espaces à la place des virgules de salutation. |
| **Notes** | Bibliothèque commune accessible depuis l’accueil. Annotations d’erreurs par matière inchangées. |
| **Notes** | Confirmation avant suppression du cahier en haut à droite. Suppression groupée de la sélection ou de tous les cahiers. |
| **Interface** | Retrait de « Module indépendant » et du doublon Accueil dans la barre de notes. Police et graisse identiques aux titres de matière. |
| **Notes** | « Enregistrer » devient « Enregistré » après sauvegarde automatique. Clic ou Ctrl / ⌘ + S pour enregistrer immédiatement. |
| **Interface** | En-tête des notes assorti à l’accueil avec sceau, Cahier des quatre matières et « Multipage · Manuscrit · Numérisation · Export ». |
| **Saisie assistée** | Joindre en option une solution erronée en texte ou en image. Avant le corrigé type, l’IA indique l’étape fautive, l’obstacle, la correction et la prévention. Saisie ordinaire inchangée. |
| **Navigation** | Liens du cahier vers les quatre matières et retour aux notes depuis chaque barre de matière. |
| **Notes** | Cliquer sur les titres de l’éditeur pour renommer avec indication à proximité. La barre des pages conserve cette commande. |
| **Interface** | Retrait des noms de vue répétés dans l’en-tête. Filtres séparés de la création d’erreur. Sommaire des chapitres et cartes sur deux colonnes pour les modèles. Texte des consignes moins large. |
| **Saisie assistée** | Réparer les échappements JSON incorrects dont les barres obliques inverses de LaTeX. Régénérer une fois si le résultat reste mal formé. |
| **Notes** | Ajout des miniatures latérales, de la duplication, du réordonnancement, de la suppression, des thèmes de couverture, de l’outil de ligne et de la copie au lasso. |
| **Interface** | Quatre aperçus harmonisés avec index, causes d’erreur, sommaire des chapitres, activité récente et méthode de révision. Vues vides et liens uniformisés. |
| **Notes** | Espace multipage avec recadrage, filtres original, automatique, renforcé, gris et monochrome, rotation, ajustement du cadre, numérisation continue et PDF direct après enregistrement. |
| **Interface** | « Numériser en A4 » devient « Numérisation intelligente » dans les pages, boutons, dialogues, titres et textes d’export. |
| **Interface** | En-tête réduit à cinq actions, couverture déplacée dans la barre des pages et numérisation intelligente mise en avant. Une seule ligne sur ordinateur. |
| **Notes** | Renommer ou supprimer sous chaque cahier. Le nom actuel est prérempli sans ouverture de l’éditeur. |
| **Notes** | Volet, onglets, barre des pages et sélecteur d’export renumérotent après insertion, copie, déplacement, suppression ou numérisation. |
| **Notes** | Choisir « Permuter » puis deux pages même non adjacentes. Renuméroter en suivant la page initialement active. |
| **Interface** | L’accueil et les quatre aperçus ouvrent la bibliothèque même vide sans revenir au dernier éditeur. |
| **Notes** | Changer la couverture directement dans la bibliothèque. La commande de l’éditeur s’applique toujours au cahier actif. |
| **Notes** | Suppression de la limite de 20 pages numérisées. Listes, numéros et PDF suivent le nombre réel. Libérer la mémoire de dessin après chaque page exportée. |
| **Notes** | Importer une couverture JPG / PNG avec recadrage 3:4, aperçu, retrait et retour au modèle dans la bibliothèque comme dans l’éditeur. |
| **Interface** | Bloquer le fond des dialogues et faire défiler seulement leur contenu. Suppression du défilement imbriqué à l’export pour garder une seule barre verticale. |
| **Notes** | L’éditeur de couverture permet de remplir le cadre ou d’afficher l’image entière, de zoomer, de régler les deux axes et de déplacer avant application et enregistrement. |
| **Interface** | Sommaire des modèles à deux colonnes pour éviter les cartes isolées sur dix chapitres. Dialogues mobiles plein écran en disposition flexible avec contenu défilant et actions fixes. |
| **Interface** | Migration de l’économie de #/xifang à #/xijing pour aperçu, erreurs, modèles, banque et consignes. Redirection des anciens liens. |
| **Notes** | Clés internes passées à xijing. Migration automatique des anciennes données locales, sauvegardes JSON, synchronisation et cahiers. Fin des écritures sous xifang. |
| **Interface** | Éditeur mobile doté d’une barre horizontale à deux rangées et d’une seule ligne d’en-tête défilante pour dégager plus tôt la zone d’écriture. |
| **Interface** | L’accueil indique désormais Téléphone / Tablette / Ordinateur. |

### 2026-10-24 · Identifiants, papier et appareils

**36 entrées · 8 groupes**

Cette version comporte 36 changements concernant modèles d’IA, import d’images, notes, questions et modèles, import et sauvegarde, interface, écrans et numérotation.

| Groupe | Modifications |
|---|---|
| **Modèles d’IA** | Prise en charge des services compatibles OpenAI, de DeepSeek, Anthropic, Google Gemini, xAI Grok, Qwen, Moonshot Kimi et DeepSeek Harness, modèles les plus récents en premier. |
| **Modèles d’IA** | La saisie assistée produit solutions d’examen, analyses, réponses, quatre rubriques de modèle et variantes. Un contenu obligatoire manquant empêche le classement automatique. |
| **Modèles d’IA** | Conserver uniquement les générateurs de texte conversationnels. Retirer les modèles indisponibles selon la réponse du fournisseur avec rétablissement dans les paramètres. |
| **Import d’images** | Sur téléphone, appareil photo, galerie et images enregistrées depuis WeChat avec aide spécifique dans WeChat. |
| **Notes** | Cahiers par matière avec écriture manuscrite, surligneur, gomme, gestion des pages et import d’images ou PDF. Le premier import PDF nécessite une connexion pour charger le lecteur. |
| **Notes** | Notes et annotations des erreurs proposent 6 papiers (blanc, ligné, quadrillé, pointillé, crème, kraft) et 8 couleurs (encre, rouge, orange, jaune, vert, cyan, bleu, violet). |
| **Notes** | Ajouter du texte saisi ou manuscrit sous les erreurs. En option, enregistrer une page avec énoncé, solution d’examen, analyse, réponse, annotation et les deux horodatages. |
| **Notes** | Insérer du texte avec taille et alignement ou des images sur la page active. Déplacer en mode lecture et modifier le texte par double-clic. |
| **Notes** | Quadrillage et points plus contrastés sur toute la page. |
| **Notes** | Désactiver sélection, copie par appui long et glissement sur les zones d’écriture pour éviter les interruptions du stylet. Sélection conservée dans les champs de texte. |
| **Notes** | Gomme élargie avec curseur dynamique et cercle de portée. Gommage au toucher corrigé et gomme des annotations portée à environ 18px. |
| **Notes** | Largeur maximale du stylo portée à 24 et valeur initiale à 7. Les annotations proposent traits fins, moyens, épais et très épais d’environ 3 à 14px. |
| **Notes** | La gomme suit son aperçu. Correction d’une portée excessive au glissement et de la réapparition de traits après changement d’outil. Redessiner à la largeur réelle au relâchement. |
| **Notes** | Composer chaque trait de surligneur une seule fois pour une épaisseur et une opacité régulières sans départ ni raccord assombri. |
| **Notes** | En lecture, double-cliquer ou toucher deux fois pour modifier texte, taille et alignement, remplacer une image ou supprimer l’un ou l’autre objet. |
| **Notes** | La sélection d’un texte ou d’une image révèle une poignée en bas à droite. L’échelle proportionnelle préserve les proportions de l’image et adapte corps et largeur du texte. |
| **Notes** | Choisir papier, stylo, surligneur, couleur, épaisseur, gomme ou largeur de gomme active automatiquement l’écriture. |
| **Notes** | Maintenir textes et images agrandis dans la page pour que les poignées restent accessibles après déplacement ou redimensionnement. |
| **Notes** | Les cadres épousent les textes courts et renvoient les textes longs à la ligne en bord de page sans espace vide. |
| **Notes** | Utiliser la largeur affichée pour déplacer latéralement le texte agrandi. Distinguer corps et largeur maximale pour permettre de nouveaux agrandissements dans la page. |
| **Notes** | Les poignées suivent souris ou doigt au rapport 1:1 selon la largeur affichée du texte ou le déplacement horizontal du pointeur pour les images. |
| **Notes** | Les cadres d’image respectent les proportions d’origine sans marge. Agrandissement jusqu’à la pleine page et déplacement selon les dimensions affichées. |
| **Exercices et modèles** | Rendu Markdown + LaTeX des énoncés, titres, quatre rubriques des modèles, blocs et variantes. Conversion en LaTeX de toutes les formules des exercices et modèles. Temml a vérifié 3916 formules. |
| **Import et sauvegarde** | Afficher les nombres locaux et entrants du JSON avant fusion ou remplacement. Comparer les contenus en cas de collision d’identifiants. Ignorer les exercices identiques ou proposer une renumérotation par date d’ajout. |
| **Interface** | Les icônes Annuler, Rétablir et Effacer des notes et annotations gardent infobulles et libellés pour lecteurs d’écran. |
| **Interface** | Retrait du filet décoratif gauche de l’accueil, avec maintien du papier et du halo radial en haut à droite. |
| **Interface** | Une liste d’erreurs vide propose saisie manuelle et assistée. Les modèles, la banque et l’aperçu offrent les mêmes actions. |
| **Écrans** | Lecture sur tablette à 16px avec interligne de 1,9. En paysage étroit à 901–1080px, notamment sur OPPO Pad Mini, masquer le fil d’Ariane au profit des onglets et de la recherche. |
| **Interface** | Retrait du libellé CHANGELOG et du texte introductif pour ouvrir directement les changements récents. |
| **Interface** | Dans l’historique déplié, seul le contenu défile sans barre supplémentaire dans le dialogue. |
| **Identifiants** | L’algèbre utilise A-001, la géométrie G-001 et l’économie E-001. L’analyse conserve M-001. Conversion des anciens identifiants au chargement selon l’ordre de création. |
| **Écrans** | Adaptation de 320 à 1920px avec en-têtes mobiles sur plusieurs lignes, dialogues plein écran et défilement interne des tableaux et formules. Contenu limité à 1280px sur ordinateur. |
| **Écrans** | Adaptation à iPhone Duo, iPad mini, HUAWEI Mate XT et OPPO Pad Mini avec accueil sur deux colonnes sur tablette, barre compacte en paysage, zones sûres et couvertures basses en paysage. Aucun débordement de 360 à 1280px. |
| **Écrans** | Écrans externes Flip compacts à une colonne de 300 à 430px, intérieurs Fold à deux colonnes de 600 à 900px et TriFold larges de 1000 à 1200px. Sont couverts Z Fold8 / Flip8 / TriFold, Find N6, Magic V6 / V Flip2 et Xiaomi 18 Fold. |
| **Interface** | Roues dentées des paramètres en tête et en pied d’accueil. Ajout des détails et de l’historique en bas. Suppression du bouton de fermeture en double et ajout de cartes de nouveautés et d’entrées groupées. |
| **Interface** | Retrait des doublons Paramètres et synchronisation et Thème en bas du volet latéral au profit des icônes en haut à droite. |

### 2026-10-23 · Première publication

**5 entrées · 5 groupes**

Cette version comporte 5 nouveautés concernant le lancement, le contenu, la révision, les données et l’IA.

| Groupe | Modifications |
|---|---|
| **Lancement** | Le cahier d’erreurs couvre quatre matières, l’algèbre supérieure, l’analyse mathématique, la géométrie analytique et l’économie occidentale. |
| **Contenu** | Ajout de 118 modèles de résolution ainsi que des identifiants, dates, chapitres, modèles, niveaux de difficulté et notions des erreurs. La banque s’est enrichie par la suite. |
| **Révision** | Indiquer pour chaque exercice s’il est maîtrisé ou non, rechercher, filtrer, exporter et importer. |
| **Données** | localStorage du navigateur par défaut, avec server.js local en option pour synchroniser plusieurs appareils. |
| **IA** | Saisie assistée et complétion automatique en file après saisie. La fermeture de la page reporte le traitement. |
</details>


## Confidentialité et limites

- Les clés IA restent dans le navigateur ; avec votre propre serveur local, la configuration fournie lui est envoyée. Les appels directs depuis une page statique dépendent du CORS de l’API.
- Les champs absents de la banque restent vides. Les notes de publication signalent verification et relatedEntries vides ainsi que templateId vide en analyse. L’interface omet les libellés vides. Consultez les manuels et corrigés types pour tous les détails.
- GitHub Pages charge les matières et les met en cache dans IndexedDB. Consultez les fichiers compilés et notes de version correspondants pour les tailles réelles. Le fichier unique hors ligne conserve le fonctionnement local autonome.
- Les modèles peuvent se tromper. Vérifiez l’énoncé, le manuel et les théorèmes utilisés.
- Cette aide à l’étude ne garantit pas l’exactitude des solutions de l’IA et ne remplace ni manuels, ni enseignants, ni exigences des examens.

## Notes techniques

- GitHub Pages héberge le site ; la compilation Pages divise la banque par matière. Le fichier autonome hors ligne ne dépend pas du cloud.
- marked analyse le Markdown et Temml affiche les formules.
- Ouvrez directement le HTML sans environnement d’exécution de framework d’interface.
- Le serveur Node local facultatif fournit les fichiers statiques, la synchronisation de l’état et un proxy IA.
- IndexedDB conserve erreurs, notes et réglages avec un petit miroir localStorage. Il met aussi en cache les fragments de banque. Transférez les données par export et import sur la page.

## Sources, compilation et code ouvert

Le dépôt public <https://github.com/lanzaihua/lanzaihua.github.io> utilise `main` par défaut. Parcourez, recherchez et comparez directement le code d’exécution. Compte tenu du volume de la banque, la publication v2027.01.01 fournit les sources intégrales compilables. Actions publie GitHub Pages depuis la branche principale à <https://lanzaihua.github.io>. Pour la restauration, voir [docs/PAGES-RECOVERY.md](docs/PAGES-RECOVERY.md).

### Dépôt et licence

- **Licence** — MIT autorise l’étude, la modification, la redistribution et le développement ultérieur. Conservez les mentions de droit d’auteur et de licence de [LICENSE](LICENSE).
- **Archive source** — Après publication, téléchargez `source.zip` pour obtenir `src/` avec `src/data/`, `build.js`, `server.js`, `skills.js`, `tools/` et `Makefile`. Vérifiez le fichier `SHA256SUMS` de la même version avec `sha256sum -c SHA256SUMS`. L’instantané [source.zip](https://github.com/lanzaihua/lanzaihua.github.io/releases/download/v2027.01.02/source.zip) correspond à son étiquette de publication.
- **Données et déploiement** — Exercices et modèles résident dans `src/data/`. Servez les pages exportées sur tout hébergement statique sans Node.
- **Problèmes et suggestions** — Ouvrez une Issue dans le dépôt. Les demandes de fusion doivent exclure les erreurs personnelles, clés et numérisations de manuels non autorisées.
- **Skills** — Les quatre accès par matière figurent dans [`skills/`](skills/). Le paquet complet est [`skills/skills-full.zip`](skills/skills-full.zip). Les documents des matières sont réservés à l’étude personnelle. Les éditeurs d’origine conservent leurs droits sur les manuels tiers.
- **Contact** — <3554833568@qq.com>

### Organisation des sources

| Chemin | Contenu |
|---|---|
| `src/js/` | Banque, erreurs, modèles, Markdown et formules, IA, notes, examens, notifications et historique |
| `src/styles.css` · `src/index.template.html` | Styles du site et modèle de page |
| `build.js` · `server.js` · `skills.js` | Compilation, service de synchronisation en réseau local et index des skills |
| `tools/` | Qualité de la banque, cohérence, compilation et skills, tests d’interaction sur 8 formats et de performances, préparation des publications et sources |
| `tests/` | Non-régression pour protection des données, formules, notifications, progression, interface, examens, stockage de secours, fractionnement de banque, repli IndexedDB, liens directs, file de révision et sécurité API |

Le dépôt actuel contient src/data/. Une copie propre de main peut être compilée directement ; une archive correspond à son propre tag.

### Compiler et exécuter localement

```bash
npm ci && npm test        # Installer les dépendances et lancer les tests de non-régression
node build.js             # Générer dist/index.html
node build.js --pages     # Générer la version GitHub Pages
node server.js            # Synchronisation locale et proxy IA sur http://127.0.0.1:4173 par défaut
node server.js --lan      # Accéder depuis un téléphone du même réseau local
```

Erreurs, modèles, banque et notes restent disponibles sans IA.

### Langages et outils du dépôt

Les statistiques de GitHub comptent les fichiers sources et excluent le fichier unique généré de la détection du langage principal.

- `index.html` porte la marque `linguist-generated=true` dans `.gitattributes`. `src/index.template.html`, `src/js/` et `src/styles.css` comptent toujours pour HTML / JavaScript / CSS.
- `tools/audit_bank.py` contrôle la banque indépendamment en Python. `tools/package-source.py` prépare les publications. `tools/check.sh` et `Makefile` offrent les mêmes contrôles locaux.
- `tools/check_repo_languages.js` vérifie six types de sources et échoue si les statistiques se réduisent de nouveau au seul HTML.

```bash
python tools/audit_bank.py --strict-difficulty   # Audit indépendant de la banque
node tools/check_repo_languages.js              # Contrôle des langages
python tools/package-source.py --all            # source.zip + ZIP du site statique + SHA256SUMS
bash tools/check.sh                             # Contrôles complets
make check                                      # Mêmes contrôles avec Makefile
```

## Retours

Pour tout problème de présentation, d’exercice, de modèle ou de résultat d’IA, ouvrez une Issue dans le dépôt ou écrivez à <3554833568@qq.com>. Vous pouvez aussi modifier votre propre copie sur la page.

---

<div align="center"><sub>Gardez les exercices que vous avez tentés. La prochaine fois, trouvez la bonne réponse.</sub></div>
