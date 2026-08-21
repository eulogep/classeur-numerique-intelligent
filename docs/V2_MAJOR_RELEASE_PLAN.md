# Préparation de la version majeure

## Intention produit

La prochaine version majeure du **Classeur Numérique Intelligent** transforme le socle local-first en une expérience documentaire durable pour des collections plus volumineuses. La priorité est de rendre l’import plus léger, la navigation plus rapide et les données plus robustes, avant d’introduire des fonctions avancées telles que l’OCR ou la synchronisation optionnelle.

## Périmètre du premier jalon

| Axe | Livraison du jalon | Bénéfice utilisateur |
|---|---|---|
| Import | Fichiers conservés comme objets binaires IndexedDB, sans encodage base64 | Moins de mémoire consommée et imports plus fluides |
| Accessibilité | Zone d’import utilisable au clavier, retours d’avancement et contrôles nommés | Parcours plus inclusif et plus compréhensible |
| Navigation | Recherche d’en-tête sémantique et focus visible | Utilisation clavier plus fiable |
| Chargement | Dashboard et cartes dynamiques chargés à la demande | Démarrage plus rapide du classeur |
| Calculs | Statistiques du dashboard mémorisées et non mutables | Meilleure réactivité sur de grandes collections |
| Qualité | Lighthouse et audit npm exécutés chaque semaine | Régressions de performance et de sécurité détectées tôt |

## Compatibilité des données

La version majeure doit conserver la lecture des données importées par les versions précédentes. La galerie reste compatible avec les anciennes chaînes de contenu encodées et avec les nouveaux objets `Blob` ou `File`. Les migrations IndexedDB restent versionnées et idempotentes : une migration ne doit jamais dupliquer le contenu d’un utilisateur.

Les évolutions suivantes doivent ajouter une nouvelle migration de schéma avant toute modification de format. Chaque migration doit disposer d’un test de reprise et d’un scénario Playwright de démarrage à partir d’un espace de travail existant.

## Objectifs de qualité avant publication

| Domaine | Critère de sortie |
|---|---|
| Fonctionnel | Les cinq parcours Playwright critiques restent au vert |
| Tests | Les tests Vitest et le build de production réussissent |
| Dépendances | `npm audit --audit-level=low` ne signale aucune vulnérabilité |
| Performance | L’audit Lighthouse se termine avec succès sur pull request et chaque lundi à 08:00 UTC |
| Déploiement | Les prévisualisations Vercel et le déploiement GitHub Pages utilisent le bundle Vite `frontend/dist` |
| Données | Import, aperçu, téléchargement et restauration fonctionnent avec les contenus historiques et binaires |

## Étapes suivantes

La seconde étape de la version majeure doit introduire une galerie virtualisée et des sélecteurs mémorisés pour les recherches. La troisième peut ajouter un index de recherche IndexedDB et une stratégie de miniatures générées à la demande. Enfin, les fonctions d’OCR et de synchronisation ne devront être évaluées qu’après la définition d’une politique explicite de confidentialité, de chiffrement et de gestion des conflits.
