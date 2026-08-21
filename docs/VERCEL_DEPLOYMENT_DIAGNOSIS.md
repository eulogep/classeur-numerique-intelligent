# Diagnostic de déploiement Vercel

Le déploiement de prévisualisation de la branche `feature/v2-foundations` a échoué lors de l’installation des dépendances. Les journaux Vercel indiquent que le projet est déjà configuré avec `frontend` comme répertoire racine. La commande personnalisée `cd frontend && npm ci` cherche donc un répertoire `frontend/frontend` inexistant.

> `sh: line 1: cd: frontend: No such file or directory`

La correction doit conserver le répertoire racine Vercel existant et employer des commandes propres au frontend : `npm ci`, `npm run build` et un répertoire de sortie `dist`. La configuration de routage SPA peut rester identique.
