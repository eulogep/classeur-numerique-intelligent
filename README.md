# Classeur Numérique Intelligent

[![Vercel](https://img.shields.io/github/deployments/eulogep/classeur-numerique-intelligent/production?label=Vercel&logo=vercel)](https://vercel.com)
[![Lighthouse Performance](https://github.com/eulogep/classeur-numerique-intelligent/actions/workflows/lighthouse.yml/badge.svg?branch=main)](https://github.com/eulogep/classeur-numerique-intelligent/actions/workflows/lighthouse.yml)
[![License](https://img.shields.io/badge/license-MIT-2563eb.svg)](LICENSE)

**Classeur Numérique Intelligent** est un espace documentaire **local-first** conçu pour organiser ses cours, travaux et documents administratifs sans céder le contrôle de ses données. L’application associe une arborescence flexible, l’import de fichiers, la recherche et les sauvegardes dans une interface web moderne, rapide et résiliente.

> Les données restent sur l’appareil de l’utilisateur. L’espace de travail est persisté dans IndexedDB et les anciennes données locales sont migrées automatiquement au premier démarrage.

## Pourquoi ce projet

La gestion de fichiers académiques échoue souvent pour deux raisons : les documents sont dispersés et la structure devient impossible à maintenir. Ce projet propose un classeur numérique qui traite l’organisation comme un flux simple : créer une structure, importer, retrouver, sauvegarder et reprendre son travail sur la durée.

| Besoin | Réponse apportée |
|---|---|
| Retrouver rapidement un cours | Recherche rapide, avancée et globale, avec historique local |
| Conserver une organisation claire | Arborescence de dossiers, renommage, suppression contrôlée et compteurs |
| Gérer différents formats | Import de documents, images, textes, PDF, médias et archives |
| Protéger son travail | Sauvegardes locales, export JSON, import et restauration |
| Rester propriétaire de ses données | Architecture local-first sur IndexedDB, sans transfert de document par défaut |

## Démarrage rapide

Le projet requiert **Node.js 20.19+** ; Node.js 22 est recommandé pour reproduire exactement l’environnement d’intégration continue.

```bash
git clone https://github.com/eulogep/classeur-numerique-intelligent.git
cd classeur-numerique-intelligent/frontend
npm ci
npm run dev
```

Vite affiche ensuite l’URL locale, généralement `http://localhost:5173`.

| Commande | Usage |
|---|---|
| `npm run dev` | Démarre l’application en développement |
| `npm test` | Exécute les tests Vitest |
| `npm run test:e2e` | Exécute les parcours Playwright sur Chromium |
| `npm run build` | Produit le bundle Vite optimisé |
| `npm audit --audit-level=low` | Vérifie les dépendances frontend |

## Fonctionnalités principales

L’application met l’accent sur les parcours qui comptent au quotidien : gérer une structure de dossiers, classer des documents, les retrouver rapidement et protéger son organisation.

| Domaine | Fonctionnalités |
|---|---|
| Organisation | Création de dossiers et sous-dossiers, renommage, suppression récursive et compteurs de documents |
| Documents | Import multiple, métadonnées, aperçu pour les formats compatibles et suppression |
| Recherche | Recherche rapide, recherche avancée, filtres, tri et recherche globale au clavier |
| Visualisation | Dashboard de synthèse, cartes dynamiques et statistiques locales |
| Personnalisation | Thèmes, palettes personnalisées et raccourcis clavier |
| Résilience | Sauvegardes, export/import JSON, restauration et migration automatique des données existantes |

## Architecture

Le code est structuré pour isoler clairement les règles métier, les intentions utilisateur et la composition visuelle.

```text
frontend/src/
├── entities/       # Règles pures : dossiers et documents
├── features/       # Cas d’usage : navigation, gestion de dossiers et documents
├── widgets/        # Composition : en-tête, overlays, sidebar et contenu principal
├── lib/storage/    # IndexedDB, migrations et préférences
└── components/     # Éléments UI spécialisés réutilisés par les features
```

L’application est orchestrée par `useWorkspaceCoordinator`. Ce module gère la persistance IndexedDB, la sélection, le filtrage, les sauvegardes et les statistiques. Les widgets reçoivent ensuite des données et des événements, sans dépendre directement de la base locale.

## Qualité, sécurité et performance

La qualité n’est pas laissée à la seule vérification manuelle. Les parcours critiques sont automatisés et le dépôt dispose de contrôles dédiés à la sécurité, au déploiement et aux performances.

| Contrôle | Couverture |
|---|---|
| Vitest | Démarrage, migration IndexedDB, persistance et règles de l’arborescence |
| Playwright | Migration, création de dossiers, import, recherche, sauvegarde et restauration |
| GitGuardian et Snyk | Détection de secrets et de vulnérabilités lors des pull requests |
| Vercel | Déploiements de prévisualisation pour les pull requests |
| Lighthouse CI | Audit de performance répété trois fois sur `main` et les pull requests |

Les vérifications locales actuelles comprennent **7 tests Vitest**, **5 parcours Playwright**, un build Vite de production et un audit npm sans vulnérabilité au niveau `low`.

## Vie privée et stockage

Les dossiers, documents, préférences et sauvegardes sont stockés dans IndexedDB sous forme de données locales. La migration depuis `localStorage` est idempotente : elle s’exécute une seule fois et inscrit son état dans les métadonnées de la base. Cette approche fournit une meilleure capacité de stockage et une base solide pour une synchronisation optionnelle future.

## Feuille de route

La fondation technique est prête pour des améliorations centrées sur le produit : indexation optimisée des grandes bibliothèques, virtualisation de galerie, aperçus enrichis, OCR local et, à terme, synchronisation multi-appareils optionnelle avec une stratégie de chiffrement explicite.

Les propositions d’amélioration, les bugs et les contributions sont les bienvenus. Consultez le [guide de contribution](#contribuer) et ouvrez une issue pour discuter d’un changement significatif.

## Contribuer

Les contributions suivent un cycle simple : créer une branche, exécuter les validations, ouvrir une pull request descriptive et vérifier les contrôles automatisés. Les modifications métier doivent préserver les tests existants et ajouter une couverture lorsqu’elles créent un nouveau parcours utilisateur.

```bash
npm test
npm run test:e2e
npm run build
```

## Documentation complémentaire

| Document | Contenu |
|---|---|
| [Rapport complet des améliorations](docs/PROJECT_IMPROVEMENTS_REPORT.md) | Modernisation, fiabilité, architecture et CI/CD |
| [Architecture modulaire](docs/MODULAR_ARCHITECTURE_PROPOSAL.md) | Structure cible et stratégie de migration progressive |
| [Plan de tests Playwright](docs/PLAYWRIGHT_TEST_PLAN.md) | Parcours end-to-end et critères d’acceptation |
| [Plan de version majeure](docs/V2_MAJOR_RELEASE_PLAN.md) | Périmètre, compatibilité des données et critères de sortie |

## Licence

Ce projet est distribué sous licence MIT.
