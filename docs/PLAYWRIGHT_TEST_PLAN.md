# Plan de tests Playwright — Classeur Numérique Intelligent

## Objectif et périmètre

Ce plan définit les tests de bout en bout à automatiser avant toute évolution fonctionnelle majeure. Il cible les cinq parcours qui constituent la promesse du produit : organiser des dossiers, importer des documents, les retrouver, préserver les données, puis les restaurer. Les tests devront s’exécuter sur une base IndexedDB isolée pour chaque scénario ; aucun test ne doit dépendre des données du navigateur précédent.

> **Principe de qualité :** chaque parcours doit vérifier à la fois le résultat visible par l’utilisateur et la persistance après rechargement de la page.

## Préparation commune

La configuration Playwright devra démarrer `npm run dev -- --host 127.0.0.1` et fournir une URL de base locale. Le `beforeEach` de chaque fichier de test devra supprimer la base IndexedDB `classeur-numerique-intelligent`, vider `localStorage` et accepter les boîtes de dialogue attendues. Les fixtures devront contenir un petit PDF, une image PNG et un fichier texte afin de couvrir les prévisualisations sans alourdir l’exécution.

| Donnée de référence | Valeur proposée | Usage |
|---|---|---|
| Dossier racine | `Terminale` | Création et navigation |
| Sous-dossier | `Mathématiques` | Test de hiérarchie |
| Document PDF | `analyse.pdf` | Import, recherche et sauvegarde |
| Document texte | `formules.txt` | Import multiple |
| Requête | `analyse` | Recherche standard et globale |

## Parcours 1 — Première utilisation et migration des données

Le premier scénario vérifie qu’un utilisateur existant ne perd pas ses données lorsque l’application bascule de `localStorage` vers IndexedDB. Avant le chargement de la page, le test injecte les clés héritées `classeurFolders`, `classeurDocuments`, `backups`, `selectedTheme` et `searchHistory`. Il recharge ensuite l’application et vérifie que l’arborescence, le document et le thème sont bien visibles. Une seconde navigation doit confirmer que la donnée continue d’être lue depuis IndexedDB, même si les anciennes clés changent ensuite.

| Étape | Action Playwright | Attendu |
|---|---|---|
| Préparer | `page.addInitScript` crée un dossier, un document et une sauvegarde dans `localStorage`. | Les clés héritées sont présentes avant le premier chargement. |
| Charger | Aller sur `/`. | Le dossier et le document migrés sont affichés sans erreur. |
| Vérifier | Ouvrir le thème et la recherche. | Les préférences et l’historique hérités sont disponibles. |
| Prouver l’unicité | Modifier la clé héritée, recharger. | La donnée IndexedDB initialement migrée reste la référence. |
| Inspecter | Lire IndexedDB avec `page.evaluate`. | La migration est marquée comme terminée et les stores contiennent les données attendues. |

## Parcours 2 — Créer, organiser et renommer une arborescence

Ce parcours couvre le cœur de l’organisation documentaire. Le test crée `Terminale`, ajoute `Mathématiques`, sélectionne ce sous-dossier, le renomme en `Mathématiques expertes`, puis vérifie la navigation. Il doit également vérifier que la suppression d’un dossier demande confirmation et retire son contenu associé.

| Étape | Action Playwright | Attendu |
|---|---|---|
| Créer | Cliquer sur `Créer mon premier dossier`, saisir `Terminale`, valider. | Le dossier apparaît dans l’arborescence. |
| Hiérarchiser | Utiliser l’action d’ajout de sous-dossier et saisir `Mathématiques`. | Le chemin `Terminale > Mathématiques` est affiché. |
| Renommer | Ouvrir l’action de renommage et choisir `Mathématiques expertes`. | Le libellé et le chemin sélectionné sont mis à jour. |
| Recharger | Exécuter `page.reload()`. | L’arborescence conserve la nouvelle structure. |
| Supprimer | Accepter la boîte de confirmation de suppression. | Le dossier disparaît et aucun document n’est encore associé au chemin. |

Les sélecteurs devront être ajoutés sous la forme de `data-testid` stables : `folder-add-root`, `folder-add-child`, `folder-edit`, `folder-delete` et `folder-node-<id-ou-chemin-normalisé>`. Les tests ne doivent pas dépendre des emojis ni de la structure CSS.

## Parcours 3 — Importer, prévisualiser et conserver des documents

Ce scénario vérifie l’import réel d’un ou plusieurs fichiers dans un dossier sélectionné. Après création de `Terminale > Mathématiques`, le test attache `analyse.pdf` et `formules.txt` au champ de fichier. Il vérifie les noms, les métadonnées et le compteur de documents, ouvre une prévisualisation lorsque le format le permet, puis recharge la page pour confirmer la conservation du contenu dans IndexedDB.

| Étape | Action Playwright | Attendu |
|---|---|---|
| Préparer | Créer et sélectionner `Terminale > Mathématiques`. | La zone d’import est disponible. |
| Importer | `setInputFiles` avec les fixtures PDF et TXT. | Deux documents apparaissent avec leur type et leur taille. |
| Prévisualiser | Ouvrir `formules.txt` ou l’aperçu PDF. | Un panneau de prévisualisation s’ouvre sans erreur. |
| Contrôler | Vérifier le compteur de l’arborescence et du dossier. | Le total est égal à deux. |
| Recharger | `page.reload()` puis sélectionner le dossier. | Les deux documents et leurs métadonnées sont conservés. |

Les sélecteurs à normaliser sont `document-import-files`, `document-gallery-item`, `document-preview` et `document-delete`. Une variante ultérieure vérifiera la suppression : le document retiré ne doit plus apparaître après rechargement.

## Parcours 4 — Retrouver un document par recherche et filtres

Ce test part d’un espace de travail préchargé dans IndexedDB avec plusieurs documents de types et tailles différentes. Il vérifie successivement la recherche rapide, la recherche avancée et la recherche globale ouverte au clavier. Il protège la qualité de recherche, qui est l’axe différenciant du classeur.

| Étape | Action Playwright | Attendu |
|---|---|---|
| Recherche rapide | Saisir `analyse` dans la barre de recherche du dossier. | Seul `analyse.pdf` est affiché. |
| Historique | Valider la requête et recommencer une recherche. | `analyse` apparaît dans les suggestions récentes. |
| Filtres | Choisir le type PDF puis le tri par taille. | La liste respecte le filtre et l’ordre demandé. |
| Recherche avancée | Activer la recherche avancée, ajouter un filtre de date ou de taille. | Les résultats respectent l’intersection des critères. |
| Recherche globale | Appuyer sur `Control+K`, rechercher `analyse`, choisir le résultat. | La boîte se ferme et le dossier contenant le document est sélectionné. |

Les sélecteurs à prévoir sont `search-input`, `search-suggestion`, `filter-type`, `filter-sort`, `advanced-search-toggle`, `global-search-input` et `global-search-result`.

## Parcours 5 — Sauvegarder, exporter, importer et restaurer

Le cinquième parcours protège les données utilisateur. Il démarre avec une arborescence et deux documents, crée une sauvegarde, l’exporte, modifie l’espace de travail, puis restaure la sauvegarde. Une seconde variante importe un fichier de sauvegarde JSON valide et rejette une structure invalide.

| Étape | Action Playwright | Attendu |
|---|---|---|
| Créer | Ouvrir le gestionnaire et lancer une sauvegarde. | Une ligne datée apparaît avec le nombre correct de dossiers et documents. |
| Exporter | Intercepter `page.waitForEvent('download')` puis exporter. | Le JSON téléchargé contient la structure et les documents attendus. |
| Modifier | Ajouter ou supprimer un dossier/document. | L’état courant diffère de la sauvegarde. |
| Restaurer | Accepter la confirmation de restauration. | L’arborescence et les documents reviennent à l’état sauvegardé. |
| Recharger | Recharger la page. | Les données restaurées et la sauvegarde sont toujours présentes dans IndexedDB. |
| Importer | Charger une fixture JSON valide puis une invalide. | Le fichier valide est ajouté ; le fichier invalide produit une erreur compréhensible sans modifier les données. |

Les sélecteurs à standardiser sont `backup-toggle`, `backup-create`, `backup-item`, `backup-export`, `backup-restore`, `backup-import` et `backup-delete`.

## Exigences de mise en œuvre

Les tests devront être répartis dans `e2e/migration.spec.js`, `e2e/folders.spec.js`, `e2e/documents.spec.js`, `e2e/search.spec.js` et `e2e/backups.spec.js`. Les fonctions de préparation IndexedDB devront être regroupées dans `e2e/support/storage.js`, tandis que les fixtures de fichiers seront dans `e2e/fixtures/`. Le pipeline devra exécuter ces scénarios sur Chromium à chaque pull request et conserver la trace, la capture et la vidéo uniquement en cas d’échec.
