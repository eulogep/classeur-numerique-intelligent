# Architecture modulaire proposée — Classeur Numérique Intelligent

## Diagnostic

Le projet concentre actuellement de nombreuses responsabilités dans `App.jsx` et dans de très grands composants. Il contient aussi plusieurs variantes concurrentes, notamment des suffixes `V2`, des implémentations locales et des écrans exploratoires. Cette organisation rend difficile l’identification de la source de vérité, augmente le risque de régression et empêche un chargement à la demande efficace.

La refonte recommandée ne consiste pas à déplacer tous les fichiers en une seule fois. Elle doit conserver le comportement actuel, extraire un domaine à la fois, couvrir le domaine par des tests, puis supprimer l’ancienne implémentation uniquement après stabilisation.

## Principes directeurs

| Principe | Décision d’architecture |
|---|---|
| Une source de vérité | Les données métier passent par des repositories IndexedDB, jamais par des appels directs au navigateur depuis un composant. |
| Domaines explicites | Les dossiers, documents, recherches, sauvegardes et préférences deviennent des modules indépendants. |
| UI séparée de la logique | Les composants d’interface reçoivent des props et émettent des événements ; les hooks et services portent les mutations. |
| Dépendances dirigées | `app` compose les fonctionnalités ; une fonctionnalité peut importer `entities` et `shared`, mais pas l’inverse. |
| Migration progressive | Les modules existants sont déplacés après ajout de tests et non par renommage massif non vérifié. |
| Performance | Les vues peu fréquentes, telles que la chronologie, la carte mentale, le coffre-fort ou la galerie média, sont chargées avec `React.lazy`. |

## Arborescence cible

```text
src/
├── app/
│   ├── App.jsx
│   ├── providers/
│   │   ├── WorkspaceProvider.jsx
│   │   └── ToastProvider.jsx
│   └── styles/
│       └── globals.css
├── pages/
│   ├── WorkspacePage/
│   ├── DashboardPage/
│   └── SettingsPage/
├── widgets/
│   ├── WorkspaceLayout/
│   ├── SidebarTree/
│   ├── DocumentExplorer/
│   └── GlobalSearchDialog/
├── features/
│   ├── import-documents/
│   │   ├── ui/
│   │   ├── model/
│   │   └── lib/
│   ├── manage-folders/
│   ├── search-documents/
│   ├── manage-backups/
│   ├── customize-theme/
│   └── preview-document/
├── entities/
│   ├── document/
│   │   ├── model/
│   │   ├── api/
│   │   └── ui/
│   ├── folder/
│   ├── backup/
│   └── preference/
├── shared/
│   ├── api/
│   │   └── storage/
│   │       ├── indexedDbStorage.js
│   │       ├── workspaceRepository.js
│   │       ├── backupRepository.js
│   │       └── migrations/
│   ├── config/
│   ├── lib/
│   ├── ui/
│   │   ├── Button/
│   │   ├── Modal/
│   │   ├── Toast/
│   │   └── EmptyState/
│   └── test/
│       ├── factories.js
│       └── renderWithProviders.jsx
└── assets/
```

Cette organisation suit une logique simple : les **pages** représentent les destinations, les **widgets** assemblent plusieurs fonctionnalités, les **features** portent une intention utilisateur, les **entities** définissent les données métier durables et `shared` ne contient que du code réutilisable indépendant d’un domaine.

## Découpage des domaines métiers

| Domaine | Responsabilités | Extractions prioritaires depuis l’existant |
|---|---|---|
| `entities/document` | Modèle document, validation, taille, type, repository et sélecteurs. | Logique de `DocumentGallery`, `DocumentImport`, `QuickPreview`, recherche et statistiques. |
| `entities/folder` | Arbre, chemins, renommage, suppression récursive et compteurs. | Logique métier de `FolderTree` et de `useFolderManager`. |
| `entities/backup` | Format exportable, validation, rétention de dix sauvegardes et repository. | `BackupManager` et les validations de sauvegarde. |
| `features/import-documents` | Glisser-déposer, lecture de fichier, erreurs, dédoublonnage et progression. | `DocumentImport`, `UltraFastImport`, `LocalFolderImport`. |
| `features/search-documents` | Recherche textuelle, filtres, historique et classement de pertinence. | `SearchBar`, `AdvancedSearch`, `GlobalSearch`, `SmartSearch`, `SearchV2`. |
| `features/manage-backups` | Création, import, export, restauration et confirmation. | `BackupManager`. |
| `features/customize-theme` | Thèmes, palettes et application des variables CSS. | `ThemeManager`. |
| `widgets/DocumentExplorer` | Coordination dossier sélectionné, import, barre de recherche et galerie. | Partie centrale de `App.jsx`. |

## Couche de données cible

La première étape implémente une base IndexedDB unique avec les stores `workspace`, `backups`, `settings` et `metadata`. La cible de deuxième itération doit séparer `workspace` en stores `folders` et `documents`, afin d’éviter la réécriture d’un espace entier au moindre changement et de préparer des listes virtualisées.

| Version de schéma | Changement | Stratégie de migration |
|---|---|---|
| V1 | Création des stores `workspace`, `backups`, `settings`, `metadata` et import unique de `localStorage`. | Marqueur dans `metadata`, migration idempotente et conservation des anciennes clés comme filet de retour arrière. |
| V2 | Séparation de `workspace` en `folders` et `documents`, index sur `path`, `lastModified` et `type`. | Lecture de V1, écriture des enregistrements normalisés, validation du nombre de documents, puis marqueur de migration. |
| V3 | Ajout éventuel de blobs/miniatures et d’une file de synchronisation. | Déplacer les aperçus lourds vers un store dédié ; conserver les métadonnées indépendantes des blobs. |

Les composants ne doivent pas connaître IndexedDB. Ils utilisent des hooks de domaine tels que `useWorkspace`, `useFolders`, `useDocuments` et `useBackups`, qui appellent des repositories testables. Cette séparation permettra plus tard de remplacer la persistance locale par Supabase ou un backend sans réécrire l’interface.

## Plan de refonte en six lots

| Lot | Périmètre | Condition de sortie |
|---|---|---|
| 1. Fondations | Introduire `shared/api/storage`, les types de données et les factories de test. | Les migrations et repositories sont couverts par tests unitaires. |
| 2. Espace de travail | Extraire `useWorkspace`, `entities/folder` et `entities/document`; alléger `App.jsx`. | Création, renommage, suppression et import fonctionnent dans les tests E2E. |
| 3. Recherche | Unifier les quatre implémentations de recherche sous `features/search-documents`. | Recherche rapide, avancée et globale partagent les mêmes sélecteurs et historique. |
| 4. Sauvegardes | Isoler le format de sauvegarde et les actions de restauration. | Export/import/restauration Playwright réussis. |
| 5. UI commune | Stabiliser `shared/ui` et supprimer les composants dupliqués ou inactifs. | Les variantes `V2` et les composants de démonstration sont soit fusionnés, soit retirés. |
| 6. Vues avancées | Charger à la demande chronologie, carte mentale, analytics, galerie média et coffre-fort. | Le bundle initial diminue et chaque vue possède une frontière d’erreur. |

## Règles de migration du code actuel

Chaque déplacement doit être précédé d’un test de comportement et conserver une pull request limitée à un domaine. Les composants suffixés `V2` ne doivent pas être maintenus en parallèle sans décision explicite : un tableau de décision doit les classer comme **retenus**, **fusionnés** ou **supprimés**. Les modules de plus de 300 lignes doivent être découpés par responsabilité avant tout ajout fonctionnel.

La prochaine pull request de structure devrait cibler uniquement le lot 2 : créer `entities/document`, `entities/folder` et `features/manage-folders`, déplacer la logique de chemins hors de `FolderTree`, puis réduire `App.jsx` à la composition des providers et widgets.
